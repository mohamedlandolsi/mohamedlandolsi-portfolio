# Brief: mohamedlandolsi.tech

## Who it is for

| Reader | Arrives from | Needs to leave with |
|---|---|---|
| Hiring manager or GTM/RevOps lead at a B2B startup | LinkedIn, an application, a cold message from Mohamed | "He builds real GTM systems, documents his decisions, and is honest about numbers." A reason to book a call. |
| Founder who might hire a contractor | A cold LinkedIn note sent by the GTM Engine itself | Proof that the message they got came from a careful system, not a spam tool. A one-click way to reply. |
| Technical reviewer | The GitHub repo or Loom | Architecture, decisions and failure stories they can check against the repo. |

## Positioning

GTM automation and integration engineer. n8n, Clay, APIs, LLM routing. Remote, UTC+1, EU-hours overlap.

The differentiator is not the tools (everyone lists n8n and Clay). It is the discipline: rules before models, provider fallback, telemetry before rewrites, a written decision before a workflow, and a human approving anything that reaches a customer. The site proves this with real run data and real bugs.

## Concept: small batch

Mohamed's systems screen hundreds of companies so that a few carefully reviewed messages go out, the opposite of mass outreach. The site looks like a quiet engineering console (see the design-system skill and ADR P-10): a dark navy page with a faint grid, cyan for data and links, and amber reserved for status and human judgment (the review step).

What people remember are the **models**: real runs and real workflows, drawn in 3D from their own data (ADR P-16). The first is the **sieve** in the hero: 377 real companies from one real run fall through real rule gates, and 23 move on, ending at an amber "my review" ring. Each project has one model of its own. Everything else on the site is quiet, and everything that has to be read exactly is flat.

The site is rebuilt this way page by page: phases 17 to 22 in `docs/REDESIGN_PLAN_2026-12.md`. Where a page still has its older form, this brief says so.

## Sitemap

| Route | Purpose | Content source |
|---|---|---|
| `/` | Hero with one real run, work, tools by project, four rules, about, contact | `profile.json`, `projects.json`, `decisions.json` |
| `/work/personal-gtm-engine` | Case study, with a video walkthrough at `/walkthrough` | `case-studies/personal-gtm-engine.mdx` |
| `/work/job-radar` | Case study | `case-studies/job-radar.mdx` |
| `/work/wavess` | Internship case study | `case-studies/wavess.mdx` |
| `/work/signal-machine` | Case study of a prototype | `case-studies/signal-machine.mdx` |
| `/work/pharmacy-lead-table` | Case study of a take-home assignment | `case-studies/pharmacy-lead-table.mdx` |
| `/decisions` | Searchable decision log across projects, deep-linkable by ID | `decisions.json` |
| `/cv` | One-page HTML CV, print-ready, plus a PDF download | `profile.json`, `experience.json`, `skills.json` |
| `/404` | "This page did not pass the gates." plus links home and to work | |

No blog at launch. No `/about` page (about lives on the home page). No contact form: `mailto:` and LinkedIn.

## Home page, in order

From phase 18 on. Until then the live page has its older order: the name first, the run as a unit chart, work, how I work, a decisions teaser, about, contact.

1. **Header**: wordmark (name), links: Work, Decisions, CV, Contact (anchor), and the palette toggle. Nothing else.
2. **Hero**: the headline at full size, one sentence, two buttons. Beside it the sieve, with a caption naming the run and its date.
3. **Work**: the GTM Engine across the page with its real workflow as a model, then the other projects in pairs. Each one has its model, one sentence, two numbers and a link to the case study.
4. **Tools by project**: a grid of which tool was used where. It replaces the list of tools under each project.
5. **Four rules**: each with one sentence, one number and a link to the decision that shows it in practice (deep link to `/decisions#ADR-...`). Not numbered: they are not a sequence. After them, one line with the count from `decisions.json` and a link to the log.
   - Rules before models (ADR-004)
   - Every provider has a fallback (ADR-034 or ADR-072)
   - Telemetry before rewriting (ADR-JR-17)
   - A person approves what leaves (ADR-005)
6. **About**: two short paragraphs, education and languages in one line each, beside a timeline. Optional photo.
7. **Contact**: availability text, e-mail (copy button plus `mailto:`), LinkedIn, GitHub, CV.
8. **Footer**: name and year. Source link to the site repo.

## Case study page

From phase 19 (GTM Engine) and phase 20 (the others): a cover with the project's model and four facts, then a bar that stays in view with the reading depth (1 minute, 5 minutes, everything), the current section and the progress. Every section starts with a picture or a number. "Everything" holds today's full text: no sentence is removed.

Until then: summary facts (role, period, status, stack, links) in a spec grid above the text. Then: the problem, what I built (with a redrawn diagram in the console style), decisions that mattered (embedded, expandable, linked to `/decisions`), what broke and what changed, results (metric row), what I would do next, links.

## Decision log

All decisions from `decisions.json`, grouped by project, newest project first. Filter by project and status, free-text search over title, context and decision. Each row collapsed shows ID and title; expanding shows context, decision and trade-offs. URL hash opens and scrolls to a decision. Superseded decisions show what replaced them.

## Success criteria

| Criterion | Check |
|---|---|
| A first-time visitor can say what Mohamed builds after 10 seconds | Hallway test with 2 people |
| Every number on the site traces to `content/claims.json` | `npm run check:content` |
| Looks unlike a template | `design-critic` review passes; nobody can name the template |
| Fast | Lighthouse mobile: Performance 95+, Accessibility 100, Best Practices 100, SEO 100 |
| Works without JavaScript | Home, case studies and CV readable with JS disabled; charts and models show their final state |
| Works without 3D | Without WebGL, with reduced motion or with Save-Data, every model leaves a picture with the same labels |
| Prints | `/cv` prints to one A4 page |

## Open items for Mohamed

- Check the Wavess job title against the internship certificate (the site uses "Software engineering intern" with its scope in parentheses).
- Loom link (the repo URLs for both projects are in `content/projects.json`).
- Optional: a photo for the About section (rendered as a blue and yellow duotone).
- Your updated CV PDF at `profile.links.cv_pdf` (the hosted PDF still has the phone number and claims that `content/claims.md` marks as unsupported).
