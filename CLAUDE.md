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
| Phase-by-phase plan | `docs/BUILD_PLAN.md`; the phases in progress (17 to 22, redesign) in `docs/REDESIGN_PLAN_2026-12.md` |
| Why the stack is what it is | `docs/ADR.md` |

## Stack

- Next.js 16 (App Router, TypeScript strict, React Server Components, every route statically generated)
- Tailwind CSS v4 (CSS-first config: tokens live in `app/globals.css` under `@theme`)
- `three` (pinned to 0.187.0) only in `lib/three/`, for 3D models of real data (ADR P-16). Pages use `<Model>` from `components/Model/`; its loader fetches three.js after the page
- MDX for case studies via `@next/mdx`
- Fonts via `next/font/google`: Space Grotesk (headings, numbers), IBM Plex Sans (text), IBM Plex Mono (labels, navigation, buttons). No other families (ADR P-10).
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
```

## Content: single source of truth

- All facts live in `content/`: `profile.json`, `experience.json`, `projects.json`, `skills.json`, `decisions.json`, `claims.md`, and `content/case-studies/*.mdx`.
- Pages render from these files. Never hard-code a fact, number, date, name or link in a component.
- Never invent or round a number. Every number shown must exist in `content/claims.md` with its source and date. If a number is missing, leave a visible `TODO` and tell Mohamed.
- If `content/` contradicts anything else (an old CV, the old site, your memory), `content/` wins.

## Hard rules

1. No em dashes (the character U+2014) anywhere: copy, alt text, metadata, comments. Use commas, colons, periods or parentheses.
2. Never publish: phone number, home address, client names from the Wavess internship, names or LinkedIn URLs of prospects or their founders, outreach draft text addressed to a real person, screenshots with third-party company data. The only allowed prospect company name is "Twenty", and only in the search-ambiguity story.
3. Images from the PFE report in `docs/reference/` are references for redrawing. Never copy them into `public/`.
4. Accessibility floor: semantic landmarks, one `h1` per page, visible keyboard focus, color contrast AA (4.5:1 body, 3:1 large text), every interactive element reachable by keyboard, `prefers-reduced-motion` fully respected, text alternatives for every diagram.
5. Performance budget per route: LCP under 2.0 s on a mid-range phone, CLS under 0.05, and under 20 KB gzip of the site's own JS on top of the framework (ADR P-17). The 3D file is counted apart: at most 170 KB gzip, fetched after the page has loaded and only near a model, never part of a first load. A model must not block LCP: the server sends its still picture with the labels in place.
6. Copy is sentence case in the source; mono tags and kickers may be uppercased by CSS only. No "→" appended to links, no emoji.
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
  parts/page.dev.tsx    every model and chart on one page, /parts (development only)
components/             one folder per component
  Model/                3D models: figures (data and labels), stills, loader
  charts/               unit rows, dot plot, bars, tool grid, timeline
  CaseStudy/            the case study page: cover, reading depth, parts, stages, stories, pictures
  Opening/              stands after the first screen of a long page, so that is painted first (ADR P-19)
  diagrams/, mdx/       drawings, and what a case study can use in its MDX
content/                facts (see above); workflows/ is written by scripts/extract-workflow.mjs
lib/content.ts          typed loaders for content/*.json
lib/three/              the 3D stage and the shapes; the only place that imports three
scripts/                check-content, extract-workflow, render-stills
public/                 cv.pdf, og images, redacted screenshots only
docs/                   brief, plan, ADRs, references (not deployed content)
```

## Working style

- Before writing code for a page, state the plan in 5 to 10 lines: sections, components, data used, motion (if any). Then build.
- Work one page at a time. After each page: `npm run build`, then `visual-qa`, then `design-critic`. Fix before moving on.
- Prefer deleting a decorative element over adding one.
- When unsure about a fact, ask. When unsure about a design choice, pick the quieter option and note it.
- Commit after each passing page with a plain message (`Add decisions page`). Do not push unless asked.
