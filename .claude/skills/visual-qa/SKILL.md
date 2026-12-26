---
name: visual-qa
description: Screenshot-based visual, responsive and accessibility check for mohamedlandolsi.tech using the Playwright MCP server. Use after building or changing any page or component, and before committing UI work.
---

# Visual QA

Look at what you built. A screenshot catches what the code review misses.

## Setup

The Playwright MCP server is configured in `.mcp.json`. The dev server must be running (`npm run dev`, port 3000). Save screenshots to `qa/screenshots/<page>-<width>.png` (the folder is git-ignored). The dev server draws its own button into the corner: remove the `nextjs-portal` element before a capture.

## For each changed page

1. **Widths**: screenshot at 360, 768 and 1440 pixels wide, full page.
2. **Look at every screenshot yourself** (Read the PNG). For each one, write down:
   - Is the one bold element on this page obvious? Is anything competing with it?
   - Does anything match an item in the design-system skill's `anti-patterns.md`?
   - Any text over 70 characters per line, any orphaned single word on a heading, any overlap or clipping?
   - Does the pattern of the ground stay behind everything? No plate of it may look like a mark in a table or a chart.
   - Is green anything but something that passed, or the main button under the pointer? Is amber anything but my step, the focus outline or selected text?
3. **Overflow**: evaluate `document.documentElement.scrollWidth <= window.innerWidth` at 360px. Must be true.
4. **Keyboard**: press Tab through the page. Every interactive element must show a visible focus state in order, and nothing invisible may take focus. The skip link must appear first.
5. **Accessibility snapshot**: one `h1`, headings in order, landmarks present (`header`, `nav`, `main`, `footer`), every image and SVG diagram has a name.
6. **Console**: no errors or hydration warnings.
7. **Without motion, JavaScript or 3D** (every page with a picture, a model or a chart): with reduced motion everything shows its end state at once and nothing moves. Without JavaScript, and without WebGL, every model shows its still picture with all labels, and three.js is not requested.
8. **Both palettes**: emulate `prefers-color-scheme: dark` and `light`, screenshot the page at 1440 in each, and check contrast and the accents. Switch once with the toggle in the header, by mouse, by touch and with the keyboard. On a phone it stands in the header, and again in the first line of the open menu.
9. **Print** (`/cv` only): if the tool can save a PDF, confirm that it is one A4 page in dark ink on white, printed from either palette.

The first visits after a new build are slow, because the server resizes the screenshots of the case studies then. Open each page once before you time anything.

## Pages with rendered pictures

- **Text on a picture**: measure its contrast on the pixels around the letters, at the worst spot, in both palettes and at every width where the picture changes its size. At least 4.5:1. With a clip, measure at its start, in the middle and at its turning point.
- **Labels** stand at their objects at every width, also while the clip runs.
- **The edge of a picture** that fades into the page: look at it in a nearly square window, and at a pixel ratio of 1.25 and 1.75. A thin line there is a row that the fade does not cover.
- **What is lit** in the picture is as many as the data says passed. Count it.
- **A clip has four states**, and each one has to look right: running, paused by its button (mouse and keyboard), reduced motion, and Save-Data. In the last two the browser requests no clip. A clip also stops when it is scrolled out of sight.
- `check:content` stops on a picture that shows old facts. Then run `npm run film`, on a computer with a graphics card.
- `/parts` shows every picture and clip in both palettes.

## Pages with 3D models

- A model loads after the page, and only near the screen. Scroll to each one and wait for `[data-live]` on its `.model` before you capture it. A full-page capture without that shows still pictures, which is worth one capture of its own: both have to look the same.
- After a change in `lib/three/`, in `components/Model/` or in the data of a model: run `npm run stills` with the dev server running, then look at `/parts` at 1440 and 390 in both palettes. `/parts` exists under `npm run dev`, and in a build only with `PARTS=1`.
- `/parts` has buttons that take the WebGL context away and give it back. In between every model has to show its still with all labels, in the palette of that moment. Then the live model has to return.
- A model is missing on a full-page capture: capture the page again before you look for a fault. When several pages are drawn at once, Chrome sometimes hands out a first capture without one of the canvases, although the page shows it.
- No page may load three.js before its first model is near the screen.
- A browser without a window needs the flags `--use-angle=d3d11 --ignore-gpu-blocklist` on Windows. Without them it has no graphics card, and every model stays a still.

## The home page

- Titles, numbers and marks are lit when the reader reaches them (ADR P-24). A full-page capture shows most of them unlit. Capture screen by screen with a wait of two seconds, or with reduced motion, where everything is at its end.

## Then

- Fix everything you found.
- Ask the `design-critic` subagent to review the screenshot paths (pass it the file list and the page's purpose from `docs/BRIEF.md`). Treat its findings as a to-do list, not a verdict to argue with. If you disagree with one, tell Mohamed why.
- Re-run steps 1 and 2 after fixes.

## Before launch (once)

Run Lighthouse on a Vercel preview URL (PageSpeed Insights at pagespeed.web.dev, mobile). Targets: Performance 95 or more, Accessibility 100, Best Practices 100, SEO 100. Record the four scores in `docs/BUILD_PLAN.md` under phase 7.
