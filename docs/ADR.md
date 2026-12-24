# Decisions for the portfolio site

Add a new entry before adding a dependency, a third-party script or a new kind of page.

## P-01: Next.js over Astro, SvelteKit or React Router
- **Context:** A content site with a few interactive parts (the sieve, the decision log filters, copy buttons), built mostly by an AI coding agent, hosted on Vercel.
- **Options:** Astro is purpose-built for content sites and ships no JavaScript by default. SvelteKit is lean and fast. React Router (the successor to Remix) is solid for data-heavy apps. Plain React with Vite has no routing, metadata or static generation out of the box.
- **Decision:** Next.js 16 with the App Router, every route statically generated, server components by default.
- **Why:** AI agents produce the most reliable code for Next.js, Vercel deploys it with no configuration, and server components keep JavaScript off content pages, which closes most of Astro's performance advantage.
- **Trade-off:** More framework than a five-page site strictly needs. Mitigated by the 120 KB JS budget and the rule that only components with state or motion are client components.

## P-02: Content as files, no CMS
- **Decision:** JSON and MDX in `content/`, versioned with the code.
- **Why:** One author, infrequent edits, and every number must be reviewable in a diff. A CMS would hide changes from review.
- **Trade-off:** Editing needs a commit. Acceptable for one author.

## P-03: Claim ledger for every number
- **Decision:** Numbers render only from `content/claims.json` by ID, each with a source, date and status. `check:content` fails the build on an unknown ID.
- **Why:** The site's credibility depends on numbers matching the run logs. The old CV had unsupported claims (see `content/claims.md`).
- **Trade-off:** Writing copy is slower. That is the point.

## P-04: No UI kit, no icon pack, one font family
- **Decision:** Hand-built components on Tailwind tokens. Archivo only, using its width axis.
- **Why:** UI kits and their defaults are the strongest signal of a generated site. One variable family keeps the font payload small and the voice consistent.
- **Trade-off:** More components to write, all of them small.

## P-05: Two-ink risograph concept
- **Decision:** One blue ink, one sunflower ink reserved for human judgment, paper. No black, no gradients.
- **Why:** Ties the look to the work (small batches, reviewed by hand) and avoids the common generated palettes.
- **Trade-off:** Blue body text is unusual; it is chosen at 6.8:1 contrast so readability holds.

## P-06: The sieve as CSS-animated SVG
- **Options:** Canvas, WebGL, one `motion` component per dot, CSS transforms on SVG circles.
- **Decision:** Server-rendered SVG final state, CSS transforms driven by custom properties, one small client component to start it.
- **Why:** Works without JavaScript, is accessible as an image with a text alternative, costs almost no JavaScript, and does not block LCP.
- **Trade-off:** Less physical motion than a canvas simulation. Not needed.
- **Update (phase 2, measured):** CSS transforms on 377 SVG circles made Chrome restyle and repaint the whole SVG every frame: Lighthouse mobile TBT went from 50 ms to 510 ms on `/sieve-test`. The moving dots are now drawn on a temporary `<canvas>` over the drawing for the 2.4 s of play (same timing and easing), then removed. Everything else holds: the final state is server-rendered SVG, the path, labels and review mark animate with CSS, the bin fills and counts follow the dots that have landed, and no-JS and reduced motion see the final state. TBT after the change: 50 ms, the same as an empty page.

## P-07: No contact form, no analytics at launch
- **Decision:** `mailto:`, a copy-email button and LinkedIn. No analytics script at launch.
- **Why:** A form needs a backend and spam protection; recruiters use e-mail and LinkedIn anyway. No script means no cookie banner.
- **Trade-off:** No visit data. Revisit with Vercel Web Analytics if needed (new ADR).

## P-08: Git auto-deploy paused until launch
- **Context:** The site lives in the same GitHub repo the old site was deployed from. On Vercel, that repo's `main` branch deploys straight to the production domains. Pushing the half-built site would replace the live one and break the CV link.
- **Decision:** `vercel.json` sets `git.deploymentEnabled` to `false`, so no push creates a deployment.
- **Why:** The old site and `/Mohamed-Landolsi-CV.pdf` stay live through the build phases, and the repo can still be pushed after each phase.
- **Trade-off:** No preview deployments from pushes. Before `/ship`: delete `vercel.json` (or set the flag to `true`) and make sure the Vercel project that receives the repo uses the Next.js preset. The current project was created for a static site.
- **Closed in phase 8:** the receiving project is `tech-ba-portfolio` (the repo was renamed from `tech-ba-portfolio`; Vercel follows the rename). It already holds `www.mohamedlandolsi.tech` (primary), `mohamedlandolsi.tech` (redirects to www) and the `mohamedlandolsi.dev` pair, so no domain had to move. Its preset was switched from static to Next.js, and `vercel.json` now turns git deploys back on and names the framework. The old site's last deployment stays in the project for an instant rollback.

## P-09: remark-frontmatter for case study files
- **Context:** Case studies in `content/case-studies/*.mdx` open with a YAML frontmatter block (slug, title, summary, status). `@next/mdx` does not understand frontmatter, so the block would render as text on the page.
- **Options:** Move the metadata into an `export const meta` in each MDX file (changes the content format and `check:content`); strip the block with a custom loader; the `remark-frontmatter` plugin.
- **Decision:** `remark-frontmatter` (part of the unified ecosystem MDX already runs on), passed to `@next/mdx` by name so Turbopack can use it. It only parses the block so it is left out of the output. The page reads status and title from the same block with a small parser in `lib/case-studies.ts`.
- **Why:** The content files stay as they are, and one small, stable plugin does one job at build time. Nothing ships to the browser.
- **Trade-off:** One more build dependency.
## P-10: Visual style from the reference page (supersedes P-04 and P-05 for the UI)
- **Context:** Mohamed found the two-ink risograph look unappealing and supplied a reference page whose design he wants the site to follow exactly (UI only, not its content).
- **Decision:** Dark navy by default with a light palette (system preference, plus a toggle for the visit), grid texture and soft ambient light, Space Grotesk for headings, IBM Plex Sans for text, IBM Plex Mono for labels and navigation, cyan for links and data, amber for status and the human review step, bordered panels with 1px cell grids, a sticky blurred nav, mono uppercase section tags.
- **Kept from the old rules:** content rules (claims, sentence case in the source, no emoji, no arrows in copy), AA contrast (the reference's faint grey and its light-mode amber and cyan are adjusted to pass 4.5:1), reduced motion, no-JS rendering, the sieve and its data.
- **Trade-off:** Three font families instead of one (still self-hosted through next/font). The design-system skill, its tokens and anti-pattern list, and CLAUDE.md still describe the old system and need updating before more UI work.
## P-11: Performance choices for phase 7 (fonts not preloaded, CSS not inlined, the JS floor)
- **Context:** Measured with Lighthouse mobile against the production build on localhost, once with simulated throttling (the PageSpeed default) and once with applied throttling (slow 4G: 150 ms RTT, 1.6 Mbps, 4x CPU). With applied throttling the case study's LCP was 2.2 s, over the 2.0 s budget: the stylesheets (render-blocking) and the four preloaded font files all started at about 0.6 s and shared the slow link, so the last stylesheet arrived at about 2.0 s.
- **Options measured (applied throttling, LCP on home, CV, decisions, GTM case study):** all fonts preloaded (as before): 1.8, 1.6, 1.6, 2.2 s. `experimental.inlineCss`: 1.0, 0.9, 1.0, 1.0 s, but every page's HTML grew 2.5 to 3 times (home from 17 to 46 KB gzip), because Next inlines the CSS twice (style tag and RSC payload), and the CSS is no longer cached across pages. Only the heading font preloaded: 1.8, 1.6, 1.6, 1.6 s. No font preloaded: 1.5 s on every route.
- **Decision:** No font is preloaded (`preload: false` in `app/layout.tsx`); CSS stays external. Text paints in next/font's size-adjusted fallback and swaps when the font arrives. A layout shift that the swap exposed on `/decisions` (a section tag that wrapped beside the title in one font and below it in the other, CLS 0.042) is fixed by always putting the tag on its own line under 480 px. CLS is now 0.001 or less on every route.
- **Simulated scores:** Lighthouse's simulation on localhost counts every request that finished before LCP, and on localhost everything finishes first, so it reports LCP of 2.6 to 3.0 s and Performance 93 to 96 for both this setup and the old one. The applied-throttling numbers above are the ones to trust locally; PageSpeed on the first preview deploy is the real check (phase 7 table in `docs/BUILD_PLAN.md`).
- **JavaScript budget:** every route loads 136 to 139 KB gzip of JavaScript (the `noModule` polyfill is skipped by modern browsers and not counted). Next.js 16.4 and React 19.3 are about 133 KB of that on every route; the site's own code is 4 to 7 KB (navigation, theme toggle, sieve, copy button, decision filters). Rule 5's 120 KB total cannot be met on this stack. **Open for Mohamed:** keep the rule and accept the framework floor, or restate it as "site code under 20 KB gzip per route on top of the framework".
## P-12: Real screenshots next to the redrawn diagram, redacted and served as they are
- **Context:** The case study showed the system only as a redrawn diagram. A technical reviewer wants to see the real canvas and the real output. Two of the six screenshots Mohamed supplied show what rule 2 forbids: the accounts tab lists prospect companies, and the Discord card is a draft addressed to a named founder.
- **Decision:** Screenshots are evidence, not decoration: each sits beside the text it supports and has a caption that says what to look at. Before a file enters `public/screenshots/`, anything that identifies a prospect is covered with a solid block (never a blur, which can be undone), and browser chrome and the account avatar are cropped away. The redrawn diagram stays, because the canvas is unreadable on a phone.
- **How they are served:** palette PNGs of 18 to 96 KB at their original size, lazy-loaded with `next/image` in `unoptimized` mode. Width and height are read from the file at build time, so nothing shifts. The caption links to the same file at full size.
- **Why not the image optimizer:** the wide canvases are thumbnails at page width whatever the encoding, and the files are already small. Serving them as they are keeps their text sharp at full size and adds no runtime dependency.
- **Not decided by covering a name:** a draft written to a real person stays out even with the name covered, until Mohamed says otherwise. Rule 2 lists the draft text on its own, apart from names. He allowed one such file, the Discord review card with the recipient's name and company covered, on 8 October 2026. That is a decision about that file, not a change to the rule.
- **Trade-off:** Redaction is a manual step for every new screenshot. `check:content` checks that a listed file exists and has alt text and a caption; it cannot tell whether a name is still visible. Look at every file before committing it.
## P-13: Four small interaction effects, in CSS
- **Context:** Mohamed asked for simple effects on clicks, page changes, the palette switch and the copy button. The motion rule allowed only the sieve, hover lifts, status glows and the scroll reveal.
- **Decision:** Four effects, each under 0.4 s: a press dip (scale 0.98) on everything that lifts on hover; a fade and 6px rise when a page opens (`app/template.tsx`, one CSS animation); a cross-fade of the whole page when the palette changes, with the new icon fading in; a label cross-fade and a cyan outline on "Copy e-mail". The design review removed a pop on the copy button and a spin on the icon: nothing overshoots and nothing rotates. The list in the design-system skill's `tokens.md` is the new limit.
- **Why CSS:** no library, about 30 lines of JavaScript in total (the palette cross-fade calls the browser's View Transitions API and falls back to an instant switch), nothing that blocks the first paint, and the page still reads without JavaScript.
- **Trade-off:** The page-open fade starts at opacity 0, so the first paint of text comes one frame later. Browsers without View Transitions switch palettes at once, as before. All four are off under `prefers-reduced-motion`.

## P-14: The sieve redrawn as a flow (supersedes the composition in P-06, keeps its technique)
- **Context:** On 28 November 2026 Mohamed called the hero section ugly. The field of dots, two gate lines and five halftone bins were three separate objects with dead space between them, the bins hung far below the field, the rules were hidden behind hover, and the whole figure sat below the first screen at 1440 by 900. He suggested libraries such as three.js or Remotion.
- **Options:** a WebGL particle scene (three.js, about 140 to 150 KB gzip on top of a home page that already loads about 180 KB, no server-rendered state, no text without JavaScript); a Remotion-rendered video (no real text, a video file in the hero; Remotion is meant for rendering video); a flow chart in SVG with the same canvas play (no new dependency).
- **Decision:** A flow: one source bar, one band per output as wide as its count, nodes, and labels that print each rule. The 23 that passed run on along a track to the amber review mark. Server-rendered SVG and HTML, a temporary canvas for the moving dots (P-06 unchanged), and the play now waits until 25% of the figure is on screen. The hero lost its eyebrow (the availability chip already says it), its CV button moved onto the chip row in cyan (a download is an action, not a status), and the run section moved up, so the run plays on the first screen at 1440 by 900.
- **Why:** The picture is the data (band width is the count) and reads left to right in one look; nothing is added that is not in the claim ledger; the site's own code stays a few KB.
- **Trade-off:** Running totals between rules are not shown, because the order in which the engine applied the rules is not a claim. Below 1024px the drawing is capped at 440px wide; on tablets its rows run into the room on its right. Remotion is kept for re-rendering the walkthrough video instead.

## P-15: The run as a unit chart; work, results and pipelines without boxes in boxes (supersedes the composition in P-14)
- **Context:** On 28 November 2026 Mohamed found the Sankey flow (P-14) and the boxed project cards still ugly. Looking again: the largest shape in the flow was the grey band of 234 rejected companies, so the noise outweighed the 23 that passed; the halftone source read as texture; the drawing sat in the left 40% with labels floating around it. The home page stacked three identical panels, each with a boxed number strip and a boxed spec grid inside; the pipeline diagrams were boxes, mostly empty, joined by arrows.
- **Decision:** The run becomes a unit chart in one panel: one square per company in a row per outcome, the 23 first, cyan with a soft light, then a lane of stages to the amber review chip; every count, reason and rule is text beside its squares. The play sorts a mixed field of squares into the rows on a canvas (P-06 technique). Work becomes editorial entries on hairlines (meta column, title, one-liner, four numbers between vertical hairlines, stack as tags, links); periods are mono faint, not amber badges. Case study results are numbers over short top rules. Pipelines are numbered steppers on a hairline track.
- **Why:** One square per company is the most literal honest picture of the run, and it puts the 23 first. Hairlines instead of nested boxes give the page one structure instead of three. Amber returns to status and the human step only.
- **Trade-off:** The unit chart is taller than the flow on phones (the 234 squares take about ten rows). The 377 squares are DOM nodes (in the HTML and again in the RSC payload); the home page is 16 KB gzip.

## P-16: 3D models built from project data, in three.js (supersedes the hero in P-15 and the rejection in P-14)
- **Context:** On 22 December 2026 Mohamed asked for a site that is easy to scan, attractive and modern, with three.js, 3D and more visuals. P-14 had turned three.js down on 28 November for its weight (about 140 to 150 KB gzip), for having no server-rendered state and for having no text without JavaScript. A clickable prototype with six models and two hero options was built and checked first. On 23 December Mohamed chose hero A (the sieve) with three.js.
- **Options (gzip, measured with esbuild on the prototype):** three.js written directly, 141 KB plus 18 KB for the stage and all models; React Three Fiber, 245 KB (270 KB with drei); OGL, 16 KB plus everything three.js brings for shadows, materials and text placement; stills only, no script; Spline (a hosted editor and runtime, scenes outside the repo).
- **Decision:** three.js 0.187.0, written directly, with one WebGL context for the whole page. A model is only drawn where the data has volume: the sieve, two real workflows, the Job Radar dish, the Wavess layers, the Signal Machine stacks and the pharmacy tiers. Charts, diagrams and all text stay HTML, CSS and SVG. The three objections of P-14 get an answer each: the 3D file loads after the page and only near a model, so it never competes with the first paint; the server sends a still of every model in both palettes; labels and descriptions are HTML that sits in its place from the first paint.
- **Why:** Five systems become recognizable at a glance, and each picture is its data (one cube is one company, one pin is one lead). Stills alone would give the look at no cost, and they stay as the fallback, but they cannot show how a run moves through the rules.
- **Rules that come with it:** a model without data behind it is decoration and does not ship. A model plays once, for under five seconds, when it is first seen, and never under reduced motion. The only glow is the review ring of the sieve. Without WebGL, without JavaScript or after a lost context the picture and its labels stay.
- **Trade-off:** A second language of drawing to maintain, script weight on pages with a model (the limit is P-17), and stills to render again whenever a model or its data changes (`npm run stills`; the build stops when a still is older than its data). P-14 did not show running totals because the order of the rules was not a claim. The sieve shows that order, so it became a claim before it was published: G81, confirmed by Mohamed on 23 December 2026. In phase 18 the sieve replaced the unit chart of P-15 in the hero. The unit chart stays in the GTM Engine case study until phase 19.

## P-17: The script budget, restated (closes the open point in P-11)
- **Context:** Rule 5 asked for less than 120 KB gzip of JavaScript per route. Next.js 16.4 and React 19.3 are about 133 KB on their own (P-11), so the rule could not be met on this stack and could not catch anything either.
- **Decision:** The site's own code stays under 20 KB gzip per route on top of the framework. The 3D file is counted apart: at most 170 KB gzip in total, requested after the page has loaded, and never on a route without a model. LCP under 2.0 s and CLS under 0.05 on a mid-range phone stay as they were.
- **Why:** A limit that can be met is a limit that gets checked. The part that delays reading (what loads first) is separated from the part that does not.
- **Trade-off:** A visitor who scrolls to a model still downloads its script. With Save-Data on, nothing is downloaded until they ask for it.
- **Added in phase 18, one exception:** no task of the site's own code is longer than 200 ms with the processor slowed four times, and the steps of the 3D code may take up to 300 ms (agreed with Mohamed on 23 December 2026). They run once, after the page has loaded, and starting three.js cannot be cut into pieces.
- **Added in phase 18, the first page does not fade in:** the page switch of P-13 started every page at `opacity: 0`, also the first one of a visit. The headline then only counted as painted one frame later, and on a slow phone that frame waited for the scripts and the web fonts: 2.4 to 2.8 s with the applied throttling of P-11, against 1.5 to 1.8 s without the fade. So `app/template.tsx` leaves it out on the first page, on every route.
- **Added in phase 20, the cover picture goes ahead of the scripts:** on a phone the still picture on the cover of a case study is the largest thing on the first screen. It was requested early but with low priority, so it waited behind 180 KB of scripts and came after 1.6 to 2.2 s with the applied throttling. With high priority it comes after 1.0 to 1.3 s. On the home page the headline is the largest element, so its picture stays as it was.

## P-18: A wider page, sentence-case labels, models without panels (changes the layout part of P-10 and P-15)
- **Context:** Every section of the site sits in one 920px column with a small mono uppercase tag, so everything has the same weight and a wide screen shows as little as a narrow one. The audit of 22 December 2026 found the first project 1.7 screens down and no picture above it.
- **Decision:** The shell grows from 920 to 1240px on pages as they are rebuilt. Running text stays narrow (at most 68 characters a line). The headline takes the size the name had. Labels, table heads and buttons are sentence case in the text face; mono is kept for IDs and code. Models and charts stand on the page without a border; panels stay for things that open or hold input.
- **Why:** Width goes to pictures, not to longer lines. Small mono capitals (0.72rem) are slow to scan.
- **Trade-off:** Until phase 21 the site holds two layouts. The pages that are not rebuilt yet keep the classes of P-10 and P-15, and the design-system skill says which is which. The header and the footer are shared, so they changed for the whole site with the home page (phase 18): on a page that is not rebuilt yet they are wider than its content.
- **Added in phase 19, three reading depths in one page:** a case study opens at "5 minutes" and hides its full text until the reader asks for it ("Everything"), a link points into it or the browser's search finds it (`hidden="until-found"`). The whole text stays in the HTML, so search engines, print and browsers without JavaScript get all of it. The cost is 13.9 KB of own script on that route and a page that is longer in the source than on the screen.
