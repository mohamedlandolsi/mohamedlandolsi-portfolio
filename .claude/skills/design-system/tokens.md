# Tokens

The source of truth is `app/globals.css` (Tailwind v4, CSS-first `@theme`). This file explains it.

## Color

| Token | Dark | Light | Use |
|---|---|---|---|
| `--color-bg` | `#040608` | `#d3cfca` | The page |
| `--color-panel` | `#0b0f13` | `#dedbd6` | What opens or holds input: decisions, the search field, the list of parts, a screenshot at full size. Also the boxes in a drawing |
| `--color-panel-2` | `#141a20` | `#c7c2bc` | Tooltips, code, the row a link pointed at, the ground under a screenshot |
| `--color-text` | `#eff4f7` | `#13181c` | Headings, running text, links, labels on pictures, the main button, marks that only count |
| `--color-dim` | `#a9b5bf` | `#454c52` | Quieter text: labels, descriptions, the links in the header |
| `--color-faint` | `#8b97a2` | `#4a5157` | Small notes |
| `--color-pass` | `#93f4da` | `#054b38` | Text that says something passed. Also the main button under the pointer |
| `--color-human` | `#ffc463` | `#573600` | The person: my review. Also the reader's own marks: the focus outline and selected text |
| `--color-mark` | `#93f4da` | `#0a6b52` | Shapes in charts and drawings: passed a check |
| `--color-mark-off` | `#5a6671` | `#8d877f` | Shapes: did not pass, or the lesser of two |
| `--color-human-mark` | `#ffc463` | `#9a6200` | Shapes: my step |
| `--color-plate` | `#232b33` | `#dcd8d2` | The soft edge behind names printed on a plate of a live 3D model |
| `--color-line` | white at 13% | text at 20% | Hairlines between rows and parts |
| `--color-line-strong` | white at 28% | text at 42% | The edge of a panel, a field or a button |

Both grounds come from the rendered pictures, so a picture and the page around it belong together. The light one is stone, not paper: its accents had to become very dark.

On the ground lies one quiet pattern (ADR P-25): thin lines in the shape of the plates that the models stand on, with a few plates faintly filled. It comes and goes down the page, on the right and then on the left, so that most of it stays plain. On a phone, where its lines run behind text, they are a little fainter. It does not move and has no color and no light of its own. There is one drawing for each palette, `app/ground-dark.svg` and `app/ground-light.svg`, on `body::before`. `--ground-from` says where it starts: a page whose first screen is a picture sets it to `100svh`, because the picture ends in the plain color. It is left out on paper, in a high contrast theme and for readers who ask for more contrast.

Contrast of every text color (4.5 is the floor):

| | On the page | On a panel | On `panel-2` |
|---|---|---|---|
| Dark: text, dim, faint | 18.3, 9.7, 6.8 | 17.4, 9.2, 6.5 | 15.8, 8.4, 5.9 |
| Dark: pass, human | 15.6, 12.9 | 14.8, 12.2 | 13.5, 11.1 |
| Light: text, dim, faint | 11.5, 5.6, 5.2 | 12.9, 6.3, 5.8 | 10.1, 4.9, 4.6 |
| Light: pass, human | 6.5, 7.0 | 7.3, 7.9 | 5.7, 6.1 |

At the strongest spot of the pattern the faintest text still has 4.55:1 in both palettes, so its lines and plates must not get stronger.

Check any new pairing before using it. Text on a picture is measured on the picture, on its worst spot, and while a clip runs. It takes the full text color, because the quiet one is too weak on shadows and glow. The quiet color is possible only where a fade has taken the picture back to the ground, as behind the words of a cover in the dark palette.

Mark colors are for shapes, never for text. `--color-mark-off` is quiet on purpose (3.5:1 against the page in dark, 2.3:1 in light), so the number or name it stands for is always written next to it. The live 3D scenes take the same hues (`lib/three/palettes.ts`), the rendered ones have their own materials (`scripts/film/looks.mjs`).

The palette follows the system until the toggle in the header chooses one for the visit (`components/ThemeToggle`, `data-theme` on `<html>`). The light values stand twice and must stay the same: in `@media (prefers-color-scheme: light)` for `:root:not([data-theme="dark"])`, and in `:root[data-theme="light"]`. Print has a block of its own.

## Type

Geist (`--font-sans`) and Geist Mono (`--font-mono`), loaded in `app/layout.tsx` with `next/font/google` as variable fonts, latin only, not preloaded (ADR P-11). Until they are there, text stands in Arial with adjusted sizes.

| Class | Spec | For |
|---|---|---|
| `.type-display` | 440, `clamp(2.5rem, 1.4rem + 4vw, 4.75rem)`, line height 1, -0.045em | The headline of a page |
| `.type-chapter` | 440, `clamp(2rem, 1.4rem + 2.6vw, 3.75rem)`, line height 1, -0.045em. In a case study up to 2.625rem | The title of a part, always a good step smaller than the headline of its page |
| `.cover-title` | 440, `--size`: from 1000px `clamp(3.5rem, min(7.2cqw, 13.4cqh), 7.5rem)`, below that `clamp(2.6rem, 12.6vw, 5rem)`. Line height 0.92, -0.055em. 104px in a window of 1440 by 900, at most 120px | The title on the cover of a rebuilt case study |
| `.type-entry` | 460, `clamp(1.5rem, 1.3rem + 0.7vw, 1.875rem)`, -0.035em | The title of an entry |
| `.type-number` | 420, `clamp(2.5rem, 1.6rem + 2.7vw, 4.125rem)`, -0.055em | A number that stands on its own |
| `.case-numbers b` under a `.cover` | 400, `clamp(2.25rem, 1.1rem + 4.6cqw, 4.125rem)`, -0.06em. In a row of five `clamp(2rem, 5.2cqw, 3.5rem)`, so that "3 of 59" keeps to one line | The rows of numbers in a rebuilt case study. They are the picture of their part, so they are larger than its title |
| `.fall-step b` | 380, `clamp(7rem, min(23cqw, 44cqh), 23rem)`, -0.06em. The words "My review" are smaller | The one number that the fall shows at a time |
| `.fact b` | 460, `clamp(1.25rem, 1.1rem + 0.5vw, 1.5rem)`, -0.03em | A number that belongs to an entry, a step smaller than its title |
| `.sec-title` | 440, `clamp(1.75rem, 1.5rem + 1vw, 2.375rem)`, -0.04em | The title of a group in the decision log and the CV |
| body | 400, 1.0625rem, line height 1.55, -0.006em | Running text |
| `.thesis` | 1.1875rem, `--color-dim`, at most 60ch | The sentence under a headline |
| `.type-meta`, `.spec-label`, `.sec-tag` | 0.9375rem, `--color-dim` | What stands beside something: a date, a label, a count |
| `code`, `.decision-id` | Geist Mono, 0.8125rem for an ID | IDs and code only |

Weight 500 is the strongest one in running text and labels (550 for the name in the header, the entries of the CV and `strong`). There is no bold.

## Layout

| Token | Value |
|---|---|
| Content width | `.shell`: 864px for pages that are only read. With `.shell-wide`: 1360px, for the header, the footer, the home page and the case studies |
| `--page-margin` | `clamp(20px, 5vw, 72px)` |
| Sections | `.chapter`: 72 to 136px above, no line, no box. Its title stands 32 to 60px over the content |
| `--radius-panel` | 12px: panels, fields, tooltips, screenshots, pictures in a figure |
| `--radius` | 3px: bars and squares in charts |
| Buttons, filter chips | Fully round |
| Header | `--nav-height` 84px, 64px under 760px. No line, no ground. It scrolls away |
| Case study | From 1080px the list of parts (208px) stands beside the text. In the text everything stands on two lines: `--label` (labels, subheads, IDs, first table column) and `--axis` (what they belong to), which is the second of four columns. Under 640px of text width both fall under each other. `--measure` (50ch) limits running text. The bar with the reading depth and the list of parts stay in view while the page scrolls. All in `components/CaseStudy/case.css` |
| First screen of the home page | `app/home.css`. From 1000px the film fills the screen and stands on its lower edge, and the words stand in its dark (or shaded) half. Below that: words, film, its note, both buttons, then the rest. On a phone the film goes from edge to edge, on a tablet it is narrower and its sides fade out, so that the rejected companies stay in the picture. `--size` is the headline, `--film` the height of the picture. It has to show headline, run, labels and both buttons without scrolling |
| Cover of a rebuilt case study | `components/CaseStudy/cover.css`. From 1000px the picture fills the screen down to the bar with the reading depth, and title, sentence, note and four facts stand on its lower left. Below that the picture is the upper 43% of the screen, from edge to edge, and the words follow. The sentence is at most 27em wide at every size. `--lid` is the fade under the header, `--solid` how far the ground goes behind the words |
| The fall | `components/Fall/fall.css`. From edge to edge, also over the list of the parts, 440svh high while it runs. In a window that is higher than wide the words stand at the top |
| Work on the home page | `components/Work/work.css`. From 1000px the first model is wider than the text, with its words in the corner its plates leave free, and numbers and link on four columns. The others stand in rows of two, all of one size, on shared lines. On a phone the words come before the model |

## Components (classes in `globals.css`)

| Pattern | Classes |
|---|---|
| Header | `.topnav`, `.nav-inner`, `.nav-mark` (the name), `.nav-links` (the current page in the color of the text, with a line), `.theme-toggle` (moon in the dark mode, sun in the light one) |
| Menu on phones | `.menu-button`, `.menu`, `.menu-top`. A popover over the whole screen (`components/Header/Menu.tsx`): the browser opens it, closes it with Escape and tells screen readers. Its first line is the line of the header once more: the name, the toggle, and the button that closes it, each where it was |
| Footer | `.foot`: name and year, and the four links once more |
| Buttons | `.button` (a line around it), `.button-primary` (filled with the color of the text, green under the pointer, one per group), `.button-row`. 52px tall, 26px at the sides, on a phone 21px so that two stand side by side. The small one on a model or chart is `.model-button`, 40px |
| Links | Inside a sentence a link gets its line by itself. On its own it takes `.link`. Under the pointer the line gets stronger, without a color |
| Section | `.chapter` with a `.type-chapter` |
| Title of a group | `.sec-head`, `.sec-title`, `.sec-tag` (its count). Under 480px the count always sits on its own line, so a font swap cannot move it |
| Top of a page that is only read | `.hero` with `.type-display`, `.role-line`, `.thesis`, `.eyebrow` |
| Panel, cells | `.panel`, `.cells` + `.cell` with `.spec-label` |
| A number with its source | `components/Fact` (`.fact`). In a sentence `components/mdx/Metric` (`.metric-inline`, a dotted line) |
| Tooltips | `[data-tip-host]` + `.tip` (CSS only; Escape handled by `components/TooltipDismiss`) |
| Rendered picture with labels | `components/Film` (`.film`, `.film-picture`, `.film-labels` with `.film-label`, which has `data-tone` and `data-below`). With a clip: `.film-clip` and `.film-button` ("Pause film", "Play film"). See `models.md` |
| First screen of the home page | `components/Hero`, in `app/home.css` |
| Work | `components/Work`: `.work-lead`, `.work-pairs` with `.work-entry`, `.work-head`, `.work-facts`, `.work-more`. One link per project, and its reach is the whole entry |
| Tools, rules, about, contact | `components/Tools` (the grid from `charts/`), `components/Rules`, `components/About` (beside the timeline), `components/Contact` |
| Cover of a rebuilt case study | `components/CaseStudy/Cover.tsx`, in `cover.css`: `.cover`, `.cover-picture`, `.cover-words` with `.cover-title`, `.cover-text`, `.cover-note` (what the picture is made of) and `.cover-facts` |
| The fall | `components/Fall`: `.fall`, `.fall-stage`, `.fall-steps` with `.fall-step` (`data-tone`, and `data-now` for the one that shows), `.fall-skip` |
| A sentence per line | `components/Lines`: breaks a short note after a sentence where it does not fit on one line |
| Case study | In `components/CaseStudy/case.css`: `.case` (the page), `.case-cover` (the older cover, until phase 24), `.case-bar` with `.case-times` (the three depths, radio inputs; the chosen one has a grey ground and a line), `.case-list` (the parts), `.case-part`, `.case-full` (the full text), `.case-numbers`, `.case-brief`, `.case-map` (model and steps), `.case-stories`, `.case-gallery`, `.case-zoom` (the large picture), `.case-pairs` (a label and its text), `.case-table` (`<Rows>`, with `data-room`), `.case-links` (the buttons at the end) |
| Drawings | In `components/diagrams/diagrams.css`: `.dg-steps` with `.dg-st` (a flow) and `.dg-checks` (what one step does after the other), `.dg-lanes` (several flows under each other), `.dg-layers` with `.dg-core` (layers), `.dg-shared` (what the steps share) |
| A decision | `.decision` (details/summary panel; a row on a hairline in a case study), `.decision-id`, `.decision-title`, `.decision-content` |
| Search and filters | In `components/Filters/filters.css`: `.tool-input`, `.tool-select` (a list too long for chips), `.seg` + `.seg-option` (radio inputs drawn as chips, the chosen one like the chosen reading depth) |
| Link previews | `lib/og.tsx`, for the `opengraph-image.tsx` of every page. Always the dark palette. Name and kind of page on top, title and text on the lower left, and on the right the picture the page opens with. Decision log and CV have the ground alone. No address: every app prints it next to the card |
| Decision log | In `components/DecisionLog/decision-log.css`: `.decision-tools` (the place of search and filters), `.decision-group`, `.decision-list` (rows in one panel), `.decision-status` (the word "Superseded" in the quiet grey, no tag), `[data-current]` (the row a link pointed at), `.decision-empty` |
| CV | `.cv-section` (label column and rows), `.cv-entry`, `.cv-entry-head`, `.cv-period`, `.cv-meta`, `.cv-points`, `.cv-stack`, `.cv-rows`; print rules in `app/cv/cv.css` |
| Walkthrough | `app/work/[slug]/walkthrough/walkthrough.css`: `.walkthrough`, `.hero-video`. The player is `components/mdx/Video.tsx` with `video.css` |
| Live 3D models | In `components/Model/model.css`: `.model` (the box, `[data-live]` once the live model shows), `.model-still`, `.model-label` with `data-place`, `.model-leads` (lines), `.model-note`, `.model-button` |
| Charts | In `components/charts/charts.css`: `.units`, `.unit-rows`, `.unit-key`, `.dots`, `.bars`, `.tool-grid`, `.timeline`. The last two stand on the plain color with a soft edge, so that no plate of the ground looks like a mark in them |

## Motion

| Element | Motion |
|---|---|
| Under the pointer | 0.2 to 0.25 s. The line of a link, the edge of a button or the arrow of a row gets stronger. Only the main button takes a color. Nothing lifts or moves |
| Press | Buttons and the toggle scale to 0.98 while held |
| Page change | `.page-enter` (from `app/template.tsx`): a fade of 0.35 s each time a route opens. Not on the first page of a visit, because there it held the headline back (ADR P-17) |
| From a project to its case study | The live model of the work list grows into the cover, 0.7 s, and back by the links of the site. The header and the words lie above it the whole time (`components/ProjectPicture`, ADR P-26). Only for a case study with a rendered cover. Back and Forward of the browser change the page without it |
| The fall | Follows the scroll position, with a delay of 90 ms that turns the steps of a mouse wheel into one movement. The number of a step fades in 0.2 to 0.3 s |
| Palette switch | A cross-fade of the whole page, 0.35 s (View Transitions, where supported). The icon that appears fades in. The switch waits up to 0.6 s for the rendered picture of the other palette |
| Copy e-mail | `.label-swap`: the two labels cross-fade in place, and a button that is not the main one takes the green of a yes for two seconds |
| A decision | Opens in 0.34 s |
| Clip | On the first screen of the home page. The rules are in `models.md` |
| Live 3D model | Fades in over its still in 0.4 s, plays once when 30% of it is on screen, under 5 s, then rests. On the home page (`travels`) it also swings in, turns a few degrees with the scroll, and does it again when it comes back |

On the home page more moves (`app/home-motion.css`, ADR P-24):

| Element | Motion |
|---|---|
| Headline | Lit clause by clause in the first 1.6 s, from `--color-faint` to `--color-text` |
| Labels of the film | Come in one after the other, all there after 2.1 s |
| Film | Comes a little closer and dims while the reader leaves it, with the scroll position. Its labels do not dim |
| Titles | Lit from left to right, in 1.3 s |
| Numbers, marks in the tool table, months in the timeline | Lit one after the other. A mark is an empty square before and a full one after, so it says the same |
| Lines of the rules | Drawn from left to right |

From the titles on, everything is lit once, when it is 60px above the lower edge of the screen, and takes about a second. `components/LightUp` marks what has been reached with `data-light`, and CSS does the rest. Nothing there follows the scroll position, because then it would rest half lit wherever the reader stops. It changes light and color only, never a place or a size of text, so nothing jumps. A new one has to keep two things: readable at every moment, and at its end from the start without a script.

`prefers-reduced-motion: reduce` turns all of it off.
