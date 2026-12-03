#!/usr/bin/env python3
"""replay_0300.py - second implementation of the RFC-0300 replay (§10.1).

Reads RFC/Testvektoren-RFC-0300.json and recomputes every case WITHOUT using the JavaScript code:
own JCS, own SHA-256 page_hash, signature check with 'cryptography' (ECDSA over the prehashed
page_hash) plus an own secp256k1 point recovery for the recovery_id (RFC-0100 §9).
Compares the full result (valid, failed_at, reason, state, warnings) with the stored expectation (RFC-0300 §15:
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
    if len(b) == 65 and b[0] == 4:   # uncompressed, accepted by @bsv/sdk PublicKey.fromString as well
        x, y = int.from_bytes(b[1:33], "big"), int.from_bytes(b[33:], "big")
        if (y * y - x**3 - 7) % P: raise ValueError("not on curve")
        return (x, y)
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

def values_ok(v):
    """RFC-0300 §6.1: integers with |v| < 2^53, strings, null, arrays, objects; no fractions, no true/false."""
    if isinstance(v, bool) or isinstance(v, float): return False
    if isinstance(v, int): return abs(v) < 2**53
    if isinstance(v, dict): return all(values_ok(x) for x in v.values())
    if isinstance(v, list): return all(values_ok(x) for x in v)
    return True

def int_ok(v): return isinstance(v, int) and not isinstance(v, bool) and abs(v) < 2**53

def key_ok(k):
    """Key rule (decided by Michael, 3 Dec 2026): 66 hex characters in any case, kept as written; prefix 02/03; x on curve."""
    if not isinstance(k, str) or len(k) != 66 or k[:2] not in ("02", "03") or any(c not in "0123456789abcdefABCDEF" for c in k):
        return False
    x = int(k[2:], 16)
    return x < P and pow((x**3 + 7) % P, (P - 1) // 2, P) == 1

def g_ok(e, h):
    p = e["page"]
    if not int_ok(e["height"]) or not int_ok(e["page_vout"]): return False
    if e["height"] > h or not values_ok(p) or p["version"] != 1 or p["page_class"] != "GENESIS" or p["chain_id"] is not None:
        return False
    if page_hash(p) != p["page_hash"] or not verify(p["actor"], p["page_hash"], p["actor_sig"]): return False
    pl = p["payload"] if isinstance(p["payload"], dict) else {}
    if not isinstance(pl.get("writers"), list) or not all(key_ok(w) for w in pl["writers"]): return False
    return key_ok(p["owner"]) and key_ok(pl.get("default_recovery_authority"))

def rec_ok(p):
    """recovery_authority and recovery_deadline as on every page except DELETE_OBJECT (decision B: GENESIS included)."""
    rd = p.get("recovery_deadline")
    return key_ok(p.get("recovery_authority")) and isinstance(rd, int) and not isinstance(rd, bool) and 1 <= rd < 500000000

def genesis_at(genesis, h, book_id):
    """§10.3, decision E (3 Dec 2026): the founding page is the GENESIS entry whose page_hash is book_id; it needs
    book_id present and null (else FIELDS at that entry). Later GENESIS pages of the book count after it in the order
    (height, page_hash), each only if signed by the owner of the last counted one. Returns (writers, error_index)."""
    ok = sorted(((e, gi) for gi, e in enumerate(genesis) if g_ok(e, h)), key=lambda x: (x[0]["height"], x[0]["page"]["page_hash"]))
    f = next((x for x in ok if x[0]["page"]["page_hash"] == book_id), None)
    if f is None: return None, None
    fe, fi = f
    if fe["page"].get("book_id", 0) is not None or not rec_ok(fe["page"]): return None, fi
    last = fe["page"]
    for e, gi in ok:
        if gi == fi or e["height"] < fe["height"]: continue
        p = e["page"]
        if p.get("book_id") != book_id or not rec_ok(p): continue
        # decision B: by the owner of the last counted page, or by its recovery_authority after its recovery_deadline
        if p["actor"] != last["owner"] and not (p["actor"] == last["recovery_authority"] and e["height"] > last["recovery_deadline"]): continue
        last = p
    return last["payload"]["writers"], None

def has(o, k): return isinstance(o, dict) and k in o

def is_int(v): return isinstance(v, int) and not isinstance(v, bool)

def replay(inp):
    genesis, chain = inp["genesis"], inp["chain"]
    state, prev, prev_entry, warnings = None, None, None, []
    for i, e in enumerate(chain):
        p, h = e["page"], e["height"]
        cls, pl = p["page_class"], p["payload"]
        def fail(code): return {"valid": False, "failed_at": i, "reason": code, "state": state, "warnings": warnings}
        if state and state["ended"]: return fail("ENDED")   # decision 5: every page after DELETE_OBJECT is ENDED
        if not int_ok(e["height"]) or not int_ok(e["page_vout"]): return fail("FIELDS")
        if p["version"] != 1: return fail("VERSION")
        if cls not in CLASSES or cls == "GENESIS": return fail("FIELDS")
        if i > 0 and cls == "CREATE_OBJECT": return fail("FIELDS")
        if not values_ok(p): return fail("FIELDS")
        binding = None if i == 0 else "%s:%d" % (prev_entry["carried_by"], prev_entry["page_vout"])
        if e["spends_output_of"] != binding: return fail("OUTPUT_BINDING")
        if p["prev_page_hash"] != (prev["page_hash"] if prev else None): return fail("PREV_HASH")
        if p["page_number"] != (prev["page_number"] + 1 if prev else 0): return fail("PAGE_NUMBER")
        if i == 0 and (cls != "CREATE_OBJECT" or p["chain_id"] is not None): return fail("CHAIN_ID")
        if i > 0 and p["chain_id"] != chain[0]["page"]["page_hash"]: return fail("CHAIN_ID")
        if i > 0 and p["book_id"] != prev["book_id"]: return fail("BOOK")
        if page_hash(p) != p["page_hash"]: return fail("PAGE_HASH")
        if not verify(p["actor"], p["page_hash"], p["actor_sig"]): return fail("SIGNATURE")
        if not key_ok(p["actor"]): return fail("FIELDS")   # after SIGNATURE, before authorization
        if cls == "CREATE_OBJECT":
            writers, gerr = genesis_at(genesis, h - 1, p["book_id"])
            if gerr is not None:
                return {"valid": False, "failed_in": "genesis", "failed_at": gerr, "reason": "FIELDS", "state": state, "warnings": warnings}
            if writers is None: return fail("BOOK")
            if p["actor"] not in writers: return fail("NOT_WRITER")
        elif cls == "RECOVERY":
            if p["actor"] != prev["recovery_authority"]: return fail("NOT_AUTHORIZED")
            if prev["recovery_deadline"] is None or not h > prev["recovery_deadline"]: return fail("RECOVERY_TOO_EARLY")
        elif p["actor"] != state["owner"]: return fail("NOT_AUTHORIZED")
        if cls in ("GRANT_ACCESS", "REVOKE_ACCESS"): return fail("UNSUPPORTED")
        ra, rd = p["recovery_authority"], p["recovery_deadline"]
        if not key_ok(p["owner"]): return fail("FIELDS")
        if cls != "DELETE_OBJECT" and not (key_ok(ra) and is_int(rd) and 1 <= rd < 500000000): return fail("FIELDS")
        if cls == "CREATE_OBJECT": ok = has(pl, "object_type") and pl["object_type"] in ("file", "directory", "link") and p["owner"] == p["actor"]
        elif cls == "UPDATE_OBJECT": ok = has(pl, "version_number") and p["owner"] == state["owner"]
        elif cls in ("TRANSFER_OBJECT", "RECOVERY"): ok = has(pl, "new_owner") and p["owner"] == pl["new_owner"]
        elif cls == "DELETE_OBJECT": ok = p["owner"] == state["owner"] and ra is None and rd is None
        else: ok = False   # no other class reaches this point (FIELDS); explicit instead of falling into DELETE
        if not ok: return fail("FIELDS")
        if prev and prev["recovery_deadline"] is not None and rd is not None and rd < prev["recovery_deadline"]:
            warnings.append({"at": i, "warning": "R_DECREASE"})
        state = {"owner": p["owner"], "ended": cls == "DELETE_OBJECT", "last_page_hash": p["page_hash"], "page_count": i + 1}
        prev, prev_entry = p, e
    return {"valid": True, "state": state, "warnings": warnings}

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
        print(f"{'OK  ' if ok else 'FAIL'} {v['id']} page_hash/actor_sig {v['class']}")
    for v in doc.get("sig_vectors", []):   # P1d §7: signature check alone (pub, digest, signature)
        total += 1
        ok = verify(v["pub"], v["hash"], v["sig"]) == v["valid"]
        passed += ok
        print(f"{'OK  ' if ok else 'FAIL'} {v['id']} Signatur -> {'gueltig' if v['valid'] else 'abgelehnt'}")
    for c in doc["cases"]:
        total += 1
        r = replay(c["input"])
        ok = r == c["expected"]
        passed += ok
        print(f"{'OK  ' if ok else 'FAIL'} {c['id']} -> {'gueltig' if r['valid'] else r['reason'] + ' @' + str(r['failed_at'])}")
    print(f"\n{passed}/{total} identisch mit der Referenz (JavaScript).")
    sys.exit(0 if passed == total else 1)

if __name__ == "__main__":
    main()
