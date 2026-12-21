#!/bin/bash
# Compila y publica en Cloudflare. Las tareas programadas solo se activan con CRONS=on.
set -euo pipefail
cd "$(dirname "$0")"

# OpenNext mete los archivos .env* dentro del paquete: se apartan y las variables
# van solo en el entorno del proceso de compilación.
HOLD=$(mktemp -d)
CFG=wrangler.deploy.jsonc
restore() { mv "$HOLD"/.env* . 2>/dev/null || true; rm -rf "$HOLD" "$CFG"; }
trap restore EXIT
export CLOUDFLARE_ACCOUNT_ID=792599bb51d380b5c4774c2bf6665063 CI=1 WRANGLER_HIDE_BANNER=true
set -a; source ./.env.local; set +a
unset VERCEL VERCEL_ENV VERCEL_URL VERCEL_TARGET_ENV VERCEL_OIDC_TOKEN
for f in .env.local .env.production .env.production.local .env; do [ -f "$f" ] && mv "$f" "$HOLD/"; done

npm test
npx opennextjs-cloudflare build

if [ "${CRONS:-off}" = "on" ]; then
  cp wrangler.jsonc "$CFG"
else
  node -e 'const f=require("fs");const c=JSON.parse(f.readFileSync("wrangler.jsonc"));c.triggers={crons:[]};f.writeFileSync("wrangler.deploy.jsonc",JSON.stringify(c))'
fi
npx opennextjs-cloudflare deploy -c "$CFG"
