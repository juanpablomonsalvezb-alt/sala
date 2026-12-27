#!/bin/bash
# Publica nebbuler.com en Cloudflare y revisa el resultado.
#   ./deploy.sh                 valida, publica y verifica
#   ./deploy.sh --solo-validar  solo las validaciones previas, no publica
#   ./deploy.sh --verificar     solo revisa el sitio publicado, no publica
set -euo pipefail
cd "$(dirname "$0")"

export CLOUDFLARE_ACCOUNT_ID=792599bb51d380b5c4774c2bf6665063 WRANGLER_HIDE_BANNER=true
SITIO="${SITIO:-https://nebbuler.com}"   # solo lo usa --verificar
ESPERA="${ESPERA:-120}"                  # segundos de reintentos

fallar() { echo "❌ $*" >&2; exit 1; }

validar() {
  local rama cambios
  rama=$(git branch --show-current)
  [ "$rama" = "main" ] || fallar "Estás en '$rama'. Solo se publica desde main."
  # Se ignoran los archivos que generan la compilación y las herramientas.
  cambios=$(git status --porcelain -- . ':(exclude)public/sw.js' ':(exclude)supabase/.temp' ':(exclude).claude')
  [ -z "$cambios" ] || fallar "Hay código sin commit:
$cambios"
  echo "✅ En main y sin código pendiente"
}

version_publicada() {
  npx wrangler deployments status --name nebbuler --json 2>/dev/null |
    node -e 'const d=JSON.parse(require("fs").readFileSync(0,"utf8"));console.log(d.versions.sort((a,b)=>b.percentage-a.percentage)[0].version_id)'
}

comando_vuelta_atras() {
  echo
  echo "Para volver a la versión anterior (no deshace cambios en la base de datos):"
  echo "  cd $(pwd) && CLOUDFLARE_ACCOUNT_ID=$CLOUDFLARE_ACCOUNT_ID npx wrangler rollback $1 --name nebbuler"
}

# Reintenta: la versión nueva puede tardar en llegar a todos los servidores.
verificar() {
  local sitio="$1" limite=$((SECONDS + ESPERA)) salud portada problema
  while true; do
    problema=""
    salud=$(curl -s -m 20 "$sitio/api/health" || true)
    grep -q '"ok":true' <<<"$salud" || problema="/api/health no responde ok"
    portada=$(curl -sf -m 30 "$sitio/?verificacion=$RANDOM$SECONDS" || true)
    if [ -z "$portada" ]; then
      problema="${problema:+$problema; }la portada no responde"
    elif ! grep -q 'data-tarjeta="' <<<"$portada"; then
      problema="${problema:+$problema; }la portada no muestra las startups seguidas"
    fi
    [ -z "$problema" ] && { echo "✅ $sitio: salud ok y portada con las startups seguidas"; return 0; }
    if [ "$SECONDS" -ge "$limite" ]; then
      echo "❌ Verificación fallida tras ${ESPERA}s: $problema" >&2
      return 1
    fi
    echo "… $problema. Reintento en 10 s."
    sleep 10
  done
}

case "${1:-}" in
  --solo-validar) validar ;;
  --verificar) verificar "$SITIO" ;;
  "")
    validar
    anterior=$(version_publicada) || fallar "No pude leer la versión publicada. No se publicó nada."
    echo "Versión publicada ahora: $anterior"
    if ! ./deploy-cloudflare.sh; then
      echo "❌ La publicación falló. Revisa la salida antes de reintentar." >&2
      comando_vuelta_atras "$anterior"
      exit 1
    fi
    # Si falla la revisión NO se vuelve atrás solo: lo decide una persona.
    if ! verificar https://nebbuler.com; then
      comando_vuelta_atras "$anterior"
      exit 1
    fi
    comando_vuelta_atras "$anterior"
    ;;
  *) fallar "Opción desconocida: $1" ;;
esac
