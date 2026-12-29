#!/bin/bash
set -e
cd "$(dirname "$0")"; A="$PWD"; T="$(mktemp -d)"; trap 'rm -rf "$T"' EXIT
rm -rf web; python3 -I menciones.py
cp -r src "$T/src"; rm -rf "$T/src/csl" "$T/src/lib"
sed -i 's#<link rel="stylesheet" href="csl/csl.css">##;s#<script type="module" src="csl/Entra.js"></script>##' "$T/src/index.html"
node "$T/src/tools/web.cjs" "$T/out" | cut -c1-120
mv "$T/out/dist" web; cp -r src/csl src/lib web/; touch web/.nojekyll
cp -r src/{LICENSE,THREE-LICENSE.txt,NOTICES.md,ASSET_NOTICES.json,MISSING_ASSETS.md,docs} web/; cp LICENSE web/LICENSE-GrandAnadie.txt
sed -i 's#</head>#<link rel="stylesheet" href="csl/csl.css"></head>#;s#</body>#<script type="module" src="csl/Entra.js"></script></body>#' web/index.html
sed -i "s#fetch('data/horizon.json').then(r=>r.json())#fetch('data/survey-horizon.bin').then(r=>new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).json())#" web/csl/Mapa.js
grep -q survey-horizon web/csl/Mapa.js; mv web/csl/sw.js web/
sed -i '0,/<script /s##<script>navigator.serviceWorker?.register("sw.js",{updateViaCache:"none"}).catch(()=>{})</script>\n<script #' web/index.html; grep -q sw.js web/index.html
npx --yes -p terser@5.51.4 bash -c 'find web -name "*.js" ! -name Entra.js | xargs -P "$(nproc)" -I{} terser {} -f ascii_only=true,comments=some -o {}' || echo "Sin terser: el JS queda sin compactar"
node -e 'const f=require("fs"),L={};for(const n of f.readdirSync("web",{recursive:true}).sort())if(/\.(html|css|js|json|png|jpe?g|webp|bin|ogg|wasm)$/.test(n)&&n!=="sw.js")L[n]=require("crypto").createHash("sha256").update(f.readFileSync("web/"+n)).digest("hex").slice(0,32);f.writeFileSync("web/lista.js","self.LS="+JSON.stringify(L))'
du -sh web
[ "$1" = subir ] || exit 0
git diff --quiet HEAD || { echo "Falta guardar cambios en main"; exit 1; }
U="$(git remote get-url origin)"; N="$(git config user.name)"; M="$(git config user.email)"; V="$(git rev-parse --short HEAD)"; F="$(git rev-parse --show-object-format)"
cd web; git init -q --object-format="$F" -b gh-pages; git -c core.autocrlf=false add -A
git -c user.name="$N" -c user.email="$M" commit -qm "Web de $V"; git push -f "$U" gh-pages; rm -rf .git
