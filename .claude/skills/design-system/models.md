# Pictures, models, charts and diagrams

3D where the data has volume, flat where people read (ADR P-16, P-21). `/parts` shows every picture, model, chart and drawing with its real data: start `npm run dev` and open it. The page does not exist in a normal build.

## What to use when

| The reader should | Use |
|---|---|
| Get the whole idea on the first screen | A rendered picture. On the home page it has a clip, on the cover of a case study it stands still |
| Recognize a system and remember it | The live 3D model. On 26 December 2026 Mohamed saw both in the work list and chose the live ones (ADR P-24) |
| Choose a part of a system | The live 3D model beside the list of its parts. It answers to the reader, which a picture per part cannot do (ADR P-26) |
| Go along with one run, rule by rule | The fall, a scene that follows the scroll position. There is one on the whole site, in the GTM Engine |
| Compare exact values | A chart in HTML and CSS |
| Follow states or a path | A drawing in HTML |

A picture is made from a model, a model from files in `content/`, and every object in it stands for one thing: a cube is a company, a pin is a lead, a solid is a node of a workflow. If you cannot name the thing, leave the object out. The Wavess layers are the one exception: they show parts and connections, no amounts.

## Rendered pictures and clips

Our own renderer, `scripts/film/`, films the shapes of the live models with the light and the lens of a cinema camera. The result is a WebP file in both palettes, for phones in a shape of its own where they need one, for the first screen of the home page a clip, and for the fall a reel. Nothing of the renderer reaches a visitor.

| Film | Shows | Place |
|---|---|---|
| `home` | The last plates of the sieve, the companies that passed, and the ring of my review. The only film with a clip | Home, first screen |
| `fall` | The sieve seen from above: the camera falls with the companies that pass, through the five rules to the ring of my review. The only film with a reel | GTM Engine, "The filter" |
| `engine-cover` | The ring in focus, the workflow out of focus behind it | GTM Engine, the cover |
| `engine`, `radar`, `platform`, `signals`, `leads` | The models of the five projects | Only on `/parts`. Made for the work list, where the live models stay |

Mohamed likes the live models better than the rendered pictures in the work list. For the cover of the GTM Engine both versions were sent on 26 December 2026 with the advice to take the rendered one, and that one is online. Mohamed can still choose the live model, so show the first cover of phase 24 before the others follow it. Still to come: the covers of the other four case studies (phase 24), the plate of the 404 page and the link previews (phase 25).

```tsx
<Film
  film="home"
  alt="What the picture shows, with every number on its labels."
  labels={[{ at: "passed", value: String(passed.value), text: passed.label, tone: "pass" }]}
  column="passed"
  first
/>
```

`at` is the name of a point of the picture (`spots` in `shots.mjs`). `value` and `text` come from `content/`, `tone` is `pass` for what passed and `human` for my step. `below` hangs a label under its point instead of beside it, on a phone at the margin of the page. `column` lets all labels start at the same point, so that they stand in one column. `first` is for the picture of a first screen: it is fetched ahead of everything else, and its clip runs if it has one (`FilmClip.tsx`). `narrowIn` is a media query for the windows that get the picture for phones, where the width alone does not decide it: the fall takes it in every window that is higher than wide. Everything that the first screen of the home page tells about the run stands in `components/Hero/run.ts`.

| File | Job |
|---|---|
| `components/Film/Film.tsx`, `film.css` | The picture of the right palette and size, with its labels as HTML. The browser fetches only the one it shows |
| `components/Film/FilmClip.tsx` | The only client part: which clip, when it starts and stops, its button, and `--u`, which moves the labels |
| `components/Film/layout.ts` | The width at which the picture for phones ends (1000px). The same number stands in `film.css` and `app/home.css` |
| `components/Film/media.ts` | What this browser and its reader ask for: the palette, less motion, less data. Shared by the clip and the fall |
| `components/Film/pictures/` | The stills, `made.json` (which facts each film was drawn from) and `index.ts` (addresses, sizes and where the labels stand). All written by the script, never by hand |
| `public/film/` | The clips (`.mp4`) and the reels (`.reel`) |
| `scripts/film/films.mjs` | The list of films: the model, the facts it is drawn from, the sizes |
| `scripts/film/shots.mjs` | Camera, light and label points of every film |
| `scripts/film/looks.mjs` | The two looks, black glass and morning light: materials, sky, haze, color grade. All films share them |
| `scripts/film/scene.mjs` | Builds a model from `lib/three/models/` and gives every part a role: passed, rejected, my review, a line |
| `scripts/film/renderer.mjs`, `page/`, `encode.mjs` | The path tracer on the graphics card, and ffmpeg |

### Changing or adding a picture

1. **Facts and shape** come from the live model: its data in `content/`, its shape in `lib/three/models/`, its entry in `components/Model/figures.ts` (see "Changing or adding a model" below).
2. **Film.** An entry in `films.mjs`. `facts` has to name everything in `content/` that can change the picture, because that is what the check compares.
3. **Shot.** Camera, light and `spots` in `shots.mjs`.
4. **Render.** `npm run film` renders whatever has other facts, another shape, another shot or another renderer than last time. `npm run film -- home` renders one film again. It needs a graphics card, Chrome or Edge with WebGPU, and ffmpeg. A still takes about half a minute, a clip two to seven, the four reels of the fall 40 together, so run it in the background. Without a name it renders everything that is outdated, and a change to the renderer itself (`page/`, `encode.mjs`) makes every film outdated: give the name when only one has changed.
5. **Look.** `/parts` in both palettes, at 1440 and 390. Count what is lit against the data. The script prints the size of every file: compare it with the limits below.
6. **Commit** the pictures, the clips, `made.json` and `index.ts` together. The server that builds the site has no graphics card. `npm run check:content` stops the build when a film shows other facts than `content/`, or when a clip or a reel is missing.

### Rules for the look

- Light means yes. In the dark palette only what passed gives off light, in the light one it is green glaze and everything else is plaster. The ring of my review is the only warm thing: a lamp in the dark, brass in the morning.
- The lamps of the studio are blue and never in the picture, so nobody takes one for data.
- One thing is in focus: what the text beside the picture is about.
- Glossy surfaces that are out of focus in low sun come out grainy. A cover takes the duller ones (`dull` in `looks.mjs`).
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
- Text on a picture stands on a fade in the color of the ground. The fades belong to the picture and not to the words, or they snap in at the end when the picture grows into the cover.
- Labels travel with the camera: `index.ts` holds every point at the start and at the end of a clip, and `ease` in `shots.mjs` is the curve between them.

### The cover of a case study (ADR P-26)

`components/CaseStudy/Cover.tsx` and `cover.css`. A project gets it with four fields of `cover` in `content/projects.json`: `film` is the picture, `alt` its description, `labels` the names on it, and `model` the live model with the same shapes. The other pages keep the older cover until they have a `film`.

- One thing is in focus, and the first label names it. The picture is cropped around that point in every window, so the label stays inside the page.
- Under the sentence stands the note of the model ("One solid per node of the real n8n workflow. Green is the main path."). It says what a reader sees out of focus. It comes from `figures.ts` and is written nowhere else.
- From 1000px the picture fills the screen, and the title, the sentence, the note and four facts stand on its lower left. Below that the picture is the upper part of the screen and the words follow. The bar with the reading depth is in the first screen on a computer, and on a phone of 390 by 844.
- The dark palette goes back to the plain ground behind the words (`--solid`) and under the header (`--lid`). The light one only gets calmer there.

### The picture that grows (ADR P-26)

`components/ProjectPicture` ties the model of a project in the work list to the cover of its case study, with `<ViewTransition>` from React. Both pages wrap their picture in it, and the link names the kind of change (`transitionTypes={[OPENS_PROJECT]}`). While it runs, the header and the words have layers of their own above the picture: the title is never covered. `transform-origin` in `project-picture.css` is the place of the ring in both pictures, so a cover with something else in focus needs its own. Back and Forward of the browser change the page without it, and so does a browser without view transitions.

### The fall (ADR P-26)

`<Fall project chart>` in `components/Fall/` shows one real run. There is one such scene on the whole site: do not build a second one.

- The page scrolls at its normal speed. The scene is 440svh high, its stage stays in the window for that way, and a canvas shows the picture for the place of the reader. "Skip to the chart" leads past it, and the chart below has the same numbers.
- The pictures are one file, a reel: 160 for a wide window, 112 for one that is higher than wide, as small AVIF. The first ones in the file are spread over the whole way, so the scene runs before the file is complete. `openReel` in `encode.mjs` writes it, `reel.ts` reads it and draws two neighbors one through the other. A video would be slow here: a browser gets to most places in it only from the last full picture.
- The file is requested when the scene is less than one screen away. Under reduced motion, with Save-Data and without JavaScript there is no request and no long way, only the still. It carries the number of the companies that are lit in it, not of all.
- `STARTS` in `Fall.tsx` says at which place each step begins. It belongs to the camera in `shots.mjs`: change both together.
- Whether it runs is known before the first paint (`data-scene` on `<html>`), because links to the parts below need the full height of the page.

## The live models

On the home page every project has one (ADR P-24). In the case studies the model with the stages stays live (ADR P-26). The renderer builds its pictures from the same shapes.

| Figure | Shows | Data | Place |
|---|---|---|---|
| `sieve` | One run of the GTM Engine: every company on the plate of the rule that rejected it | `projects.json` (`sieve`) | Only on `/parts`. The films `home` and `fall` show it |
| `engine-map` | The engine's n8n workflow, every node where it stands on the canvas | `workflows/personal-gtm-engine.json` | Home. GTM Engine, the eight stages. The film `engine-cover` shows it on the cover |
| `radar-map` | The Job Radar workflow, drawn the same way | `workflows/job-radar.json` | Job Radar, the five stages |
| `radar` | The Job Radar: sources on the rim, the postings of one run inside, and in the middle the matches of all runs | J10, J12, J17, J18 | Home. Job Radar, the cover |
| `platform` | The Wavess platform in three layers | W2, W4, the case study text | Home. Wavess, the cover |
| `signals` | Where every job post of a Signal Machine run ended up | S1, S2, S3, S5 | Home. Signal Machine, the cover |
| `leads` | The pharmacy leads, each as tall as its tier | P3, P5 | Home. Pharmacy, the cover |
| `grades` | The 53 predictions in the stack of their grade. The three I changed stick out and have an amber edge | C2, `scorecard.json` | Home. Prediction Scorecard, the cover |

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
- `value` is a number from the data or a name; `text` says what it is, and whether it is a part of the number above it ("of these, to a person"). `apart` keeps a number that counts something else away from the others. `mark` puts the square of the charts before the text, where the labels are the key to the colors and no line leads to a point. `tone` marks only what passed (green) and the human step (amber).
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
| `UnitRows`, `Units`, `UnitKey`, `Mark` | Counts up to a few hundred: one square per thing. A grade has a look of its own: `pass` is right, `half` is half green and half grey, `wrong` has the color of the text, `none` is only an outline. Wrong is never amber. Lines break after a round number, so they can be counted |
| `DotPlot` | One or two scores per line, on a scale from 0 to 100. The higher one stands above the line |
| `BarPair` | One measure in two cases, mostly before and after |
| `ToolGrid` | Which tool was used in which project (`lib/tools.ts`) |
| `Timeline` | Jobs and projects by month, in two groups (`lib/timeline.ts`): the name with its role on the left, the dates on the right, and right under them a square for every month of work and a dot for the others. The months have a column exactly as wide as their squares, at four sizes |

In a case study these parts are used through the MDX components of the `case-study` skill (`RuleChart`, `Shares`, `Counts`, `Scores`, `Bars`, `Rows`).

Numbers come from `getClaimData` and `getClaimNumber` in `lib/content.ts`, which fail the build when a name is missing. On a page, they get their source like every other number (`components/mdx/Source.tsx`).

## Diagrams (`components/diagrams/`)

Redrawn in HTML, so their text stays text and readable on a phone. Never a screenshot of draw.io or a figure from a report. References to redraw from are in `docs/reference/`.

| Part | Use it for |
|---|---|
| `Flow.tsx` | A pipeline, the states of a thing, or the path of a call: a small square per step on one line, left to right where the drawing has the room and top to bottom where it does not, with the name of the step and a short note (`body`). The name is in plain words and fits on one line, because one that wraps pushes every note down. A technical term belongs in the note. `writes` is for the real name of a table or tab, in mono. `checks` is a list of what one step does after the other, and makes that step two columns wide. The human step is a ring, amber like its name, and a step that says yes is green (`tone`). Four steps stand on the columns of the page. State the steps share stands under a plain line |
| `WavessArchitecture.tsx` | Layers: three services, the shared library in a box, the infrastructure below, each on the columns of the page. The name of a layer stands on the first line of what it names |
| `WavessLlmRouter.tsx` | Several short flows under each other with the same columns |

Three tones: green for what passed, amber for what I do by hand, plain for the rest. A box in a drawing is a state or a part of the system, never a frame around text.
