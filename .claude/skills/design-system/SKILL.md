---
name: design-system
description: The visual system for mohamedlandolsi.tech (cinematic look, black glass in the dark mode and morning light in the light mode, Geist, two accents with fixed jobs, pictures and 3D models drawn from real data). Use before any UI, layout, styling, typography, color or motion work, and before creating or editing any component or page.
---

# Design system: black glass and morning light

The site looks like a film about real systems. In the dark mode they stand in a black studio: glass, a few lamps, and only what passed gives off light. In the light mode the same models stand there in white plaster, in the light of a morning window. Around the pictures everything is calm: one family of type, hairlines, a lot of room, and on the ground a faint pattern of empty plates.

**Light means yes.** What passed a check is lit. What was rejected stays dark, or plain plaster. The amber ring is the person who decides. Nothing else has a color.

Mohamed chose this look on 25 December 2026 from three running prototypes: A for the dark mode, C for the light mode, with a toggle in the header (ADR P-20 to P-26, `docs/CINEMATIC_PLAN_2026-12.md`). It replaced the navy console look of P-10 and P-18.

Read the reference that matches the task:

| Task | Read |
|---|---|
| Colors, type, spacing, components, motion, `globals.css` | `tokens.md` |
| A rendered picture or clip, a 3D model, a chart or a drawing | `models.md` |
| Before finishing any page | `anti-patterns.md` |

## Two layouts until phase 25

Colors, type, header, footer, buttons and links are new on every page since phase 21. The pages themselves are rebuilt one after the other (phases 22 to 25 of the plan):

| | Not rebuilt yet | Rebuilt |
|---|---|---|
| Pages | The other four case studies (24), then decisions, CV, walkthrough and 404 (25) | Home (22), GTM Engine (23) |
| First screen | Words beside a model, or a title alone | A rendered picture fills it, behind the words and the header (`components/Film/`): on the home page with a clip, on the cover of a case study without one |
| Further down | Live 3D models in their place beside the text (`components/Model/`) | On the home page the live 3D model of every project, large and without a frame: Mohamed likes them better there than rendered pictures (ADR P-24). In a case study the live model beside the list of its stages (ADR P-26). In the GTM Engine also the fall, the one scene that follows the scroll position |

A page has one of the two, never parts of both. Update this table in the commit that rebuilds a page. `/parts` shows every part of both.

## The rules that matter most

1. **Two accents with jobs.** `pass` (green) is for what passed a check, and for the main button under the pointer. `human` (amber) is for the person: my review, and the reader's own focus outline and selected text. Everything else has the color of the text: links, headings, a chosen filter, and marks that only count, such as a tool that was used or a month of work. No third accent.
2. **Light is in pictures only.** Glow, blur, grain, shadows and gradients exist in rendered pictures, soft shadows also in the live models. In CSS there is one exception, a fade or a soft edge in the color of the ground: behind text that stands on a picture or a model, under the header on a cover, around a table of marks, and where the pattern of the ground begins.
3. **One family.** Geist for everything that is read, Geist Mono for IDs and code. Large sizes are light in weight and tight. No label in mono, nothing in capitals, also not by CSS.
4. **A picture is its data.** Every object stands for one thing: a cube is a company, a pin is a lead. A picture without data behind it is decoration and does not ship. Labels and numbers are HTML, never part of the picture. The one decoration on the site is the pattern of the ground (ADR P-25): the plates of the models, empty and without light. Mohamed did not want a fully black page, but a clean one.
5. **Width goes to pictures, and text keeps to one line on the left.** Running text stays at about 70 characters a line, on the wide shell too. In a case study, labels, subheads and IDs stand left and everything they belong to starts at the second of four columns, so the eye finds both by going straight down (`tokens.md`, Layout).
6. **Hairlines for text, panels for things that open or hold input.** A panel is `--color-panel` with a 1px `--color-line-strong` border and 12px corners. A picture in a figure has the same corners. Never a box inside a box. Buttons and filter chips are fully round, and only the main button is filled with the color of the text.
7. **Motion has seven rules** (ADR P-23, on the home page changed by P-24): while the page rests, one thing moves at a time; one clip per page, which can be paused; labels travel with the camera; under reduced motion and with Save-Data only the still; text never waits and is never hidden, it is lit from the quiet color when the reader reaches it; the picture of a project grows into the cover of its case study; one scene on the whole site follows the scroll position, the fall in the GTM Engine, and a link leads past it (ADR P-26).
8. **Numbers are data.** A number is large and light, with a few words under it that say what it counts (on a phone beside it), and a step smaller than the title it belongs to. Two places turn that around, because there the numbers are the picture: the rows of numbers in a rebuilt case study, and the fall. In a row, numbers share one line and labels the next, however a range wraps. Every number comes from a claim ID (content-guard), in charts and pictures through the claim's `data`.
9. **Quality floor.** Responsive from 360px, a visible amber focus outline, AA contrast in both palettes and on every picture, links inside running text underlined, readable without JavaScript, without the clip and without WebGL.

## Before you write code for a page

State in a few lines: the sections, the components, the content files used, which picture or model carries which section, where green and amber appear and why, and what moves.

## After you build

Run the `visual-qa` skill in both palettes. Compare the screenshots to `anti-patterns.md`.
