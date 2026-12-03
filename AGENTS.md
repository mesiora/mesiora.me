# Agent guide: Khom's portfolio

The portfolio site, CV PDF and portfolio PDF of Itsarachon "Khom" Puansak. Their job: get him interviews (remote
Lead/Architect, Thai senior or lead roles) and freelance clients. Nuxt 4 static site (`app/`), Tailwind 4. Live at
https://mesiora-me.vercel.app; Vercel runs `pnpm generate` on every push to `main` of the public GitHub repo.

## Commands

| Command | Does |
|---|---|
| `pnpm dev` | local site at http://localhost:3000 |
| `pnpm pdf` | rebuilds `public/khom-cv.pdf` and `public/khom-portfolio.pdf` from `/cv` and `/print` |
| `pnpm test` | generates, then checks links, privacy, pictures and that both PDFs match the data |
| `pnpm live` | after a push: checks the live site serves this build and every public file |

## Where things are

- All copy: `app/data/site.ts`. The site, the CV and the portfolio PDF all read it.
- Facts: `../career-data/` (private, outside this repo). Its `projects.md` says what may go public.
- `tests/private-markers.txt` (gitignored): private names the tests keep out of every public file. Never copy,
  print or commit it.

## Rules

- Every tracked file is public. Nothing from career-data that is marked private goes in.
- No invented facts or numbers. If it is unclear whether Khom built something himself or his team did, ask him.
- Run `pnpm pdf` after any change to the data, then `pnpm test`; commit only when all of it passes.
- Work on `main`. Commit your finished work; push only when Khom says so, then run `pnpm live`.
- Taste, money and publishing are Khom's calls.

## Decided already (do not re-propose without new evidence)

- Newspaper / poster look: Archivo condensed caps, paper #e6e8eb, black ink, one lilac #c8c0ff, hairline rules.
- The hero is the full-width name poster. Do not shrink it.
- No abstract art and no animated type: both were tried and rejected. Motion uses transform or opacity only.
- Gimmicks that stay: the Bangkok dateline, three classified ads in the footer (remote, Thailand, freelance), and
  press-proof mode (G key or the footer Proof button).
- Each case study has a retro 1960s press-photo illustration, AI-generated and credited as such, under the
  role / years / stack row.
- Only the PDF links open in a new tab.

## How-to guides

Step-by-step guides live next to this repo, in `../.claude/skills/` (plain markdown, any agent can read them):

- `portfolio-update/SKILL.md`: change profile content (new job, project, numbers, skills) and keep the PDFs in step.
- `portfolio-audit/SKILL.md`: run the three-auditor review and act on it.
- `portfolio-plate/SKILL.md`: make or replace a case-study illustration.
