# The sieve (hero visual)

A data visual of one real run, drawn as a unit chart: one square per company, sorted into a row per outcome inside one panel. The 23 companies that passed are the top row, cyan with a soft light, followed by a lane of the next stages that ends in the amber "My review" mark. Under a divider ("Rejected by rules, before any AI call" and 354) come the five rules, each with its count, its reason, the rule from the config and its squares. It is the only thing on the site that moves without being asked to. It replaced the field-gate-bins drawing and then a Sankey flow on 28 November 2026 (ADR P-14, P-15).

## Data

Read everything from `content/projects.json` > `projects[slug=personal-gtm-engine].sieve`. Never hard-code counts. Assert at build time that `sum(rejected.count) + passed.value === input.value` and fail the build if not. The figure shows no number that is not in the data: 354 is the sum of the rejected counts and is claim G3.

## Composition (`components/Sieve/Sieve.tsx`, `sieve.css`)

- **Head:** 377 (`--color-text`) and 23 (cyan, with a soft cyan text light) in Space Grotesk 700, with "Rules, no AI" in a mono uppercase tag and a fading hairline between them. On phones the tag is hidden and the two numbers sit side by side.
- **Board:** one panel (`--color-panel` at 85%, 1px `--color-line-strong`, 4px radius). Each row is a grid: an 18rem label column (count in Space Grotesk 600, reason in sans, rule in 0.72rem mono faint) and the squares. Squares are 9px with a 2px radius and a 4px gap; the rejected rows alternate two quiet tints mixed from `--color-faint` and the panel, so neighbouring rows stay apart.
- **The passed row:** a faint cyan wash from the left, cyan count, cyan squares with an 8px glow. The lane sits on its own line under the row, aligned with the reasons: stops in 3px-radius chips joined by short dashed cyan links, ending in the amber review chip with its 4px amber halo. It is the only amber in the figure. On phones the lane is a vertical list.
- **Caption** below: `sieve.caption` ("One square per company."), sans 0.8rem, plus "How the gates work" on the home page.
- **In a case study** the same component renders inside a panel, final state only (`animate={false}`).

Everything with meaning is text in the HTML, so the figure reads the same to a screen reader and without JavaScript. The squares are `aria-hidden`.

## Motion (plays once per page view, when 25% of the figure is on screen)

| Time | What happens |
|---|---|
| Before first paint | If motion is allowed, an inline script sets the start state: every square in the same ink (`--color-dim`), counts and the lane hidden. It reads as one mixed field. If the client code never arrives, the final state comes back after 4 s. |
| 0 ms | The figure reaches 25% in view (IntersectionObserver), and the play starts. The real squares hide; a canvas draws them in the same places. |
| 150 to 2300 ms | Each company moves from a shuffled slot to its own slot (650 to 1000 ms each, starts spread over 1.3 s), taking its final colour halfway. Each row's count shows how many of its companies have landed: the counter is the data. |
| 1900 to 2460 ms | The lane's stops and the review chip fade in, in order. |
| 2500 ms | The canvas is removed; the real squares, with the cyan glow, return. |

`prefers-reduced-motion: reduce`, no JavaScript and print all show the final state. Pause nothing, loop nothing. No replay button.

## Other diagrams on the site

Case study diagrams are redrawn in the console language, in HTML and CSS so their text stays readable on a phone. Pipelines (`components/diagrams/Flow.tsx`) are numbered steppers: 36px numbered nodes on one hairline track (left to right from 1024px, top to bottom below), a Space Grotesk title under each node, "Writes" and the hand-off in mono cyan, and a sentence only on the human step, whose node and title are amber (no glow beyond a 4px halo). Shared state sits under the track behind a dashed cyan rule: its name in mono cyan beside what it holds. Layered diagrams (Wavess) keep panels: `--color-panel-2` boxes, 1px `--color-line-strong`, 3px radius. Never paste screenshots of draw.io or report figures. References to redraw from are in `docs/reference/`.
