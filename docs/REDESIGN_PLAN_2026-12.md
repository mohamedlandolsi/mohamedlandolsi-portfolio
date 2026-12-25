# Redesign plan, December 2026

2026-12-22, updated 2026-12-24. How to make the site quick to scan and good to look at, with 3D and more visuals, one phase per request. **Status: approved on 23 December 2026 with hero A (the sieve) and three.js.** Phases 12 to 16 were done before, so this plan starts at 17. Phases 17 to 20 are done: the home page and the five case studies.

The prototype is in `qa/prototypes/redesign-2026-12/`. Open `dist/index.html` in a browser: home page with two hero options, the GTM Engine case study, every visual with its source, and a short version of this plan. It reads its text from `content/` and its numbers from the claims ledger, and nothing in the site imports it.

## 1. What gets in the way today

Measured on the live site on 22 December 2026 at 1440 by 900, counting only text a visitor can see.

| Page | Length | Words | Pictures |
|---|---|---|---|
| Home | 6.7 screens | 1,042 | 0 |
| GTM Engine | 21.2 screens | 4,656 | 11 screenshots, 5 of them in a row |
| Job Radar | 9.4 screens | 2,075 | 0 |
| Pharmacy lead table | 6.3 screens | 1,044 | 2 |
| Signal Machine | 5.9 screens | 948 | 2 |
| Wavess | 5.7 screens | 1,039 | 0 |
| Decisions | 12.5 screens | 1,827 (205 rows) | 0 |

1. **The sentence that says what Mohamed builds is small and grey.** The name and the job title are the big text, so the 10-second test starts in the wrong place.
2. **The first project starts 1.7 screens down** (2.3 on a phone), and the home page has no picture of any system.
3. **Five projects look the same:** a one-liner (18 to 55 words), four numbers and a list of up to 15 tools. Nothing tells the eye which one to open.
4. **The GTM case study gives no way in.** It has no summary, no contents list and no sign of progress, and seven sections in a row (about 2,280 words) have no visual.
5. **The best findings are inside paragraphs:** approvals against replies by lane, and the vendor scores.
6. **Every pipeline uses the same stepper,** so five different systems look like one.

What works and stays: the palette, the three type families, the claims ledger, the case study texts, the honest failures, the decision log, the CV and every address.

## 2. Direction

**3D where the data has volume. Flat where people read.**

- A model exists only when it is built from real data: run counts, workflow exports and the claims ledger. Change the file and the picture changes. The Wavess layers are the exception: they show parts and connections, no amounts.
- Anything that has to be read exactly (comparisons, states, dates) is HTML or SVG.
- One message per screen: the picture or the number first, then one sentence. About 80 words at most.
- The reader picks the depth: one minute, five minutes or everything.
- A model plays once when it comes into view, for under five seconds, then rests. Scrolling is never taken over.

## 3. Page by page

### Home

| Section | What it shows | Source |
|---|---|---|
| Hero | The headline at full size, one sentence, two buttons, and one real run as a sieve | `profile.json`, run of 8 October 2026 |
| Work | The GTM Engine workflow across the page, then the other four projects in pairs, each with its own model, one sentence, two numbers and a link | `projects.json`, claims |
| Tools by project | A grid: which tool is used in which project. Replaces five long lists | `projects.json` |
| Four rules | Each rule with one sentence, one number and its decision, then a link to the log | `profile.json`, claims G3, J5, J18, G9 |
| About | Two short paragraphs next to a timeline | `profile.json`, `experience.json` |
| Contact | As today | `profile.json` |

### GTM Engine

1. Cover with the workflow model and four facts.
2. A bar that stays in view: how much time do you have (1 minute, 5 minutes, everything), the current section and the progress. On wide screens a section list stays in view too.
3. In short: the problem, what I built, what happened, and four numbers.
4. How it works: the workflow on its eight stages. Choosing a stage in the list or on the model shows one sentence about it.
5. The filter as one square per company, the approval rules as a state diagram, approvals next to replies by lane, the two vendors on one scale, the agent's one way in, Clay and HubSpot, the three kinds of lead, what broke and what changed, five decisions, the screenshots as a gallery, next steps.
6. "Everything" shows today's full text inside the same sections. No sentence is removed.

### Other case studies

The same template, with visuals that fit each project:

| Project | Model | Charts |
|---|---|---|
| Job Radar | Radar: sources, postings, gates, matches (J10, J12, J17, J18), and the workflow on five plates | Sources by kind (J10); postings, model calls and matches per run |
| Wavess | Layers: three services, the shared core, the infrastructure | The five access layers (W10), the router's three paths (redrawn today, restyled), six sprints (W7) |
| Signal Machine | Sorter: where each job post went (S2, S3, S5) | Companies sent to a person before and after the tier 1 rule: 38 and 8 of 49 (S6, S3) |
| Pharmacy lead table | Pin field: leads by tier (P5) | Owners found at each paid step (P8, P4); the distance rule against a useful one (P7) |

### Decisions, CV, link previews

- **Decisions:** no new visual. Search, filters and deep links stay.
- **CV:** no change. It prints on one A4 page.
- **Link previews:** the `next/og` images get the still of the project's model.

## 4. Every visual and its source

| Visual | Used on | Built from | Drawn with |
|---|---|---|---|
| Sieve | Home | `projects.json` sieve counts (G1, G2, G3) | three.js |
| Workflow | Home, GTM Engine, Job Radar | The public, sanitized n8n exports | three.js, and a flat SVG view |
| Radar | Home, Job Radar | J10, J12, J17, J18 | three.js |
| Layers | Home, Wavess | The architecture in the case study | three.js |
| Sorter | Home, Signal Machine | S2, S3, S5 | three.js |
| Pin field | Home, pharmacy | P5 | three.js |
| Unit chart | GTM Engine | G1, G2, G3; G69, G70 | HTML and CSS |
| Dot plot | GTM Engine | B12 to B16 | HTML and CSS |
| State diagram, agent diagram | GTM Engine | The review function in the public schema; the case study text | SVG, one drawing for wide screens and one for phones |
| Timeline | Home | `experience.json` | HTML and CSS |

Two changes keep these honest in the real site:

- **Numbers in charts come from the ledger.** Claims store sentences today, so the prototype reads the numbers out of them and fails when a sentence changes. In the site, a claim row gets an optional `data` field, for example `{ "approved": 11, "reviewed": 67 }`, and `check:content` fails when a number in `data` is not in the claim's own text.
- **Workflows come from the exports.** A script reduces each public export to node type, name, position, stage and links, and writes it to `content/workflows/`. The node and link counts are not printed anywhere, because they are not claims.

## 5. Tools and libraries

Sizes are gzip, measured with esbuild on 22 December 2026, with React left out because the site already has it.

| Library | Size | Verdict |
|---|---|---|
| three.js 0.187.0, written directly | 141 KB, plus 18 KB for the stage and all models | **Add.** One dependency, exact control over loading, stills and labels |
| `@types/three` | Development only | **Add.** TypeScript is strict here |
| HTML, CSS and SVG | No script | **Use** for every chart, diagram and timeline |
| React `<ViewTransition>` | Part of React 19.3, no configuration in the App Router | **Use.** The project's model grows into the case study cover |
| CSS scroll-driven animation | No script | **Keep** the small reveal that exists. No new use |
| Motion | 33 KB | **Remove.** Installed, but nothing in `app/`, `components/` or `lib/` imports it |
| React Three Fiber, with drei | 245 KB, 270 KB | No. Nearly twice the weight for the same picture, and one canvas per scene by default |
| OGL | 16 KB | No. Light, but shadows, materials and instancing would be written by hand |
| React Flow | 86 KB | No. It is made for editing workflows. These are only looked at |
| GSAP with ScrollTrigger | 44 KB | No. Nothing here is tied to scrolling |
| Lenis | 7 KB | No. It changes how the page scrolls |
| Spline | Not measured | No. Its scenes are drawn by hand, not built from the data |

three.js stays pinned at 0.187.0 (30 October 2026). 0.188.0 came out on 21 December, one day before this plan.

## 6. How the 3D stays fast and readable

**Loading.** The server sends the text, the labels and a still picture of each model (WebP, one per palette and layout, 10 to 92 KB). After the page has loaded, and only near a model, the browser fetches three.js, builds one model at a time and compiles its shaders in the background. The still fades into the live model. In the prototype the labels appear when the model starts; in the site, the script that renders the stills also saves where each label sits, so the labels are in place from the first paint. The live model keeps the proportions of its still at every size, so nothing moves when it takes over.

**Drawing.** One WebGL context serves the whole page. Each model is drawn off screen and copied to its own canvas, so browsers' limits on contexts never matter. Nothing is drawn while nothing moves.

**Reading.** Labels are HTML placed over the model. Every model has a text description, every chart prints its numbers, and the section list, the stage list and the depth switch work from the keyboard.

**Without 3D.** With no WebGL or no JavaScript, the still and its labels stay, and the full text shows. With reduced motion, the model shows its final state and does not move. On Save-Data connections the still stays and a button loads the model.

### Measured on the prototype

Final prototype, 1440 px wide, counted on 23 December 2026:

| | Live site | Prototype |
|---|---|---|
| Home, visible words | 1,042 | 700 |
| Home, length in screens | 6.7 | 6.2 |
| Home, screens before the first project | 1.7 | 1.0 |
| GTM case study, words | 4,656 | 263 (1 minute), 1,116 (5 minutes), 5,412 (everything) |
| GTM case study, length in screens | 21.2 | 1.9, 8.7, 24.7 |

Speed, three runs on 23 December 2026: first paint 0.6 s on a laptop, 1.6 to 1.9 s with the processor slowed four times; longest task while loading 68 to 122 ms on the laptop and 487 to 682 ms in the slowed test; layout shift 0 to 0.023. The live site gave 1.5 to 1.7 s and tasks up to 638 to 673 ms in the same slowed test. The keyboard, contrast (lowest 5.5 to 1), no-JavaScript and no-WebGL checks pass.

## 7. Decisions, recorded

Recorded in `docs/ADR.md` on 23 December 2026: **P-16** (3D models built from project data, in three.js, hero A), **P-17** (the script budget, restated) and **P-18** (a wider page, sentence-case labels, models without panels).

## 8. Rules and documents to update in phase 17

- `CLAUDE.md`: the stack line for `motion`, the line about allowed libraries, rule 5 (budget, "the hero sieve is the only heavy client component"), the project layout.
- `.claude/skills/design-system/`: `SKILL.md` (width, labels, motion, panels), `tokens.md` (`mark`, `mark-off`, `amber-mark`; the new type scale follows in phase 18, because the live pages share its classes), `sieve.md` (is now `models.md`, about all models and charts), `anti-patterns.md` (decorative 3D with no data).
- `.claude/skills/case-study/`: where the models and charts are described. The new template follows in phase 19.
- `.claude/skills/visual-qa/`: wait for models, and check the page without WebGL, without JavaScript and with reduced motion.
- `docs/BRIEF.md`: the order of the home page and the case study page.
- Added while building: `.claude/skills/content-guard/` (numbers in a claim's `data`, the two new checks), `.claude/agents/design-critic.md` (the two layouts, models and charts), `docs/BUILD_PLAN.md` (a pointer to this plan).

## 9. Phases

One phase per request. Each ends with `npm run check:content`, `npm run build`, the `visual-qa` skill, a `design-critic` review, fixes, and a commit. No push unless asked.

### Phase 17: foundations (done on 23 December 2026)

- ADR P-16 to P-18 and the updates in section 8.
- Add `three` 0.187.0 and `@types/three`, remove `motion`.
- `lib/three/`: the stage and the models, in TypeScript. `components/Model/`: a server component for the still, the labels and the description, and a small client part that loads the stage.
- Server-rendered chart parts: unit rows, dot plot, bar pair, grid, timeline.
- The `data` field on claims and its check; `content/workflows/` and its script; the stills in `components/Model/stills/`.
- A development-only page that shows every part.

Accept when: every part works in both palettes, with reduced motion, without WebGL and without JavaScript; no route's first load contains three.js; losing the WebGL context leaves a picture in place; the live pages look the same as before.

Result, measured on 23 December 2026 on production builds in Chromium:

- Both palettes, reduced motion, no WebGL, no JavaScript, Save-Data, resizing, print and keyboard: every model and chart keeps its picture and all its labels. Without WebGL, and on Save-Data before the click, three.js is never requested. The printed page is the same with live models and with stills.
- From still to live: at eleven widths from 360 to 1920 px no label and no line moves by more than 0.2 px, and at most 1.3% of the points of a picture differ (edge smoothing).
- Lost WebGL context: every model shows its still with all its labels, in the palette of that moment, and then returns to exactly the same 3D picture. After a crash of the browser's graphics process Chrome still draws the models but copies only empty pictures from them, so there the stills stay.
- First scroll, filmed frame by frame while the models were still being made (a phone-sized window slowed four times, and a laptop): once its picture is there, no model is ever empty. The barest frames are the start of a run, with the plates in place and the cubes or pins still to come.
- Accessibility: axe finds nothing in six cases (1440 and 360 px, both palettes, live and still). The lowest text contrast is 4.98 to 1.
- Runs: the first one of a model takes 2.6 to 4.8 s. "Run it again" plays at the model's own pace, up to 9.7 s for the engine's workflow.
- Size: the 3D file is 145.8 KB gzip, and no page's first load contains it. The first load is 138.5 KB on the home page, 143.5 KB on a case study and 138.9 KB on the decisions page, 132.7 KB of it the framework.
- Speed on `/parts`: largest paint 0.3 to 0.6 s on a laptop, 1.3 to 1.6 s on a phone-sized window with the processor slowed four times; layout shift under 0.001. The sieve is live after 0.7 to 1.2 s, and after 3.4 to 4.7 s in the slowed test.
- First visit in the slowed test, with a new browser for each of ten runs, so that no shader is compiled yet: the sieve is live after 4.2 to 6.2 s. Starting three.js takes 120 to 300 ms, the longest step after it 150 to 300 ms. One step took 440 to 530 ms before the shaders of the reflections were compiled in the background (`lib/three/reflections.ts`). The framework's own start takes 500 to 1270 ms there.
- In such a new browser every page paints later, also the ones without a model: largest paint 2.2 to 2.6 s there, 2.5 to 2.9 s on `/parts`.
- Design review by the `design-critic` agent: 15 points, all worked in. The main ones: only the review ring of the sieve glows, the radar and the platform lost what was decoration, every model says what one object is, the scene colors match the charts, and nothing moves when 3D takes over.
- Live pages: 40 captures (ten pages, two widths, both palettes) were compared with captures from before the phase. 34 are identical, and the other six differ in at most 16 points of edge smoothing. Two captures of the same build differ in the same way.

After this phase Next.js went from 16.4.0 to 16.5.3 (security fixes, 23 December 2026). Every page has the same markup as before. The first load grew by up to 1.9 KB gzip, all of it framework: 140.4 KB on the home page, 145.3 KB on a case study, 140.8 KB on the decisions page. The 3D file is 146.2 KB. These are the numbers to compare the next phases with.

### Phase 18: home (done on 24 December 2026)

Accept when: at 1280 by 800 the headline, the sentence and both buttons are visible without scrolling; the first project starts no later than one screen down at 1440 by 900; LCP is under 2.0 s with the applied throttling of P-11, and the largest element is text or a still; CLS is under 0.05; no task of the site's own code is longer than 200 ms at 4 times CPU slowdown, except the steps of the 3D code, which may take 300 ms after the page has loaded (P-17).

Result, measured on 24 December 2026 on production builds in Chromium:

- First screen at 1280 by 800: the headline ends at 501 px, the sentence at 580, the buttons at 656 and my availability at 702.
- At 1440 by 900 the work section starts 0.97 screens down. Before, it was 1.7, measured the same way. The page is 6.3 screens long (6.7) and has about 840 visible words (1,042), 125 of them labels in the models.
- Speed with the throttling of P-11, twelve runs with the computer otherwise idle: first and largest paint together at 1.62 to 1.96 s, one disturbed run at 2.20 s, and the largest element is the headline. The CV page, for comparison: 1.25 to 1.44 s. Layout shift 0. Before the page switch was left out on the first page of a visit, the headline came after 2.4 to 2.8 s (P-17).
- Longest step of the 3D code, processor slowed four times, a new browser for each run: 252 to 273 ms, after the page has loaded.
- Size: the first load is 140.9 KB gzip, 134.4 KB of it the framework. The 3D file is 146.2 KB and in no first load.
- Still pictures against live models, 24 comparisons (six models, two widths, both palettes): at most 0.2% of the points differ clearly, and no label moves.
- No JavaScript, no WebGL, Save-Data, a lost WebGL context, a palette switch, leaving and coming back, reduced motion, a window dragged from 1440 to 400 px, print: every model keeps its picture and all its labels.
- Keyboard: 43 stops, each with a visible ring, and every tooltip fits in the window. axe finds nothing in nine cases. The lowest text contrast is 4.9 to 1. Nothing sticks out at 16 widths from 360 to 1920 px.
- Design review: "fix then ship", 17 points. All are done, three of them in another way than proposed. The review wanted the two numbers under Signal Machine gone, because both are labels in its model: one number that is not in the model took their place (13 acceptance tests, already on the old home page). The space above the 123 in the Job Radar is 18 px instead of 24. And the headline breaks after "and", not before it.
- What the review changed for the next pages: the names of the plates stand under a model as text where they are too small to print, numbers are smaller than the title of their entry, a scale stands over the bars of the timeline, and text that cannot be clicked has no border. These rules are in the design-system skill.
- The timeline was drawn again after phase 20, on request: jobs and projects in two groups with a heading, the role under each name, and right under the dates a square for every month of work. What still runs or ended last comes first. Before, everything was in one list and the bars stood on lines of their own, far below their scale. The review of the new one had six points, and all are done.
- Not tested: Safari and Firefox (not on the computer this was built on), a real phone, a screen reader.

What changed on the other pages: the header and the footer have the new width and the text face everywhere, and the first page of a visit no longer fades in.

### Phase 19: GTM Engine (done on 24 December 2026)

Accept when: every current section link still lands on its section, opening the text when the chosen depth hides it; the text in "Everything" matches today's text; the choice of depth is kept for the visit and works from the keyboard; find in page reaches hidden text in browsers that support it; printing shows everything.

Known from phase 17: the names of the stages are printed on the plates only where they come out at 9 px or more, from about 780 px of width. So the page lists the stages as text, which is also how a reader picks one. The chosen stage gets a lighter plate, not a green one, and the other plates, the main path and the ring step back.

Result, measured on 24 December 2026 on production builds in Chromium, at 1440 by 900:

| | Before | 1 minute | 5 minutes (at first) | Everything |
|---|---|---|---|---|
| Length in screens | 21.2 | 2.5 | 10.0 | 26.3 |
| Words a reader sees | 4,656 | 350 | 1,236 | 5,603 |

- Every sentence of the old page is in "Everything". What is gone are the digits of the old stepper, the labels of the old unit chart (they are in the new one in other words) and the repeated link text under each screenshot.
- The seven section links that were online land on their heading, below the header and the bar, at every depth and at 1440 and 390 px. The last part cannot reach the top of a tall window, because the page ends there. A link into hidden text opens it, a link to a piece of text opens "Everything", and the browser's search finds hidden text and opens it.
- The choice of depth is kept for the visit, moves with the arrow keys and leaves the page when the reader opens another part of the site. Changing it keeps the heading being read in its place.
- Speed with the throttling of P-11, six runs with the computer otherwise idle: first and largest paint together at 0.96 to 1.27 s, layout shift 0. First load 148.3 KB gzip, 13.9 KB of it the page's own. The 3D file (146.9 KB) is in no first load.
- axe finds nothing in five cases. The lowest text contrast is 4.7 to 1 for small text, and 3.5 to 1 for the large number on a plate of the model. Nothing sticks out at 16 widths from 320 to 1920 px. No running text is longer than about 72 characters a line.
- Without JavaScript the page is open from top to bottom. Without WebGL the models show their pictures and labels, and the list of stages still works. Print has the whole text on 25 pages.
- Design review: "fix then ship". All points are done, two of them in another way than proposed: the numbers stay first in "In short", because they are the quickest part to scan, and the bright HubSpot picture is shown closer instead of darker.
- What the review changed for the other four: one axis for all text (labels left, everything else on the second of four columns), titles that break between their sentences, and pictures that stand beside the text they prove.
- Not tested: Safari and Firefox, a real phone, a screen reader.

### Phase 20: the other four case studies (done on 24 December 2026)

Accept when: each page passes the phase 19 checks, and every number in a chart comes from a claim.

Known from phase 17: the Signal Machine model names three groups (dropped, routed, to a person). Its seven exact values (S2, S5) belong in a flat chart on the case study.

Result, measured on 24 December 2026 like phase 19, in screens and in words a reader sees:

| | Before | 1 minute | 5 minutes (at first) | Everything |
|---|---|---|---|---|
| Job Radar | 9.4 and 2,092 | 2.5 and 318 | 7.0 and 1,073 | 13.7 and 2,950 |
| Wavess | 5.7 and 1,046 | 2.5 and 340 | 5.7 and 856 | 8.9 and 1,587 |
| Signal Machine | 5.9 and 955 | 2.3 and 312 | 5.7 and 740 | 8.9 and 1,444 |
| Pharmacy lead table | 6.3 and 1,054 | 2.3 and 296 | 6.5 and 872 | 9.5 and 1,561 |

- The parts only one page has each start with their picture. Job Radar: the five stages on the model, the three gates with one real drop, the sources, how a rule is changed, and the two versions side by side. Wavess: the layers, the five access checks, the three paths of the LLM router, the phases, and the requirements in "Everything". Signal Machine: the seven steps, what one run did with its posts and companies, and tier 1 before and after the second rule. Pharmacy lead table: the six steps, the leads that were kept, how the owners were found, and the two distance rules.
- The design review said "fix, then ship": the layout holds, the wording did not everywhere. Changed after it: a cover says what the project is for (`cover.text`), titles are clear when only they are read, a number at the top is the number of the chart below it, two bar charts in a row have one scale, the drawings have plain names on one line with the technical term under them, and two screenshots moved to "Everything" or show less until they are opened.
- An opened picture is never larger than its file. Before, small ones were stretched up to 2.8 times and looked soft, also on the GTM Engine page.
- Every sentence of the old pages is in "Everything". Gone are the labels of the old drawings, the captions that repeated the text above them, and the older counts of the Job Radar in the row of numbers (they have a sentence of their own now).
- The section links that were online (four on Job Radar, six on each of the others) land on their heading at every depth, at 1440 and at 390 px.
- The first screen on a phone was too slow at first: the picture on the cover waited behind the scripts, 1.6 to 2.2 s. It has priority now, and first and largest paint come together after 0.9 to 1.3 s (P-17 in the ADR).
- axe finds nothing, nothing sticks out at 16 widths from 320 to 1920 px, and the lowest contrast of small text is 5.0 to 1. Print has the whole text on 8 to 14 pages.
- All case studies share one template now. The old one and its classes are gone (`ProjectFacts`, `MetricRow`, `MetricValue`, the spec grid, the results row).
- Not tested: Safari and Firefox, a real phone, a screen reader.

### Phase 21: decisions, link previews, page transitions

Replaced on 25 December 2026 by phases 21 to 26 of `CINEMATIC_PLAN_2026-12.md`. Do not build it from here.

Accept when: search, filters and deep links on `/decisions` work as before; every page has its own link preview; the transition from a project to its case study is off under reduced motion.

### Phase 22: final check

Replaced on 25 December 2026 by phases 21 to 26 of `CINEMATIC_PLAN_2026-12.md`. Do not build it from here.

Real phones (one mid-range Android, one iPhone), keyboard, a screen reader, both palettes, print, PageSpeed on the preview deploy, and the 10-second test from the brief with two people. Then Mohamed runs `/ship`.

## 10. What needs Mohamed's OK

Decided on 23 December 2026: hero A (the sieve) and three.js; the order of the five rules in the sieve (inactive, no website, duplicate, team size, timezone; now claim G81); the short texts of the home page and the labels of the models; 3D steps of up to 300 ms (P-17).

Decided on 24 December 2026: the new short texts of the five case studies are online as they are.

Open: a photo for the About section (optional).

## 11. Not proven yet

- The phone numbers above come from a desktop browser with its CPU slowed down 4 times. No real phone has run the prototype.
- The speed limit of 2.0 s in a browser that has just started. With the fix of P-19 online, on a calm computer with the throttling of P-11, the largest paint of the live site came on 24 December 2026 after 1.65 to 2.26 s on the home page (six runs, median 1.99 s), 1.89 to 2.56 s on Wavess (four runs, median 2.14 s), 1.49 to 1.76 s on the decision log (five runs) and 1.68 to 2.20 s on the GTM Engine (three runs, median 1.76 s). In a browser that was already open, all four stayed under the limit: 1.48 to 1.96 s, 1.46 to 1.72 s, 1.25 to 1.33 s and 1.49 s. The home page has no room left and Wavess is slightly over, so nothing may be added to their first screens. Phase 22 measures both with PageSpeed.
- Everything so far was checked in Chromium only. Safari and Firefox are open: they were not on the computer used in phase 18.
- No reader has been timed. The 10-second and 5-minute goals are tested in phase 22.
- The prototype is one HTML file, so its page change is not a real route change. The transition is rebuilt with React in phase 21.

## 12. Sources

- Scanning: [layer-cake pattern](https://www.nngroup.com/articles/layer-cake-pattern-scanning/), [text scanning patterns](https://nngroup.com/articles/text-scanning-patterns-eyetracking/), [F-shaped pattern](https://www.nngroup.com/articles/F-shaped-pattern-reading-web-content/) (Nielsen Norman Group)
- Motion and scrolling: [scrolljacking](https://www.nngroup.com/articles/scrolljacking-101/), [content that fades in on scroll](https://www.nngroup.com/articles/scroll-fading-101/) (Nielsen Norman Group), [WCAG 2.2.2, pause, stop, hide](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide) (W3C)
- How long portfolios are looked at (sources disagree): [how hiring managers review UX portfolios](https://blog.uxfol.io/how-hiring-managers-review-ux-portfolios/)
- Loading: [the facade pattern](https://developer.chrome.com/docs/lighthouse/performance/third-party-facades) (Chrome for Developers), [main-thread cost of a three.js scene](https://discourse.threejs.org/t/why-a-heavy-three-js-scene-tanks-pagespeed-and-it-is-not-your-javascript/94734) (three.js forum)
- Libraries: [React Three Fiber v9 and React 19](https://r3f.docs.pmnd.rs/tutorials/v9-migration-guide), [React Flow and server rendering](https://reactflow.dev/learn/advanced-use/ssr-ssg-configuration), [GSAP and Motion compared](https://motion.dev/docs/gsap-vs-motion) (written by Motion)
- Page transitions: [view transitions in Next.js](https://nextjs.org/docs/app/guides/view-transitions)
