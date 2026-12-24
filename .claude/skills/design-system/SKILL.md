---
name: design-system
description: The visual system for mohamedlandolsi.tech (dark console style, Space Grotesk / IBM Plex Sans / IBM Plex Mono, cyan and amber, 3D models and charts drawn from real data). Use before any UI, layout, styling, typography, color or motion work, and before creating or editing any component or page.
---

# Design system: engineering console

The site looks like a quiet engineering console: a dark navy page with a faint grid and soft ambient light, and two accents with fixed jobs. Cyan is data and links. Amber is status and human judgment (availability, the "My review" step). A light palette exists for readers whose system asks for it, and a toggle switches it for the visit.

What people remember are the models: real runs and real workflows, drawn in 3D from their own data. **3D where the data has volume, flat where people read** (ADR P-16).

This style comes from a reference page Mohamed supplied (ADR P-10 in `docs/ADR.md`). It replaced the earlier two-ink risograph system.

Read the reference that matches the task:

| Task | Read |
|---|---|
| Colors, type, spacing, components, `globals.css` | `tokens.md` |
| A 3D model, a chart or any other diagram | `models.md` |
| Before finishing any page | `anti-patterns.md` |

## Two layouts until phase 21

The site is rebuilt page by page (`docs/REDESIGN_PLAN_2026-12.md`, ADR P-18). A page has one of these two layouts, never parts of both:

| | Not rebuilt yet (P-10, P-15) | Rebuilt (P-18) |
|---|---|---|
| Pages | The other four case studies, the walkthrough, the decision log, the CV, the 404 page | Home, the GTM Engine case study |
| Width | `.shell`: 920px | `.shell` with `.shell-wide`: 1240px |
| Labels, table heads, buttons | Plex Mono. Tags and kickers are uppercased by CSS | Plex Sans, sentence case. Mono only for IDs and code |
| Titles | `.type-h1` for the page. Title left, mono tag right for a section (`.sec-head`, `.sec-tag`) | `.type-display` for the headline, `.type-chapter` for a section, `.type-entry` for an entry. No tags |
| Numbers | Cyan, weight 700 (`.metric-row`, `.proof-num`) | The text color, weight 600 (`components/Fact`). Cyan only for what passed, amber only for the human step |
| Panels | Around instruments: the run, diagrams, decisions, spec grids | Only around things that open or hold input. Models and charts stand on the page |

The header and the footer are the same on every page and already have the rebuilt look.

Update this table in the commit that rebuilds a page.

## The rules that matter most

1. **Two accents with jobs.** Cyan (`--color-cyan`): links, data, anything that passed a check. Amber (`--color-amber`): status (my availability, a superseded decision) and the human step (the "My review" mark, the review step in diagrams), and focus outlines. Filled shapes in charts take the mark colors (`--color-mark`, `--color-mark-off`, `--color-amber-mark`). No third accent, no gradients on text or buttons.
2. **Three families, three jobs.** Space Grotesk for headings and numbers. IBM Plex Sans for running text. IBM Plex Mono for IDs and code, and for labels where the page is not rebuilt yet. Never mono for paragraphs.
3. **A model or a chart is its data.** Every object in a model stands for one thing: a cube is a company, a pin is a lead. A model without data behind it is decoration and does not ship. Labels and numbers are HTML text, never part of the picture.
4. **Width goes to pictures, and text keeps to one line on the left.** Running text stays at about 70 characters a line, on the wide shell too. In a case study, labels, subheads and IDs stand left and everything they belong to starts at the second of four columns, so the eye finds both by going straight down (`tokens.md`, Layout).
5. **Hairlines for text, panels for things that open.** Editorial content (the Work entries, the parts of a case study) sits on hairlines, with no box around it and never a box inside a box. A panel is `--color-panel` with a 1px `--color-line-strong` border and a 3px radius; related cells share one panel, separated by 1px lines. No shadows and no glows, except the review ring of the sieve.
6. **Sentence case in the source.** Where a tag shows in capitals, CSS does it (`text-transform`). Headings, buttons and copy stay sentence case.
7. **Motion is small and optional.** A model plays once, for under five seconds, when it is first seen, then rests. Scrolling is never taken over. The rest is listed in `tokens.md`: 1 to 2px lifts on hover and four short interaction effects. Nothing appears on scroll. Everything stops under `prefers-reduced-motion`.
8. **Numbers are data.** A number is large, in Space Grotesk, with a few words of running text under it that say what it counts (on a phone beside it). In a row, numbers share one line and labels the next, however a range wraps. Every number comes from a claim ID (content-guard), in charts and models through the claim's `data`.
9. **Quality floor.** Responsive from 360px, visible amber focus outline, AA contrast in both palettes (the faint grey and the light-mode accents are tuned for 4.5:1, see `tokens.md`), links inside running text underlined, readable without JavaScript and without WebGL.

## Before you write code for a page

State in a few lines: which of the two layouts the page has, the sections, the components, the content files used, which model or chart carries which section, where amber appears and why (status or a human step), and what moves.

## After you build

Run the `visual-qa` skill in both palettes (emulate `prefers-color-scheme` dark and light). Compare screenshots to `anti-patterns.md`.
