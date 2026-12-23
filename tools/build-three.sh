#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
# Keep the original MIT module. Bundle the shared subset used by both 3D pages.
{
  printf 'export {'
  grep -hoE 'THREE\.[[:alnum:]_]+' planes/index.html rochele/*.js | cut -d. -f2 | sort -u | tr '\n' ','
  printf "BackSide,PointLight} from './rochele/vendor/three.module.js';\n"
} | npx --yes esbuild@0.27.7 --bundle --format=esm --minify --legal-comments=inline --outfile=rochele/vendor/three.web.js
# Normalize trailing whitespace in bundled GLSL.
python3 - <<'PY'
from pathlib import Path
p = Path('rochele/vendor/three.web.js')
p.write_text(''.join(line.rstrip(' \t\n')+'\n' for line in p.open()))
PY
