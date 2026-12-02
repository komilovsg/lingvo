#!/bin/sh
# Rebuild the Tailwind CSS inlined into index.html (idempotent).
# The block between /* tw:start */ and /* tw:end */ is replaced.
set -e
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
HTML="$ROOT/index.html"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

# 1. Temp copy of the page without the old Tailwind block (so old classes do not count as used)
python3 - "$HTML" "$TMP/content.html" <<'PY'
import sys
s = open(sys.argv[1], encoding='utf-8').read()
a = s.index('/* tw:start */') + len('/* tw:start */')
b = s.index('/* tw:end */')
open(sys.argv[2], 'w', encoding='utf-8').write(s[:a] + s[b:])
PY

# 2. Build minified CSS for the classes found in that copy
TW_CONTENT="$TMP/content.html" npx -y tailwindcss@3.4.17 \
  -c "$ROOT/tools/tailwind.config.js" -i "$ROOT/tools/tailwind.in.css" -o "$TMP/out.css" --minify

# 3. Put the result back between the markers (strip the license banner)
python3 - "$HTML" "$TMP/out.css" <<'PY'
import re, sys
s = open(sys.argv[1], encoding='utf-8').read()
css = open(sys.argv[2], encoding='utf-8').read().strip()
css = re.sub(r'^/\*!.*?\*/', '', css, flags=re.S).strip()
a = s.index('/* tw:start */') + len('/* tw:start */')
b = s.index('/* tw:end */')
open(sys.argv[1], 'w', encoding='utf-8').write(s[:a] + css + s[b:])
PY
echo "tailwind css rebuilt: $(wc -c < "$HTML") bytes in index.html"
