# Claim ledger

Every number or factual claim shown on the site must have a row here. Components reference claims by ID (for example `<Metric claim="G1" />`). If a claim is not in this table, it does not go on the site.

Status values: `verified` (checked against a primary record), `self-reported` (Mohamed's statement, no record attached), `target` (a design goal, never present it as a result).

## Personal GTM Engine

| ID | Claim | Value | Source | Date | Status |
|---|---|---|---|---|---|
| G1 | YC directory companies screened in one run | 377 | `ops` tab, yc stats `rows=377` | 2026-10-08 | verified |
| G2 | Companies that passed the source gates in that run | 23 | same row, `returned=23` | 2026-10-08 | verified |
| G3 | Rejection breakdown of that run | timezone 234, inactive 86, size 27, duplicate 5, no website 2 | same row: `tz_out=234 inactive=86 size=27 dup=5 no_site=2` | 2026-10-08 | verified |
| G4 | Hacker News "Who is hiring" posts screened per run, and kept | 495 screened, 14 kept | same row, hn stats `top_level=495 returned=14` | 2026-10-08 | verified |
| G5 | Accounts in the sheet, each with a score breakdown | 48 | `accounts` tab row count | 2026-10-08 | verified |
| G6 | Founders found from YC company pages | 19 people at 10 companies, 0 search credits | `contact_results` rows with `provider=yc_directory` | 2026-10-07 | verified |
| G7 | Drafts in the latest run accepted by the validator | 8 of 8, none fell back to the template | `outreach_queue` rows 38 to 45, `llm_provider` column | 2026-10-08 | verified |
| G8 | LLM calls in the latest run | 27 calls, 19 retries after a validator rejection or a rate-limit wait | `ops` tab `llm_calls=27 llm_failures=19` | 2026-10-08 | verified |
| G9 | Messages sent by the system without approval | 0 | design (no send path exists) and `send_status` column | ongoing | verified |
| G10 | Workflow size | 3 workflows: 59, 13 and 14 nodes | workflow exports | 2026-10-08 | verified |
| G11 | Architecture decisions written down | 66 | repo `docs/ADR.md` | 2026-10-08 | verified |
| G12 | Monthly running cost | $0 | free tiers only (n8n self-hosted, Sheets, Groq, Gemini, Tavily free credits, Discord, Clay trial credits, Neon Free, Vercel Hobby) | 2026-10 | verified |
| G13 | Validator rejections before it was relaxed | 28 of 35 LLM calls rejected in one run | `ops` tab `llm_calls=35 llm_failures=28` | 2026-10-07 | verified |
| G14 | Founder lookups resolved from YC pages after the precision fix | 10 of 10 | `YC Founders` node stats, first run after the patch | 2026-10-07 | verified |
| G15 | Search mismatch before the fix | wrong people attached at 5 companies with common-word names (one is Twenty) | manual review of `contacts` | 2026-10-07 | verified |
| G16 | AI calls per enriched account in Clay, and cost per account | 1 structured JSON research call instead of 3; 1.0 credit per account, was 2.8 | `clay_ops` C0 and C1 rows ((1972.4 - 1947.4) / 25), `screenshots/c1-research-config.png`, `screenshots/c1-history.png` | 2026-10-14 | verified |
| G17 | Low-score accounts skipped by Clay run conditions | 10 of 40 queued accounts, 0 credits spent on them | `screenshots/c1-table.png`; Clay History shows no runs on those rows | 2026-10-14 | verified |
| G18 | Clay Work Email waterfall with Conservative validation | verified work emails for 19 of 20 primary founders (95%), 4 of 4 guessed emails confirmed, 11.7 credits in total (about 0.5 per verified email) | `clay_ops` C2 rows, Clay History (11.7 credits, 53 actions), `screenshots/c2-waterfall-config.png`, `screenshots/c2-history.png` | 2026-10-14 | verified |
| G19 | Clay credit balance metered by n8n | read through Clay's Public API before and after every batch, at 0 credits | `screenshots/clay-ops-c1.png`, `screenshots/clay-ops-c2.png`, `workflows/clay_meter.json` | 2026-10-14 | verified |
| G20 | Clay results returned to the engine with no hand pasting | CSV contract plus idempotent n8n imports; a second run writes 0 rows | `workflows/gtm_clay_bridge.json`, `workflows/clay_email_import.json` | 2026-10-14 | verified |
| G21 | Second sync in a row between Sheets and Neon Postgres | 0 new outreach, ops and digest rows (48 accounts and 60 contacts mirrored, config `in_sync`, no warnings) | `sync_ops` id 37, n8n execution 233 | 2026-10-20 | verified |
| G22 | Schema checks before the cutover | 47 checks passed on Postgres 16 against the real `outreach_queue` (58 rows): idempotent re-runs, state machine, race-safe push marks, veto, re-draft, config drift, the Phase 4b switch | Sprint 10 guide, re-verification of 2026-10-17 | 2026-10-17 | verified |
| G23 | Hot accounts with a recent Clay trigger | 6 of 12, all hiring (a job posted in the last 90 days) | `Accounts v2` `trigger_fact`; `Clay Trigger Import` executions 247 and 248 (`written 6`, identical on the re-run); `GTM Neon Sync` execution 249 mirrored the same 6 | 2026-10-21 | verified |
| G24 | First trigger run, job search limited to GTM titles | 2 of 12 hot accounts | Sprint 11 guide, Step 7 result | 2026-10-21 | verified |
| G25 | Funding and news coverage on hot accounts | funding found for 2 of 12, both older than 365 days; news for 2 of 12, one from 2023 | Sprint 11 guide, Step 7 result (Intellizence and PredictLeads columns) | 2026-10-21 | verified |
| G26 | Sync interval between Sheets and Neon | every 15 minutes while n8n runs | `GTM Neon Sync` schedule trigger, published version | 2026-10-20 | verified |
| G27 | Records synced to HubSpot Free | 7 companies, 7 contacts, 7 deals, each deal associated with its company and contact (21 links) | Sprint 13 guide 8.1: T4, n8n execution 381 (0 failed, no 429); T3 checked through the HubSpot connector | 2026-10-27 | verified |
| G28 | Writes on a second HubSpot sync in a row | 0 (created 0, updated 0, failed 0, outbox 0) | Sprint 13 guide 8.1: T5, n8n execution 399 | 2026-10-27 | verified |
| G29 | Crash adoption: one company link deleted in Neon, then re-run | adopted 1, same HubSpot ID, still 7 companies | Sprint 13 guide 8.1: T6, n8n execution 400 | 2026-10-27 | verified |
| G30 | Offline checks of the HubSpot SQL layer | 29 of 29 pass (PGlite, schema applied twice) | Sprint 13 guide 8.1: T0, `scripts/s13_sql_test.mjs` | 2026-10-27 | verified |
| G31 | HubSpot sync interval | every 30 minutes while n8n runs | Sprint 13 guide 8.1: T12, n8n execution 416 | 2026-10-27 | verified |
| G32 | Accounts in Neon, each with a score and breakdown | 141: 126 from the engine (120 SMB, 6 agency), 15 from the Claude agent (13 SMB, 2 agency) | `accounts` (`source`, `lead_track`, `score_breakdown`) | 2026-11-22 | verified |
| G33 | Contacts with a verified email | 46 of 140 | `contacts.email_status` | 2026-11-22 | verified |
| G34 | Drafts written, approved, sent by hand | 109 written, 14 approved, 13 sent | `outreach_queue` (`approval_status`, `sent_at`) | 2026-11-22 | verified |
| G35 | Engine drafts (generic pitch) | 94 written, 10 approved and sent, 54 rejected, 30 superseded: 10 of 64 reviewed | `outreach_queue` where `llm_provider <> 'claude_digest'` | 2026-11-22 | verified |
| G36 | HubSpot records | 18 companies, 18 contacts, 18 deals; 13 notes, 13 tasks, 13 deals moved to Contacted by the sync | `hubspot_links` by `link_type` | 2026-11-22 | verified |
| G37 | Deal stages pulled back from HubSpot | 13 qualifiedtobuy, 4 closedlost, 1 appointmentscheduled (internal stage IDs; check the stage-to-label mapping in config before naming them on the site) | `hubspot_links.deal_stage` | 2026-11-22 | verified |
| G38 | Claude lead digest runs | 3 runs, 18 calls: 15 inserted, 2 jobs routed, 1 rejected (product overlap), 0 errors | `v_agent_ingest_runs`, `agent_ingest_log` | 2026-11-22 | verified |
| G39 | Agent drafts | 15: 4 approved (3 sent), 2 rejected, 9 pending | `outreach_queue` where `llm_provider = 'claude_digest'` | 2026-11-22 | verified |
| G40 | Sample-list drafts (lane A) | 6 written: 3 approved, 1 rejected, 2 pending. 3 of the first 4 reviewed approved. Note: early, n = 4 | `outreach_queue.angle = 'sample_list'` | 2026-11-22 | verified |
| G41 | Sample rows opened by hand against their source pages | Hand test: 6 of 6 correct (2026-11-19). First run: 9 of 9 opened, 2 moved from an aggregator to the original article, 1 date corrected | Sprint 18 guide, cases 19, 20 and 26 | 2026-11-22 | verified |
| G42 | Database tests of the agent write path | 16 cases (S17, branch `s17-test`), 13 cases (S18, branch `s18-test`), function md5 identical on branch and production | Sprint 17 guide section 5, Sprint 18 guide section 9 | 2026-11-22 | verified |
| G43 | Hand test with the first rubric, then ADR-143 | 0 of 3 passed (scores 44, 51, 48), then 2 of 3 inserted (73, 58) | Sprint 18 guide, cases 18 to 21 | 2026-11-22 | verified |
| G44 | Agency accounts | 8 scored 70 to 83 (6 directory, 2 agent) | `accounts.lead_track = 'agency_partner'` | 2026-11-22 | verified |
| G45 | GTM workflows in n8n | 12 (engine, Contact Finder, Gig Finder, GTM Run, Neon Sync, HubSpot Sync, HubSpot Upsert Record, 4 Clay workflows, Error Alerts) | n8n, repo `workflows/` | 2026-11-22 | verified |
| G46 | Runs and review actions | 54 engine runs, 334 Sheets-to-Neon syncs, 194 console review actions | `ops`, `sync_ops`, `console_events`; 334 is the engine README value read 2026-11-22 (the sync doc said 333) | 2026-11-22 | verified |
| G47 | Offline SQL checks | s13 29, s14 21, s15 44, s16 29 (all pass) | `scripts/s1x_sql_test.mjs`, S15 run report, `scripts/s16/PROGRESS.md` (s14 corrected from 19 to 21 by Mohamed) | 2026-11-22 | verified |
| G48 | Jobs routed to "Jobs to apply to" | 2 (both later found closed; led to the ADR-145 gates) | `v_agent_job_openings`, Sprint 18 guide case 27 | 2026-11-22 | verified |
| G49 | Architecture decisions, GTM engine | 130 (ADR-001 to ADR-145, some numbers unused). Not shown on the site: the decision log shows 140 GTM entries, because it also holds the ADR-S10 and ADR-S11 records from the sprint guides | repo `docs/ADR.md` at `e176ccc` | 2026-11-22 | verified |
| G50 | Sample accounts in each lane A first message | 3 to 5, each with a dated, sourced trigger (5 rows by email, 3 on LinkedIn) | design rule: ADR-137, ADR-140 | 2026-11-22 | verified |
| G51 | Gig posts found by the Gig Finder | 0 in 3 runs (forum mail lane only, ADR-119) | `gig_posts`, `gig_ops`; Sprint 18 sync doc section 1 | 2026-11-22 | verified |
| G52 | Drafts in the Nov 16 review | 1 of 9 usable as is, 5 with false or wrong-role facts | Sprint 16 - Draft Accuracy Fixes Guide (Part 2), section 6.4; `Draft Review - 2026-11-16.md` for the 9 rows | 2026-11-16 | verified |
| G53 | Clay Public API limit on the Free plan | 100 results per rolling 30 days (HTTP 402 when exceeded) | ADR-131 | 2026-11-22 | verified |
| G54 | Monthly running cost | $0 per month in infrastructure, APIs and data (n8n self-hosted, Neon Free, Vercel Hobby, HubSpot Free, Clay Free search, Tavily, Groq and Gemini free tiers); the scheduled agent runs on my existing Claude Pro plan. "$0 per month" alone is fine on /cv | Mohamed, 2026-11-22 | 2026-11-22 | verified |
| G55 | Accounts, each with a score and breakdown | 150: 126 from the engine (98 YC directory, 16 HN hiring, 6 seed, 6 Clay experts agencies), 24 from the Claude agent (22 SMB, 2 agency) | `accounts` by `source`, `lead_track` | 2026-11-27 | verified |
| G56 | Contacts with a verified email | 46 of 149 | `contacts.email_status` | 2026-11-27 | verified |
| G57 | Drafts written, approved and sent by hand | 121 written, 33 approved and sent, 0 replies recorded so far | `outreach_queue` (`approval_status`, `send_status`, `reply_received`) | 2026-11-27 | verified |
| G58 | Engine drafts (generic pitch) | 94 written: 10 approved and sent, 54 rejected, 30 superseded (10 of 64 reviewed) | `outreach_queue` where `llm_provider <> 'claude_digest'` | 2026-11-27 | verified |
| G59 | Sample-list drafts (lane A) | 13: 12 approved and sent, 1 rejected (12 of 13) | `outreach_queue.angle = 'sample_list'` | 2026-11-27 | verified |
| G60 | Other agent drafts | 14: 11 approved and sent, 3 rejected | `outreach_queue` where `llm_provider = 'claude_digest'` and angle is not `sample_list` | 2026-11-27 | verified |
| G61 | HubSpot records | 35 companies, 35 contacts, 35 deals; 31 notes, 31 tasks, 31 deals moved to Contacted | `hubspot_links` by `link_type` | 2026-11-27 | verified |
| G62 | Claude lead digest | 6 runs (2026-11-17 to 2026-11-27), 30 calls: 27 inserted, 2 jobs routed, 1 rejected, 0 errors; 24 accounts carry `source = claude_digest` | `v_agent_ingest_runs`, `accounts` | 2026-11-27 | verified |
| G63 | Console review actions | 244 | `console_events` | 2026-11-27 | verified |
| G64 | Gig posts | 3, all found by the Claude agent (HN and n8n forum), 1 answered by email, 2 drafted; the Gig Finder itself found 0 in 3 runs (G51). No poster or company names | `gig_posts` (`platform`, `status`, `first_seen_at` inside the digest runs of 2026-11-23 06:54 and 2026-11-25 07:21), `v_agent_ingest_runs` | 2026-11-27 | verified |

Proven live since Sprint 13 (G36): notes, follow-up tasks and the move to Contacted, 13 of each after 13 real sends. Still not proven live: the reply pull (Sprint 13 test T9 waits for a real reply). The site says "built, awaiting first reply", never "working".

As of 2026-11-27 (G61, G57): notes, tasks and the move to Contacted stand at 31 of each after 33 sends, and the reply pull is still not proven live: 0 replies are recorded so far. Source of the sync: Sync 2026-11-27 - LinkedIn, CV and Portfolio.md; every value re-read from Neon on 2026-11-28, unchanged.

TODO (Mohamed): the walkthrough video (`public/video/personal-gtm-engine/explainer.mp4`, replaced 2026-11-03) shows numbers that have no row above. Give each a source and date, or re-render the video without it: 33 LLM calls with 26 failures in the last run (G8 has 27 calls and 19 retries on 2026-10-08), review queue tabs at Review 11, Approved 6, Rejected 34, All 51, 47 engine runs and 204 syncs, an engine run that succeeded in 3m 52s, and the PaletteHQ score of 96 with its breakdown. Every other number in the video matches a row above (G1 to G3, G7, G9, G12, G15, G28, G31). The video is a dated October story: it predates Sprints 15 to 18 (lead tracks, the Claude agent, the sample-list offer, 18 HubSpot deals in G36), so it stays as it is until it is re-recorded.

Numbers quoted inside the GTM decisions ADR-103 to ADR-145 (`content/decisions.json`), all from the engine repo `docs/ADR.md` at `e176ccc`, where each entry names its sprint guide:

| Number | Where |
|---|---|
| 8 Nov 3 drafts | ADR-103 |
| at most 8 homepage GETs per run | ADR-104 |
| about 3 extra minutes per run | ADR-105 |
| 1 of 6 angles; about 30 of 37 drafts with the same pitch | ADR-107 |
| +5 sort preference, 65 threshold | ADR-109 |
| impact 3.5 | ADR-110 |
| under 10 people; 4 people; 11 of the 25 Nov 3 accounts | ADR-111 |
| 3 days default wait, about 10 minutes of Clay clicks, 9 of 9 verified emails on 2026-11-13 | ADR-112 |
| a 70-node engine, every 3 hours | ADR-115 |
| intent 40 instead of 100 | ADR-116 |
| 1.5 s politeness; HTTP 403; 0 hiring posts in four monthly threads | ADR-119 |
| 49 queued accounts, 6 runs, up to 10 Tavily credits per run of 1,000 a month | ADR-120, ADR-121 |
| more than 40 staff, a round of 15M or more, 50 staff | ADR-122 |
| 72 of 105 contacts, buyer score 70, 1 extra GET | ADR-123 |
| 2 shared words | ADR-126 |
| 2 or more GTM people, minus 15, up to 2 Clay results, 0 credits | ADR-128 |
| 14 days, up to 3 Clay results | ADR-130 |
| 100 results per rolling 30 days, up to 5 per check, 4 accounts per run, 30-day cache, 90 of 100, about 18 accounts a month | ADR-131 (G53) |
| 5 accounts, 83 vs 10, more than 3x | ADR-132 |
| score 55 or more, 200 people or fewer, two weeks | ADR-135 |
| 94 drafts, 10 approved, 3 to 5 accounts | ADR-137 (G35, G50) |
| buyer pool 20 or more, 12 months, fewer than 3 sales people, 3 rows, 120 days | ADR-138 |
| 5 rows by email, 3 on LinkedIn | ADR-140 (G50) |
| about 2 years or less | ADR-141 |
| 2 of 3 agent drafts, 30 days | ADR-142 |
| 60 days, 9 days, $25M, 2 or fewer, 30 and 22 points, 61 to 180 days, under 55 | ADR-143 (G43) |
| 10 agent leads, 3 to 80 characters | ADR-144 |
| 2 jobs, 3 years, 21 days | ADR-145 (G48) |

## Job Radar

| ID | Claim | Value | Source | Date | Status |
|---|---|---|---|---|---|
| J1 | Job sources (v1, Sep to Oct 2026) | 12 wired, 11 enabled | workflow export (41 nodes) and `config` tab (`remocate_enabled=FALSE`) | 2026-10 | verified |
| J2 | Postings merged per full run (v1, Sep to Oct 2026) | 466 to 617 | `ops` tab, full runs 2026-09-09 to 2026-09-21 | 2026-09 | verified |
| J3 | Maximum postings sent to the LLM per run (v1, Sep to Oct 2026) | 15 (`slice_cap`, config v4; earlier runs used 25) | `config` tab | 2026-10 | verified |
| J4 | Scoring formula | 0.40 match + 0.25 filter fit + 0.20 feasibility + 0.15 recency; pass at 65, priority at 80 | SPEC v3.2 section 8 | 2026-09 | verified |
| J5 | Fallback held during a provider outage | Groq returned 401 and one Gemini model 404; the remaining route scored 24 of 24 postings | `ops` tab row 2026-09-15 09:33 | 2026-09-15 | verified |
| J6 | Recovery after an n8n update blocked env access | failed run at 09:11, fixed and re-run with 25 of 25 scored at 09:25 (14 minutes) | `ops` tab rows 2026-09-21 | 2026-09-21 | verified |
| J7 | Infrastructure (v1, Sep to Oct 2026) | Docker on a GCP e2-micro Always Free VM, daily schedule 07:00 Africa/Tunis, $0 | SPEC v3.2 sections 1 and 2 | 2026-09 | verified |
| J8 | Workflow size | 41 nodes | workflow export | 2026-10 | verified |
| J9 | v2 shipped | 2026-10-31: Neon Postgres as the source of truth, Next.js console, versioned config | job-radar repo commits | 2026-11-27 | verified |
| J10 | Sources per run | 23: 11 job APIs and feeds, 9 job boards through one Jina Reader adapter, LinkedIn guest search (6 searches), Reddit through Tavily (15 subreddits), Greenhouse, Lever and Ashby APIs for 11 companies. Weekly sources (Cargo) skip some days, so a run can report 22 | `jr_runs.source_stats`, active config `v2-005` | 2026-11-27 | verified |
| J11 | Postings merged per run | 1,094 to 1,377 across 24 runs (2026-10-30 to 2026-11-27) | `jr_runs.funnel.merged` | 2026-11-27 | verified |
| J12 | LLM check | at most 40 postings per run | config `llm.slice_cap = 40` | 2026-11-27 | verified |
| J13 | Automated tests | 148 checks, all passing (re-run 2026-11-28: 148 ok, 0 failed) | `cd tests && npm test` | 2026-11-27 | verified |
| J14 | Output | 82 matches in 24 runs, 11,391 postings stored, 16 config revisions | `jr_matches`, `jr_postings`, `jr_config_versions` | 2026-11-27 | verified |
| J15 | Schedule | n8n checks every 30 min from 07:00 to 22:30 Tunis time while the laptop is on; 1 scheduled run a day | Job Radar v2 Runbook | 2026-11-27 | verified |
| J16 | Gates | A (metadata), B (description), C (LLM re-check); every drop stores its rule and the matched evidence | job-radar README | 2026-11-27 | verified |

J1 to J8 are dated v1 facts (September to October 2026). They stay true as history and are shown only under the Version 1 heading, never as the current state.

Numbers quoted in the Job Radar v2 text (`content/case-studies/job-radar.mdx`, Version 2 section) and inside the decisions ADR-JR-26 to ADR-JR-38 (`content/decisions.json`). Sources: the job-radar README, `Job Radar v2 - Plan and Build Guide.md` (section A2, A5 and "Why each source is in that state"), the v2 Runbook and `jr_runs`. Approved by Mohamed on 2026-11-28 as a table, not as J rows.

| Number | Where | Source |
|---|---|---|
| every run logged revision `v0` (version 1) | Why I rebuilt it | README "Why v2"; plan A1 |
| "At least one year in RevOps is a must" (the phrasing gate C catches) | Three gates | plan A5; README gate table |
| config rev `v2-004`; "3+ years" in the stored evidence; `experience.max_years_required` set to 0 | Drop example | README, `v_jr_dropped`, 2026-10-31 |
| HTTP 429 from LinkedIn, partway through the run of 27 November 2026 | What broke | plan "Why each source is in that state"; `jr_runs` run 24 (`linkedin: partial after 5 of 6 requests, 429`) |
| 45 days (unmatched postings purged) | ADR-JR-28 | plan A2 |
| at most 20 list requests a run; HTTP 429 or 999 | ADR-JR-31 | plan A2 |
| 0 (`experience.max_years_required`) | ADR-JR-33 | plan A2 |
| every 30 minutes, 07:00 to 22:30, at most 3 completed runs a day | ADR-JR-37 (J15) | plan A2; Runbook |

## Wavess internship (source: end-of-studies report, printed page numbers)

| ID | Claim | Value | Source | Status |
|---|---|---|---|---|
| W1 | Clients | 6 B2B clients in Germany, the UK and the Czech Republic (4 content, 2 GTM intelligence) | report p.10 to 11 | verified (do not name them) |
| W2 | Platform shape | 4 parts: Portal, Tropicc, Oceanss, Wavess-Core; federated coarse-grained SOA; one Supabase PostgreSQL with a schema per service | report p.52 to 54, p.65 | verified |
| W3 | Requirements | 46 functional, 11 non-functional, 15 user stories, two-way traceability matrix | report tables 2.5 to 2.9, A.3 | verified (46 is a count of the tables); authorship confirmed by Mohamed, 8 October 2026 |
| W4 | LLM router | 6 routes across 4 providers (Groq, Cerebras, Gemini, NVIDIA NIM); a provider is skipped at 95% of its daily cap | report p.67 to 68 | verified |
| W5 | Free-tier goal | more than 90% of requests served within free tiers | report p.42 (NFR-COST-01) | target, not a result |
| W6 | GTM engine data model | 39 tables in 13 logical clusters | report p.137 | verified |
| W7 | Delivery | 6 sprints, February to May 2026 | report p.28 | verified |
| W8 | Content service rebuild | about 90% refactored or rebuilt | report p.27 | verified (the report uses the passive voice; Mohamed confirmed on 8 October 2026 that the rebuild was his work, reviewed by the team) |
| W9 | Enrichment | Apify and Tavily, run in ARQ background workers on Redis | report p.62 to 63, p.121 to 123 | verified |
| W10 | Access control | 5 layers on every request: token verification, tenant resolution, organization entitlement, user entitlement, route guard | report Table 3.1, p.67 | verified |

Share of the work: the report is written impersonally and names a team with other developers. On 8 October 2026 Mohamed confirmed that the analysis, the architecture and the implementation of all four parts (Wavess-Core, Portal, the Tropicc rebuild, Oceanss) were his, with code review from the team, and that the architecture decisions were his proposals, reviewed by the CEO. The site states it that way.

Numbers quoted inside the Wavess decisions (`content/decisions.json`, IDs `ADR-WV-01` to `ADR-WV-26`), with their report pages:

| Number | Where | Source |
|---|---|---|
| more than 90% of requests within free tiers (a goal) | ADR-WV-11 | W5, report p.42 |
| a provider is skipped at 95% of its daily cap | ADR-WV-11 | W4, report p.67 |
| 3 routing paths | ADR-WV-12 | report p.67 |
| key set cached for one hour | ADR-WV-13 | report p.65 |
| 3 layers of product access | ADR-WV-14 | report p.66 |
| scans of up to an hour | ADR-WV-16 | report Table 3.3, p.70 (3600 s timeout) |
| 6 eligibility checks, one scan per day | ADR-WV-24 | report Table 5.7, p.129 |
| weights 0.40, 0.25, 0.20, 0.15; criteria rated 1 to 5; high priority from 4.0 | ADR-WV-26 | report p.36 |

## Signal Machine (prototype)

| ID | Claim | Value | Source | Date | Status |
|---|---|---|---|---|---|
| S1 | Job posts in one live run | 100 (50 per search) | signal-machine README, "Results of the last live run" (n8n execution 637) | 2026-11-09 | verified |
| S2 | Posts dropped before any paid step | 51: 29 no matching role, 14 duplicates, 8 excluded | same | 2026-11-09 | verified |
| S3 | Companies sent to a person (tier 1) | 8 of 49 routed | same | 2026-11-09 | verified |
| S4 | Acceptance tests | 13, all passing in fixtures mode | signal-machine README and `spec/SPEC.md` section 9 | 2026-11-09 | verified |

Never name the companies in its data (job posters, agencies, tools in its exclude list).

## Other

| ID | Claim | Value | Source | Status |
|---|---|---|---|---|
| O1 | Rugby club admin time saved | about 3 hours per week | CV | self-reported |

## Do not use (found unsupported during the content audit)

| Phrase from the old CV | Problem | Use instead |
|---|---|---|
| "keeping >90% of API costs within free-tier limits" | The report states >90% of requests, and only as a target | W5, labeled as a goal |
| "processing thousands of daily market signals" | No support in the report (1 scan per day per organization) | Omit |
| "quota-aware fallback across 6 LLM providers" | 6 routes, 4 providers | W4 |
| Job Radar "9 job sources", "Cerebras to Groq" | Outdated | J1; chain is Groq then Gemini |
| GTM Engine "discovering B2B accounts via Apollo", "waterfall enrichment using Clay and Apollo" | Apollo is off; discovery is YC, HN and seeds; founders come from YC pages and Tavily. The Clay part is now supported only as a Clay email waterfall (Sprint 9), never "with Apollo" | G1 to G6 for discovery and people; G18 for the Clay waterfall |
