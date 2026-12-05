#!/usr/bin/env bash
# opcode_vergleich.sh – compares the opcode names for 0xb1–0xbc and 0xf9–0xff across the BSV node
# and the three SDKs. Basis of the BRC-106 correction (bsv-blockchain/BRCs#392; open naming question for 0xb1/0xb2: #396).
# Needs: curl. Reads only public files.
set -euo pipefail
get() { curl -fsSL "https://raw.githubusercontent.com/$1"; }
echo "== BSV node v1.2.3, src/script/opcodes.h"
get bitcoin-sv/bitcoin-sv/v1.2.3/src/script/opcodes.h | grep -nE '0xb[1-9a-c]|NOP(2|3|4|5|6|7|8|9|10)\b|FIRST_UNDEFINED|0xf[9a-f]'
echo "== BSV node v1.2.3, GetOpName (opcodes.cpp)"
get bitcoin-sv/bitcoin-sv/v1.2.3/src/script/opcodes.cpp | grep -nE -A1 'case OP_(CHECKLOCKTIMEVERIFY|CHECKSEQUENCEVERIFY|NOP7|NOP8|NOP9|NOP10):|default:' | grep -v '^--$'
echo "== TS SDK (ts-stack), packages/sdk/src/script/OP.ts"
get bsv-blockchain/ts-stack/HEAD/packages/sdk/src/script/OP.ts | grep -nE '0xb[1-9a-c]|0xf[9a-f]|FIRST_UNDEFINED'
echo "== Go SDK, script/opcodes.go"
get bsv-blockchain/go-sdk/HEAD/script/opcodes.go | grep -nE 'byte = 0xb[1-9a-c]|byte = 0xf[9a-f]|"OP_(NOP2|NOP3|CHECKLOCKTIMEVERIFY|CHECKSEQUENCEVERIFY|LSHIFTNUM|UNKNOWN186)"'
echo "== Py SDK, bsv/constants.py"
get bsv-blockchain/py-sdk/HEAD/bsv/constants.py | grep -nE 'b"\\xb[1-9a-c]"|b"\\xf[9a-f]"|CHECKLOCKTIME'
