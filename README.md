# Khom Puansak, portfolio

Live: https://mesiora-me.vercel.app

Portfolio site, CV and portfolio PDF of Itsarachon "Khom" Puansak, Architect and Lead Web Developer.
Nuxt 4 static site, Tailwind 4, Archivo. All copy lives in `app/data/site.ts`.

```sh
pnpm install
pnpm dev     # http://localhost:3000
pnpm pdf     # reprint public/khom-cv.pdf and public/khom-portfolio.pdf with headless Chrome
pnpm test    # build, then check links, PDFs and privacy (needs the local tests/private-markers.txt)
```
