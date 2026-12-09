// The newsreel: its running order without a browser, and what the built site loads for it. Run: pnpm test.
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import * as site from '../app/data/site.ts'
import { reel } from '../app/newsreel/reel.ts'

const ROOT = join(import.meta.dirname, '..')
const OUT = join(ROOT, '.output', 'public')
const { shots, length, music } = reel(site, 'Wednesday, 9 December 2026')

test('the film shows every project and side project once and runs about a minute', () => {
  const heads = shots.map((s) => s.head?.map((l) => l.text).join(' '))
  for (const { name } of [...site.projects, ...site.sideProjects]) assert.equal(heads.filter((h) => h === name).length, 1, name)
  assert.ok(length >= 55 && length <= 65, `the film runs ${length} s; the offer card promises 60`)
  let at = 0
  for (const s of shots) {
    assert.equal(s.at, at)
    assert.ok(s.dur > 0)
    at = Math.round((at + s.dur) * 10) / 10
  }
  assert.equal(at, length)
  assert.equal(shots.find((s) => s.at === music)?.head?.[0]?.text, site.newsreel.film.masthead)
})

test('every picture in the film exists in the sizes the film asks for', () => {
  const wanted = shots.flatMap((s) => (s.plate ? ['-768.avif', '-1152.avif', '-1152.webp'].map((x) => `plates/${s.plate}${x}`) : []))
  assert.ok(wanted.length > 0)
  assert.deepEqual(wanted.filter((f) => !existsSync(join(ROOT, 'public', f))), [])
})

test('no page loads the film or its march before someone asks for it', () => {
  // 'reel-frame' is a class only the film (components/NewsreelShow.vue) uses.
  const film = readdirSync(join(OUT, '_nuxt')).filter((f) => f.endsWith('.js') && readFileSync(join(OUT, '_nuxt', f), 'utf8').includes('reel-frame'))
  assert.equal(film.length, 1, 'the film should be one chunk of its own')
  const pages = readdirSync(OUT, { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.html'))
  assert.ok(pages.length > 0)
  assert.deepEqual(pages.filter((p) => /reel-frame|march\.mp3/.test(readFileSync(join(OUT, p), 'utf8')) || readFileSync(join(OUT, p), 'utf8').includes(film[0]!)), [])
})
