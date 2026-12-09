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

export function reel(site: Site, date: string) {
  const film = site.newsreel.film
  const shots: Shot[] = []
  let at = 0
  const add = (dur: number, shot: Omit<Shot, 'at' | 'dur'> = {}) => {
    shots.push({ at, dur, ...shot })
    at = Math.round((at + dur) * 10) / 10
  }
  const one = (text: string) => [{ text }]

  for (let n = 5; n >= 1; n--) add(0.8, { count: n })
  const music = at // the march comes in with the masthead
  add(3, { over: film.edition, head: one(film.masthead), foot: date })
  add(4, { head: site.heroLines })

  add(1.5, { head: one(film.work) })
  const pictured = site.projects.filter((p) => p.study?.plate)
  for (const p of pictured) add(4, { plate: p.id, over: `${p.role}, ${p.years}`, head: one(p.name), body: p.line })
  add(1.5, { head: one(film.side) })
  for (const s of site.sideProjects) add(2.5, { plate: s.plate?.id, over: s.years, head: one(s.name), body: s.line })
  for (const p of site.projects.filter((p) => !pictured.includes(p))) add(1.6, { over: film.other, head: one(p.name), body: p.line })

  for (const s of site.stats) add(0.9, { head: one(s.value), body: s.label })
  add(5, {
    lit: true,
    over: site.contactAds[0]!.title,
    head: site.heroLines.slice(1),
    body: site.contactAds.map((a) => a.subject.replaceAll(' ', '\u00a0')).join(' / '), // a line breaks between the three, never inside one
    foot: `${film.reply} ${site.profile.email}`,
  })
  add(2, { head: one(film.end) })
  add(0.5, { lit: true })
  return { shots, length: at, music }
}
