// Checks the live site serves this commit, the current site.ts and every file in public/. Run after a push: pnpm live
// Vercel needs a minute or two to deploy, so a failing check is retried every 30 s for up to five minutes.
import { execFileSync } from 'node:child_process'
import { readdirSync } from 'node:fs'
import { join, relative } from 'node:path'
import { profile, projects, siteUrl } from '../app/data/site.ts'

const ROOT = join(import.meta.dirname, '..')
const PUBLIC = join(ROOT, 'public')
const files = readdirSync(PUBLIC, { recursive: true, withFileTypes: true })
  .filter((f) => f.isFile())
  .map((f) => '/' + relative(PUBLIC, join(f.parentPath, f.name)).replaceAll('\\', '/'))
const routes = ['/', '/cv/', '/print/', ...projects.filter((p) => p.study).map((p) => `/work/${p.id}`)]
// Text the live home page holds only if it was built from this site.ts.
const expected = [profile.pitch, ...projects.map((p) => p.name)]
const unescape = (html: string) => html.replaceAll('&amp;', '&').replaceAll('&#39;', "'").replaceAll('&quot;', '"')
// The build writes its commit into every page (nuxt.config.ts), so an older deploy cannot pass for this one.
const commit = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).trim()

async function problems() {
  const bad: string[] = []
  // A request that fails or hangs is a problem of this attempt, not the end of the check.
  const get = (path: string, method: 'GET' | 'HEAD') =>
    fetch(siteUrl + path, { method, signal: AbortSignal.timeout(15_000) }).catch((e) => void bad.push(`${path}: ${e.message}`))
  for (const path of [...routes, ...files]) {
    const res = await get(path, 'HEAD')
    if (!res) continue
    if (!res.ok) bad.push(`${res.status} ${path}`)
    // A missing file can come back as the 404 page with status 200 on some hosts: a PDF or a picture must not be HTML.
    else if (files.includes(path) && res.headers.get('content-type')?.startsWith('text/html')) bad.push(`${path} is served as HTML`)
  }
  const home = unescape((await (await get('/', 'GET'))?.text()) ?? '')
  const live = home.match(/<meta name="revision" content="([^"]*)"/)?.[1]
  if (live !== commit) bad.push(`live build is ${live?.slice(0, 7) || 'unmarked'}, this checkout is ${commit.slice(0, 7)}`)
  for (const text of expected) if (!home.includes(text)) bad.push(`live home page lacks: ${text.slice(0, 60)}`)
  return bad
}

for (let attempt = 1; attempt <= 10; attempt++) {
  const bad = await problems()
  if (!bad.length) {
    console.log(`live site OK: commit ${commit.slice(0, 7)}, ${routes.length} pages and ${files.length} public files at ${siteUrl}`)
    process.exit(0)
  }
  console.log(`attempt ${attempt}: ${bad.length} problem(s)\n  ${bad.join('\n  ')}`)
  if (attempt < 10) await new Promise((r) => setTimeout(r, 30_000))
}
process.exit(1)
