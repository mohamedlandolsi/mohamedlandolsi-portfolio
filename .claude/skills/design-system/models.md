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

| Figure | Shows | Data | Place |
|---|---|---|---|
| `sieve` | One run of the GTM Engine: every company on the plate of the rule that rejected it | `projects.json` (`sieve`) | Home (hero) |
| `engine-map` | The engine's n8n workflow, every node where it stands on the canvas | `workflows/personal-gtm-engine.json` | Home. GTM Engine: the cover, and the eight stages |
| `radar-map` | The Job Radar workflow, drawn the same way | `workflows/job-radar.json` | Job Radar, the five stages |
| `radar` | The Job Radar: sources on the rim, the postings of one run inside, and in the middle the matches of all runs | J10, J12, J17, J18 | Home. Job Radar, the cover |
| `platform` | The Wavess platform in three layers | W2, W4, the case study text | Home. Wavess, the cover |
| `signals` | Where every job post of a Signal Machine run ended up | S1, S2, S3, S5 | Home. Signal Machine, the cover |
| `leads` | The pharmacy leads, each as tall as its tier | P3, P5 | Home. Pharmacy, the cover |

```tsx
<Model figure="radar" replay />
```

A model is as wide as its column and has the shape of its still picture. A class name can limit its height (`max-h-[724px]`): the model gets smaller then and stays in the middle. `replay` adds the button "Run it again". `first` is for the model on the first screen: its picture is named in the head of the page, so it comes with the page and not after it. A number (`first={1080}`) does that only from this width on. Add `largest` where the picture is the largest thing on the first screen of a phone, as on the case study covers: it then comes before the scripts, which took the largest paint there from 2.2 to 1.1 s.

A list beside a model can choose its parts: `tieParts(box, part, pick)` in `loader.ts` ties the two, and `components/CaseStudy/StageLink.tsx` uses it. The chosen part gets a lighter plate and the others step back, but every name stays readable (3:1 for large text, 4.5:1 for small). While the model plays, all of it shows; the chosen part comes forward when the run ends.

A mouse tilts a model while it is over it. With `data-tilt-area` on a parent, over that parent: on the home page the sieve answers to the whole first screen.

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
- `value` is a number from the data or a name; `text` says what it is, and whether it is a part of the number above it ("of these, to a person"). `apart` keeps a number that counts something else away from the others. `tone` marks only what passed (cyan) and the human step (amber).
- Two layouts: `wide`, and `narrow` for a box under 480px. Printed text that would come out under 9px is left out. The names then stand under the note as text (`names` in `figures.ts` is the word before them: "Stages").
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

Server components in HTML and CSS with one stylesheet, `charts.css`. The value always stands in text beside its shape, because the quiet mark color is too faint to carry a meaning alone. The first rule of the stylesheet lists every mark that keeps its color on paper and in a high contrast theme: add a new one there.

| Part | Use it for |
|---|---|
| `UnitRows`, `Units`, `UnitKey` | Counts up to a few hundred: one square per thing. Lines break after a round number, so they can be counted |
| `DotPlot` | One or two scores per line, on a scale from 0 to 100 |
| `BarPair` | One measure in two cases, mostly before and after |
| `ToolGrid` | Which tool was used in which project (`lib/tools.ts`) |
| `Timeline` | Jobs and projects by month, in two groups (`lib/timeline.ts`): the name with its role on the left, the dates on the right, and right under them a square for every month of work and a dot for the others. The months have a column exactly as wide as their squares, at four sizes |

In a case study these parts are used through the MDX components of the `case-study` skill (`RuleChart`, `Shares`, `Counts`, `Scores`, `Bars`, `Rows`).

Numbers come from `getClaimData` and `getClaimNumber` in `lib/content.ts`, which fail the build when a name is missing. On a page, they get their source like every other number (`components/mdx/Source.tsx`).

## Diagrams (`components/diagrams/`)

Redrawn in HTML or SVG, so their text stays text and readable on a phone. Never a screenshot of draw.io or a figure from a report. References to redraw from are in `docs/reference/`.

| Part | Use it for |
|---|---|
| `Draw`, `Box`, `Wire`, `Note` (`Draw.tsx`) | States and paths. Every drawing exists twice: 960 units wide, and 350 for a phone, where it runs from top to bottom. Text keeps its size in both |
| `Flow.tsx` | A pipeline: a small square per step on one line, left to right where the drawing has the room and top to bottom where it does not, with the name of the step and a short note (`body`). The name is in plain words and fits on one line, because one that wraps pushes every note down. A technical term belongs in the note. `writes` is for the real name of a table or tab, in mono. The human step is a ring, amber like its name. Four steps stand on the columns of the page. State the steps share stands under a plain line |
| `WavessArchitecture.tsx` | Layers: three services, the shared library in a box, the infrastructure below, each on the columns of the page |
| `WavessLlmRouter.tsx` | Several short flows under each other with the same columns |

Three tones: green for what passed, amber for what I do by hand, plain for the rest. A box in a drawing is a state or a part of the system, never a frame around text.
