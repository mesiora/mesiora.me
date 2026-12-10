# Agent guide: Khom's portfolio

The portfolio site, CV PDF and portfolio PDF of Itsarachon "Khom" Puansak. Their job: get him interviews (remote
Lead/Architect, Thai senior or lead roles) and freelance clients. Nuxt 4 static site (`app/`), Tailwind 4. Live at
https://mesiora-me.vercel.app; Vercel runs `pnpm generate` on every push to `main` of the public GitHub repo.

## Commands

| Command | Does |
|---|---|
| `pnpm dev` | local site at http://localhost:3000 |
| `pnpm typecheck` | type-checks the app, the scripts and the tests |
| `pnpm pdf` | rebuilds `public/khom-cv.pdf` and `public/khom-portfolio.pdf` from `/cv` and `/print` |
| `pnpm test` | type-checks, generates, then checks links, privacy, pictures, the newsreel (also in a real browser) and both PDFs against the data |
| `pnpm test:public` | the same without the three privacy tests: what a public checkout and GitHub Actions can run |
| `pnpm live` | after a push: checks the live site serves this commit and every public file |

## Where things are

- All copy: `app/data/site.ts`. The site, the CV and the portfolio PDF all read it.
- Facts: `../career-data/` (private, outside this repo). Its `projects.md` says what may go public.
- `tests/private-markers.txt` (gitignored): private names the tests keep out of every public file. Never copy,
  print or commit it.
- The newsreel: `app/components/Newsreel.client.vue` (the card that offers it, the stage, the look that stays) and
  `NewsreelShow.vue` (the film, loaded only on the click). `app/newsreel/reel.ts` builds the running order from
  `site.ts` and holds the measured beats of the march, `public/newsreel/march.mp3`; a new project joins the film by
  itself, and `pnpm test` says so if the film outgrows a minute or its march.

## Rules

- Every tracked file is public. Nothing from career-data that is marked private goes in.
- No invented facts or numbers. If it is unclear whether Khom built something himself or his team did, ask him.
- Run `pnpm pdf` after any change to the data, then `pnpm test`; commit only when all of it passes. GitHub Actions
  repeats the public checks on every push (`.github/workflows/checks.yml`).
- Work on `main`. Commit your finished work; push only when Khom says so, then run `pnpm live`.
- Taste, money and publishing are Khom's calls.

## Decided already (do not re-propose without new evidence)

- Newspaper / poster look: Archivo condensed caps, paper #e6e8eb, black ink, one lilac #c8c0ff, hairline rules.
- The hero is the full-width name poster. Do not shrink it.
- No abstract art and no animated type: both were tried and rejected. Motion uses transform or opacity only.
- Gimmicks that stay: the Bangkok dateline, three classified ads in the footer (remote, Thailand, freelance),
  press-proof mode (G key or the footer Proof button) and the newsreel (the "Bored?" card, the footer Newsreel button
  or `?newsreel`): a one-minute 1960s film of the site cut to its march, then a newsreel look on the page until
  "Back to normal". In it the type only cuts from card to card; the print (grain, weave, pans over the photos) moves.
- A 3D game mode was built and rejected in December 2026; the newsreel replaced it. Do not bring 3D back.
- Each case study has a retro 1960s press-photo illustration, AI-generated and credited as such, under the
  role / years / stack row.
- Only the PDF links open in a new tab.

## How-to guides

Step-by-step guides live next to this repo, in `../.claude/skills/` (plain markdown, any agent can read them):

- `portfolio-update/SKILL.md`: change profile content (new job, project, numbers, skills) and keep the PDFs in step.
- `portfolio-audit/SKILL.md`: run the three-auditor review and act on it.
- `portfolio-plate/SKILL.md`: make or replace a case-study illustration.
