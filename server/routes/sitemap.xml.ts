// /sitemap.xml: the pages a search engine should list, from the same data as the pages themselves.
// /cv and /print are left out: they are the PDFs' source pages and say noindex. Prerendered (nuxt.config.ts).
import { projects, siteUrl } from '../../app/data/site'

export default defineEventHandler((event) => {
  setHeader(event, 'content-type', 'application/xml; charset=utf-8')
  const paths = ['/', ...projects.filter((p) => p.study).map((p) => `/work/${p.id}`)]
  const urls = paths.map((p) => `  <url><loc>${siteUrl}${p}</loc></url>`).join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
})
