# Tokens

The source of truth is `app/globals.css` (Tailwind v4, CSS-first `@theme`). This file explains it.

## Color

| Token | Dark (default) | Light | Use |
|---|---|---|---|
| `--color-bg` | `#0E1420` | `#EEEFEA` | Page background |
| `--color-panel` | `#151C2C` | `#E4E6DF` | Panels, chips, buttons, number cells |
| `--color-panel-2` | `#1B2438` | `#D9DBD3` | Hover fill, spec cells, tooltips, nested surfaces |
| `--color-text` | `#E8E6DE` | `#171A22` | Headings and primary text |
| `--color-dim` | `#8D96AA` | `#4C5364` | Running text, labels, descriptions, the links in the header |
| `--color-faint` | `#838DA1` | `#585F6E` | Tags, small notes, the footer |
| `--color-cyan` | `#6FE3C9` | `#0A6A5B` | Links, data, passed companies |
| `--color-amber` | `#FFB300` | `#865108` | Status, the human review step, IDs in the decision log, focus outline |
| `--color-mark` | `#52D3B6` | `#0F8F79` | Filled shapes in charts: passed |
| `--color-mark-off` | `#46526C` | `#B4B8B2` | Filled shapes in charts: did not pass |
| `--color-amber-mark` | `#FFB300` | `#B87400` | Filled shapes in charts: my review |
| `--color-plate` | `#29354E` | `#ECEEE5` | The soft edge behind names printed on a plate of a 3D model |
| `--color-line` | text at 10% | text at 10% | Section rules, rows inside panels, the background grid |
| `--color-line-strong` | text at 18% | text at 18% | Panel borders, cell separators |

Contrast notes: the reference page used `#5E6779` / `#767E8F` for faint text and `#B8730A` / `#0E7C6B` for light-mode amber and cyan. Those fail 4.5:1 for small text, so the values above are the same hues moved just far enough to pass on `bg`, `panel` and `panel-2` (dark faint was `#7C869B` until phase 7, when an axe sweep found it at 4.23:1 on `panel-2` under the spec labels). Check any new pairing before using it.

Mark colors are for shapes, never for text. Color-blind readers can tell the three apart in both palettes (checked with the validator of the `dataviz` skill). `--color-mark-off` is quiet on purpose, 2.4:1 against the page in dark and 1.7:1 in light, so the number or name it stands for is always written next to it. The 3D scenes use the same three hues (`lib/three/palettes.ts`).

Older token names (`--color-paper`, `--color-ink`, `--color-ink-85`, `--color-ink-55`, `--color-ink-25`, `--color-ink-12`, `--color-marker`, `--color-overprint`) are aliases onto this palette, kept for the diagrams and the unit chart. New code uses the names above.

The palette switches in two places that must stay in sync: `@media (prefers-color-scheme: light)` for `:root:not([data-theme="dark"])`, and `:root[data-theme="light"]` (set by `components/ThemeToggle`).

## Type

Loaded in `app/layout.tsx` with `next/font/google` (self-hosted at build time):

| Family | Variable | Weights | Role |
|---|---|---|---|
| Space Grotesk | `--font-display` | 500, 600, 700 | Headings, numbers, the nav mark |
| IBM Plex Sans | `--font-sans` | 400, 500, 600 | Running text (body default) |
| IBM Plex Mono | `--font-mono` | 400, 500 | On rebuilt pages only IDs and code. On the others also labels, tags, chips and buttons |

| Class | Spec |
|---|---|
| **Rebuilt pages** | |
| `.type-display` | Space Grotesk 600, `clamp(2.3rem, 1rem + 3.7vw, 4.1rem)`, line-height 1.04, -0.03em, balanced. The headline of the page. A verb and its adverb stay on one line |
| `.type-chapter` | Space Grotesk 600, `clamp(1.75rem, 1.15rem + 1.9vw, 2.75rem)`. The title of a section |
| `.type-entry` | Space Grotesk 600, `clamp(1.4rem, 1.15rem + 0.8vw, 1.9rem)`. The title of an entry. The lead project gets 2.25rem from 1180px on, where it stands beside its model |
| Running text | Plex Sans 1.0625 to 1.1875rem, `--color-dim`. Labels and small notes 0.9375rem |
| `.fact b` | Space Grotesk 600, `clamp(1.375rem, 1.2rem + 0.6vw, 1.625rem)`, `--color-text`. Smaller than the title of its entry |
| **The others** | |
| `.type-h1` | Space Grotesk 700, `clamp(2rem, 6vw, 3.35rem)`. The title of the page |
| `.sec-title`, `.type-h2` | Space Grotesk 600, 1.5rem |
| `.type-h3` | Space Grotesk 600, 1.12rem, balanced |
| `.thesis`, `.lead` | Plex Sans 1.04 to 1.08rem, `--color-dim` |
| `.type-meta` | Plex Mono 0.78rem, `--color-dim` |
| `.sec-tag`, `.spec-label`, `.eyebrow` | Plex Mono 0.72 to 0.78rem, 0.08em tracking, uppercased by CSS |
| `.role-line` | Plex Mono, cyan |

Body text is 1rem with line-height 1.55. Paragraph width: `.measure` (64ch) or the component's own `max-width` (56 to 66ch).

## Layout

| Token | Value |
|---|---|
| Content width | `.shell`: 920px max, `--page-margin` 28px (20px under 400px). The header, the footer and the rebuilt pages add `.shell-wide`: 1240px (ADR P-18) |
| Sections | `.chapter`: 64 to 110px above, no line, no box; its title stands 32 to 56px over the content |
| Columns | 56px between them. The home page uses halves and quarters of the wide shell |
| Case study | From 1080px the list of parts (208px) stands beside the text (968px at full width). In the text everything stands on two lines: `--label` (labels, subheads, IDs, first table column) and `--axis` (what they belong to, 32px further), which is the second of four columns. Under 640px of text width both fall under each other. `--measure` (50ch, about 70 characters) limits running text. All in `components/CaseStudy/case.css` |
| First screen | `app/home.css`. From 1100px words and model stand side by side and fill the window, up to 820px |
| Radius | `--radius` 3px everywhere; 50% only for round marks |
| Header | Sticky, `--nav-height` 57px (81px under 480px, where the links take a second row), `--nav-bg` (bg at 86%) with 10px backdrop blur, 1px bottom line. What a link jumps to lands below it (`scroll-margin-top`) |

## Components (classes in `globals.css`)

| Pattern | Classes |
|---|---|
| Background | `.bg-grid` (fixed 64px grid, masked to fade down) and `body::before` (ambient light) |
| Nav | `.topnav`, `.nav-inner`, `.nav-mark`, `.nav-links` (current page filled cyan), `.theme-toggle` |
| First screen of the home page | `components/Hero`, in `app/home.css`: `.home-hero`, `.home-role`, `.home-promise`, `.home-actions`, `.home-status` (amber text without a box: my availability), `.home-place`, `.home-sieve` (how tall the model gets) |
| Section | `.chapter` with a `.type-chapter` |
| A number with its source | `components/Fact` (`.fact`): number, label, and a tooltip with the source on hover or focus |
| Work | `components/Work`: `.work-lead` (words in the first of four columns, the workflow across the other three), `.work-pairs` with `.work-entry` (the parts of two entries stand on the same lines), `.work-head`, `.work-facts`, `.work-link` |
| Tools, rules, about, contact | `components/Tools` (the grid from `charts/`), `components/Rules` (`.rules`), `components/About` (`.about`, beside the timeline), `components/Contact` (`.contact`) |
| Section head, pages not rebuilt | `.sec-head`, `.sec-title`, `.sec-tag`; under 480px the tag always sits on its own line below the title, so a font swap cannot move it |
| Head of the 404 page | `.hero`, `.eyebrow` + `.dot` |
| Panels | `.panel` |
| Cell grids | `.cells` + `.cell`, with `.spec-label` for a label in a cell |
| Walkthrough | `app/work/[slug]/walkthrough/walkthrough.css`: `.walkthrough`, `.hero-video`. The player is `components/mdx/Video.tsx` with `video.css` |
| Buttons | `.button`, `.button-primary` (cyan fill, one per group), `.button-row`. In `.shell-wide` a button is 48px tall, in the text face, and has no fill unless it is the primary one |
| Footer | `.foot-note` |
| Tooltips | `[data-tip-host]` + `.tip` (CSS only; Escape handled by `components/TooltipDismiss`) |
| Case study | In `components/CaseStudy/case.css`: `.case` (the page), `.case-cover`, `.case-bar` with `.case-times` (the three depths, radio inputs), `.case-list` (the parts), `.case-part`, `.case-full` (the full text), `.case-numbers`, `.case-brief`, `.case-map` (model and steps), `.case-stories`, `.case-gallery`, `.case-zoom` (the large picture), `.case-pairs` (a label and its text), `.case-table` (`<Rows>`, with `data-room`), `.case-links` (the buttons at the end) |
| Drawings | In `components/diagrams/diagrams.css`: `.dg-steps` with `.dg-st` (a flow), `.dg-lanes` (several flows under each other), `.dg-layers` with `.dg-core` (layers), `.dg-shared` (what the steps share), `.draw` (the SVG drawings) |
| Decisions | `.decision` (details/summary panel; a row on a hairline in a rebuilt case study), `.decision-id` (amber mono), `.decision-title` (cyan mono), `.decision-content` |
| Decision log | In `components/DecisionLog/decision-log.css`: `.decision-tools` (search and filters), `.tool-input`, `.seg` + `.seg-option` (radio inputs drawn as chips, the chosen one filled cyan like the current nav link), `.decision-group`, `.decision-list` (a `.cells` panel of `.decision-row` rows), `.decision-status` (amber status tag on a superseded row), `[data-current]` (the row a link pointed at), `.decision-empty` |
| CV | `.cv-section` (label column and rows), `.cv-entry`, `.cv-entry-head`, `.cv-period`, `.cv-meta`, `.cv-points`, `.cv-stack`, `.cv-rows`; print rules in `app/cv/cv.css` |
| 3D models | In `components/Model/model.css`: `.model` (the box, `[data-live]` once the live model shows), `.model-still`, `.model-label` with `data-place`, `.model-leads` (lines), `.model-note`, `.model-button`. See `models.md` |
| Charts | In `components/charts/charts.css`: `.units`, `.unit-rows`, `.unit-key`, `.dots`, `.bars`, `.tool-grid`, `.timeline` |

## Motion

| Element | Motion |
|---|---|
| Ambient light | 22 s drift, alternate |
| Dot on the 404 page | 3.2 s pulse |
| Buttons, links in the header | 1px lift on hover, 0.15 to 0.2 s |
| Press | Buttons, link buttons, nav links, filter chips and the theme toggle scale to 0.98 while held |
| Page switch | `.page-enter` (from `app/template.tsx`): 0.28 s fade and 6px rise each time a route opens. Not on the first page of a visit: there it only held the headline back (ADR P-17) |
| Palette switch | 0.28 s cross-fade of the whole page (View Transitions, where supported); the icon that appears fades in from 0.8 scale over the same 0.28 s |
| Copy e-mail | `.label-swap`: the two labels cross-fade in place; `.copy-button[data-copied]` takes a cyan outline for two seconds. No pop |
| 3D model | Fades in over its still in 0.4 s, plays once when 30% of it is on screen, under 5 s, then rests. A mouse tilts it by a few degrees. See `models.md` |

`prefers-reduced-motion: reduce` turns all of it off, including the ambient light.
