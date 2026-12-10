// /robots.txt: everything may be crawled, and here is the list of pages. Prerendered (nuxt.config.ts).
import { siteUrl } from '../../app/data/site'

export default defineEventHandler((event) => {
  setHeader(event, 'content-type', 'text/plain; charset=utf-8')
  return `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`
})
