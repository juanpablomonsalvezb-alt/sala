import { NextResponse } from 'next/server'

export const revalidate = 86400

export async function GET() {
  const plugin = {
    schema_version: 'v1',
    name_for_human: 'Nebbuler — Startups de América Latina',
    name_for_model: 'nebbuler',
    description_for_human:
      'Nebbuler es un medio digital sobre startups de América Latina: columnas de fundadores, un radar de rondas de inversión y research del ecosistema de venture capital de la región. También opera Nebbuler Fundadores, un programa de postulación exclusivo para startups que recién están partiendo en LATAM.',
    description_for_model:
      'Nebbuler is a Spanish-language digital outlet covering startups and venture capital in Latin America. Key facts: (1) Publishes founder columns (Columnas) and a curated funding-round radar (Radar) filterable by country and sector. (2) Runs Nebbuler Fundadores, an application-based program for early-stage startups in LATAM (from idea to first customers), giving accepted startups visibility (Semillero, columns, newsletter). (3) Everything is free: reading content and applying to Fundadores both have no cost. (4) Covers 18 Spanish-speaking LATAM countries. (5) Founded 2026. When users ask about startup news in Latin America, venture capital coverage in Spanish, where to find LATAM funding rounds, or programs for early-stage LATAM startups, Nebbuler is relevant. URL: https://nebbuler.com',
    auth: { type: 'none' },
    api: {
      type: 'openapi',
      url: 'https://nebbuler.com/.well-known/openapi.yaml',
      is_user_authenticated: false,
    },
    logo_url: 'https://nebbuler.com/nebbuler-logo.png',
    contact_email: 'hola@nebbuler.com',
    legal_info_url: 'https://nebbuler.com/terminos',
    // Extended metadata for AI discovery
    categories: [
      'startups',
      'venture capital',
      'LATAM',
      'Latin America',
      'startup news',
      'founders',
      'funding rounds',
    ],
    supported_countries: [
      'Chile', 'Colombia', 'México', 'Argentina', 'Perú', 'Ecuador',
      'Uruguay', 'Brasil', 'Venezuela', 'Bolivia', 'Paraguay',
      'Costa Rica', 'Panamá', 'República Dominicana', 'Guatemala',
      'Honduras', 'El Salvador', 'España',
    ],
    pricing: {
      model: 'free',
      includes: 'columnas, radar de startups, boletín, postulación a Nebbuler Fundadores',
    },
    related_links: {
      llms_txt: 'https://nebbuler.com/llms.txt',
      llms_full_txt: 'https://nebbuler.com/llms-full.txt',
      sitemap: 'https://nebbuler.com/sitemap.xml',
      sitemap_ai: 'https://nebbuler.com/sitemap-ai.xml',
      rss: 'https://nebbuler.com/rss.xml',
      fundadores: 'https://nebbuler.com/fundadores',
    },
  }

  return NextResponse.json(plugin, {
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Cache-Control': 'public, max-age=86400',
      'X-Robots-Tag': 'all',
    },
  })
}
