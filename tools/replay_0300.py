#!/usr/bin/env python3
"""replay_0300.py - independent second implementation of the RFC-0300 replay (§10.1).

Reads RFC/Testvektoren-RFC-0300.json and recomputes every case WITHOUT using the JavaScript code:
own JCS, own SHA-256 page_hash, signature check with 'cryptography' (ECDSA over the prehashed
page_hash) plus an own secp256k1 point recovery for the recovery_id (RFC-0100 §9).
Compares error, valid_pages, warnings and final state with the stored expectation (RFC-0300 §15:
two independent implementations must agree; on disagreement the vector wins).
Run: python3 tools/replay_0300.py
"""
import hashlib, json, sys, pathlib
from cryptography.hazmat.primitives.asymmetric import ec, utils
from cryptography.hazmat.primitives import hashes
from cryptography.exceptions import InvalidSignature

DOMAIN = b"BCAFS history page v1"
P = 2**256 - 2**32 - 977
N = 0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEBAAEDCE6AF48A03BBFD25E8CD0364141
G = (0x79BE667EF9DCBBAC55A06295CE870B07029BFCDB2DCE28D959F2815B16F81798,
     0x483ADA7726A3C4655DA4FBFC0E1108A8FD17B448A68554199C47D08FFB10D4B8)
CLASSES = ["GENESIS", "CREATE_OBJECT", "UPDATE_OBJECT", "TRANSFER_OBJECT", "GRANT_ACCESS",
           "REVOKE_ACCESS", "DELETE_OBJECT", "RECOVERY"]

def jcs(v):
    if isinstance(v, bool) or (isinstance(v, float)):
        raise ValueError("only integers, strings, null, arrays, objects")
    return json.dumps(v, sort_keys=True, ensure_ascii=False, separators=(",", ":"))

def page_hash(page):
    body = {k: v for k, v in page.items() if k not in ("page_hash", "actor_sig")}
    return hashlib.sha256(DOMAIN + jcs(body).encode("utf-8")).hexdigest()

# --- minimal secp256k1 arithmetic (affine), only for recovery_id ---
def add(a, b):
    if a is None: return b
    if b is None: return a
    if a[0] == b[0] and (a[1] + b[1]) % P == 0: return None
    if a == b: l = 3 * a[0] * a[0] * pow(2 * a[1], -1, P) % P
    else: l = (b[1] - a[1]) * pow(b[0] - a[0], -1, P) % P
    x = (l * l - a[0] - b[0]) % P
    return (x, (l * (a[0] - x) - a[1]) % P)

def mul(k, pt):
    r = None
    while k:
        if k & 1: r = add(r, pt)
        pt = add(pt, pt); k >>= 1
    return r

def decompress(hexpub):
    b = bytes.fromhex(hexpub)
    if len(b) != 33 or b[0] not in (2, 3): raise ValueError("compressed key expected")
    x = int.from_bytes(b[1:], "big"); y = pow((x**3 + 7) % P, (P + 1) // 4, P)
    if (y * y - x**3 - 7) % P: raise ValueError("not on curve")
    return (x, y if y % 2 == b[0] % 2 else P - y)

def recover(r, s, rec, e):
    x = r + (rec >> 1) * N
    if x >= P: return None
    y = pow((x**3 + 7) % P, (P + 1) // 4, P)
    if y % 2 != rec & 1: y = P - y
    rinv = pow(r, -1, N)
    return mul(rinv, add(mul(s, (x, y)), mul((-e) % N, G)))

def verify(pub_hex, h_hex, sig_hex):
    if not isinstance(sig_hex, str) or len(sig_hex) != 130 or any(c not in "0123456789abcdef" for c in sig_hex):
        return False
    try:
        r, s, rec = int(sig_hex[:64], 16), int(sig_hex[64:128], 16), int(sig_hex[128:], 16)
        if not (0 < r < N and 0 < s < N) or rec > 3: return False
        pub = ec.EllipticCurvePublicKey.from_encoded_point(ec.SECP256K1(), bytes.fromhex(pub_hex))
        pub.verify(utils.encode_dss_signature(r, s), bytes.fromhex(h_hex), ec.ECDSA(utils.Prehashed(hashes.SHA256())))
        return recover(r, s, rec, int(h_hex, 16)) == decompress(pub_hex)
    except (InvalidSignature, ValueError):
        return False

def genesis_at(genesis, h):
    writers, book = None, None
    for e in genesis:
        p = e["page"]
        if e["height"] > h: continue
        if p["version"] != 1 or p["page_class"] != "GENESIS" or page_hash(p) != p["page_hash"] \
           or not verify(p["actor"], p["page_hash"], p["actor_sig"]): continue
        if book is None:
            if p["book_id"] is not None: continue
            book = p["page_hash"]
        elif p["book_id"] != book or p["actor"] not in writers: continue
        writers = p["payload"]["writers"]
    return writers, book

def replay(inp):
    genesis, chain = inp["genesis"], inp["chain"]
    state, prev, prev_txid, warnings = None, None, None, []
    for i, entry in enumerate(chain):
        p, h = entry["page"], entry["height"]
        def fail(code): return {"valid_pages": i, "error": code, "state": state, "warnings": warnings}
        if p["version"] != 1: return fail("E_VERSION")
        if p["page_class"] not in CLASSES or p["page_class"] == "GENESIS": return fail("E_FIELDS")
        if entry["spends_txid"] != (None if i == 0 else prev_txid): return fail("E_SPEND")
        if p["prev_page_hash"] != (prev["page_hash"] if prev else None): return fail("E_PREV_HASH")
        if p["page_number"] != (prev["page_number"] + 1 if prev else 0): return fail("E_PAGE_NUMBER")
        if i == 0:
            if p["page_class"] != "CREATE_OBJECT" or p["chain_id"] is not None: return fail("E_CHAIN_ID")
        elif p["chain_id"] != state["chain_id"]: return fail("E_CHAIN_ID")
        if i > 0 and p["book_id"] != state["book_id"]: return fail("E_BOOK")
        if page_hash(p) != p["page_hash"]: return fail("E_PAGE_HASH")
        if not verify(p["actor"], p["page_hash"], p["actor_sig"]): return fail("E_SIG")
        cls, pl = p["page_class"], p["payload"]
        if cls == "CREATE_OBJECT":
            writers, book = genesis_at(genesis, h - 1)
            if not writers or p["book_id"] != book: return fail("E_BOOK")
            if p["actor"] not in writers: return fail("E_NOT_WRITER")
        elif cls == "RECOVERY":
            if p["actor"] != prev["recovery_authority"]: return fail("E_RECOVERY_ACTOR")
            if prev["recovery_deadline"] is None or h < prev["recovery_deadline"]: return fail("E_RECOVERY_EARLY")
        elif p["actor"] != state["owner"]: return fail("E_NOT_OWNER")
        has = lambda *ks: isinstance(pl, dict) and all(k in pl for k in ks)
        ok = {
            "CREATE_OBJECT": lambda: has("object_type") and pl["object_type"] in ("file", "directory", "link"),
            "UPDATE_OBJECT": lambda: has("version_number") and p["owner"] == state["owner"],
            "TRANSFER_OBJECT": lambda: has("new_owner") and p["owner"] == pl["new_owner"],
            "RECOVERY": lambda: has("new_owner") and p["owner"] == pl["new_owner"],
            "DELETE_OBJECT": lambda: p["owner"] == state["owner"] and p["recovery_authority"] is None and p["recovery_deadline"] is None,
        }.get(cls, lambda: False)()
        if not ok: return fail("E_FIELDS")
        if state and state["deleted"]: return fail("E_AFTER_DELETE")
        if prev and prev["recovery_deadline"] is not None and p["recovery_deadline"] is not None \
           and p["recovery_deadline"] < prev["recovery_deadline"]:
            warnings.append({"page": i, "warning": "W_R_DECREASE"})
        state = {"chain_id": p["page_hash"] if i == 0 else state["chain_id"], "book_id": p["book_id"], "owner": p["owner"],
                 "version_number": pl["version_number"] if cls == "UPDATE_OBJECT" else (state["version_number"] if state else 0),
                 "deleted": cls == "DELETE_OBJECT", "page_count": i + 1, "last_page_hash": p["page_hash"]}
        prev, prev_txid = p, entry["txid"]
    return {"valid_pages": len(chain), "error": None, "state": state, "warnings": warnings}

def main():
    path = pathlib.Path(__file__).resolve().parent.parent / "RFC" / "Testvektoren-RFC-0300.json"
    doc = json.loads(path.read_text(encoding="utf-8"))
    passed = total = 0
    for v in doc["page_vectors"]:
        total += 1
        body = json.loads(v["jcs"])
        ok = jcs(body) == v["jcs"] and hashlib.sha256(DOMAIN + v["jcs"].encode()).hexdigest() == v["page_hash"] \
             and verify(body["actor"], v["page_hash"], v["actor_sig"])
        passed += ok
        print(f"{'OK  ' if ok else 'FAIL'} page_hash/actor_sig {v['class']}")
    for c in doc["cases"]:
        total += 1
        r = replay(c["input"])
        ok = r == c["expected"]
        passed += ok
        print(f"{'OK  ' if ok else 'FAIL'} {c['id']} -> {r['error'] or 'gueltig'} ({r['valid_pages']} Seiten)")
    print(f"\n{passed}/{total} identisch mit der Referenz (JavaScript).")
    sys.exit(0 if passed == total else 1)

if __name__ == "__main__":
    main()
