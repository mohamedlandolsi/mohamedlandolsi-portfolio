---
name: case-study
description: Structure, MDX components and review steps for project case study pages on mohamedlandolsi.tech (/work/[slug]). Use when building the case study route, writing or editing an MDX case study, or adding a new project.
---

# Case study pages

Case studies live in `content/case-studies/<slug>.mdx` and render at `/work/<slug>`. The matching entry in `content/projects.json` holds the summary facts, the cover and the links. The full text of a page is its source: short sentences and charts stand next to it, and nothing in it is dropped or changed for them.

All six pages have this structure (ADR P-18). `personal-gtm-engine.mdx` is the pattern for a long one, `signal-machine.mdx` for a short one. The GTM Engine is also the pattern for the cinematic look (ADR P-26); the other four follow in phase 24 and have the older cover until then.

## Page structure

1. **Cover** (from `projects.json`): the title, one or two sentences, role, period and repository. In the new look they stand on a rendered picture that fills the first screen, with one line that says what the picture is made of. In the older one they stand beside the project's live model. The sentence is the line of the home page, or `cover.text` where that line leaves out what the project is for. `cover.model` names the model, `cover.wide_only` leaves it out on a phone when the same model follows a screen later, and `cover.facts` adds more facts, each with a label (`href` makes one a link). A fact with a number needs a claim. `cover.film` gives a page the new cover. It needs `cover.alt` and `cover.labels` with it, and `cover.model` is then the model whose note stands on the cover. How to make the picture: `design-system` skill, `models.md`.
2. **The bar**, which stays in view: "How much time do you have?" and the part being read. From 1080px the list of parts stands beside the text, on smaller screens it opens from the bar.
3. **In short**: up to five numbers, then the problem, what I built and what happened, one or two sentences each.
4. **How it works**: the project's model or drawing with its steps. The model is live, because a reader chooses a step in the list or on the model (ADR P-26).
5. The parts only this project has, one question each. The title of a part is its answer ("377 companies in, 23 out"), and under it stands one chart, drawing or table. It has to be clear when only the titles are read: "The brief's distance rule let almost every lead through", not "The brief's rule fit almost every lead". A number in "In short" is the number of the chart below it.
6. What broke, and what I changed. Decisions that mattered. Results. What I would do next.

### Three depths, one page

| Depth | Shows | In the MDX |
|---|---|---|
| 1 minute | In short, How it works | `<Part from="1">` |
| 5 minutes (at first) | Every part with its chart | `<Part>` |
| Everything | The full text inside the same parts | `<Full>`, `<Part from="3">` |

The whole text is always in the page. Hidden text is `hidden="until-found"`, so find in page and links to a heading open it; print and a browser without JavaScript show everything. The choice is kept for the visit (`components/CaseStudy/depth.ts`, `Reader.tsx`).

**Ids are links.** An `id` that was ever online stays: move it to the part or the `<Full>` that holds its text now.

## MDX components

| Component | Use |
|---|---|
| `<Part id name title text? from?>` | A part. `name` stands in the list, so one to three words. `title` and `text` may hold numbers as `{G1}` or `{G68.startup_sends}` |
| `<Full id? title?>` | The full text of a part |
| `<Numbers claims>`, `<Numbers rows>` | Up to five numbers with the labels of the project, or with labels written for this place. A range ("1,039 to 1,637") belongs in a table, where it stays on one line |
| `<Brief problem built happened>` | The three short answers |
| `<ProjectSetup slug>` | Period, stack and related facts from `projects.json` |
| `<BuiltWith slug>` | The stack alone, under the drawing in "How it works" |
| `<Stages project figure texts review? open?>` | The steps of a workflow model. Choosing a step in the list or on the model shows its sentence. `project` needs a file in `content/workflows/` |
| `<Stories>` with `<Story name fix first?>` | What broke: the symptom, the fix in one line, the story inside. `first` shows it from the start, the others stand behind "Show the other 7" |
| `<Decision id open?>` | One decision from `decisions.json`, with a link into the log |
| `<Metric claim>` | A number inside a sentence, as the claim's `inline` phrase, with its source on hover or focus |
| `<Diagram name alt>` | A drawing from `components/diagrams/` with the alt as its name. A caption is optional: it says where the drawing comes from or what it leaves out, never what the text above it already says |
| `<RuleChart project id?>`, `<RuleList project>` | The rules of a sieve as one square per company, and as text. The `id` is for the link that leads past the fall |
| `<Fall project chart>` | One run as a scene that follows the scroll position. Only in "The filter" of the GTM Engine: the site has one such scene. `chart` is the `id` of the `RuleChart` that stands right below it with the same numbers |
| `<Shares heads rows tones>` | Parts of a whole in squares, several cases under each other |
| `<Counts claim rows title?>` | What a total is made of, one square per thing. A row can name its own `claim` and a `tone` |
| `<Pairs rows>` | Short points: what each is about, and beside it the sentence that says it |
| `<Words title>` | The words of a field, for readers who do not work in it. Closed at every reading time |
| `<Scores names rows>` | One or two scores per line on a scale from 0 to 100 |
| `<Bars title claim rows full?>` | One measure in two or three cases. A row can name its own `claim`. `full` names the number a bar over the whole width stands for, so two charts in a row have one scale |
| `<Rows heads rows room?>` | A small table. It becomes a list on a phone. `room="last"` gives the last column the room, `room="same"` makes two columns to compare, side by side on a phone too |
| `<GradeKey>`, `<BoldOrSafe>`, `<Cases>` with `<Case>`, `<Rounds>`, `<RoundTotals>`, `<Changes>` with `<Change>`, `<Predictions>` | Only for the prediction scorecard (`components/Scorecard/`). They read `content/scorecard.json`. `<Predictions>` is the list with search and filters, and a link like `#P004` opens a row |
| `<Screenshot project id near? upto?>`, `<Gallery project ids near?>` | Redacted pictures from `projects.json` (`screenshots`). A click opens the picture large on the page. `near` shows its upper left part closer. `upto` shows only its top, so many pixels of the file, for the first rows of a long table. A mostly white one gets `"bright": true` in `projects.json`: the dark palette dims it until the pointer is on it |
| `<Video project>`, `<Links slug>` | The walkthrough; repo, Loom and the decisions of the project as buttons at the end. A link that starts with `TODO` is left out |

They are registered in `mdx-components.tsx`. Numbers in a chart come from the `data` of a claim, never from the MDX. A table is `<Rows>`: Markdown tables are not supported.

A screenshot covers every prospect name with a solid block and has no browser chrome before the file enters `public/` (ADR P-12).

## Diagrams

| Name | Draw from |
|---|---|
| `gtm-engine-overview` | `docs/reference/gtm-engine-architecture.md` (first Mermaid diagram and the run order table) |
| `approval-states` | The review function in the public schema of the engine's repository |
| `agent-path` | The text of the case study, part "The agent" |
| `job-radar-overview` | `docs/reference/job-radar-spec.md` section 3 (as-built wiring) |
| `job-radar-v2` | The README of the job-radar repository (architecture, "The three gates") and the v2 runbook |
| `job-radar-rules` | The README of the job-radar repository (versioned config) and the v2 runbook |
| `signal-machine` | The README of the signal-machine repository ("How it works") |
| `pharmacy-lead-table` | The build guide and the Part 2 summary of the take-home |
| `prediction-scorecard` | The text of the case study, part "How it works" |
| `wavess-architecture` | `docs/reference/wavess/p69-069.png` (Figure 2.13). Redraw: Portal, Tropicc, Oceanss on top; Wavess-Core below; shared PostgreSQL, Redis, workers and LLM chain at the bottom. No client names |
| `wavess-access` | Report section 3.2.1 and Table 3.1 (the access layers, claim W10) |
| `wavess-llm-router` | Report section 3.2.2 and Table 3.2 (the three routing paths), with `docs/reference/wavess/p78-078.png` (Figure 2.18). Fallbacks are listed as a set: the report does not give their order |

Style: see the `design-system` skill (`models.md`, last section).

## Check a page

1. `npm run check:content`, `npm run build`, `npm run lint`.
2. Compare the text of "Everything" with the live page. Every sentence of the old page is there.
3. At each depth: every old link lands on its heading, below the header and the bar.
4. The keyboard moves the choice of depth, the list, the steps, the stories and the pictures.
5. Print has all the text. Without JavaScript everything is open. Without WebGL the model shows its picture and labels.
6. With a rendered cover: every word on it has 4.5:1 on the pixels around it, in both palettes, from 360 to 1920 and in a low window (1000 by 700). From the home page the picture grows into the cover and back, the title is never covered, and under reduced motion the page changes at once.
7. With the fall: scroll down, back up and fast. The stage is never empty, and "Skip to the chart" works with the keyboard. Under reduced motion, with Save-Data and without JavaScript there is one still with the number of those that are lit, and no request for a `.reel`. Capture it only after it has loaded (about 5 s after it comes near).
8. Then `visual-qa` at 360, 768 and 1440 in both palettes, at "5 minutes" and at "Everything".

## Publishing

Frontmatter `published` and `updated` are ISO dates (`2026-10-08`). Set `published` when the page first goes live and change `updated` whenever its content changes: the sitemap, the `article:` tags and the structured data read them.

Frontmatter `status: draft` pages build but are excluded from navigation and sitemap and carry `noindex`. Switch to `status: published` only after the `content-guard` checklist passes and Mohamed has confirmed any `verify` notes. The Wavess case study was published on 8 October 2026, after he confirmed his share of the work (recorded in `content/claims.md`). It never names clients or people and shows no product screenshots.

## Metadata

Each case study exports `generateMetadata` with a specific title ("Personal GTM Engine: outbound with rules first") and a description from the one-liner. Its structured data (TechArticle, SoftwareSourceCode with the repository) comes from `lib/structured-data.ts`. Its link preview comes from `lib/og.tsx`: the title, the one-liner (or the sentence of the cover, where the one-liner is longer than 200 characters) and the picture of the cover.
