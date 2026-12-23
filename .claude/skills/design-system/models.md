# Models, charts and diagrams

3D where the data has volume, flat where people read (ADR P-16). `/parts` shows every model and chart with its real data: start `npm run dev` and open it. The page does not exist in a normal build.

## What to use when

| The reader should | Use |
|---|---|
| Recognize a system and remember it | A 3D model, one per project |
| Compare exact values | A chart in HTML and CSS |
| Follow states or a path | A diagram in HTML or SVG |

A model is built from files in `content/`, and every object in it stands for one thing: a cube is a company, a pin is a lead, a solid is a node of a workflow. If you cannot name the thing, leave the object out. The Wavess layers are the one exception: they show parts and connections, no amounts.

## The models

| Figure | Shows | Data | Planned for |
|---|---|---|---|
| `sieve` | One run of the GTM Engine: every company on the plate of the rule that rejected it | `projects.json` (`sieve`) | Home (hero) |
| `engine-map` | The engine's n8n workflow, every node where it stands on the canvas | `workflows/personal-gtm-engine.json` | Home, GTM Engine |
| `radar-map` | The Job Radar workflow, drawn the same way | `workflows/job-radar.json` | Job Radar |
| `radar` | The Job Radar: sources on the rim, the postings of one run inside, and in the middle the matches of all runs | J10, J12, J17, J18 | Home, Job Radar |
| `platform` | The Wavess platform in three layers | W2, W4, the case study text | Home, Wavess |
| `signals` | Where every job post of a Signal Machine run ended up | S1, S2, S3, S5 | Home, Signal Machine |
| `leads` | The pharmacy leads, each as tall as its tier | P3, P5 | Home, pharmacy |

No live page uses one yet. Phase 18 starts with the home page.

```tsx
<Model figure="radar" replay />
```

A model is as wide as its column and has the shape of its still picture. A class name can limit its height (`max-h-[724px]`): the model gets smaller then and stays in the middle. `replay` adds the button "Run it again".

## Files

| File | Job |
|---|---|
| `components/Model/figures.ts` | Every figure: its data, labels and description, the line under it, and the size of its still pictures |
| `components/Model/Model.tsx` | Server component: the still pictures, the labels in their places, the description |
| `components/Model/ModelFrame.tsx`, `loader.ts` | The only client part: the empty canvas, the two buttons, and when three.js is fetched |
| `components/Model/stills/` | Written by `npm run stills`. Never edited by hand |
| `app/parts/` | The page with every part. It also draws the stills and finds the places for a column of labels (`stack.ts`) |
| `lib/three/stage.ts`, `view.ts` | One WebGL context for all models; the camera and the labels of one model |
| `lib/three/models/`, `kit.ts` | The shapes, one file per kind, and what they share: plates, materials, light, the glow |
| `lib/three/palettes.ts`, `room.ts` | The scene colors for both palettes of the site; the room that gives the models their soft light |
| `content/workflows/` | Written by `scripts/extract-workflow.mjs` from the public n8n exports |

`lib/three/` is only ever loaded with `import()` from `loader.ts`. A normal import would put three.js into the first load of a page. `lib/three/layout.ts` and `types.ts` hold no three.js, so pages may import those two.

## How a model reaches the reader

1. The server sends a still picture (WebP, lazy), the labels as HTML in their places, and the description. The page is complete with that.
2. After the page has loaded, and once a model is within 500px of the screen, the browser fetches three.js, builds one model at a time and compiles its shaders in the background.
3. The live model fades in over the still (`[data-live]` on `.model`), plays once when 30% of it is on screen, and rests. Nothing is drawn while nothing moves.

The still picture is the layout. The live model repeats its proportions at every size, so no label and no line moves when it takes over. Labels keep their type size while the picture grows. So a figure with a label column is drawn at the smallest size it is shown at; on a larger one its labels only move apart.

| Case | What the reader gets |
|---|---|
| Reduced motion | The end state. Nothing moves, and there is no "Run it again" |
| No WebGL, or no JavaScript | The still picture and its labels. three.js is not fetched |
| Save-Data | The still picture and a button "Show in 3D" |
| The browser takes the WebGL context away | The still picture, in the palette of that moment. The live model returns once it can be drawn and copied again |
| Print | The light still, whatever the page shows |
| The reader leaves the page and comes back | The model is still there |

## Labels

- HTML text at a named point of the model (its `anchors`). Three places: `column` (beside the model, with a thin line to the point), `above`, and `plate` (printed on a plate, in its perspective).
- `value` is a number from the data or a name; `text` says what it is. `tone` marks only what passed (cyan) and the human step (amber).
- Two layouts: `wide`, and `narrow` for a box under 480px. Printed text that would come out under 9px is left out. A page that needs those names on a phone lists them as text.
- Under every model stands one line (`note`) that says what one object is: "One cube per company."
- The description replaces the labels for a screen reader, because `role="img"` hides what is inside. So it names every number: up to four sentences.

## Changing or adding a model

1. **Data.** Numbers go into the `data` of their claim in `content/claims.json`; `npm run check:content` compares them with the claim's text. A workflow comes from `node scripts/extract-workflow.mjs <project> <export>`.
2. **Shape.** A file in `lib/three/models/`, built from `kit.ts`. Equal parts are one `InstancedMesh`. The file returns the points that must stay in view (`outline`), the `anchors`, the resting `camera` and a `run`. `createRun` draws any moment from its time alone, so every reader and every still shows the same picture.
3. **Figure.** An entry in `figures.ts`.
4. **Stills.** With the dev server running: `npm run stills`. A build stops when a still does not show the current data. It cannot see a change of shape or color, so run the script after those too.
5. **Look.** `/parts` in both palettes, at 1440 and 390, and once with reduced motion.

Rules for the look:

- Surfaces are matt. The only glow is my review ring in the sieve.
- Colors come from `palettes.ts`, match the mark colors of the charts and keep their jobs: quiet for what did not pass, green for what did, amber for the human step and nothing else.
- A run starts with the input and ends at the result or at my review. The first one takes under five seconds: the loader plays a longer run faster. "Run it again" plays it at its own pace, up to ten seconds for the engine's workflow, so a reader can follow the path.
- No zoom, no turning by hand, no camera tied to scrolling, no loop. A mouse tilts the model by a few degrees. In the sieve, the Signal Machine and the pharmacy model, a label under the mouse brings its part forward.

## Charts (`components/charts/`)

Server components in HTML and CSS with one stylesheet, `charts.css`. The value always stands in text beside its shape, because the quiet mark color is too faint to carry a meaning alone.

| Part | Use it for |
|---|---|
| `UnitRows`, `Units`, `UnitKey` | Counts up to a few hundred: one square per thing. Lines break after a round number, so they can be counted |
| `DotPlot` | One or two scores per line, on a scale from 0 to 100 |
| `BarPair` | One measure in two cases, mostly before and after |
| `ToolGrid` | Which tool was used in which project (`lib/tools.ts`) |
| `Timeline` | Periods from `experience.json` and `projects.json` (`lib/timeline.ts`) |

Numbers come from `getClaimData` and `getClaimNumber` in `lib/content.ts`, which fail the build when a name is missing. On a page, they get their source like every other number (`components/mdx/Source.tsx`).

## The unit chart in the hero (live until phase 18)

A data visual of one real run, drawn as a unit chart: one square per company, sorted into a row per outcome inside one panel. The 23 companies that passed are the top row, cyan with a soft light, followed by a lane of the next stages that ends in the amber "My review" mark. Under a divider ("Rejected by rules, before any AI call" and 354) come the five rules, each with its count, its reason, the rule from the config and its squares. It replaced the field-gate-bins drawing and then a Sankey flow on 28 November 2026 (ADR P-14, P-15).

### Data

Read everything from `content/projects.json` > `projects[slug=personal-gtm-engine].sieve`. Never hard-code counts. Assert at build time that `sum(rejected.count) + passed.value === input.value` and fail the build if not. The figure shows no number that is not in the data: 354 is the sum of the rejected counts and is claim G3.

### Composition (`components/Sieve/Sieve.tsx`, `sieve.css`)

- **Head:** 377 (`--color-text`) and 23 (cyan, with a soft cyan text light) in Space Grotesk 700, with "Rules, no AI" in a mono uppercase tag and a fading hairline between them. On phones the tag is hidden and the two numbers sit side by side.
- **Board:** one panel (`--color-panel` at 85%, 1px `--color-line-strong`, 4px radius). Each row is a grid: an 18rem label column (count in Space Grotesk 600, reason in sans, rule in 0.72rem mono faint) and the squares. Squares are 9px with a 2px radius and a 4px gap; the rejected rows alternate two quiet tints mixed from `--color-faint` and the panel, so neighbouring rows stay apart.
- **The passed row:** a faint cyan wash from the left, cyan count, cyan squares with an 8px glow. The lane sits on its own line under the row, aligned with the reasons: stops in 3px-radius chips joined by short dashed cyan links, ending in the amber review chip with its 4px amber halo. It is the only amber in the figure. On phones the lane is a vertical list.
- **Caption** below: `sieve.caption` ("One square per company."), sans 0.8rem, plus "How the gates work" on the home page.
- **In a case study** the same component renders inside a panel, final state only (`animate={false}`).

Everything with meaning is text in the HTML, so the figure reads the same to a screen reader and without JavaScript. The squares are `aria-hidden`.

### Motion (plays once per page view, when 25% of the figure is on screen)

| Time | What happens |
|---|---|
| Before first paint | If motion is allowed, an inline script sets the start state: every square in the same ink (`--color-dim`), counts and the lane hidden. It reads as one mixed field. If the client code never arrives, the final state comes back after 4 s. |
| 0 ms | The figure reaches 25% in view (IntersectionObserver), and the play starts. The real squares hide; a canvas draws them in the same places. |
| 150 to 2300 ms | Each company moves from a shuffled slot to its own slot (650 to 1000 ms each, starts spread over 1.3 s), taking its final colour halfway. Each row's count shows how many of its companies have landed: the counter is the data. |
| 1900 to 2460 ms | The lane's stops and the review chip fade in, in order. |
| 2500 ms | The canvas is removed; the real squares, with the cyan glow, return. |

`prefers-reduced-motion: reduce`, no JavaScript and print all show the final state. Pause nothing, loop nothing. No replay button.

## Diagrams on the case studies (until phases 19 and 20)

Case study diagrams are redrawn in the console language, in HTML and CSS so their text stays readable on a phone. Pipelines (`components/diagrams/Flow.tsx`) are numbered steppers: 36px numbered nodes on one hairline track (left to right from 1024px, top to bottom below), a Space Grotesk title under each node, "Writes" and the hand-off in mono cyan, and a sentence only on the human step, whose node and title are amber (no glow beyond a 4px halo). Shared state sits under the track behind a dashed cyan rule: its name in mono cyan beside what it holds. Layered diagrams (Wavess) keep panels: `--color-panel-2` boxes, 1px `--color-line-strong`, 3px radius. Never paste screenshots of draw.io or report figures. References to redraw from are in `docs/reference/`.
