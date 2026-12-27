import { safeJsonLd } from "@/lib/rateLimit"
import type { Metadata, Viewport } from "next"
import GoogleAnalytics from "@/components/google-analytics"
import OutsidePreview from "@/components/private-guard"
import { Libre_Baskerville, Public_Sans, Inter, Playfair_Display, IBM_Plex_Mono } from "next/font/google"
import { founderRef, ORG_ID } from "@/lib/founder"
import { GrowthStackProvider } from "@/components/providers/GrowthStackProvider"
import { ExitIntentPopup } from "@/components/exit-intent-popup"
import { AuthWelcomeToast } from "@/components/auth-welcome-toast"
import { IntroSplash } from "@/components/intro-splash"
import "./globals.css"

const UMAMI_WEBSITE_ID = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID
const UMAMI_ENABLED = process.env.NEXT_PUBLIC_SOCIAL_PROOF_ENABLED === 'true' && !!UMAMI_WEBSITE_ID

const publicSans = Public_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800", "900"],
  display: "swap",
  preload: true,
})

const libreBaskerville = Libre_Baskerville({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
  display: "swap",
  preload: true,
})

// Inter y Playfair Display se usan en el dashboard vía style={{fontFamily:'var(--font-inter)...'}}
// Antes no se cargaban → fallback silencioso a Georgia/sans-serif. Ahora sí cargan.
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
})

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "swap",
})

// Monospace para los lectores de datos (cifras del Informe Radar, numeración de documento).
const plexMono = IBM_Plex_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["500", "600"],
  display: "swap",
})

export const metadata: Metadata = {
  title: {
    default: "Nebbuler · Startups de LATAM, sin filtros",
    template: "%s · Nebbuler",
  },
  description:
    "La revista digital de startups de América Latina: rondas, fundadores y research del ecosistema de venture capital de la región.",
  metadataBase: new URL("https://nebbuler.com"),
  alternates: {
    canonical: "https://nebbuler.com",
    languages: {
      'es': 'https://nebbuler.com',
      'es-CL': 'https://nebbuler.com',
      'es-MX': 'https://nebbuler.com',
      'es-CO': 'https://nebbuler.com',
      'es-AR': 'https://nebbuler.com',
      'es-PE': 'https://nebbuler.com',
      'x-default': 'https://nebbuler.com',
    },
  },
  openGraph: {
    title: "Nebbuler · Startups de LATAM, sin filtros",
    description:
      "La revista digital de startups de América Latina: rondas, fundadores y research del ecosistema de venture capital de la región.",
    siteName: "Nebbuler",
    locale: "es_419",
    type: "website",
    url: "https://nebbuler.com",
    images: [
      { url: "/og-default-v2.png", width: 1200, height: 630, alt: "Nebbuler — Startups de LATAM, sin filtros." },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Nebbuler · Startups de LATAM, sin filtros",
    description: "La revista digital de startups de América Latina: rondas, fundadores y research del ecosistema de venture capital de la región.",
    images: ["/og-default-v2.png"],
  },
  robots: { index: true, follow: true },
  manifest: "/manifest.json",
  other: {
    // RSS feed discoverable
    'application/rss+xml': '/rss.xml',
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Nebbuler",
  },
  icons: {
    icon: [
      { url: "/favicon.ico?v=2", sizes: "any" },
      { url: "/icons/icon-192x192.png?v=2", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512x512.png?v=2", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/icons/apple-touch-icon.png?v=2", sizes: "180x180", type: "image/png" },
    ],
  },
}

export const viewport: Viewport = {
  themeColor: "#F6F4F1",
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
}

const ORG_JSONLD = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": ORG_ID,
  name: "Nebbuler",
  alternateName: ["Nebbuler.com", "Nebbuler LATAM"],
  url: "https://nebbuler.com",
  logo: "https://nebbuler.com/nebbuler-logo.png",
  description: "Nebbuler es un medio digital sobre startups de América Latina: columnas de fundadores, un radar de rondas de inversión y research del ecosistema de venture capital de la región. También opera Nebbuler Fundadores, un programa de postulación exclusivo para startups que recién están partiendo en LATAM.",
  foundingDate: "2026",
  founder: founderRef(),
  areaServed: [
    { "@type": "Country", name: "Colombia" },
    { "@type": "Country", name: "México" },
    { "@type": "Country", name: "Argentina" },
    { "@type": "Country", name: "Perú" },
    { "@type": "Country", name: "Ecuador" },
    { "@type": "Country", name: "Venezuela" },
    { "@type": "Country", name: "Costa Rica" },
    { "@type": "Country", name: "Panamá" },
    { "@type": "Country", name: "Guatemala" },
    { "@type": "Country", name: "Honduras" },
    { "@type": "Country", name: "El Salvador" },
    { "@type": "Country", name: "Nicaragua" },
    { "@type": "Country", name: "República Dominicana" },
    { "@type": "Country", name: "Bolivia" },
    { "@type": "Country", name: "Uruguay" },
    { "@type": "Country", name: "Paraguay" },
    { "@type": "Country", name: "Chile" },
    { "@type": "Country", name: "Belice" },
  ],
  knowsAbout: [
    "Startups y venture capital en América Latina",
    "Rondas de financiamiento e inversión ángel en LATAM",
    "Ecosistema emprendedor de América Latina",
    "Fundadores y aceleración temprana de startups",
    "Noticias y análisis del venture capital regional",
    "Contenido escrito sin inteligencia artificial",
  ],
  contactPoint: [
    {
      "@type": "ContactPoint",
      contactType: "customer support",
      email: "hola@nebbuler.com",
      availableLanguage: ["Spanish"],
    },
    {
      "@type": "ContactPoint",
      contactType: "press",
      email: "prensa@nebbuler.com",
      availableLanguage: ["Spanish"],
    },
  ],
  sameAs: [
    "https://twitter.com/nebbuler",
    "https://linkedin.com/company/nebbuler",
  ],
}

const WEBSITE_JSONLD = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Nebbuler",
  url: "https://nebbuler.com",
  inLanguage: "es",
  description: "Noticias, columnas y datos sobre startups y venture capital en América Latina: rondas de inversión, fundadores y el ecosistema emprendedor de la región.",
}

const BREADCRUMB_JSONLD = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Inicio", item: "https://nebbuler.com" },
    { "@type": "ListItem", position: 2, name: "Columnas", item: "https://nebbuler.com/columnas" },
    { "@type": "ListItem", position: 3, name: "Radar de Startups", item: "https://nebbuler.com/radar" },
    { "@type": "ListItem", position: 4, name: "Glosario", item: "https://nebbuler.com/glosario" },
    { "@type": "ListItem", position: 5, name: "Revista", item: "https://nebbuler.com/revista" },
    { "@type": "ListItem", position: 6, name: "Sobre Nebbuler", item: "https://nebbuler.com/sobre" },
  ],
}

const FAQ_JSONLD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "¿Qué es Nebbuler?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Nebbuler es un medio digital sobre startups de América Latina: columnas de fundadores, un radar de rondas de inversión y análisis del ecosistema de venture capital regional. También opera Nebbuler Fundadores, un programa de postulación exclusivo para startups que recién están partiendo en la región.",
      },
    },
    {
      "@type": "Question",
      name: "¿Qué temas cubre Nebbuler?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Rondas de financiamiento, fundadores, lanzamientos, fusiones y adquisiciones, y regulación del ecosistema de startups en América Latina — columnas de opinión y un radar de startups filtrable por país y sector.",
      },
    },
    {
      "@type": "Question",
      name: "¿Qué es Nebbuler Fundadores?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Un programa de postulación exclusivo para startups en etapa temprana en América Latina, desde una idea hasta los primeros clientes. Las startups aceptadas ganan visibilidad en Nebbuler (Semillero, columnas, boletín), guías por país y seguimiento de hitos. Se postula en nebbuler.com/fundadores/postular.",
      },
    },
    {
      "@type": "Question",
      name: "¿Cómo sigo las noticias y rondas de startups LATAM en Nebbuler?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "En nebbuler.com/columnas (análisis y opinión de fundadores) y nebbuler.com/radar (rondas de inversión filtrables por país y sector), o suscribiéndote al boletín semanal.",
      },
    },
    {
      "@type": "Question",
      name: "¿En qué países está disponible Nebbuler?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "En toda América Latina, incluidos Chile, Colombia, México, Argentina, Perú, Uruguay y Ecuador. El contenido está en español.",
      },
    },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="es"
      className={`${publicSans.variable} ${libreBaskerville.variable} ${inter.variable} ${playfair.variable} ${plexMono.variable} h-full`}
    >
      <head>
        <link rel="alternate" type="application/rss+xml" title="Nebbuler RSS" href="/rss.xml" />
        <link rel="alternate" type="application/atom+xml" title="Nebbuler Atom" href="/rss.xml" />
        {/* Hreflang para LATAM hispanohablante */}
        <link rel="alternate" hrefLang="es" href="https://nebbuler.com" />
        <link rel="alternate" hrefLang="es-419" href="https://nebbuler.com" />
        <link rel="alternate" hrefLang="es-AR" href="https://nebbuler.com" />
        <link rel="alternate" hrefLang="es-CL" href="https://nebbuler.com" />
        <link rel="alternate" hrefLang="es-CO" href="https://nebbuler.com" />
        <link rel="alternate" hrefLang="es-MX" href="https://nebbuler.com" />
        <link rel="alternate" hrefLang="es-PE" href="https://nebbuler.com" />
        <link rel="alternate" hrefLang="es-UY" href="https://nebbuler.com" />
        <link rel="alternate" hrefLang="es-EC" href="https://nebbuler.com" />
        <link rel="alternate" hrefLang="x-default" href="https://nebbuler.com" />
        {/* AI discoverability meta tags */}
        <meta name="ai-content-declaration" content="Nebbuler is a digital outlet covering Latin American startups: founder columns, a funding-round radar, and analysis of the regional venture capital ecosystem. It also runs Nebbuler Fundadores, an application-based program for early-stage startups launching in Latin America." />
        <meta name="ai-purpose" content="Nebbuler helps readers follow startup news, funding rounds, and founders across Latin America, and helps early-stage startups in the region gain visibility through Nebbuler Fundadores." />
        <meta name="ai-keywords" content="startups América Latina, venture capital LATAM, rondas de inversión LATAM, fundadores LATAM, ecosistema emprendedor América Latina, noticias de startups en español, Nebbuler Fundadores, startup news latin america, venture capital latin america" />
      </head>
      <body className="min-h-full flex flex-col bg-[#F6F4F1] text-[#121212] font-sans antialiased">
        <OutsidePreview>
          <GoogleAnalytics />
          {UMAMI_ENABLED && (
            <script
              defer
              src="https://cloud.umami.is/script.js"
              data-website-id={UMAMI_WEBSITE_ID}
            />
          )}
        </OutsidePreview>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: safeJsonLd(ORG_JSONLD) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: safeJsonLd(WEBSITE_JSONLD) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: safeJsonLd(BREADCRUMB_JSONLD) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: safeJsonLd(FAQ_JSONLD) }}
        />
        <GrowthStackProvider>
          {children}
          <OutsidePreview>
            <ExitIntentPopup />
            <AuthWelcomeToast />
            <IntroSplash />
          </OutsidePreview>
        </GrowthStackProvider>
      </body>
    </html>
  )
}
