// Checks the generated site in .output/public. Run: pnpm test (generates first).
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { test } from 'node:test'
import { extractText, getDocumentProxy } from 'unpdf'
import { cvCopy, profile, projects, sideProjects, siteUrl } from '../app/data/site.ts'
import { bare } from '../app/utils/bare.ts'

const OUT = join(import.meta.dirname, '..', '.output', 'public')
// Private client names and rate markers, one regex per line. Gitignored: the repo is public, the markers are not.
const MARKERS = join(import.meta.dirname, 'private-markers.txt')
assert.ok(existsSync(MARKERS), 'no tests/private-markers.txt: privacy checks cannot run (restore it, never commit it)')
const PRIVATE = new RegExp(readFileSync(MARKERS, 'utf8').split(/\r?\n/).filter(Boolean).join('|'), 'i')

assert.ok(existsSync(OUT), 'no .output/public: run `pnpm generate` first')
const files = readdirSync(OUT, { recursive: true, withFileTypes: true })
  .filter((f) => f.isFile())
  .map((f) => join(f.parentPath, f.name))
const pages = files.filter((f) => f.endsWith('.html'))

// shortcut: regex over attributes, fine for Vue's escaped output; use an HTML parser if pages get hand-written HTML.
// Absolute links to this site (canonical, og:url, og:image) are checked against the build, so they pass before a deploy.
// srcset holds a comma-separated list of "url width" pairs: every url in it must exist too.
const links = (html: string) =>
  [
    ...[...html.matchAll(/\s(?:href|src|content)="([^"]*)"/g)].map((m) => m[1]!),
    ...[...html.matchAll(/\ssrcset="([^"]*)"/g)].flatMap((m) => m[1]!.split(',').map((c) => c.trim().split(/\s+/)[0]!)),
  ].map((u) => u.replace(siteUrl, '') || '/')

test('every internal link points at a page, file or anchor that exists', () => {
  const broken: string[] = []
  for (const page of pages) {
    const html = readFileSync(page, 'utf8')
    for (const href of links(html)) {
      if (href.startsWith('#')) {
        if (href.length > 1 && !html.includes(` id="${href.slice(1)}"`)) broken.push(`${page}: ${href}`)
      } else if (href.startsWith('/') && !href.startsWith('//')) {
        const path = decodeURI(href.split(/[?#]/)[0]!)
        const target = [join(OUT, path), join(OUT, path, 'index.html')].find((f) => statSync(f, { throwIfNoEntry: false })?.isFile())
        const id = href.split('#')[1]
        if (!target) broken.push(`${page}: ${href}`)
        else if (id && !readFileSync(target, 'utf8').includes(` id="${id}"`)) broken.push(`${page}: ${href} (no such id)`)
      }
    }
  }
  assert.deepEqual(broken, [])
})

test('no external link returns 404', async (t) => {
  const urls = [...new Set(pages.flatMap((p) => links(readFileSync(p, 'utf8'))).filter((h) => /^https?:\/\//.test(h)))]
  const results = await Promise.all(
    urls.map(async (url) => {
      try {
        const res = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(15_000) })
        return { url, status: res.status }
      } catch (e) {
        return { url, error: String(e) }
      }
    }),
  )
  const offline = results.filter((r) => 'error' in r)
  if (offline.length === urls.length) return t.skip('offline: no external link could be reached')
  // 403/429 mean the site blocks scripts, not that the page is gone.
  assert.deepEqual(results.filter((r) => r.status === 404 || r.status === 410), [])
  for (const r of offline) t.diagnostic(`unreachable: ${r.url} (${r.error})`)
})

// PDFs are compressed: the PDF tests below check their extracted text instead.
const BINARY = /\.(woff2?|png|jpe?g|webp|avif|ico|pdf|mp3)$/

test('built files hold no private client names or rate', () => {
  const leaks = files.filter((f) => !BINARY.test(f) && PRIVATE.test(readFileSync(f, 'utf8')))
  assert.deepEqual(leaks, [])
})

// Chunk names of a WebP (RIFF), PNG or AVIF file, read from the file structure: scanning compressed bytes for text
// gives false alarms.
function chunks(buf: Buffer): string[] {
  const out: string[] = []
  if (buf.toString('latin1', 0, 4) === 'RIFF') {
    for (let i = 12, n; i + 8 <= buf.length; i += 8 + n + (n & 1)) {
      n = buf.readUInt32LE(i + 4)
      out.push(buf.toString('latin1', i, i + 4))
    }
  } else if (buf.readUInt32BE(0) === 0x89504e47) {
    for (let i = 8; i + 8 <= buf.length; i += 12 + buf.readUInt32BE(i)) out.push(buf.toString('latin1', i + 4, i + 8))
  } else if (buf.toString('latin1', 4, 8) === 'ftyp') {
    // AVIF keeps EXIF and XMP as items typed 'Exif' and 'mime' in its meta box; pixels sit in mdat, so meta is safe to scan.
    for (let i = 0, n; i + 8 <= buf.length; i += n) {
      n = buf.readUInt32BE(i)
      const type = buf.toString('latin1', i + 4, i + 8)
      out.push(type)
      if (type === 'meta') out.push(...['Exif', 'mime'].filter((t) => buf.subarray(i, i + n).includes(t)))
      if (n < 8) break // shortcut: size 0 (to end) or 1 (64-bit) only appear on a last mdat, which needs no reading
    }
  }
  return out
}

test('pictures carry no metadata and no private name in their file name', () => {
  const pictures = files.filter((f) => /\.(png|webp|avif)$/.test(f))
  assert.ok(pictures.length > 0)
  // EXIF, XMP and PNG text chunks can hold a camera owner, a prompt or a client name.
  const bad = pictures.filter(
    (f) => PRIVATE.test(relative(OUT, f)) || chunks(readFileSync(f)).some((c) => /^(EXIF|XMP |tEXt|iTXt|zTXt|eXIf|Exif|mime)$/.test(c)),
  )
  assert.deepEqual(bad, [])
})

test('files git would push hold no private client names or rate', () => {
  const root = join(import.meta.dirname, '..')
  const tracked = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], { cwd: root, encoding: 'utf8' })
    .split('\n')
    .filter((f) => f && !BINARY.test(f) && existsSync(join(root, f)))
  assert.deepEqual(tracked.filter((f) => PRIVATE.test(readFileSync(join(root, f), 'utf8'))), [])
})

async function readPdf(file: string) {
  const pdf = await getDocumentProxy(new Uint8Array(readFileSync(join(OUT, file))))
  const { totalPages, text } = await extractText(pdf, { mergePages: true })
  // Rejoin words hyphen-broken at a line end ("tailor- made"); display type prints uppercase, so compare upper-cased.
  const flat = text.replace(/-\s+/g, '-').replace(/\s+/g, ' ')
  const missing = (must: string[]) => must.filter((s) => !flat.toUpperCase().includes(s.toUpperCase()))
  return { totalPages, flat, missing }
}

test('the CV PDF is extractable text, two pages at most, current with the site data', async () => {
  const { totalPages, flat, missing } = await readPdf('khom-cv.pdf')
  assert.ok(totalPages <= 2, `CV is ${totalPages} pages`)
  const must = [
    ...[profile.name, profile.email, bare(siteUrl), bare(profile.linkedin), 'Summary', 'Experience', 'Skills', 'Education', cvCopy.job.title, cvCopy.job.years],
    ...[cvCopy.summary, cvCopy.earlier, ...cvCopy.duties],
    ...projects.flatMap((p) => [p.name, `${p.role}, ${p.years}`, ...p.cv]),
    ...cvCopy.skills.map((s) => s.items),
    ...sideProjects.filter((s) => s.onCv).flatMap((s) => [s.name, s.line]),
  ]
  assert.deepEqual(missing(must), [], 'missing from the CV PDF: run `pnpm pdf` to reprint it')
  assert.doesNotMatch(flat, PRIVATE)
})

test('the portfolio PDF has one page per sheet, is current with the site data and private-clean', async () => {
  const { totalPages, flat, missing } = await readPdf('khom-portfolio.pdf')
  const studies = projects.filter((p) => p.study)
  // cover, about, one per case study, more work, contact. One more page means a sheet overflowed.
  assert.equal(totalPages, 4 + studies.length, 'a sheet overflowed onto a second page, or a sheet was added')
  const must = [
    ...[profile.email, bare(siteUrl), bare(profile.linkedin), profile.title, profile.pitch],
    ...studies.flatMap((p) => [p.name, p.study!.job, ...p.study!.notes.map((n) => n.text)]),
    ...projects.filter((p) => !p.study).flatMap((p) => [p.name, p.line]),
    ...sideProjects.flatMap((s) => [s.name, s.line]),
  ]
  assert.deepEqual(missing(must), [], 'missing from the portfolio PDF: run `pnpm pdf` to reprint it')
  assert.doesNotMatch(flat, PRIVATE)
})
