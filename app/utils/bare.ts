// A URL as people read it: "https://war3cal.org/" -> "war3cal.org". Auto-imported by Nuxt.
export const bare = (url: string) => url.replace(/^https?:\/\//, '').replace(/\/$/, '')
