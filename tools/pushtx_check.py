#!/usr/bin/env python3
"""Prüfwerkzeug für OP_PUSH_TX-Varianten (RFC-0405, Abschnitt 5.1, Regel 3). Nur Python-Standardbibliothek.

Befehle:
  python3 tools/pushtx_check.py sim [ANZAHL]   Erfolgsquote von signCtxMinimal nachrechnen
  python3 tools/pushtx_check.py size DATEI.sx  Script-Bytes von SX-Makros zählen
  python3 tools/pushtx_check.py keys           Public Keys der Varianten gegen d·G prüfen

Die SX-Makros stammen von Brendan Lee (RFC-0405, Quelle 14) und liegen in
Testumgebungen/pushtx-interpreter/lee-makros.sx (informelle Erlaubnis des Autors).
"""
import collections
import hashlib
import os
import re
import sys

# --- secp256k1 (nur zum Nachrechnen, nicht für echte Schlüssel gedacht) ---
P = 2**256 - 2**32 - 977
N = 0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEBAAEDCE6AF48A03BBFD25E8CD0364141
GX = 0x79BE667EF9DCBBAC55A06295CE870B07029BFCDB2DCE28D959F2815B16F81798
GY = 0x483ADA7726A3C4655DA4FBFC0E1108A8FD17B448A68554199C47D08FFB10D4B8


def _add(a, b):
    if a is None:
        return b
    if b is None:
        return a
    if a[0] == b[0] and (a[1] + b[1]) % P == 0:
        return None
    if a == b:
        lam = 3 * a[0] * a[0] * pow(2 * a[1], -1, P) % P
    else:
        lam = (b[1] - a[1]) * pow(b[0] - a[0], -1, P) % P
    x = (lam * lam - a[0] - b[0]) % P
    return (x, (lam * (a[0] - x) - a[1]) % P)


def _mul(k, pt=(GX, GY)):
    res = None
    while k:
        if k & 1:
            res = _add(res, pt)
        pt = _add(pt, pt)
        k >>= 1
    return res


def _compress(pt):
    return ('02' if pt[1] % 2 == 0 else '03') + format(pt[0], '064x')


def _decompress(h):
    x = int(h[2:], 16)
    y = pow((x ** 3 + 7) % P, (P + 1) // 4, P)
    if y % 2 != int(h[:2], 16) % 2:
        y = P - y
    return (x, y)


def _verify(z, r, s, q):
    if not 1 <= s < N:
        return False
    w = pow(s, -1, N)
    pt = _add(_mul(z * w % N), _mul(r * w % N, q))
    return pt is not None and pt[0] % N == r


# --- Script-Zahlen (CScriptNum: little-endian, Vorzeichen im obersten Bit des letzten Bytes) ---
def _num_decode(b):
    if not b:
        return 0
    v = int.from_bytes(b, 'little')
    if b[-1] & 0x80:
        return -(v & ~(0x80 << (8 * (len(b) - 1))))
    return v


def _num_encode(v):
    if v == 0:
        return b''
    neg, m, out = v < 0, abs(v), bytearray()
    while m:
        out.append(m & 0xFF)
        m >>= 8
    if out[-1] & 0x80:
        out.append(0x80 if neg else 0)
    elif neg:
        out[-1] |= 0x80
    return bytes(out)


def cmd_sim(count):
    """signCtxMinimal: hash256 → 1add → als 32-Byte-s in feste DER-Hülle → CHECKSIG gegen d = 2^248·r⁻¹."""
    pub = _decompress('02b405d7f0322a89d0f9f3a98e6f938fdc1c969a8d1382a2bf66a71ae74a1e83b0')
    stats = collections.Counter()
    for _ in range(count):
        digest = hashlib.sha256(hashlib.sha256(os.urandom(200)).digest()).digest()
        z = int.from_bytes(digest, 'big')
        if digest != _num_encode(_num_decode(digest)):
            stats['Digest keine minimal kodierte Script-Zahl'] += 1
            continue
        s_bytes = _num_encode(_num_decode(digest) + 1)
        if len(s_bytes) != 32:
            stats['s nicht 32 Byte (feste DER-Länge)'] += 1
            continue
        if s_bytes[0] & 0x80:
            stats['erstes Byte >= 0x80 (DER negativ / High-S)'] += 1
            continue
        s = int.from_bytes(s_bytes, 'big')
        if s > N // 2:
            stats['High-S (s > n/2)'] += 1
            continue
        stats['gültig' if _verify(z, GX, s, pub) else 'Signatur ungültig (letztes Byte >= 0x80)'] += 1
    for name, n in stats.most_common():
        print(f'{n / count * 100:6.2f} %  {name}')


OPCODES = set('toaltstack fromaltstack hash256 split cat swap rot over tuck nip dup drop size add sub div '
              'mod lessthan if else endif not verify bin2num num2bin 0notequal 1add true false right left '
              'checksig checksigverify'.split())


def _push_len(n):
    if -1 <= n <= 16:
        return 1
    m, b = abs(n), 0
    while m:
        b += 1
        m >>= 8
    if abs(n) >> (8 * b - 1):
        b += 1
    return 1 + b


def _size(tokens):
    i = total = 0
    while i < len(tokens):
        t = tokens[i]
        if t == 'repeat':
            count, j, depth, body = int(tokens[i + 1][:-1]), i + 2, 1, []
            while True:
                if tokens[j] == 'repeat':
                    depth += 1
                if tokens[j] == 'end':
                    depth -= 1
                    if depth == 0:
                        break
                body.append(tokens[j])
                j += 1
            total += count * _size(body)
            i = j + 1
            continue
        if re.fullmatch(r'-?\d+n', t):
            total += _push_len(int(t[:-1]))
        elif t.lower() in OPCODES:
            total += 1
        elif re.fullmatch(r'(0x)?[0-9a-fA-F]+', t) and len(t.replace('0x', '')) % 2 == 0:
            length = len(t.replace('0x', '')) // 2
            total += (1 if length <= 75 else 2) + length
        else:
            raise SystemExit('Unbekanntes Token: ' + t)
        i += 1
    return total


def cmd_size(path):
    src = open(path, encoding='utf-8').read()
    for name, body in re.findall(r'#(\w+)\n(.*?)\n^end$', src, re.S | re.M):
        body = re.sub(r'//.*', '', body)
        body = re.sub(r'@\w+:\S+', '', body)
        print(f'{name:16s} {_size(body.split()):4d} Byte')


def cmd_keys():
    r_inv = pow(GX, -1, N)
    for name, const, pub in [
        ('signCtxAll / signCtxLowS', 1, '038ff83d8cf12121491609c4939dc11c4aa35503508fe432dc5a5c1905608b9218'),
        ('signCtx4Byte', 2**224, '0267840c9b002fcfebe4d49af615ee7b13da344d62f9e21aea89a2cfa199a15c56'),
        ('signCtx2Byte', 2**240, '030769d212c813f4d97c13fce95787a7ebc1125ad9316e5ad50927d86aff8c612d'),
        ('signCtx1Byte / Minimal', 2**248, '02b405d7f0322a89d0f9f3a98e6f938fdc1c969a8d1382a2bf66a71ae74a1e83b0'),
    ]:
        ok = _compress(_mul(const * r_inv % N)) == pub
        label = '1' if const == 1 else f'2^{const.bit_length() - 1}'
        print(f'{name:26s} d = {label} · r⁻¹ mod n  →  {"passt" if ok else "PASST NICHT"}')


if __name__ == '__main__':
    if len(sys.argv) < 2 or sys.argv[1] not in ('sim', 'size', 'keys'):
        raise SystemExit(__doc__)
    if sys.argv[1] == 'sim':
        cmd_sim(int(sys.argv[2]) if len(sys.argv) > 2 else 2000)
    elif sys.argv[1] == 'size':
        cmd_size(sys.argv[2])
    else:
        cmd_keys()
