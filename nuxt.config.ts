import { execSync } from 'node:child_process'
import tailwindcss from '@tailwindcss/vite'

// The commit this build is made from: Vercel says it, a local build asks git. The server writes it into every page
// (app.vue), and `pnpm live` compares it with the checkout, so an older deploy cannot pass for this one.
const revision = process.env.VERCEL_GIT_COMMIT_SHA || git()
function git() {
  try {
    return execSync('git rev-parse HEAD', { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim()
  } catch {
    return '' // built outside a git checkout
  }
}

export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  devtools: { enabled: false },
  css: ['~/assets/css/main.css'],
  vite: { plugins: [tailwindcss()] },
  runtimeConfig: { revision }, // private: the server's side only, never in the browser's bundle
  // `pnpm typecheck` reads the scripts and the tests too, not only the app.
  typescript: { nodeTsConfig: { include: ['../scripts/**/*.ts', '../tests/**/*.ts'] } },
  nitro: {
    // /cv and /print are not linked from any page, so the crawler would skip them; the two text files have no page.
    prerender: { routes: ['/cv', '/print', '/sitemap.xml', '/robots.txt'] },
  },
  // Sent by the host with every response (Vercel reads them from the build). The site needs no camera, microphone or
  // location, sits in nobody's frame and posts no forms. Scripts and styles are not restricted here: Nuxt inlines its
  // start-up data, which a script policy would have to hash at every build.
  routeRules: {
    '/**': {
      headers: {
        'X-Content-Type-Options': 'nosniff',
        'X-Frame-Options': 'DENY',
        'Referrer-Policy': 'strict-origin-when-cross-origin',
        'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
        'Content-Security-Policy': "frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'",
      },
    },
  },
  app: {
    head: {
      htmlAttrs: { lang: 'en' },
      // The SVG for browsers that take one; favicon.ico in public/ answers the rest, and the last is the iOS home screen.
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
      ],
    },
  },
})
