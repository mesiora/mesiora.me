// The newsreel in a real browser: headless Chrome, driven over the DevTools protocol, against the built site.
// Run: pnpm test. Skipped where there is no Chrome (set CHROME to point at one).
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, before, test } from 'node:test'
import { MARCH } from '../app/newsreel/reel.ts'
import { CHROME, OUT, serve } from '../scripts/browser.ts'

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))
const skip = CHROME ? false : 'no Chrome found: set CHROME to a Chromium-based browser'
// The film's own chunk: the one file that mentions a class only the film uses.
const FILM = readdirSync(join(OUT, '_nuxt')).find((f) => f.endsWith('.js') && readFileSync(join(OUT, '_nuxt', f), 'utf8').includes('reel-frame'))

let site: Awaited<ReturnType<typeof serve>>
let chrome: ReturnType<typeof spawn>
let profile: string
let ws: WebSocket
let requested: string[] = []
const waiting = new Map<number, (m: { result?: any }) => void>()
let last = 0
const send = (method: string, params = {}) =>
  new Promise<{ result?: any }>((ok) => {
    waiting.set(++last, ok)
    ws.send(JSON.stringify({ id: last, method, params }))
  })
// Runs an expression in the page, as a click would (sound may start), and returns its value.
async function js<T = unknown>(expression: string): Promise<T> {
  const { result } = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true, userGesture: true })
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description ?? 'the page threw')
  return result.result.value
}
async function until(expression: string, what: string) {
  for (let n = 0; n < 100; n++) {
    if (await js(expression)) return
    await sleep(100)
  }
  assert.fail(`waited 10 s for ${what}`) // generous: a cold Chrome on a shared CI machine is slow to start
}
async function open(path: string) {
  requested = []
  await send('Page.navigate', { url: site.url + path })
  await until(`document.readyState === 'complete' && !!document.querySelector('[data-newsreel]')`, 'the page to load and hydrate')
}
// A real mouse click on the button with this label, so the browser treats what follows as the visitor's doing.
async function click(label: string) {
  const at = `[...document.querySelectorAll('button')].find(b => b.textContent.trim() === ${JSON.stringify(label)})`
  await until(`!!${at}`, `the "${label}" button`)
  const [x, y] = await js<[number, number]>(`(() => { const r = ${at}.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2] })()`)
  for (const type of ['mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 })
}
// A real key press. Enter carries its character: without it the browser does not take the press as activating a button.
async function press(key: 'Tab' | 'Enter' | 'Escape' | 'g') {
  const code = key === 'g' ? 'KeyG' : key
  const windowsVirtualKeyCode = { Tab: 9, Enter: 13, Escape: 27, g: 71 }[key]
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key, code, windowsVirtualKeyCode, ...(key === 'Enter' && { text: '\r' }) })
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key, code, windowsVirtualKeyCode })
}
const focused = () => js<string>(`document.activeElement?.textContent.trim() ?? ''`)

before(async () => {
  if (skip) return
  site = await serve()
  profile = mkdtempSync(join(tmpdir(), 'test-chrome-'))
  // Port 0: Chrome picks a free one and writes it into its profile folder.
  chrome = spawn(CHROME!, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--mute-audio', '--window-size=1280,800', ...(process.env.CI ? ['--no-sandbox'] : []), 'about:blank'], { stdio: 'ignore' })
  const portFile = join(profile, 'DevToolsActivePort')
  for (let n = 0; n < 100 && !existsSync(portFile); n++) await sleep(100)
  const port = readFileSync(portFile, 'utf8').split('\n')[0]
  const pages: { type: string; webSocketDebuggerUrl: string }[] = await (await fetch(`http://127.0.0.1:${port}/json`)).json()
  ws = new WebSocket(pages.find((p) => p.type === 'page')!.webSocketDebuggerUrl)
  await new Promise((ok) => (ws.onopen = ok))
  ws.onmessage = (e) => {
    const m = JSON.parse(String(e.data))
    if (m.method === 'Network.requestWillBeSent') requested.push(m.params.request.url)
    waiting.get(m.id)?.(m)
    waiting.delete(m.id)
  }
  for (const domain of ['Page', 'Runtime', 'Network']) await send(`${domain}.enable`)
})
after(async () => {
  if (chrome) {
    // Chrome is asked to quit by itself, so that its helper processes let go of the profile folder. Killed outright,
    // they keep it locked for a moment on Windows. It is killed only if it does not go.
    const gone = new Promise((ok) => chrome.once('exit', ok))
    if (ws?.readyState === WebSocket.OPEN) void send('Browser.close')
    await Promise.race([gone, sleep(5000)])
    chrome.kill()
  }
  ws?.close()
  await site?.close()
  try {
    if (profile) rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 })
  } catch {} // a folder left in the temp directory is no reason to fail the tests
})

test('a page does not fetch the film or its march until someone plays it', { skip }, async () => {
  assert.ok(FILM, 'no chunk of the build holds the film')
  await open('/')
  await sleep(1000)
  assert.deepEqual(requested.filter((u) => u.includes(FILM!) || u.includes(MARCH)), [])
})

test('the newsreel opens from its card, keeps the page out of reach, and gives it back with the focus', { skip }, async () => {
  // "No thanks" with the mouse: the card goes, and the focus is not left on a button that would start the film.
  await open('/?newsreel')
  await click('No thanks')
  await until(`!document.documentElement.classList.contains('newsreel-card')`, 'the card to go')
  assert.equal(await js(`document.activeElement?.hasAttribute('data-newsreel')`), false, 'a stray Space would now start the film')

  await open('/?newsreel')
  await click('Play the newsreel')
  await until(`!!document.querySelector('.reel-frame .leader b')`, 'the film leader')
  assert.match(await js<string>(`document.querySelector('.reel-frame .leader b').textContent`), /^[1-5]$/)
  assert.equal(await js(`document.querySelector('main').inert`), true, 'the page under the film can still be reached')
  assert.equal(await focused(), 'Skip')
  await sleep(500) // the requests of this click arrive
  assert.ok(requested.some((u) => u.includes(FILM!)) && requested.some((u) => u.includes(MARCH)), 'playing fetched neither the film nor the march')

  await press('g')
  await press('Escape')
  await until(`document.documentElement.classList.contains('newsreel') && !document.querySelector('.stage')`, 'Escape to end the film')
  assert.equal(await js(`document.documentElement.classList.contains('proof')`), false, 'G reached the page under the film')
  assert.equal(await js(`document.querySelector('main').inert`), false)
  assert.equal(await focused(), 'Email me')

  // By keyboard from here: two Tabs to "Back to normal", Enter. Its focus goes to its neighbour, the footer's button.
  await press('Tab')
  await press('Tab')
  assert.equal(await focused(), 'Back to normal')
  await press('Enter')
  await until(`!document.documentElement.classList.contains('newsreel')`, 'the newsreel look to go')
  assert.equal(await js(`document.activeElement?.hasAttribute('data-newsreel')`), true, 'the keyboard focus was dropped instead of going to the footer button')
})

test('?newsreel=0 holds the first frame, silent, and the film runs without Web Audio', { skip }, async () => {
  await open('/?newsreel=0')
  await click('Play the newsreel')
  await until(`document.querySelector('.reel-frame .leader b')?.textContent === '5'`, 'the first frame')
  await sleep(1200)
  assert.equal(await js(`document.querySelector('.reel-frame .leader b').textContent`), '5', 'the held frame moved on')
  assert.equal(await js(`[...document.querySelectorAll('.stage button')].map(b => b.textContent.trim()).join()`), 'Skip', 'a held frame should be silent')

  const { result } = await send('Page.addScriptToEvaluateOnNewDocument', { source: 'delete window.AudioContext' })
  await open('/?newsreel')
  await click('Play the newsreel')
  await until(`document.querySelector('.reel-frame .leader b')?.textContent === '4'`, 'the film to run on without sound')
  await send('Page.removeScriptToEvaluateOnNewDocument', { identifier: result.identifier })
})
