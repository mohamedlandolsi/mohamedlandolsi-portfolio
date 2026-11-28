# The sieve (hero visual)

A data visual of one real run, drawn as a flow: 377 YC companies leave one source, plain rules split them into six bands, and every band is as wide as the number of companies in it. Five bands end at the rule that rejected them (354 in all); the cyan band of 23 runs on along a track through the next stages to an amber "My review" mark. It is the only thing on the site that moves without being asked to. It replaced the field, gate and bins drawing on 28 November 2026 (ADR P-14).

## Data

Read everything from `content/projects.json` > `projects[slug=personal-gtm-engine].sieve`. Never hard-code counts. Assert at build time that `sum(rejected.count) + passed.value === input.value` and fail the build if not. The drawing shows no number that is not in the data: no running totals between rules, because the order in which the engine applied them is not a claim.

## Composition

Geometry lives in `components/Sieve/geometry.ts` (`flowLayout`), one spec per composition. The SVG holds only the bands and their nodes; everything with text, the halftone source and the track are HTML placed over it in percent, so type keeps its real size. Two type sizes inside the drawing: 0.84rem sans (names, reasons, stage names) and 0.72rem mono (the tag, the rules, the review mark).

```text
 377                         23
 YC companies in the run     Moved on to scoring
           RULES, NO AI        Website     Founder     Drafting
 ::::  ====|=================  enrichment  lookup      and checks
 ::::  ----|--.                ....o............o............o.......( My review )
 ::::      |   `-------------| 234  Timezone outside UTC+0 to UTC+4
 ::::      |                 |      Allowed UTC offsets: 0 to 4
 ::::  ----|-----------------| 86   Company no longer active ...
 ::::  ----|-----------------| 27, 5, 2 ...
```

- **Wide (from 1024px), drawn at 864 units**, about one unit per pixel in the 864px column. Source: a 56-unit halftone bar 300 units tall (`--color-faint` dots on whole pixels, the top slice in cyan for the 23 that passed). The bands split at the source's edge, where the rules apply, so there is no gate line: "Rules, no AI" is a mono uppercase tag above the fan. Bands: fills of `--color-faint` at 15% with a hairline edge; the passed band in cyan at 28%. Nodes: 6-unit bars at x 340, the rejected ones at 62% of `--color-faint` so the passed node stays the strongest mark. Labels from x 360: each rejected row shows the count (mono cyan), the reason (sans, dim) and the rule from the config (mono, faint) under it. Rows get at least 52 units and a thin band sits in the middle of its slot, so the labels step evenly and the bands of 5 and 2 keep a readable label. The drawing ends where the last label ends.
- **The two numbers** (`.type-metric`, cyan) sit on one line above the drawing: 377 over the source, 23 over the passed node. They show from the first paint.
- **Track (wide only)**: a dotted cyan line from the passed node to the review mark, a stop per stage from `sieve.next` with its name above it (at most 5.5rem wide, so each name wraps to two balanced lines), and a 60px review mark at its end: panel fill, 2px amber ring, soft amber glow. This is the only amber in the drawing.
- **Narrow (below 1024px), drawn at 340 units**, shown up to 440px wide. The same flow with a 34-unit source; 23 and its label sit beside the passed node; the rule is a tooltip on hover, focus or tap (rows take focus); from 600px, where the drawing keeps its 440px size, the rows run into the room on its right and print the rule; the stages are a vertical list under the drawing that ends in the amber review dot.
- **Caption** below: `sieve.caption` (it says that every band is as wide as its count), `.type-meta`, plus a link "How the gates work" to the case study on the home page.
- **In a case study** the same component renders inside a panel, final state only (`animate={false}`), with `--sieve-bg` set to the panel colour.

## Motion (plays once per page view, when 25% of the figure is on screen)

| Time | What happens |
|---|---|
| Before first paint | If motion is allowed, an inline script sets the start state: the bands are clipped away, the source is in full ink, counts and late labels are hidden. If the client code never arrives, the final state comes back after 4 s. |
| 0 ms | The figure reaches 25% in view (IntersectionObserver), and the play starts. At 1440 by 900 that is the first screen. |
| 200 to 1600 ms | The bands open left to right (`clip-path`), the source fades to its resting colours. |
| 250 to 2350 ms | Each company leaves the source as a dot on a temporary canvas and follows its band (700 to 1000 ms each, launches spread over 1.1 s). It turns light grey (rejected) or cyan (passed). Each rule's count shows how many of its companies have landed: the counter is the data, not a count-up. |
| 900 to 1340 ms | The rejected rows' late parts fade in, in order. |
| 1500 to 2100 ms | Wide: the track shows, then a third of the passed dots run along it (never before it shows); the stops and stage names appear in turn. Narrow: 23 and the stage list appear. |
| 2350 to 2650 ms | The review mark appears and scales from 0.85 to 1. The canvas is removed at 2.7 s. |

Implementation:

- The final state is server-rendered (SVG bands, HTML labels). The moving dots are drawn on a temporary `<canvas>` (`components/Sieve/play.ts`, ADR P-06); CSS handles the reveal, the late labels and the mark.
- One small client component (`components/Sieve/SieveAnimator.tsx`) sets `data-sieve` (`armed`, `play`, `done`, `skip`) and waits for the figure to scroll into view.
- `prefers-reduced-motion: reduce`, no JavaScript, and print all show the final state. Pause nothing, loop nothing. No replay button.

## Interaction and accessibility

- Wrap in `<figure>` with a `<figcaption>`. The SVG has `role="img"` and an `aria-label` that states the whole result in one sentence, generated from the data.
- Also render a visually hidden `<table>` with the same counts.
- The rejected rows are a list labelled "Rejected by rules". On the wide composition the rule is printed; on the narrow one each row is focusable and shows its rule in a tooltip.

## Other diagrams on the site

Case study diagrams are redrawn in the console language, in HTML and CSS so their text stays readable on a phone: boxes are panels (`--color-panel`, 1px `--color-line-strong`, 3px radius) with Space Grotesk titles, dim body text and mono cyan notes; machine steps show a title and what they hand on (the numbered list under the diagram explains them); connectors are thin arrows in `--color-faint`; shared state sits in a dashed cyan box spanning the steps that read it; amber marks only the step where a human decides, without a glow. Never paste screenshots of draw.io or report figures. References to redraw from are in `docs/reference/`.
