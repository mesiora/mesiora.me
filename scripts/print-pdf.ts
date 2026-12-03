// Prints the CV and the portfolio from the generated site to public/*.pdf with headless Chrome. Run: pnpm pdf
// Each PDF is printed to a temp file first, so a failed run keeps the last good copy.
import { spawn } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import { extname, join } from 'node:path'

const OUT = join(import.meta.dirname, '..', '.output', 'public')
const PUBLIC = join(import.meta.dirname, '..', 'public')
const TARGETS = [
  { route: '/cv/', file: 'khom-cv.pdf' },
  { route: '/print/', file: 'khom-portfolio.pdf' },
]
const CHROME =
  process.env.CHROME ??
  [
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome',
  ].find(existsSync)
if (!CHROME) throw new Error('No Chrome or Edge found: set CHROME to the browser binary')
for (const t of TARGETS) {
  if (!existsSync(join(OUT, t.route, 'index.html'))) throw new Error(`No .output/public${t.route}: run \`pnpm generate\` first`)
}

const TYPES: Record<string, string> = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.woff2': 'font/woff2',
}

// Local static server for the generated files; Chrome needs http so the absolute /_nuxt paths resolve.
const server = createServer(async (req, res) => {
  const path = decodeURI(new URL(req.url ?? '/', 'http://local').pathname)
  for (const file of [join(OUT, path), join(OUT, path, 'index.html')]) {
    try {
      const body = await readFile(file)
      res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' })
      return res.end(body)
    } catch {} // a directory or a missing file: try the next candidate
  }
  res.writeHead(404).end()
})
await new Promise<void>((ok) => server.listen(0, '127.0.0.1', ok))
const { port } = server.address() as AddressInfo

mkdirSync(PUBLIC, { recursive: true })
// Own profile dir, so a Chrome the owner already has open does not swallow the headless run.
const profile = mkdtempSync(join(tmpdir(), 'pdf-chrome-'))
const failed: string[] = []
for (const t of TARGETS) {
  const pdf = join(profile, t.file) // fresh temp dir: if the file exists, this run wrote it
  const code = await new Promise<number | null>((done) =>
    spawn(
      CHROME,
      [
        '--headless',
        '--disable-gpu',
        `--user-data-dir=${profile}`,
        '--no-pdf-header-footer',
        '--virtual-time-budget=10000', // wait for the web font before printing
        `--print-to-pdf=${pdf}`,
        `http://127.0.0.1:${port}${t.route}`,
      ],
      { stdio: 'inherit' },
    ).on('close', done),
  )
  if (code !== 0 || !existsSync(pdf) || readFileSync(pdf).subarray(0, 5).toString() !== '%PDF-') {
    failed.push(`${t.file} (Chrome exited with ${code})`)
    continue
  }
  // .output/public too, so the built site serves this copy without another generate.
  for (const dir of [PUBLIC, OUT]) copyFileSync(pdf, join(dir, t.file))
  console.log(`wrote public/${t.file}`)
}
server.close()
rmSync(profile, { recursive: true, force: true })
if (failed.length) throw new Error(`No PDF written for: ${failed.join(', ')}`)
