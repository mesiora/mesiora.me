// Checks the live site serves the current site.ts and every file in public/. Run after a push: pnpm live
// Vercel needs a minute or two to deploy, so a failing check is retried every 30 s for up to five minutes.
import { readdirSync } from 'node:fs'
import { join, relative } from 'node:path'
import { profile, projects, siteUrl } from '../app/data/site.ts'

const PUBLIC = join(import.meta.dirname, '..', 'public')
const files = readdirSync(PUBLIC, { recursive: true, withFileTypes: true })
  .filter((f) => f.isFile())
  .map((f) => '/' + relative(PUBLIC, join(f.parentPath, f.name)).replaceAll('\\', '/'))
const routes = ['/', '/cv/', '/print/', ...projects.filter((p) => p.study).map((p) => `/work/${p.id}`)]
// Text the live home page holds only if it was built from this site.ts.
const expected = [profile.pitch, ...projects.map((p) => p.name)]
const unescape = (html: string) => html.replaceAll('&amp;', '&').replaceAll('&#39;', "'").replaceAll('&quot;', '"')

async function problems() {
  const bad: string[] = []
  for (const path of [...routes, ...files]) {
    const res = await fetch(siteUrl + path, { method: 'HEAD' })
    if (!res.ok) bad.push(`${res.status} ${path}`)
  }
  const home = unescape(await (await fetch(siteUrl + '/')).text())
  for (const text of expected) if (!home.includes(text)) bad.push(`live home page lacks: ${text.slice(0, 60)}`)
  return bad
}

for (let attempt = 1; attempt <= 10; attempt++) {
  const bad = await problems()
  if (!bad.length) {
    console.log(`live site OK: ${routes.length} pages and ${files.length} public files at ${siteUrl}`)
    process.exit(0)
  }
  console.log(`attempt ${attempt}: ${bad.length} problem(s)\n  ${bad.join('\n  ')}`)
  if (attempt < 10) await new Promise((r) => setTimeout(r, 30_000))
}
process.exit(1)
