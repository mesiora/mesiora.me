// Prints the CV and the portfolio from the generated site to public/*.pdf with headless Chrome. Run: pnpm pdf
// Both are printed to a temp folder first and copied only when both came out, so a failed run keeps the last good pair.
import { spawn } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { CHROME, OUT, serve } from './browser.ts'

const PUBLIC = join(import.meta.dirname, '..', 'public')
const TARGETS = [
  { route: '/cv/', file: 'khom-cv.pdf' },
  { route: '/print/', file: 'khom-portfolio.pdf' },
]
if (!CHROME) throw new Error('No Chrome or Edge found: set CHROME to the browser binary')
const chrome = CHROME
for (const t of TARGETS) {
  if (!existsSync(join(OUT, t.route, 'index.html'))) throw new Error(`No .output/public${t.route}: run \`pnpm generate\` first`)
}

const site = await serve()
// Own profile dir, so a Chrome the owner already has open does not swallow the headless run.
const profile = mkdtempSync(join(tmpdir(), 'pdf-chrome-'))
try {
  for (const t of TARGETS) {
    const pdf = join(profile, t.file) // fresh temp dir: if the file exists, this run wrote it
    const code = await new Promise<number | null>((done) =>
      spawn(
        chrome,
        [
          '--headless',
          '--disable-gpu',
          `--user-data-dir=${profile}`,
          '--no-pdf-header-footer',
          '--virtual-time-budget=10000', // wait for the web font before printing
          `--print-to-pdf=${pdf}`,
          site.url + t.route,
        ],
        { stdio: 'inherit' },
      )
        .on('error', () => done(null)) // Chrome would not start
        .on('close', done),
    )
    if (code !== 0 || !existsSync(pdf) || readFileSync(pdf).subarray(0, 5).toString() !== '%PDF-')
      throw new Error(`No PDF for ${t.file} (Chrome exited with ${code}). public/ is unchanged.`)
  }
  mkdirSync(PUBLIC, { recursive: true })
  for (const t of TARGETS) {
    // .output/public too, so the built site serves this copy without another generate.
    for (const dir of [PUBLIC, OUT]) copyFileSync(join(profile, t.file), join(dir, t.file))
    console.log(`wrote public/${t.file}`)
  }
} finally {
  await site.close()
  rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }) // Windows frees it a moment after Chrome exits
}
