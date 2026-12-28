# mohamedlandolsi.tech

Personal portfolio for Mohamed Landolsi, GTM automation and integration engineer. Replaces an old BA-oriented HTML site on the same domain. Hosted on Vercel.

The site has one job: a hiring manager or a founder lands, understands in 10 seconds what Mohamed builds, and can verify it in 5 minutes (case studies, decisions, repo, Loom).

## Read before working

| When | Read |
|---|---|
| Any UI, layout, styling or motion work | Invoke the `design-system` skill. Do not style from memory. |
| Writing or editing any visible text | Invoke the `content-guard` skill. |
| Building or editing a case study page | Invoke the `case-study` skill. |
| After building or changing a page | Invoke the `visual-qa` skill, then ask the `design-critic` subagent for a review. |
| Deploying | Run `/ship` (manual only). |
| Product scope and page specs | `docs/BRIEF.md` |
| Phase-by-phase plan | `docs/BUILD_PLAN.md`; the phases in progress (21 to 26, the cinematic look) in `docs/CINEMATIC_PLAN_2026-12.md` |
| Why the stack is what it is | `docs/ADR.md` |

## Stack

- Next.js 16 (App Router, TypeScript strict, React Server Components, every route statically generated)
- Tailwind CSS v4 (CSS-first config: tokens live in `app/globals.css` under `@theme`)
- `three` (pinned to 0.187.0) only in `lib/three/`, for 3D models of real data (ADR P-16). Pages use `<Model>` from `components/Model/`; its loader fetches three.js after the page
- Rendered pictures and clips of the same models from our own renderer in `scripts/film/` (ADR P-21). Pages use `<Film>` from `components/Film/`. One scene follows the scroll position, `<Fall>` from `components/Fall/` (ADR P-26). The rendered files are committed, because the build server has no graphics card
- MDX for case studies via `@next/mdx`
- Fonts via `next/font/google`: Geist (everything that is read) and Geist Mono (IDs and code). No other families (ADR P-20).
- OG images via `next/og`
- npm. No other package manager.

Not allowed without an ADR entry in `docs/ADR.md`: UI kits (shadcn/ui, MUI, Chakra, DaisyUI), icon packs, animation libraries, 3D libraries other than `three`, CSS-in-JS, a CMS, a database, a contact form backend, client-side data fetching.

## Commands

```bash
npm run dev        # http://localhost:3000
npm run build      # must pass with zero errors and zero type errors
npm run lint
npm run check:content   # validates content/ and scans for banned characters and claims
npm run stills     # draws the still pictures of the 3D models again (needs npm run dev in another terminal)
npm run film       # renders the pictures and clips that are outdated (needs a graphics card, Chrome or Edge, and ffmpeg)
```

## Content: single source of truth

- All facts live in `content/`: `profile.json`, `experience.json`, `projects.json`, `skills.json`, `decisions.json`, `scorecard.json` (the 53 rows of the prediction scorecard), `claims.md`, and `content/case-studies/*.mdx`.
- Pages render from these files. Never hard-code a fact, number, date, name or link in a component.
- Never invent or round a number. Every number shown must exist in `content/claims.md` with its source and date. If a number is missing, leave a visible `TODO` and tell Mohamed.
- If `content/` contradicts anything else (an old CV, the old site, your memory), `content/` wins.

## Hard rules

1. No em dashes (the character U+2014) anywhere: copy, alt text, metadata, comments. Use commas, colons, periods or parentheses.
2. Never publish: phone number, home address, client names from the Wavess internship, names or LinkedIn URLs of prospects or their founders, outreach draft text addressed to a real person, screenshots with third-party company data. The only allowed prospect company name is "Twenty", and only in the search-ambiguity story.
3. Images from the PFE report in `docs/reference/` are references for redrawing. Never copy them into `public/`.
4. Accessibility floor: semantic landmarks, one `h1` per page, visible keyboard focus, color contrast AA (4.5:1 body, 3:1 large text), every interactive element reachable by keyboard, `prefers-reduced-motion` fully respected, text alternatives for every diagram.
5. Performance budget per route: LCP under 2.0 s on a mid-range phone, CLS under 0.05, and under 20 KB gzip of the site's own JS on top of the framework (ADR P-17). The 3D file is counted apart: at most 170 KB gzip, fetched after the page has loaded and only near a model, never part of a first load. Rendered pictures (ADR P-22): the still of a first screen at most 45 KB, on a phone 25 KB. At most one clip on a page, 1.2 MB, on a phone 0.5 MB, requested after the page has loaded, never under reduced motion or with Save-Data. The fall in the GTM Engine case study: 4 MB, on a phone 2 MB, requested only when the reader is less than one screen away, under the same two conditions. Neither a model nor a clip may block LCP: the server sends the still picture with the labels in place.
6. Copy is sentence case, in the source and on the screen: nothing is set in capitals, also not by CSS. No "→" appended to links, no emoji.
7. Keep components small and server-first. A component is a client component only if it needs state or motion.

## Project layout (target)

```text
app/
  layout.tsx            fonts, metadata, skip link, header, footer
  page.tsx              home
  work/[slug]/page.tsx  case studies (MDX)
  decisions/page.tsx    decision log
  cv/page.tsx           print-friendly CV
  not-found.tsx
  globals.css           @theme tokens from the design-system skill
  parts/page.dev.tsx    every picture, model, chart and drawing on one page, /parts (development only)
components/             one folder per component
  Film/                 rendered pictures with their labels; pictures/ is written by npm run film
  Model/                3D models: figures (data and labels), stills, loader
  charts/               unit rows, dot plot, bars, tool grid, timeline
  CaseStudy/            the case study page: cover, reading depth, parts, stages, stories, pictures
  Filters/              chips, search field and links to a row, for the decision log and the list of predictions
  Fall/                 the one scene that follows the scroll position, in the GTM Engine case study
  Lines/                a short note, broken after a sentence
  Opening/              stands after the first screen of a long page, so that is painted first (ADR P-19)
  Scorecard/            the charts and the list of the prediction scorecard
  ProjectPicture/       ties a project's model on the home page to its cover, so that one grows into the other
  diagrams/, mdx/       drawings, and what a case study can use in its MDX
content/                facts (see above); workflows/ is written by scripts/extract-workflow.mjs
lib/content.ts          typed loaders for content/*.json (lib/scorecard.ts for the predictions)
lib/three/              the 3D stage and the shapes; the only place in the site that imports three
scripts/                check-content, extract-workflow, render-stills, browser (opens Chrome without a window)
  film/                 the renderer: the list of films, their shots, the two looks
public/                 film/ (clips, and the pictures of the fall), video/ (the walkthrough), screenshots/ (redacted only)
docs/                   brief, plan, ADRs, references (not deployed content)
```

## Working style

- Before writing code for a page, state the plan in 5 to 10 lines: sections, components, data used, motion (if any). Then build.
- Work one page at a time. After each page: `npm run build`, then `visual-qa`, then `design-critic`. Fix before moving on.
- Prefer deleting a decorative element over adding one.
- When unsure about a fact, ask. When unsure about a design choice, pick the quieter option and note it.
- Commit after each passing page with a plain message (`Add decisions page`). Do not push unless asked.
