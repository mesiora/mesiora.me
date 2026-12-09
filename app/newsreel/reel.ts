// The newsreel's running order: every shot and when it starts, built from the site's own data, so a new project is
// in the film without touching it. Pure, so tests/newsreel.test.ts reads it without a browser.
type Site = Pick<typeof import('../data/site'), 'contactAds' | 'heroLines' | 'newsreel' | 'profile' | 'projects' | 'sideProjects' | 'stats'>

export type Shot = {
  at: number // seconds from the start
  dur: number
  count?: number // film leader: the number on screen
  plate?: string // a picture in /plates, with the words in a band under it
  over?: string // small line above the head
  head?: { text: string; w?: number }[] // display type; w (the hero's measured width) sets a line full width, like the poster
  body?: string
  foot?: string
  lit?: boolean // a light card: the ad as a newspaper clipping, the bare lamp when the film runs out
}

// The march: "The Washington Post" (Sousa, 1889) played by the United States Marine Band in 1988. Public domain, a
// work of the U.S. government: https://commons.wikimedia.org/wiki/File:Washington_Post.ogg. This is its first 76 s,
// mono, cut to the narrow band of an old optical soundtrack.
export const MARCH = '/newsreel/march.mp3'
// Where its beats fall, in seconds from the start of that file, two to a bar, measured from the recording. A band is
// not a metronome (this one moves between 117 and 118 beats a minute), so the film cuts on these, not on a fixed
// grid. Another recording needs its own list.
export const BEATS = [
  0, 0.53, 1.04, 1.55, 2.06, 2.57, 3.08, 3.58, 4.09, 4.61, 5.12, 5.64, 6.15, 6.67, 7.19, 7.71,
  8.22, 8.73, 9.24, 9.75, 10.25, 10.76, 11.26, 11.75, 12.25, 12.75, 13.25, 13.75, 14.26, 14.77, 15.28, 15.79,
  16.3, 16.82, 17.33, 17.84, 18.35, 18.86, 19.36, 19.87, 20.37, 20.87, 21.37, 21.87, 22.38, 22.89, 23.42, 23.94,
  24.47, 24.99, 25.51, 26.02, 26.53, 27.04, 27.54, 28.04, 28.55, 29.05, 29.56, 30.06, 30.57, 31.08, 31.6, 32.11,
  32.63, 33.15, 33.67, 34.19, 34.7, 35.21, 35.73, 36.23, 36.74, 37.25, 37.75, 38.26, 38.77, 39.29, 39.81, 40.34,
  40.86, 41.38, 41.9, 42.41, 42.92, 43.43, 43.94, 44.45, 44.96, 45.47, 45.98, 46.49, 47, 47.51, 48.03, 48.55,
  49.06, 49.58, 50.09, 50.6, 51.11, 51.62, 52.14, 52.65, 53.17, 53.69, 54.21, 54.73, 55.25, 55.76, 56.28, 56.79,
  57.3, 57.81, 58.32, 58.83, 59.33, 59.84, 60.34, 60.85, 61.37, 61.88, 62.39, 62.91, 63.42, 63.94, 64.46, 64.98,
  65.49, 66.01, 66.52, 67.04, 67.55, 68.06, 68.58, 69.1, 69.62, 70.15, 70.67, 71.19, 71.71, 72.23, 72.75, 73.27,
  73.79, 74.3, 74.82,
]

export function reel(site: Site, date: string) {
  const film = site.newsreel.film
  const shots: Shot[] = []
  let at = 0
  const add = (dur: number, shot: Omit<Shot, 'at' | 'dur'> = {}) => {
    shots.push({ at, dur: Math.round(dur * 100) / 100, ...shot })
    at = Math.round((at + dur) * 100) / 100
  }
  const one = (text: string) => [{ text }]

  for (let n = 5; n >= 1; n--) add(0.8, { count: n })
  // The march comes in with the masthead. From here a shot lasts so many of its beats (past the list, at its last tempo).
  const music = at
  let beat = 0
  const on = (beats: number, shot: Omit<Shot, 'at' | 'dur'>) => {
    beat += beats
    add(music + (BEATS[beat] ?? BEATS.at(-1)! + (beat - BEATS.length + 1) * 0.52) - at, shot)
  }
  // With today's list the first picture arrives with the tune (bar 8, after the band's introduction) and The End
  // with the band's loud return (bar 56). More projects keep every cut on a beat and move only that last meeting.
  on(6, { over: film.edition, head: one(film.masthead), foot: date })
  on(8, { head: site.heroLines })

  on(2, { head: one(film.work) })
  const pictured = site.projects.filter((p) => p.study?.plate)
  for (const p of pictured) on(8, { plate: p.id, over: `${p.role}, ${p.years}`, head: one(p.name), body: p.line })
  on(4, { head: one(film.side) })
  for (const s of site.sideProjects) on(5, { plate: s.plate?.id, over: s.years, head: one(s.name), body: s.line })
  for (const p of site.projects.filter((p) => !pictured.includes(p))) on(3, { over: film.other, head: one(p.name), body: p.line })

  for (const s of site.stats) on(2, { head: one(s.value), body: s.label })
  on(12, {
    lit: true,
    over: site.contactAds[0]!.title,
    head: site.heroLines.slice(1),
    body: site.contactAds.map((a) => a.subject.replaceAll(' ', '\u00a0')).join(' / '), // a line breaks between the three, never inside one
    foot: `${film.reply} ${site.profile.email}`,
  })
  on(4, { head: one(film.end) })
  add(0.5, { lit: true })
  return { shots, length: at, music }
}
