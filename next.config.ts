import type { NextConfig } from "next"
import withPWAInit from "@ducanh2912/next-pwa"
import { withSentryConfig } from "@sentry/nextjs"

const withPWA = withPWAInit({
  dest: "public",
  disable: process.env.NODE_ENV === "development",
  register: true,
  fallbacks: {
    document: "/offline",
  },
  workboxOptions: {
    skipWaiting: true,
    runtimeCaching: [
      // Lo privado nunca se guarda en el navegador: debe dejar de verse al revocarlo.
      {
        urlPattern: /\/(preview|api\/preview|especiales\/media)(\/|$|\?|#)/i,
        handler: "NetworkOnly",
      },
      {
        urlPattern: /^https:\/\/nebbuler\.com\/.*/i,
        handler: "NetworkFirst",
        options: {
          cacheName: "nebbuler-pages",
          expiration: { maxEntries: 64, maxAgeSeconds: 24 * 60 * 60 },
        },
      },
      {
        urlPattern: /^https:\/\/fonts\.(googleapis|gstatic)\.com\/.*/i,
        handler: "CacheFirst",
        options: {
          cacheName: "google-fonts",
          expiration: { maxEntries: 10, maxAgeSeconds: 365 * 24 * 60 * 60 },
        },
      },
      {
        urlPattern: /\.(?:png|jpg|jpeg|svg|gif|webp|avif|ico)$/i,
        handler: "CacheFirst",
        options: {
          cacheName: "static-images",
          expiration: { maxEntries: 64, maxAgeSeconds: 30 * 24 * 60 * 60 },
        },
      },
    ],
  },
})

const nextConfig: NextConfig = {
  poweredByHeader: false,
  productionBrowserSourceMaps: false,
  compress: true,

  turbopack: {},

  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      { protocol: 'https', hostname: 'utfs.io' },
      { protocol: 'https', hostname: '*.ufs.sh' },
      { protocol: 'https', hostname: 'lh3.googleusercontent.com' }, // Google avatar
      { protocol: 'https', hostname: 'media.licdn.com' },           // LinkedIn avatar
      { protocol: 'https', hostname: '*.canva.com' },                // portadas exportadas de Canva
      { protocol: 'https', hostname: '*.supabase.co' },              // storage propio (bucket media)
    ],
  },

  serverExternalPackages: ['agent-twitter-client', '@roamhq/wrtc', '@roamhq/wrtc-darwin-x64'],

  experimental: {
    optimizePackageImports: [
      '@tabler/icons-react',
      'lucide-react',
      'framer-motion',
      'recharts',
    ],
  },

  async rewrites() {
    return [
      { source: '/.well-known/ai-plugin.json', destination: '/api/well-known/ai-plugin' },
      { source: '/.well-known/openapi.yaml',   destination: '/api/well-known/openapi' },
    ]
  },

  async redirects() {
    return [
      // Glosario: términos cortos unificados en una sola página (2026-12-24). 301 explícito: `permanent` responde 308.
      { source: '/glosario/pre-money', destination: '/glosario/pre-money-y-post-money', statusCode: 301 },
      { source: '/glosario/post-money', destination: '/glosario/pre-money-y-post-money', statusCode: 301 },
      { source: '/glosario/clausula-de-liquidacion', destination: '/glosario/preferencia-de-liquidacion', statusCode: 301 },
      // Narrativa vieja ("profesionales cobran por su conocimiento, 0% comisión")
      // y SEO programático sin dato real — dados de baja 2026-11-07.
      { source: '/dashboard/boletin', destination: '/dashboard/admin/boletin', permanent: true },
      { source: '/salario/:path*', destination: '/', permanent: true },
      { source: '/newsletter/:path*', destination: '/columnas', permanent: true },
      { source: '/vs/:path*', destination: '/', permanent: true },
      { source: '/alternativas/:path*', destination: '/', permanent: true },
      { source: '/review/:path*', destination: '/', permanent: true },
      { source: '/monetizar', destination: '/', permanent: true },
      { source: '/comparar/:path*', destination: '/', permanent: true },
      { source: '/caso-estudio/:path*', destination: '/', permanent: true },
      { source: '/faq/:path*', destination: '/', permanent: true },
      { source: '/migrar-substack', destination: '/', permanent: true },
      { source: '/migrar-desde/:path*', destination: '/', permanent: true },
      { source: '/herramientas/:path*', destination: '/', permanent: true },
      { source: '/honorarios/:path*', destination: '/', permanent: true },
      { source: '/cuanto-te-quitan', destination: '/', permanent: true },
      { source: '/cuanto-podrias-ganar', destination: '/', permanent: true },
      { source: '/expertos/:path*', destination: '/', permanent: true },
      { source: '/ai-faq', destination: '/', permanent: true },
      { source: '/guia/:path*', destination: '/', permanent: true },
      { source: '/pillar/:path*', destination: '/', permanent: true },
      { source: '/datos', destination: '/', permanent: true },
      { source: '/pregunta', destination: '/', permanent: true },
      { source: '/viralizar', destination: '/', permanent: true },
      { source: '/blog/:path*', destination: '/', permanent: true },
      { source: '/analisis/:path*', destination: '/', permanent: true },
      { source: '/regulaciones/:path*', destination: '/', permanent: true },
      { source: '/calculadora', destination: '/', permanent: true },
      { source: '/informe-2026', destination: '/', permanent: true },
      { source: '/observatorio/:path*', destination: '/', permanent: true },
      { source: '/explorar', destination: '/columnas', permanent: true },
      { source: '/invitar', destination: '/', permanent: true },
      { source: '/pulse', destination: '/', permanent: true },
      // Sistema de "creador abre su espacio y cobra membresía" — dado de baja junto
      // con /precios (ver commit de la misma fecha).
      { source: '/directorio', destination: '/columnas', permanent: true },
      // Newsletter "del fundador" con la narrativa vieja; la presencia del fundador vive ahora en su página de autor.
      { source: '/construyendo', destination: '/autor/sebastian-monsalvez', permanent: true },
      { source: '/construyendo/:path*', destination: '/autor/sebastian-monsalvez', permanent: true },
      { source: '/abrir', destination: '/fundadores/postular', permanent: true },
      { source: '/para-creadores', destination: '/fundadores/postular', permanent: true },
      // Landing de Nebbuler Fundadores retirada mientras se rediseña.
      { source: '/fundadores', destination: '/fundadores/postular', permanent: false },
      { source: '/suscribirse/:path*', destination: '/', permanent: true },
      { source: '/mis-suscripciones', destination: '/', permanent: true },
      { source: '/leaderboard', destination: '/radar', permanent: true },
      { source: '/vip/:path*', destination: '/', permanent: true },
      { source: '/sin-ia', destination: '/sobre', permanent: true },
      { source: '/recomendar-creador', destination: '/', permanent: true },
      { source: '/demo', destination: '/', permanent: true },
      { source: '/c/:path*', destination: '/', permanent: true },
      { source: '/r/:path*', destination: '/', permanent: true },
      { source: '/embed/:path*', destination: '/', permanent: true },
      { source: '/embed.js', destination: '/', permanent: true },
      { source: '/invite/:code', destination: '/', permanent: true },
      // El Programa La Sombra (recruiting a creadores deportivos al modelo de
      // membresía 0% comisión) se dio de baja 2026-11-07. El hub real de
      // Mundial 2026 vive en /mundial/estadisticas.
      { source: '/mundial', destination: '/mundial/estadisticas', permanent: true },
      // /mundial/[seleccion] (argentina, brasil, etc.) era 100% Programa La
      // Sombra (periodistas deportivos), sin contenido real — dado de baja
      // junto con el resto del programa.
      { source: '/mundial/argentina', destination: '/mundial/estadisticas', permanent: true },
      { source: '/mundial/brasil', destination: '/mundial/estadisticas', permanent: true },
      { source: '/mundial/mexico', destination: '/mundial/estadisticas', permanent: true },
      { source: '/mundial/colombia', destination: '/mundial/estadisticas', permanent: true },
      { source: '/mundial/uruguay', destination: '/mundial/estadisticas', permanent: true },
      { source: '/mundial/ecuador', destination: '/mundial/estadisticas', permanent: true },
      { source: '/mundial/chile', destination: '/mundial/estadisticas', permanent: true },
      { source: '/mundial/peru', destination: '/mundial/estadisticas', permanent: true },
    ]
  },

  async headers() {
    // CSP — defensa en profundidad contra XSS.
    // 'unsafe-inline' es necesario para Next.js (estilos inline y JSON-LD).
    // 'unsafe-eval' es necesario para algunos polyfills/runtimes de Next 16.
    const csp = [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://va.vercel-scripts.com https://*.vercel-analytics.com https://cloud.umami.is https://app.posthog.com https://us.i.posthog.com",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "img-src 'self' data: blob: https:",
      "font-src 'self' data: https://fonts.gstatic.com",
      "worker-src 'self'",
      "connect-src 'self' https://*.supabase.co wss://*.supabase.co https://api.mercadopago.com https://*.vercel-analytics.com https://*.vercel-insights.com https://*.meilisearch.io https://app.posthog.com https://us.i.posthog.com https://cdn.growthbook.io https://app.formbricks.com https://cloud.umami.is https://api.umami.is",
      "frame-src https://www.youtube.com https://www.youtube-nocookie.com https://player.vimeo.com https://www.mercadopago.cl https://auth.mercadopago.cl",
      "frame-ancestors 'self'",
      "form-action 'self' https://auth.mercadopago.cl https://www.mercadopago.cl",
      "base-uri 'self'",
      "object-src 'none'",
      "upgrade-insecure-requests",
    ].join('; ')

    return [
      // ISR cache headers: creator profiles (24h revalidation)
      {
        source: '/((?!preview$)[^/]+)$',
        headers: [
          { key: 'Cache-Control', value: 'public, s-maxage=86400, stale-while-revalidate=604800' },
          { key: 'X-Frame-Options',           value: 'SAMEORIGIN' },
          { key: 'X-Content-Type-Options',    value: 'nosniff' },
          { key: 'Referrer-Policy',           value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy',        value: 'camera=(), microphone=(), geolocation=()' },
          { key: 'Strict-Transport-Security',      value: 'max-age=63072000; includeSubDomains; preload' },
          { key: 'Content-Security-Policy-Report-Only', value: csp },
        ],
      },
      // ISR cache headers: articles (1h revalidation)
      {
        source: '/((?!preview/|especiales/)[^/]+)/([^/]+)$',
        headers: [
          { key: 'Cache-Control', value: 'public, s-maxage=3600, stale-while-revalidate=86400' },
          { key: 'X-Frame-Options',           value: 'SAMEORIGIN' },
          { key: 'X-Content-Type-Options',    value: 'nosniff' },
          { key: 'Referrer-Policy',           value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy',        value: 'camera=(), microphone=(), geolocation=()' },
          { key: 'Strict-Transport-Security',      value: 'max-age=63072000; includeSubDomains; preload' },
          { key: 'Content-Security-Policy-Report-Only', value: csp },
        ],
      },
      // Trending articles (1h revalidation)
      {
        source: '/tendencia/:slug',
        headers: [
          { key: 'Cache-Control', value: 'public, s-maxage=3600, stale-while-revalidate=86400' },
          { key: 'X-Frame-Options',           value: 'SAMEORIGIN' },
          { key: 'X-Content-Type-Options',    value: 'nosniff' },
          { key: 'Referrer-Policy',           value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy',        value: 'camera=(), microphone=(), geolocation=()' },
          { key: 'Strict-Transport-Security',      value: 'max-age=63072000; includeSubDomains; preload' },
          { key: 'Content-Security-Policy-Report-Only', value: csp },
        ],
      },
      // .well-known — acceso público para crawlers de IA
      {
        source: '/.well-known/:path*',
        headers: [
          { key: 'Access-Control-Allow-Origin', value: '*' },
          { key: 'Content-Type', value: 'application/json' },
          { key: 'Cache-Control', value: 'public, max-age=86400' },
        ],
      },
      // Default headers for all other routes
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Frame-Options',           value: 'SAMEORIGIN' },
          { key: 'X-Content-Type-Options',    value: 'nosniff' },
          { key: 'Referrer-Policy',           value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy',        value: 'camera=(), microphone=(), geolocation=()' },
          { key: 'Strict-Transport-Security',      value: 'max-age=63072000; includeSubDomains; preload' },
          // CSP enforcing (audit 2026-05-21). La whitelist cubre PostHog,
          // GrowthBook, Formbricks, Umami, MercadoPago, Supabase, Vercel,
          // Meilisearch, YouTube y Vimeo. Si aparece un recurso legítimo no
          // cubierto, agregarlo arriba en la constante `csp`.
          { key: 'Content-Security-Policy-Report-Only', value: csp },
        ],
      },
      // Vistas previas privadas. Al final: estas cabeceras ganan a las anteriores.
      ...['/preview', '/preview/:path*', '/api/preview/:path*'].map((source) => ({
        source,
        headers: [
          { key: 'Cache-Control', value: 'private, no-store, max-age=0, no-transform' },
          { key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' },
          { key: 'Referrer-Policy', value: 'no-referrer' },
        ],
      })),
    ]
  },
}

// Sentry: envolvemos DESPUÉS de PWA. withSentryConfig sube source maps al
// build (si SENTRY_AUTH_TOKEN está presente) y conecta los webpack plugins
// para que stacktraces en producción sean legibles. Si no hay AUTH_TOKEN,
// el build sigue funcionando sin upload — solo se pierde la des-minificación
// en el dashboard de Sentry.
const sentryBuildOptions = {
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT,
  authToken: process.env.SENTRY_AUTH_TOKEN,

  // Silenciar logs del plugin durante el build (Vercel ya es ruidoso)
  silent: !process.env.CI,

  // No exponer source maps públicamente en producción
  hideSourceMaps: true,

  // Nota: disableLogger fue deprecado en Sentry SDK 10.x. El tree-shake del
  // logger ahora se hace vía webpack.treeshake.removeDebugLogging (no
  // soportado con Turbopack que es lo que usamos), así que no lo seteamos.

  // No subir source maps si falta el auth token (evita errores de build
  // en previews / locales / forks que no tienen el secret)
  sourcemaps: {
    disable: !process.env.SENTRY_AUTH_TOKEN,
  },

  // Telemetría del plugin de build hacia Sentry — apagada para no consumir
  telemetry: false,
}

export default withSentryConfig(withPWA(nextConfig), sentryBuildOptions)
