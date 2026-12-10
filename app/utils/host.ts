// The site a URL goes to: "https://outsourcify.net/portfolio/x" -> "outsourcify.net". Auto-imported by Nuxt.
export const host = (url: string) => new URL(url).hostname.replace(/^www\./, '')
