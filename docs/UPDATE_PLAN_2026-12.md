# Update plan, December 2026

2026-12-16. What changed since the last site update (27 November 2026), the new claims it needs, and the pages to change, one phase per request. Phase 12 (facts) is done; phases 13 to 16 are open.

Sources read for this plan: Neon `delicate-king-10844221` (GTM engine) and `aged-thunder-50317516` (Job Radar), queried 2026-12-16 10:46 Tunis; n8n (22 workflows, executions since 27 November); the engine repo at `5ddcbdf` (ADR-146 to ADR-153, Sprint 19 README section); the vault (Sprint 19 plan, report, label pass and LinkedIn draft; the take-home folder: build guide, two PDFs, the Clay export and import CSVs; `Project 3 - Signal Machine/`). The Clay connector is pinned to another workspace and cannot open tables, so the pharmacy numbers come from the exported CSVs and the build guide.

No person or prospect company names in this file. Keep it that way if it is committed.

## 1. What is new

1. **Outreach results moved.** 59 approved drafts sent by hand (was 33), and the first 3 positive replies are recorded. All 3 came from the Claude agent lane: 2 agencies and 1 gig post. Startups: 0 replies from 39 sends. The sample-list lane, which the site presents as the fix (12 of 13 approved), has 18 sends and 0 replies so far.
2. **The reply pull is still not proven live.** HubSpot holds 63 deals: 58 Contacted, 4 Lost, 1 Approved, 0 Replied. The 3 replied deals were never moved to Replied, so the stage pull has had nothing to pull.
3. **Agencies are now the biggest source.** 111 accounts from the Clay experts directory (105 of them added since 28 November, all scoring 65 or more). Accounts total 285.
4. **Sprint 19: Tapline vs Apify source bake-off** (1 to 15 December). Five lanes, blind labels, every call reconciled to the vendor meter. Tapline won 3 lanes, Apify 2, and the promotion test failed (4 of 30 companies became accounts, none at 65 or more), so no new engine source. Eight new decisions, ADR-146 to ADR-153. This is the strongest new material for the GTM page.
5. **Pharmacy lead table (agency take-home, 9 to 11 December).** 150 Berlin pharmacies scored A, B or C in Clay on the free plan, with a written critique of the client's flowchart (Part 1) and a build summary (Part 2). It came out of one of the 3 positive replies.
6. **Signal Machine** is on the home page as a smaller build that links to its repo only. It has enough material (README, spec, 13 tests, screenshots) for a short page of its own.
7. **Job Radar** kept running: 36 completed runs (was 24), 123 matches (was 82).

## 2. Proposed new claims

Values as read on 2026-12-16. Each row needs Mohamed's OK before it goes into `content/claims.md` and `content/claims.json`. Older rows stay as dated history.

### Personal GTM Engine (Neon, 2026-12-16)

| ID | Claim | Value | Source |
|---|---|---|---|
| G65 | Accounts, each with a score and breakdown | 285: 237 from the engine (103 YC directory, 17 HN hiring, 6 seed, 111 Clay experts agencies), 44 from the Claude agent, 4 from the bake-off promotion | `accounts` by `source` |
| G66 | Contacts with a verified email | 46 of 216 | `contacts.email_status` |
| G67 | Drafts written, approved and sent by hand | 160 written, 59 approved and sent (45 on LinkedIn, 14 by email) | `outreach_queue` |
| G68 | Positive replies | 3 of 59 sends, all from the agent lane (2 agencies, 1 gig post); 0 from 39 sends to startups | `outreach_queue.reply_received` (see question 2) |
| G69 | Approval by lane | engine 11 of 67 reviewed (97 written, 30 superseded); sample list 18 of 19; other agent drafts 30 of 44 | `outreach_queue` by `llm_provider`, `angle` |
| G70 | Replies by lane | sample list 0 of 18 sends, engine 0 of 11, other agent drafts 3 of 30 | same |
| G71 | HubSpot records | 63 companies, 63 contacts, 63 deals; 58 notes, 58 tasks, 58 deals moved to Contacted. Stages: 58 Contacted, 4 Lost, 1 Approved, 0 Replied | `hubspot_links`, `v_hubspot_config.stages` |
| G72 | Claude lead digest | 13 runs (2026-11-18 to 2026-12-12), 70 calls: 63 inserted, 6 jobs routed, 2 sent back for a redraft, 1 rejected, 0 errors; 44 accounts | `v_agent_ingest_runs`, `agent_ingest_log`, `accounts` |
| G73 | Runs and review actions | 60 engine runs, 446 Sheets-to-Neon syncs, 364 console review actions | `ops`, `sync_ops`, `console_events` |
| G74 | Gig posts | 3 found by the agent, 1 answered by email, and that one got a positive reply | `gig_posts`, `outreach_queue` |
| G75 | Architecture decisions, GTM engine | 138 entries (ADR-001 to ADR-153) | repo `docs/ADR.md` at `5ddcbdf` |
| G76 | n8n workflows | 12 production GTM workflows, plus 3 Lab workflows for the bake-off, never published | n8n |

Check during phase 12: G62 dated the first digest run 2026-11-17, the view now gives 2026-11-18 (likely the time zone of the date cast). Use one convention.

### Sprint 19 source bake-off (Neon `v_bk_` views, report of 2026-12-15, re-read 2026-12-16)

| ID | Claim | Value | Source |
|---|---|---|---|
| B1 | Lane winners (score out of 100) | Hiring signals: Tapline 98.0 vs 77.1 (rich), 92.7 vs 44.2 (posts only, no labels). Company facts: Tapline 96.4 vs 81.1. Triggers: Tapline LinkedIn posts 95.2 (both news searches under the precision floor). Decision maker: Apify 91.3 vs 62.5. Contact check: Apify 100 vs 50.7 | `v_bk_scorecard` |
| B2 | Spend | Apify $2.65 of a $3.00 cap (free plan); Tapline 1,344 of 2,500 credits ($0.52 at Starter list price); Tapline provided the credits | `v_bk_budget`, report section 3 and 9 |
| B3 | Company overlap in the hiring lane | Jaccard 0.94 on average over 10 queries, lowest 0.78 | `v_bk_overlap` |
| B4 | Hiring lane, rich | precision 0.767 vs 0.800 (30 labels each); $0.0022 vs $0.0088 per qualified company at list price; about 13% dearer per job for Tapline at pay as you go | scorecard, report section 3 |
| B5 | Triggers | company LinkedIn posts: precision 1.00, 213 useful posts for $0.012, 3 of 6 known events; news searches 0.40 and 0.45, 0 known events | scorecard, report L3 |
| B6 | Decision maker | right person in the top 3: 0.80 vs 0.48 (25 known answers) | scorecard |
| B7 | Contact check | logged-out Tapline profiles returned no job title (title match 0); Apify title match 0.90, every departure caught by both | report L5 |
| B8 | Promotion into the engine | 30 companies in, 4 written as accounts, all at 61, none at 65 or more (22 rejected on industry, 4 on keywords) | `v_bk_downstream`, report section 5 |
| B9 | Labels | 134, by Claude, blind, in two passes; accepted by Mohamed without an item-by-item check | report section 9, ADR-149 |
| B10 | Meter reconciliation | Tapline exact in 7 of 8 main runs (one run 17 credits off, unexplained); Apify within $0.001 in every run | report section 9, ADR-148 |
| B11 | Schema checks | 81 SQL checks pass | report section 10 |

### Pharmacy lead table (Clay export and build guide, 2026-12-11)

| ID | Claim | Value | Source | Note |
|---|---|---|---|---|
| P1 | Places scraped from Google Maps through Apify | 564 for about $2 | `maps_raw.json` (564 items); Part 2 PDF | $2 needs the Apify run record |
| P2 | Sourcing funnel | 290 candidates, 245 qualified in Berlin, top 150 kept by Google reviews | `_work/p1_filter_log.json` | 564 to 290 step needs a label (question 6) |
| P3 | Leads delivered | 150, every one with a phone number, 100 with a company email | `clay_export_berlin_150.csv` | |
| P4 | Named owner | 120 of 150; 70 of the 73 in tiers A and B | same | |
| P5 | Tiers | 29 A, 44 B, 77 C (A from 35 points, B from 22: top 20% and median) | same; guide E2 | |
| P6 | Clay usage | 18.9 data credits and 159 actions, free plan | guide G2 | screenshot of Clay usage wanted |
| P7 | The client's 5 km EDEKA rule | 147 of 150 leads within 5 km; 59 within 400 m walking distance | `clay_import_berlin_pharmacies_150.csv` | |
| P8 | Owner waterfall | regex found 83 owners at no cost, then AI on the rows it missed, then a web agent on 18 tier A and B rows | guide D2, D4b | exact AI row count from Clay History |
| P9 | Owner spot check | 5 checked against the Impressum: 4 correct, 1 cut short by the regex and fixed by hand, 0 invented | guide D9 | |
| P10 | Opening lines | 29, tier A only, at most 20 words | export CSV; prompt in guide E3 | |

The Part 2 PDF says "about 80% fewer input tokens" (600 characters instead of about 3,100). Use it only after measuring the average Impressum length from the import file.

### Signal Machine (repo README, run of 9 November 2026)

| ID | Claim | Value |
|---|---|---|
| S5 | Routing in the live run | 49 companies: 8 tier 1, 33 tier 2, 7 tier 3, 1 suppressed |
| S6 | Before the tier 1 rule | 38 of 49 companies went to a person in the first live run |
| S7 | Cost per run | about $0.20 in Apify (100 results at $0.002 each) |
| S8 | Contact step | 3 tier 1 companies, 2 sales leaders found, 21 of 50 free credits used |

### Job Radar (Neon, 2026-12-16)

| ID | Claim | Value | Source |
|---|---|---|---|
| J17 | Postings merged per run | 1,039 to 1,637 across 36 completed runs (2026-10-30 to 2026-12-16) | `jr_runs` |
| J18 | Output | 123 matches in 36 runs, 16,835 postings stored, 16 config revisions | `jr_matches`, `jr_postings`, `jr_config_versions` |

J13 (148 tests) needs a fresh `npm test` before it is shown with a new date.

## 3. Phases

One phase per request. Each ends with `npm run check:content`, `npm run build`, the `visual-qa` skill, a `design-critic` review, fixes, and a commit. No push unless asked.

### Phase 12: facts only

- Add the approved rows to `content/claims.md` and `content/claims.json`. Mark G55 to G64, J11 and J14 as dated history.
- Add ADR-146 to ADR-153 to `content/decisions.json` (GTM group), from the engine repo at `5ddcbdf`. Add a "numbers quoted inside the decisions" table for them, like the one for ADR-103 to ADR-145.
- Update `content/projects.json`: GTM `period` (September to December 2026), `status`, home `metrics` and `cv_highlights` to the new claims; Job Radar metrics to J17.
- Accept when: `check:content` passes, every changed metric equals its claim, nothing visible changes except numbers.
- Done 2026-12-16. Replies are now logged with a category in the Neon table `outreach_replies` (engine repo `db/s20_outreach_replies.sql`): 3 positive, 1 out-of-office, 0 negative. Added G65 to G77, B1 to B11, P1 to P10, S5 to S8, J17 and J18, and ADR-146 to ADR-153. G68 and G70 were recomputed from the reply log; G77 (reply pull works) is self-reported until the 2 deals show as Replied in `hubspot_links`. The last CV highlight lost "46 verified emails" so the CV still prints on one page.

### Phase 13: GTM case study

- **Sends and replies, told straight.** Replace the 27 November paragraph: approval rate by lane (G69) next to replies by lane (G70). The lane I called the fix has 0 replies in 18 sends; the 3 replies came from agencies and a gig post. One line on what that changes in scoring next.
- **HubSpot.** Update counts to G71. Replace "the reply pull is built, awaiting its first reply" with the pull stated as working (G77, answer 4), in prose only, since G77 is self-reported.
- **New section: source bake-off (Sprint 19).** The question, the fairness protocol (frozen inputs, blind labels, weights fixed before the first run, meter reconciliation), the lane table (B1), the three findings that matter (same data twice in the job lane, name-based news is noise, logged-out profiles hide titles), the failed promotion (B8) and the decision not to wire a source (ADR-153). Disclosure line: Tapline provided the credits, labels are Claude's, samples are small.
- **Agencies.** One sentence on the Clay experts lane growing to 111 accounts (G65).
- **Results row** (`MetricRow`) and "What's next" from the new claims.
- Frontmatter `updated: 2026-12-xx`.
- Diagram: none new. A small table for B1 is enough.
- Done 2026-12-16 (`e4b383e`). Added G78 to G80 for the first live gate runs. The Sprint 19 metric row was cut after review; lane scores stay in ADR-153.

### Phase 14: Signal Machine page

- New `content/case-studies/signal-machine.mdx`, status published, linked from the existing smaller-build entry instead of only the repo.
- Sections in the case-study structure, kept short: the problem (signal tools that fire at everyone), how it works (redrawn flow: collect, volume check, normalize, free checks, score, merge, route), three decisions (free checks before paid calls; rules, not an LLM, for scoring; tier 1 needs 85 or more and a strong flag, which cut 38 of 49 to 8 of 49), results (S1 to S8), what is next.
- Screenshots from `Project 3 - Signal Machine/signal-machine/docs/screenshots/` only after every company name is covered. No company names in text (claims rule for S rows).
- Say it is my own take on a public job post's project description, as the README does. Do not name the company it was built for.
- Done 2026-12-16 (`2e7aa51`). Two screenshots (run summary, signals tab); the workflow canvas was dropped as unreadable. ADR-SM-1 to ADR-SM-3 added.

### Phase 15: pharmacy lead table page

- New `content/case-studies/pharmacy-lead-table.mdx`, smaller build, order 5, published now. Described as a take-home assignment for a GTM agency; the agency is not named.
- Screenshots: frames from the walkthrough video in the take-home folder, with every name and contact column covered before they go in `public/`.
- Sections: the brief and what was wrong with the client's flow (paid steps before free filters, LinkedIn-based sources for owner-run shops, cold email under German law); what I built (sourcing outside Clay, the four column layers cfg/p1 to p4, the owner waterfall, one score formula, the export view); four decisions (walking distance instead of the 5 km rule, tiers from the list's own distribution, call plus letter as the channel, manual override columns that survive reruns); what broke (regex cut a name short, a shared group site gave a relative's name, an outdated Google listing, a wholesaler's email, Clay skipping AI when an input is blank); results (P1 to P10); scaling to another city.
- Two redrawn diagrams: the four layers, and the owner waterfall with costs. No copies of the PDFs.
- Never shown: owner names, pharmacy names, phone numbers, emails, place IDs. A Clay screenshot only with names and contact columns covered.
- Done 2026-12-17 (`c6f6f56`). One diagram (the layers), not two: the owner waterfall is a numbered step. Two video frames, cropped to columns with no names or contacts and the cursor painted out; the video itself is not published. ADR-PH-1 to ADR-PH-4 added. Screenshots now never render wider than their file.

### Phase 16: home, CV, profile

- `profile.json` `about`: "I have built two systems" no longer fits; mention the smaller builds in one sentence.
- Home work list: the two new pages appear through `projects.json`.
- `/cv`: refresh the GTM highlight numbers; add nothing that breaks the one-page A4 print.
- OG images and sitemap pick up the new pages automatically; check them.
- Done 2026-12-17. About mentions the two smaller builds in one short sentence and drops "telemetry" (the pharmacy build has none). The CV needed no change: its GTM lines were refreshed in Phase 12, and it still prints on one A4 page. OG images and sitemap entries checked for both new pages. Smaller builds link to their case study as text, not a button, so they stay quieter than the featured work.

## 4. Answers from Mohamed (2026-12-16)

1. **The agency take-home.** Describe it as a take-home assignment for a GTM agency and publish it now, without waiting for their reply.
2. **What counts as a reply.** Log every reply and categorize it. Done in Phase 12: the decline and the question in the notes came from contacts that were never engine sends, so they are not counted.
3. **Where the replies led.** Counts only for now.
4. **Reply pull.** Mohamed moves the replied deals to Replied in HubSpot; the site states the pull as working. Only 2 of the 3 replies have a deal (the gig post was never synced to HubSpot).
5. **Bake-off timing.** Publish it now, as Sprint 19 of the GTM engine.
6. **Pharmacy.** Screenshots come from the walkthrough video. The 564 places are two searches: 290 pharmacies and 274 EDEKA stores, so the funnel starts at 290. The Maps scrape cost (about $2 in the PDF) has no run record in the connected Apify account yet.

Still open from before: the walkthrough video numbers without a claim row (claims.md TODO), and the Loom links in `profile.json`.
