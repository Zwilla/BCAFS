#!/usr/bin/env python3
"""schreibmaschine_gegenprobe.py - second implementation for the Schreibmaschine prototype (IDEA-037, not normative).

Reads Testumgebungen/schreibmaschine/beispiel.js and referenz_schreibmaschine.json and recomputes WITHOUT the
JavaScript code: own tokenizer (same rule, written separately), own SHA-256, own JCS. Checks that
  1. the own token split covers every byte of the source,
  2. the own address list equals manifest.blocks,
  3. source_object_id and manifest_hash agree,
  4. every block in the reference matches its address and every address in the manifest is in the store,
  5. concatenating the stored blocks in manifest order gives the source byte for byte.
Run: python3 tools/schreibmaschine_gegenprobe.py
"""
import hashlib, json, pathlib, re, sys

BASE = pathlib.Path(__file__).resolve().parent.parent / "Testumgebungen" / "schreibmaschine"
TOKEN = re.compile(
    r"\r\n|\n|[ \t]+|//[^\r\n]*"
    r'|"(?:[^"\\\r\n]|\\.)*"' r"|'(?:[^'\\\r\n]|\\.)*'"
    r"|[A-Za-z_$\u00C0-\uFFFF][A-Za-z0-9_$\u00C0-\uFFFF]*|[0-9]+"
    r"|===|!==|>=|<=|&&|\|\||=>|.", re.DOTALL)

def sha(b): return hashlib.sha256(b).hexdigest()
def jcs(v): return json.dumps(v, sort_keys=True, ensure_ascii=False, separators=(",", ":"))

def main():
    src = (BASE / "beispiel.js").read_bytes()
    ref = json.loads((BASE / "referenz_schreibmaschine.json").read_text(encoding="utf-8"))
    m, store = ref["manifest"], {a: t.encode("utf-8") for a, t in ref["blocks"].items()}
    toks = [t.encode("utf-8") for t in TOKEN.findall(src.decode("utf-8"))]
    ok = []
    def check(name, cond, info=""):
        ok.append(bool(cond)); print(("OK   " if cond else "FAIL ") + name + ("  " + info if info else ""))
    check("1 tokens cover every byte", b"".join(toks) == src, f"{len(toks)} tokens")
    check("2 address list equal", [sha(t) for t in toks] == m["blocks"])
    check("3a source_object_id equal", m["source_object_id"] == "bcafs:file:" + sha(src))
    check("3b manifest_hash equal", sha(jcs(m).encode("utf-8")) == ref["manifest_hash"], ref["manifest_hash"])
    check("4 store consistent", all(sha(b) == a for a, b in store.items()) and set(m["blocks"]) == set(store), f"{len(store)} blocks")
    check("5 rebuild byte-identical", b"".join(store[a] for a in m["blocks"]) == src)
    print(f"\n{sum(ok)}/{len(ok)}")
    sys.exit(0 if all(ok) else 1)

if __name__ == "__main__":
    main()
