import { SITE, UPDATED } from '../data/site'
// Every page file becomes a URL, so a new page can never be forgotten.
export const GET = () => {
  const paths = Object.keys(import.meta.glob('./**/*.astro'))
    .map((f) => f.slice(1).replace(/(index)?\.astro$/, '').replace(/([^/])$/, '$1/'))
    .filter((p) => p !== '/404/').sort((a, b) => a.length - b.length || a.localeCompare(b))
  const urls = paths.map((p) => `  <url><loc>${SITE}${p}</loc><lastmod>${UPDATED}</lastmod></url>`).join('\n')
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`, { headers: { 'Content-Type': 'application/xml' } })
}
