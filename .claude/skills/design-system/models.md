# Pictures, models, charts and diagrams

3D where the data has volume, flat where people read (ADR P-16, P-21). `/parts` shows every picture, model, chart and drawing with its real data: start `npm run dev` and open it. The page does not exist in a normal build.

## What to use when

| The reader should | Use |
|---|---|
| Get the whole idea on the first screen | A rendered picture with its clip |
| Recognize a system and remember it | The live 3D model. On 26 December 2026 Mohamed saw both in the work list and chose the live ones (ADR P-24) |
| Follow a run or choose a part of a system | The live 3D model. Phase 23 compares it with one picture per stage, and the better one stays |
| Compare exact values | A chart in HTML and CSS |
| Follow states or a path | A drawing in HTML or SVG |

A picture is made from a model, a model from files in `content/`, and every object in it stands for one thing: a cube is a company, a pin is a lead, a solid is a node of a workflow. If you cannot name the thing, leave the object out. The Wavess layers are the one exception: they show parts and connections, no amounts.

## Rendered pictures and clips

Our own renderer, `scripts/film/`, films the shapes of the live models with the light and the lens of a cinema camera. The result is a WebP file in both palettes, for phones in a shape of its own where they need one, and for the first screen of the home page a clip. Nothing of the renderer reaches a visitor.

| Film | Shows | Place |
|---|---|---|
| `home` | The last plates of the sieve, the companies that passed, and the ring of my review. The only film with a clip so far | Home, first screen |
| `engine-cover` | The ring in focus, the workflow out of focus behind it | Only on `/parts`. Meant for the cover of the GTM Engine (phase 23) |
| `engine`, `radar`, `platform`, `signals`, `leads` | The models of the five projects | Only on `/parts`. Made for the work list, where the live models stay |

Mohamed likes the live models better than the rendered project pictures. Ask before one of them goes on a cover (phases 23 and 24). Still to come: the fall (phase 23), the plate of the 404 page and the link previews (phase 25).

```tsx
<Film
  film="home"
  alt="What the picture shows, with every number on its labels."
  labels={[{ at: "passed", value: String(passed.value), text: passed.label, tone: "pass" }]}
  column="passed"
  first
/>
```

`at` is the name of a point of the picture (`spots` in `shots.mjs`). `value` and `text` come from `content/`, `tone` is `pass` for what passed and `human` for my step. `below` hangs a label under its point instead of beside it, on a phone at the margin of the page. `column` lets all labels start at the same point, so that they stand in one column. `first` is for the picture of a first screen: it is fetched ahead of everything else, and its clip runs (`FilmClip.tsx`). Everything that the first screen of the home page tells about the run stands in `components/Hero/run.ts`.

| File | Job |
|---|---|
| `components/Film/Film.tsx`, `film.css` | The picture of the right palette and size, with its labels as HTML. The browser fetches only the one it shows |
| `components/Film/FilmClip.tsx` | The only client part: which clip, when it starts and stops, its button, and `--u`, which moves the labels |
| `components/Film/layout.ts` | The width at which the picture for phones ends (1000px). The same number stands in `film.css` and `app/home.css` |
| `components/Film/pictures/` | The stills, `made.json` (which facts each film was drawn from) and `index.ts` (addresses, sizes and where the labels stand). All written by the script, never by hand |
| `public/film/` | The clips |
| `scripts/film/films.mjs` | The list of films: the model, the facts it is drawn from, the sizes |
| `scripts/film/shots.mjs` | Camera, light and label points of every film |
| `scripts/film/looks.mjs` | The two looks, black glass and morning light: materials, sky, haze, color grade. All films share them |
| `scripts/film/scene.mjs` | Builds a model from `lib/three/models/` and gives every part a role: passed, rejected, my review, a line |
| `scripts/film/renderer.mjs`, `page/`, `encode.mjs` | The path tracer on the graphics card, and ffmpeg |

### Changing or adding a picture

1. **Facts and shape** come from the live model: its data in `content/`, its shape in `lib/three/models/`, its entry in `components/Model/figures.ts` (see "Changing or adding a model" below).
2. **Film.** An entry in `films.mjs`. `facts` has to name everything in `content/` that can change the picture, because that is what the check compares.
3. **Shot.** Camera, light and `spots` in `shots.mjs`.
4. **Render.** `npm run film` renders whatever has other facts, another shape, another shot or another renderer than last time. `npm run film -- home` renders one film again. It needs a graphics card, Chrome or Edge with WebGPU, and ffmpeg. A still takes about half a minute, a clip two to seven, so run it in the background.
5. **Look.** `/parts` in both palettes, at 1440 and 390. Count what is lit against the data. The script prints the size of every file: compare it with the limits below.
6. **Commit** the pictures, the clips, `made.json` and `index.ts` together. The server that builds the site has no graphics card. `npm run check:content` stops the build when a film shows other facts than `content/`, or when a clip is missing.

### Rules for the look

- Light means yes. In the dark palette only what passed gives off light, in the light one it is green glaze and everything else is plaster. The ring of my review is the only warm thing: a lamp in the dark, brass in the morning.
- The lamps of the studio are blue and never in the picture, so nobody takes one for data.
- One thing is in focus: what the text beside the picture is about.
- All films share the materials and the color grade of `looks.mjs`. A film that needs a look of its own is a sign of a wrong shot.
- No text, no number and no logo in a picture.

### Limits (ADR P-22) and clips (ADR P-23)

| What | At most | On a phone |
|---|---|---|
| The still of a first screen | 45 KB | 25 KB |
| A clip, one per page | 1.2 MB | 0.5 MB |
| The fall, the one scene that follows the scroll position | 4 MB | 2 MB |

- The still of a first screen is in the first HTML and loads with high priority. Every other picture is lazy.
- A clip runs eight seconds, there and back, with 24 pictures a second. It is requested after the page has loaded, lies over its own first picture, and stays invisible until it really runs. It has a button that pauses it, and it stops when it is out of sight.
- Under reduced motion and with Save-Data there is no clip and no request for one. The still tells the same story.
- On paper stands the light picture with its labels, whatever the page shows.
- A picture without a frame fades into the plain color of the ground. The fade reaches 1px past the edge of the picture, because that edge often lies between two pixels and one row would stay uncovered. Where the picture moves under a fade that stays in place, the fade also needs a layer of its own (`will-change: transform`), or Chrome cuts the two at different rows.
- Labels travel with the camera: `index.ts` holds every point at the start and at the end of a clip, and `ease` in `shots.mjs` is the curve between them.

## The live models

On the home page every project has one (ADR P-24). In the case studies they stay as they are until phase 23 decides. The renderer builds its pictures from the same shapes.

| Figure | Shows | Data | Place |
|---|---|---|---|
| `sieve` | One run of the GTM Engine: every company on the plate of the rule that rejected it | `projects.json` (`sieve`) | Only on `/parts`. The film `home` shows it on the first screen |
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

A mouse tilts a model while it is over it. With `data-tilt-area` on a parent, over that parent: on the home page a model answers to the whole entry of its project.

`travels` is for a model that stands on its own in a long page, today only in the work list of the home page. It waits a little turned away, swings in while its run starts, turns by up to 4 degrees with its place on the screen, and does it again when it comes back. `ARRIVE` and `PASS` in `lib/three/view.ts` hold the amounts. Never use it where text beside the model names its parts, as in the case studies.

### Files

| File | Job |
|---|---|
| `components/Model/figures.ts` | Every figure: its data, labels and description, the line under it, and the size of its still pictures |
| `components/Model/Model.tsx` | Server component: the still pictures, the labels in their places, the description |
| `components/Model/ModelFrame.tsx`, `loader.ts` | The only client part: the empty canvas, the two buttons, and when three.js is fetched |
| `components/Model/stills/` | Written by `npm run stills`. Never edited by hand |
| `app/parts/` | The page with every part. It also draws the stills and finds the places for a column of labels (`stack.ts`) |
| `lib/three/stage.ts`, `view.ts` | One WebGL context for all models; the camera and the labels of one model |
| `lib/three/models/`, `kit.ts` | The shapes, one file per kind, and what they share: plates, materials, light, the glow. The renderer reads them too |
| `lib/three/palettes.ts`, `room.ts` | The scene colors for both palettes of the site; the room that gives the models their soft light |
| `content/workflows/` | Written by `scripts/extract-workflow.mjs` from the public n8n exports |

In the site, `lib/three/` is only ever loaded with `import()` from `loader.ts`. A normal import would put three.js into the first load of a page. `lib/three/layout.ts` and `types.ts` hold no three.js, so pages may import those two.

### How a model reaches the reader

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

### Labels

- HTML text at a named point of the model (its `anchors`). Three places: `column` (beside the model, with a thin line to the point), `above`, and `plate` (printed on a plate, in its perspective).
- `value` is a number from the data or a name; `text` says what it is, and whether it is a part of the number above it ("of these, to a person"). `apart` keeps a number that counts something else away from the others. `tone` marks only what passed (green) and the human step (amber).
- Two layouts: `wide`, and `narrow` for a box under 480px. Printed text that would come out under 9px is left out. The names then stand under the note as text (`names` in `figures.ts` is the word before them: "Stages").
- Under every model stands one line (`note`) that says what one object is: "One cube per company."
- The description replaces the labels for a screen reader, because `role="img"` hides what is inside. So it names every number: up to four sentences.

### Changing or adding a model

1. **Data.** Numbers go into the `data` of their claim in `content/claims.json`; `npm run check:content` compares them with the claim's text. A workflow comes from `node scripts/extract-workflow.mjs <project> <export>`.
2. **Shape.** A file in `lib/three/models/`, built from `kit.ts`. Equal parts are one `InstancedMesh`. The file returns the points that must stay in view (`outline`), the `anchors`, the resting `camera` and a `run`. `createRun` draws any moment from its time alone, so every reader and every still shows the same picture.
3. **Figure.** An entry in `figures.ts`.
4. **Stills.** With the dev server running: `npm run stills`. A build stops when a still does not show the current data. It cannot see a change of shape or color, so run the script after those too. Then `npm run film`, because the rendered pictures have the same shapes.
5. **Look.** `/parts` in both palettes, at 1440 and 390, and once with reduced motion.

Rules for the look of a live model:

- Surfaces are matt, because a phone has to draw them. Glass, haze and a lens belong to the rendered pictures. The only glow is my review ring in the sieve, and only in the dark palette.
- Colors come from `palettes.ts`, match the mark colors of the charts and keep their jobs: quiet for what did not pass, green for what did, amber for the human step and nothing else.
- A run starts with the input and ends at the result or at my review. The first one takes under five seconds: the loader plays a longer run faster. "Run it again" plays it at its own pace, up to ten seconds for the engine's workflow, so a reader can follow the path.
- No zoom, no turning by hand, no loop. The scroll position turns a model by a few degrees and only with `travels`. A mouse tilts it by a few degrees. In the sieve, the Signal Machine and the pharmacy model, a label under the mouse brings its part forward.

## Charts (`components/charts/`)

Server components in HTML and CSS with one stylesheet, `charts.css`. The value always stands in text beside its shape, because the quiet mark color is too faint to carry a meaning alone. A mark is green only when it stands for something that passed a check. What only counts, such as a tool that was used, a month of work or the better of two scores, has the color of the text. The first rule of the stylesheet lists every mark that keeps its color on paper and in a high contrast theme: add a new one there.

| Part | Use it for |
|---|---|
| `UnitRows`, `Units`, `UnitKey` | Counts up to a few hundred: one square per thing. Lines break after a round number, so they can be counted |
| `DotPlot` | One or two scores per line, on a scale from 0 to 100. The higher one stands above the line |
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
| `WavessArchitecture.tsx` | Layers: three services, the shared library in a box, the infrastructure below, each on the columns of the page. The name of a layer stands on the first line of what it names |
| `WavessLlmRouter.tsx` | Several short flows under each other with the same columns |

Three tones: green for what passed, amber for what I do by hand, plain for the rest. A box in a drawing is a state or a part of the system, never a frame around text.
