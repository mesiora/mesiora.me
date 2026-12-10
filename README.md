# Khom Puansak, portfolio

Live: https://mesiora-me.vercel.app

The portfolio site, CV and portfolio PDF of Itsarachon "Khom" Puansak, Architect and Lead Web Developer.
A static site: Nuxt 4, Tailwind 4, TypeScript. It ships no analytics and loads nothing from other sites.

## Run it

Node 24.15 or newer in the 24 line (what Nuxt 4.7 asks for) and pnpm 10.

```sh
pnpm install
pnpm dev          # http://localhost:3000
pnpm typecheck    # the app, the scripts and the tests
pnpm test:public  # type check, build, then every check a public checkout can run
```

Three commands are the owner's:

```sh
pnpm test         # test:public plus the privacy gate (needs tests/private-markers.txt, which is not in the repo)
pnpm pdf          # reprint public/khom-cv.pdf and public/khom-portfolio.pdf with headless Chrome
pnpm live         # after a push: is the live site this commit, with every public file?
```

`pnpm pdf` and the browser test look for Chrome or Edge in the usual places. Set `CHROME` to point at another one.

## Where things are

| Path | What it holds |
|---|---|
| `app/data/site.ts` | All copy and facts. The site, the CV, the portfolio PDF and the newsreel read this one file. |
| `app/pages/` | The home page, `/work/<id>` case studies, and `/cv` and `/print`, the two pages the PDFs are printed from. |
| `app/components/` | The dateline, the classified ads, press-proof mode (press G), picture plates, the newsreel. |
| `app/newsreel/reel.ts` | The newsreel's running order, built from `site.ts`, and the measured beats of its march. |
| `server/routes/` | `sitemap.xml` and `robots.txt`, written at build time from the same data. |
| `scripts/` | The PDF printer, the live-site check, and what the printer shares with the browser test. |
| `tests/` | See below. |
| `AGENTS.md` | The rules and the design decisions already made, for people and coding agents working here. |

## The newsreel

The home page offers to play the site as a 1960s newsreel, and the footer has a button for it on every page. It is
not a video. The page draws it from `site.ts`, so a new project joins the film without anyone editing it. The march
is a real band, and a band does not keep a metronome, so `reel.ts` holds the measured time of each beat and every cut
lands on one. The projector noise is made in the browser. None of it loads until someone presses play: about 13 KB
of code, a 532 KB mp3 and the film's nine pictures.

## Checks

`pnpm test` builds the site and then checks the result, not the source:

- every internal link, anchor and picture file exists, and no external link is gone;
- the sitemap lists exactly the pages that may be indexed, and the home page names the commit it was built from;
- both PDFs still say what `site.ts` says, field by field, and fit their page counts;
- pictures carry no metadata, and (owner only) no public file or unpushed commit message holds a private client name;
- the newsreel shows every project once, cuts only on measured beats, and its mp3 is the file those beats were
  measured from;
- in headless Chrome: no page fetches the film before it is asked for; it opens, keeps the page behind it out of
  reach, and gives it back with the keyboard focus in a sensible place.

GitHub Actions runs `pnpm test:public` on every push. Vercel builds and deploys `main`.

## Credits

Type: Archivo (SIL Open Font License). March: "The Washington Post" by John Philip Sousa, played by the United States
Marine Band in 1988, public domain. Illustrations: AI-generated in the style of 1960s press photos, and labelled so
on the site.
