// The newsreel: its running order without a browser, and what the built site loads for it. Run: pnpm test.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import * as site from '../app/data/site.ts'
import { BEATS, MARCH, reel } from '../app/newsreel/reel.ts'

const ROOT = join(import.meta.dirname, '..')
const OUT = join(ROOT, '.output', 'public')
const { shots, length, music } = reel(site, 'Wednesday, 9 December 2026')

test('the film shows every project and side project once and runs about a minute', () => {
  const heads = shots.map((s) => s.head?.map((l) => l.text).join(' '))
  for (const { name } of [...site.projects, ...site.sideProjects]) assert.equal(heads.filter((h) => h === name).length, 1, name)
  assert.ok(length >= 55 && length <= 75, `the film runs ${length} s; the offer card promises a minute`)
  let at = 0
  for (const s of shots) {
    assert.ok(Math.abs(s.at - at) < 0.011, `a gap or an overlap at ${s.at} s`)
    assert.ok(s.dur > 0)
    at = s.at + s.dur
  }
  assert.ok(Math.abs(at - length) < 0.011)
  assert.equal(shots.find((s) => s.at === music)?.head?.[0]?.text, site.newsreel.film.masthead)
})

test('once the march is in, every cut falls on one of its measured beats', () => {
  // Also fails when the film outgrows the list: then the march has run out, or needs a longer cut and more beats.
  const beats = new Set(BEATS.map((b) => Math.round((music + b) * 100)))
  assert.deepEqual(shots.filter((s) => s.at >= music && !beats.has(Math.round(s.at * 100))).map((s) => s.at), [])
  assert.ok(BEATS.every((b, i) => i === 0 || (b - BEATS[i - 1]! > 0.45 && b - BEATS[i - 1]! < 0.58)), 'beats are about half a second apart')
})

test('the march is a small bare mp3: no tags that could carry a name', () => {
  const mp3 = readFileSync(join(ROOT, 'public', MARCH))
  // The beat list in reel.ts was measured from exactly this file. Another cut or another recording: measure it again.
  assert.equal(createHash('sha256').update(mp3).digest('hex'), 'bd079bd95158c5d0d9b9389a56543ddf3877f4ba9903cbdb2aabe6bcfa036776', 'the march changed: its beats need measuring again')
  assert.ok(mp3.length < 700_000, `${mp3.length} bytes`)
  assert.equal(mp3[0], 0xff, 'starts with an ID3 tag, not with sound')
  assert.notEqual(mp3.subarray(-128, -125).toString('latin1'), 'TAG', 'ends with an ID3v1 tag')
})

test('every picture in the film exists in the sizes the film asks for', () => {
  const wanted = shots.flatMap((s) => (s.plate ? ['-768.avif', '-1152.avif', '-768.webp', '-1152.webp'].map((x) => `plates/${s.plate}${x}`) : []))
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
