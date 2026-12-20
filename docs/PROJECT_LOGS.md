# EPSTMC project audit trail

Trace individual requirements and recording commits in [STEP_TRACEABILITY.md](STEP_TRACEABILITY.md). Historical status statements below retain their original date/context.

Private project record. Baseline for this work is the fetched prototype branch
plus main's status entries through 23 November 2026. Older conversations are not
reconstructed as verified implementation. Owner: Utpal Mishra; implementation:
Codex. Date: 23 November 2026. Change group: W3-20261123.

| ID / log | Context and decision | Rationale / evidence | Status / follow-up |
| --- | --- | --- | --- |
| W3-BL-01 Business Learning | Use the roadmap's editorial review completion check as the Week 3 boundary. | README separates editorial approval from Week 4 public publication. | AGREED/PLANNED scope; workflow implemented. |
| W3-SY-01 System | Add a private CLI for source registration, draft creation, submission, queue, review, revision, preview and history. | `editorial.py`; reproducible commands in `WEEK3.md`. | IMPLEMENTED; manual operation. |
| W3-AR-01 Architecture | Store story heads, immutable version payloads, registered evidence and append-only audit events. | Migrations 002; source snapshots plus content hashes; transactions. | IMPLEMENTED; protected publishing API remains Week 4. |
| W3-AU-01 Automation | Add SQLite and Postgres CI jobs. Keep approval explicitly operated by an editor. | `.github/workflows/editorial.yml`; tests use fictional attestations only. | IMPLEMENTED; no new schedule created. Existing daily task unchanged. |
| W3-RE-01 Recommendation | Review original sources and comparison limits before approval; use database roles for trusted editorial access. | Software reference checks do not establish factual support. | RECOMMENDED operational procedure; documented. |
| W3-EX-01 Experiment | Exercise draft → review → approval → revision and review → rejection → revision. | Behavioral tests and fictional CLI walkthrough. | VALIDATED locally on SQLite; Postgres tracked in CI. |
| W3-EE-01 External Evidence | Reuse the Federal Register intake integration. Additional historical metadata is manually registered with original links and dates. | `ingest.py`, migrations 001 and source snapshots. | No new live reporting claim introduced; tests are fictional. |
| W3-RA-01 Risk & Assumption | Operator may falsely attest source review. Method: workflow threat review; likelihood medium, impact high. | CLI cannot independently prove factual support or actor identity. | Mitigate with trusted credentials and explicit evidence checklist; owner Utpal; web authentication pending. |
| W3-RA-02 Risk & Assumption | Concurrent edits or upstream changes could invalidate approval. Likelihood medium, impact high. | Story row locks / SQLite write lock, latest-version checks, immutable payloads, review hash, atomic events. | IMPLEMENTED mitigation; concurrency regression included. |
| W3-DI-01 Data & Integration | Resolve draft source IDs directly from intake or historical evidence tables; preserve provenance per version. | Duplicate intake and source-snapshot regression tests. | IMPLEMENTED; hosted Postgres credentials absent, production verification pending. |
| W3-PF-01 Product / Feature | Require historical comparison and limitations plus conditional scenario trigger, timeframe and signal. | Draft validation and Markdown previews. | IMPLEMENTED; no reader UI in this milestone. |
| W3-MF-01 Merchant & Fulfilment | No merchant or fulfilment workflow in this milestone. | Editorial infrastructure only. | NOT APPLICABLE. |
| W3-EP-01 Expansion | Publication, corrections feed and public version history remain the next milestone. | Approved version contract supplies a stable input for Week 4. | AGREED/PLANNED; not claimed as shipped. |
| W3-DE-01 Decision | Integrate the workflow with the existing prototype and current status history; preserve earlier local worktrees. | New isolated worktree based on fetched origin refs; no reset or force push. | IMPLEMENTED; PR integration recorded in Git history. |
| W3-SP-01 Security & Privacy | No public endpoint or secrets in fixtures. Postgres errors expose error classes rather than connection strings. | CLI connection wrapper; ignored local environment/database files; fictional CI database. | IMPLEMENTED; trusted editorial roles required for hosting. |
| W3-QA-01 Validation / QA | Test missing evidence, incomplete approval, missing scenario/history fields, stale versions, rollback, immutable content, duplicate intake and revisions. | `tests/test_editorial.py`; CI runs both supported stores. | Local results and remote CI recorded in release follow-up below. |
| W3-CR-01 Change / Release | Week 3 implementation is code integration, not a production app launch or editorial publication. | No hosted database configured and reader application not yet implemented. | Production rollout pending setup and Week 4 onward. |

## Release verification

- Local SQLite behavioral suite: 17 tests passed before release checks.
- Postgres verification: test suite and migrations prepared, but local server startup is blocked by the runtime's socket permissions. No Postgres behavioral result is claimed.
- Hosted production Postgres migration/intake: pending credentials and setup.
- GitHub push was blocked by automatic approval review: remote publication needs explicit user authorization. Local implementation is committed; remote CI and merge have not run.
- No real story was approved by automation. Examples and test approvals are explicitly fictional.

## Week 4 — W4-20261123

All seven work units below were implemented on 23 November 2026; day labels
identify the planned work breakdown, not seven elapsed days. Previous Week 3
status entries above describe that milestone's verification at the time.

| ID / log | Context and decision | Rationale / evidence | Status / follow-up |
| --- | --- | --- | --- |
| W4-BL-01 Business Learning | Separate approval from publication and explain corrections to readers. | `Publisher.publish`, public version history, tests for unpublished approvals. | IMPLEMENTED and VALIDATED locally. |
| W4-SY-01 System | Connect intake → editorial approval → publication → reader/API through one database. | `publishing.py`, `app.py`, `reader.py`; actual read-connection and demo tests. | IMPLEMENTED; GitHub integration blocked. |
| W4-AR-01 Architecture | Append-only publication records point to immutable editorial versions. | Migration 003; expected publication sequence, story lock and atomic event write. | IMPLEMENTED; SQLite tested, Postgres not executed. |
| W4-AU-01 Automation | Update the existing daily task from status-only to one bounded next development unit. | Automation update confirmed 23 Nov; existing flexible daily schedule preserved. | CONFIGURED; future execution is not guaranteed. Pending push rejection must not be bypassed. |
| W4-RE-01 Recommendation | Gate GitHub integration on backend CI and configure a read-only server database role before hosting. | WSGI application factory, provider-neutral runbook and CI matrix. | RECOMMENDED; production configuration pending. |
| W4-EX-01 Experiment | Simulate initial publication, correction and old-version reading using fictional evidence. | `demo.py`, API tests and public projection tests. | VALIDATED locally without real editorial approvals. |
| W4-EE-01 External Evidence | No new external reporting claims introduced. Source snapshots reuse ingested/registered provenance. | Public source field allowlist; fictional examples. | IMPLEMENTED; original-page review still belongs to an editor. |
| W4-RA-01 Risk & Assumption | Draft or private metadata might leak through the reader. Method: boundary tests; likelihood medium, impact high. | Explicit field projection, published-only queries and read-only connection. | Mitigated locally; owner Utpal; hosted review pending. |
| W4-RA-02 Risk & Assumption | Concurrent/stale publishers might overwrite content or lose audit events. Likelihood medium, impact high. | Lock/sequence checks, append-only triggers, concurrency and rollback tests. | VALIDATED locally on SQLite; Postgres CI pending. |
| W4-DI-01 Data & Integration | Reader returns published version content, dates, source links and public change summary. | Feed/story/history API contract and tests. | IMPLEMENTED; no public database API exposure. |
| W4-PF-01 Product / Feature | Account-free web evidence desk with scenario signals, comparison limits and correction history. | Responsive HTML template, viewport, escaped content and semantic headings. | IMPLEMENTED; browser visual QA pending. Does not complete native mobile Week 5. |
| W4-MF-01 Merchant & Fulfilment | No commerce or fulfilment requirement. | News publishing scope. | NOT APPLICABLE. |
| W4-EP-01 Expansion | Continue native mobile feed after integration; keep refresh/offline/alerts in their planned milestones. | Roadmap and daily tracker. | AGREED/PLANNED; no unsupported completion claims. |
| W4-DE-01 Decision | Deliver seven local day-labelled commits, retain actual implementation date and report remote blockers accurately. | Git history; `DAILY_DEVELOPMENT.md`. | IMPLEMENTED; requires explicit combined Week 3–4 push authorization. |
| W4-QA-01 Validation / QA | Exercise API routes, response codes, cache validation, private-field filtering, HTML escaping, publication history and demo safety. | 42 local tests pass; compilation and diff checks pass. | VALIDATED locally; remote/Postgres CI not run. |
| W4-SP-01 Security & Privacy | API supports only GET/HEAD; no public review/approval endpoint; database details do not appear in errors. | Method/status and missing-database tests; CSP, no-sniff and referrer headers. | IMPLEMENTED; production TLS/runtime configuration pending. |
| W4-CR-01 Change / Release | Local application integration completed; remote integration rejected by automatic approval review. | GitHub push rejected because pending Week 3 publication approval was unresolved. | BLOCKED: no further push/merge attempted through another route. |


## Weeks 1–4 integration follow-up — 23 November 2026

- INT-DE-01 Decision: owner explicitly authorised integration of all pending Weeks 1–4 work. Earlier push-approval blocker resolved; no production deployment requested.
- INT-SY-01 System / Data: transferred the complete source tree to the existing GitHub PR branch and verified its Git tree equals the tested local source. Git CLI lacked credentials; connected GitHub operations preserved the ten-commit development sequence without a force update.
- INT-AU-01 Automation: daily task will use current GitHub code and next unfinished work, with the obsolete approval blocker removed; existing cadence retained.
- INT-QA-01 Validation: all 42 local tests pass. The first Postgres 16 CI job passed all tests. Python 3.9 setup failed on the default Ubuntu 26.04 image; pinned CI to Ubuntu 22.04 and disabled matrix fail-fast, then reran checks. Final check and merge status are visible in PR #1.
- INT-PF-01 Product / Governance: added explicit launch scope, source review, update/correction and future alert rules in EDITORIAL_POLICY.md, closing the Week 1 policy documentation gap. Alerts remain unimplemented in this milestone.
- INT-RA-01 Risk & Assumption: hosted production database, public deployment and browser visual QA remain pending. CI uses disposable data; no real reporting was approved or published.
- INT-CR-01 Change / Release: PR #1 tracks final integration; daily milestone GitHub hashes updated to match the uploaded sequence. Retained earlier blocker entries above as historical audit evidence.


### Integration completed

INT-CR-02 — 23 November 2026: PR #1 merged successfully into main at
`04f136eea904724bf6efeaa6b2433049eab4d816`, with head
`3df8b88cd756cdb192f0dd6999e179986b5db9ac`. All three jobs in release CI run
45278577458 passed: SQLite/Python 3.9, SQLite/Python 3.12, Postgres 16. Each ran
the 42-test suite. Verified the release head is an ancestor of fetched main and
the application, migrations, tests and documentation are present there.
The daily task retains its schedule and now continues the next incomplete unit.
Hosted production setup, deployment and visual QA remain pending.

## Reader review — 23 November 2026

- REVIEW-SY-01 System / Product: provide a private hosted reader snapshot with one clearly fictional story and two publications, plus a guided workflow page. Drafting/approval remain CLI-only; no live news claim.
- REVIEW-AR-01 Architecture / Data: export the actual WSGI-rendered HTML and the published public projection from a disposable SQLite database. Static navigation uses version pages and JSON snapshots; no database or private review fields are uploaded.
- REVIEW-EX-01 Experiment / QA: 43 local tests passed; exporter links and private-field filtering checked. Browser inspection verified the feed, corrected story and version 1 warning. The private deployed origin presents its expected ChatGPT sign-in gate.
- REVIEW-SP-01 Risk & Assumption / Decision: keep the review owner-only. Make fictional content and snapshot limitations explicit on every page. Hosted demo does not complete production hosting, live intake, ongoing refresh, or a web editorial console.
- REVIEW-AU-01 Automation / Recommendation / Expansion: generation is on demand; no new schedule or notification. Continue planned mobile/editorial work from the current main branch; do not treat this snapshot as a native app.
- REVIEW-EE-01 External Evidence / Business Learning: evidence links are explicitly fictional placeholders; this review validates navigation and provenance presentation, not source factual support. No real news was approved or published.
- REVIEW-MF-01 Merchant & Fulfilment: not applicable. REVIEW-CR-01 Change / Release: private review site version and reproducible export process recorded in REVIEW_SITE.md.


## Seven-day execution change — 23 November 2026

- NEXT7-DE-01 Decision / Business Learning: owner requests actual day-by-day code and website integration, rather than a single seven-day batch. Prioritise one real history-to-present story before native mobile work. Record the seven dated targets in NEXT_7_DAYS.md; all remain PLANNED.
- NEXT7-SY-01 System / Architecture / Product: use the current GitHub main and existing owner-private reader Site. The fictional snapshot remains the baseline. Plan evidence chronology, timeline navigation, reviewed updates, browser review and durable website data; no feature implementation is claimed during setup.
- NEXT7-AU-01 Automation: reconfigure the existing task for seven daily runs, 24–30 November, approximate 09:00 Europe/Dublin. One newly completed unit per date, idempotent reruns, no future-day code or backdating. It stops after the seven occurrences.
- NEXT7-RE-01 Recommendation / Experiment / External Evidence: verify one primary-source case study at run time, distinguish event/publication/retrieval dates, and label drafts and coverage gaps. Source selection is still pending, not fabricated or marked complete.
- NEXT7-RA-01 Risk & Assumption / Data: dates are targets; factual coverage, human review and hosting setup can block completion. Mitigate with explicit pending states, dependency checks and separate validation of source, code and website freshness. Owner: Utpal. Status: PLANNED.
- NEXT7-EP-01 Expansion / Merchant & Fulfilment: native mobile follows this prioritised phase; no commerce scope. No paid-service activation or access widening authorised.
- NEXT7-QA-01 Validation / Change: inspect branch/PR state, test each daily change, push that day's increment and merge after passing checks, then verify the private Site result. Preserve existing audit history. This setup commit contains documentation only.


## HTP implementation — 23 November 2026

| Log / ID | Decision, change and rationale | Evidence / status |
| --- | --- | --- |
| Business Learning HTP-BL-01 | Deliver one real source-backed history-to-present case before native mobile. Selected events are related by topic, not asserted as one causal chain or one facility. | Five primary pages read; selected coverage and gaps explicitly labelled. IMPLEMENTED. |
| System HTP-SY-01 | Replace the hosted fictional snapshot with a private Worker-backed workspace: timeline, intake, review and reader. Preserve Python CLI functionality. | `web/worker`, `timeline.py`; local checks pass. Deployment tracked separately. |
| Architecture HTP-AR-01 | D1 provides durable hosted versions/evidence/checks/audit; a shared case contract retains facts/history/scenarios/source structure. Conditional SQL batches and immutable guards protect review/publication lineage. | Generated Drizzle schema migrations and rollback/concurrency tests. IMPLEMENTED / VALIDATED locally. |
| Automation HTP-AU-01 | Latest owner instruction requests the full seven-unit set now. Future scheduled runs perform intake/reliability checks and bounded fixes, rather than rebuild completed work. | Original plan retained as history; daily prompt updated at release. |
| Recommendation HTP-RE-01 | Review originals and coverage limitations before approving. A successful Federal Register query is not a full story fact-check. | Freshness scope is visible; owner-only review checklist. RECOMMENDED / IMPLEMENTED controls. |
| Experiment HTP-EX-01 | Exercise chronology, filters, stale writes, durable restart, source failures, corrections and rejected unauthorized actions. | 45 Python and 18 Worker/D1 tests passed; browser year/month and review screens inspected. VALIDATED locally. |
| External Evidence HTP-EE-01 | Use GPO/FR, White House, DOE/NNSA and Senate primary pages with distinct event/publication dates. Latest case event is 6 Nov 2026; research checked 23 Nov. | Source URLs and case boundaries recorded in HISTORY_TO_PRESENT.md. No claim of an unverified agency response. |
| Risk & Assumption HTP-RA-01 | Reader may confuse retrieval freshness with a new event, or negotiations with operational delivery. Likelihood medium, impact high. | Mitigate with separate dates, status labels, source attribution and explicit gaps. Owner Utpal. IMPLEMENTED. |
| Data & Integration HTP-DI-01 | Intake stores fingerprinted source revisions, preserves first retrieval and queues candidates without changing claims. Failed checks preserve the previous successful timestamp. | Retry/deduplication tests; source uses fixed approved API, not arbitrary URL fetching. IMPLEMENTED. |
| Product / Feature HTP-PF-01 | Year/month timeline, original-source links, source queue, browser review and publication history share durable data. Visible reader refreshes every minute and on resume. | Browser inspection and API tests; no automatic human approval. IMPLEMENTED. |
| Merchant & Fulfilment HTP-MF-01 | No merchant or fulfilment operations. | NOT APPLICABLE. |
| Expansion HTP-EP-01 | Broader archives, more topics and native apps remain subsequent work. No complete historical coverage or instant news detection is asserted. | AGREED/PLANNED boundaries retained. |
| Decision HTP-DE-01 | Preserve the existing owner-private Site and project ID. Narrow machine updater routes rely on its private platform gate; actual review/publication additionally requires browser identity and Origin checks. | Runtime shared-update flag configured; role/access policy unchanged. Do not reuse on a public Worker. |
| Security & Privacy HTP-SP-01 | No credentials or private review notes in browser bundles/publications. Preview identity injection exists only in the local QA adapter, outside the deployed bundle. | Auth/Origin tests, explicit projection and source URL validation. VALIDATED locally. |
| Change / Release HTP-CR-01 | Seven units implemented in one current session on the owner's latest request. Do not backdate or claim seven elapsed days. | GitHub integration and hosted D1 verification recorded after release. |

HTP-REL-01 — Hosted verification: the retained private Site deployment succeeded
with runtime environment revision 1 and D1 tables provisioned by migrations.
Idempotent service initialization saved the real research case as draft version 1
with five events. Live intake returned 20 pending candidates and a separate status
request confirmed the durable success timestamp `2026-11-23T23:15:22.748Z`.
No candidate was auto-attached and no real story was approved or published.


HTP-REL-02 — Integration complete: PR #3 merged at `3335c514907f531381fdd6254a175e4cda3b6ab6`.
Release CI run 45287420076 passed all four jobs (45 Python, 18 Worker/D1 tests).
Uploaded application/web blobs matched local files exactly. Hosted setup and
live intake independently verified D1 persistence. The private Site version is
`appgprj_6b04bdf51930819196bfe67273bccb48~appgver_4593c150a988819188be7da7a6bdabe9`.
The scheduled task retains its seven morning runs and now performs reliability
and source checks. Owner approval and physical mobile-device QA remain pending.


UI-TEXT-01 — 23 November 2026: owner requested the timeline heading change from “History to present” to “News Timeline”. Updated the reader template in GitHub and the existing private Site source. Copy-only change; build verification used.

UI-TEXT-02 — 23 November 2026: updated the HTML browser tab title to “EPSTMC · News Timeline”, matching the requested visible heading. Copy-only change; verified by the website build.

UI-TEXT-03 — 23 November 2026: capitalized navigation to “Evidence Desk”, “Timeline” and “Editorial Review” as requested. Copy-only change; verified with the website build.


## Daily follow-up — 24 November 2026

Evidence: [daily verification](DAILY_DEVELOPMENT.md#24-november-2026--freshness-verification).
Actual work date: 24 November. Baseline commit `6223a45`; PR #3 already merged.

| Log / ID | Observation, action and evidence | Status / next action |
| --- | --- | --- |
| Business Learning D24-BL | Healthy maintenance can be a verified source check without a feature change. | VERIFIED; no invented development milestone. |
| System D24-SY | Private service intake and subsequent status both returned HTTP 200. | VERIFIED; deployed v5 unchanged. |
| Architecture D24-AR | Separate status read confirms D1 retained successful intake and draft v1 with five events. | VERIFIED; no schema change. |
| Automation D24-AU | Performed one intake; existing seven-run 24–30 November window retained. | No new/extended schedule. |
| Recommendation D24-RE | Owner should assess candidate relevance before changing claims. | PENDING owner action; no automated attestation. |
| Experiment D24-EX | 45 local Python/SQLite tests passed; baseline main and PR #3 all four CI jobs green. | VALIDATED; docs PR CI tracked separately. |
| External Evidence D24-EE | Federal Register search processed 20 matches at 09:48:40.952 UTC. | UNREVIEWED; not 20 confirmed developments or necessarily new records. |
| Risk & Assumption D24-RA | Search success could be mistaken for full research freshness. | Keep latest event 6 Nov and full research/retrieval 23 Nov distinct. |
| Data & Integration D24-DI | Last attempt 09:48:40.662 UTC; last success 09:48:40.952 UTC, 24 Nov. Independent status confirms persistence. | Story v1/sequence 0 unchanged; source failures retain prior data by existing design/tests. |
| Product / Feature D24-PF | Seven-unit implementation remains present; no genuine release failure found. | Application code unchanged; mobile device QA remains pending. |
| Merchant & Fulfilment D24-MF | No commerce work. | NOT APPLICABLE. |
| Expansion D24-EP | Agency response, project operational status and broader archive coverage remain unverified. | Preserve gaps; no claim of exhaustive coverage. |
| Decision D24-DE | Keep owner-only access, source repository and Site version 5; no redeploy for docs. | VERIFIED access has only owner, no groups/editors/viewers. |

No real approval/publication performed. Credentials were used only for exact-origin
service headers and were not recorded. Documentation integration is recorded in the
follow-up PR; implementation, tests, merge, deployment and editorial approval are
separate statuses.


Follow-up: [PR #4](https://github.com/Utpal-Mishra/EPSTMC/pull/4), initial evidence
commit [3405e34](https://github.com/Utpal-Mishra/EPSTMC/commit/3405e34dc1e76be4091302ae87ddaf3b86e15d04).
The PR provides the authoritative check and merge status; no application files changed.


## W5 website expansion — begun 23 November 2026

| ID / log | Decision / implementation | Evidence and remaining action |
| --- | --- | --- |
| W5-BL-01 Business Learning | Owner selected website feed expansion over native-app milestone. | Scope confirmed in this session; native delivery remains pending. |
| W5-SY-01 System | Per-story reader, review, draft and publication routes plus feed and story creation. | Cross-story tests; no automatic editorial decisions. |
| W5-AR-01 Architecture | Reuse composite story/version keys; no schema rewrite. | D1 atomic creation/audit and publication isolation tests. |
| W5-AU-01 Automation | Preserve seven existing morning runs; follow completed expansion with observed fixes. | Same task, cadence and stop condition; release pointer updated after integration. |
| W5-RE-01 Recommendation | Prioritize real coverage and physical-device checks next. | Software can hold more stories; only one real case is currently supplied. |
| W5-EX-01 Experiment | Synthetic second story revision, publication and later private draft. | Tests prove other-story history stays isolated and published projection remains visible. |
| W5-EE-01 External Evidence | Reuse five previously checked primary sources; no new reporting claims. | Research date retained; no sources reverified in this software-only phase. |
| W5-RA-01 Risk & Assumption | Filter recency could mislead or drafts leak; medium likelihood/high impact. | Event-date filters, visible preview badges and isolation tests; owner Utpal; physical-device checks pending. |
| W5-DI-01 Data & Integration | Optional region/category labels and legacy display compatibility. | Stored evidence/review hashes unchanged; no production revisions made. |
| W5-PF-01 Product / Feature | Feed, taxonomy filters, search, recency, saved IDs and deep links. | Browser QA: empty search, reset, saved list, one November event after reload. |
| W5-MF-01 Merchant & Fulfilment | No commerce workflows. | NOT APPLICABLE. |
| W5-EP-01 Expansion | Additional real reporting, offline content, native apps and alerts remain open. | No invented stories or platform-completion claims. |
| W5-DE-01 Decision | Seven separate work-unit commits on actual dates. | W5-D1–D7; no backdating or fabricated daily progress. |
| W5-SP-01 Security & Privacy | Owner-only site, editor-only creation, saved IDs on browser only. | Anonymous/service creation rejected; same-origin writes retained. |
| W5-QA-01 Validation / QA | Local build, 45 Python and 26 website tests passed. | Browser preview checked; CI/merge/deployment recorded in release follow-up. |
| W5-RL-01 Change / Release | Preserve existing Site and data; source changes only. | Publication and deployment statuses remain distinct until confirmed. |

## 24 November 2026 — Media delivery planning

| Log / ID | Decision or evidence | Status / next action |
| --- | --- | --- |
| Business Learning / MED-BL | Reader needs reading, listening and visual explanation of the same story. | REQUIREMENT; deliver incremental slices. |
| System / MED-SY | No hosted media pipeline found in inspected source. | PENDING implementation. |
| Architecture / MED-AR | Bind assets to immutable story version and script/content hash. | PROPOSED; implement contract first. |
| Automation / MED-AU | Existing reliability runs unchanged; dates do not create builds. | NO schedule mutation. |
| Recommendation / MED-RE | Release existing website expansion, then images, audio, video. | PROPOSED delivery order. |
| Experiment / MED-EX | Pilot one image, one narration and one short explainer. | PLANNED; no media tests executed. |
| External Evidence / MED-EE | Git fetch confirms origin/main 4863d32; local expansion ccd8508. | VERIFIED repository state; no external research or new live-site check. |
| Risk & Assumption / MED-RA | Provider/storage readiness, cost and factual drift could delay media; medium likelihood/high impact. | OPEN; version binding, review and explicit targets; owner Utpal. |
| Data & Integration / MED-DI | Define media status, rights, location and accessible fallback. | PROPOSED; storage/provider unresolved. |
| Product / Feature / MED-PF | Read/Listen/Watch with transcript, captions, alt text and mobile controls. | PLANNED; only ready assets shown. |
| Merchant & Fulfilment / MED-MF | No commerce work or purchase. | NOT APPLICABLE. |
| Expansion / MED-EP | Video explainers follow initial image/audio slice; video-input analysis separate. | PROPOSED; no native-app completion claimed. |
| Decision / MED-DE | Before-December target is image and audio pilot; video target 1–4 December. | PLANNED, conditional; see MEDIA_DELIVERY.md. |

## 24 November 2026 — Accelerated media implementation

| Log / ID | Change and evidence | Status / remaining condition |
| --- | --- | --- |
| Business Learning / MED2-BL | Implemented Read/Listen/Watch inside the story journey, with the same facts, historical limits and scenarios. | IMPLEMENTED; media does not establish broader coverage. |
| System / MED2-SY | Added authenticated media APIs, uploads, range delivery, provider configuration state and review queue. | IMPLEMENTED / locally tested; deployment tracked separately. |
| Architecture / MED2-AR | D1 media records reference immutable story/hash/script; private R2 holds bytes. Generated migrations preserve existing data. | VALIDATED; released asset metadata is immutable. |
| Automation / MED2-AU | Request keys prevent repeated provider invocation; capped jobs and interrupted-job closure avoid silent retries. | IMPLEMENTED; existing reliability schedule unchanged. |
| Recommendation / MED2-RE | Browser listening and visual storyboards work without paid credentials; optional provider controls explain setup. | IMPLEMENTED; live credentials absent. |
| Experiment / MED2-EX | Provider fixtures test PCM assembly, image bytes, failure handling, quota and idempotency. FFmpeg tests render actual silent and narrated MP4s. | VALIDATED locally; no paid generation call. |
| External Evidence / MED2-EE | Provider contracts checked against official Speech, text-to-speech and image-generation documentation linked in the runbook. | VERIFIED contract references; model availability remains account-dependent. |
| Risk & Assumption / MED2-RA | Stale assets, review bypass and duplicate charges: medium likelihood/high impact before controls. Version/hash selection, review gates, atomic audit, fixed provider endpoints and no automatic paid retries mitigate these. | VALIDATED locally; owner Utpal; physical devices and real provider validation remain open. |
| Data & Integration / MED2-DI | Added media, feedback and aggregate metrics tables; private bytes do not enter source control. Configuration names only are documented. | IMPLEMENTED; R2 binding enabled in manifest; deployment applies migrations. |
| Product / Feature / MED2-PF | Image/diagram captions, credits and alt text; native recordings or browser voice; captioned storyboard or MP4; transcript, seeking/chapter and rate controls. | IMPLEMENTED; voice availability depends on browser. |
| Merchant & Fulfilment / MED2-MF | No purchase, commerce or subscription initiated. | NOT APPLICABLE. |
| Expansion / MED2-EP | Existing multi-story website expansion is included in the release branch. Native apps, offline copies, push and one-click hosted video rendering remain separate. | IMPLEMENTED branch; integration/deployment evidence recorded on completion. |
| Decision / MED2-DE | Accelerate the two-week media scope into the current implementation session. Keep software release, provider activation and actual editorial review separate. | IMPLEMENTED; no real source-review attestation fabricated. |
| Security & Privacy / MED2-SP | Same-origin writes, editor-only media access, fixed egress, signature/size validation, review rollback and consent-required aggregate measurement. | VALIDATED; no access audience change. |
| Validation / MED2-QA | Python/renderer tests and Worker integration suite; browser checked modes, source diagram, studio and disabled media approval before story approval. | See daily tracker for exact counts and release result. |

### MED2 release closure

MED2-CR: Existing private Site version 6 deployed successfully; private source
`f2d5f81ec0df2c302a6fccea538f4eb3fb87b2c0`. Owner-only audience retained.
MED2-QA: Final local checks: 54 Python and 45 website tests passed; Worker built.
MED2-RA: Cloud-browser voice unavailable; transcript fallback observed; real
provider validation and physical-device QA remain open. Paid generation disabled.
MED2-DE: GitHub push automatically rejected for external source/history transfer
without explicit approval. Do not retry via another route; retain local branch
and seek approval for that exact transfer after the private release is complete.
No GitHub integration/CI, real story approval or media editorial approval claimed.
MED2-QA-LIVE: Actual version 6 feed/story/media studio verified in signed-in
browser. Diagram loaded, chapter selection changed caption/source, storage-backed
preparation enabled and paid controls disabled. Existing freshness and review
state persisted. Narrow viewport reported no page overflow; screenshot timed out;
physical-device QA remains open. No production test data or approvals added.

MED2-DE-AUTH (25 November 2026): Owner explicitly authorized the previously
blocked GitHub transfer of `codex/media-formats` to `Utpal-Mishra/EPSTMC`. The
permission blocker is resolved for this exact push; private Site access remains
unchanged. Remote synchronization, CI and main integration remain separate facts.

MED2-SYNC (25 November 2026): Completed the authorized transfer to GitHub branch
`codex/media-formats`. Code head `9d55d46c`; every uploaded tree matched its local
development tree, including the final tested release. Connected API commit IDs
differ; original local SHAs are retained in commit trailers. Shell credentials
were unavailable; no credential was exposed or fabricated. Main merge/remote CI
remain separate; private Site v6 unchanged.

TRACE-20261125: Owner requested separate records for every planned step. Added 45 individually committed step files and a master traceability index. This clarifies historical shared changes without rewriting them; statuses retain planned/implemented/validated/deployed/activated/approved distinctions. The index maps each step to the existing 13 log categories. System/architecture/data/runtime unchanged; risk of misleading rollback boundaries mitigated by explicit shared-origin labels. No commerce, new schedule, provider activation or real editorial approval. Validation covers unique IDs, links, record commit scope and documentation-only files. Future implementation must use one step per commit under AGENTS.md.

WEB-01 (25 November 2026) — System / Product / Architecture / Validation / Decision: Connected the workspace dashboard to actual story, publication, media, source-candidate and feedback states. Added navigation and configuration-presence reporting. The focused summary/route test and browser-program parse check passed; full endpoint validation is included in the release suite. Status: IMPLEMENTED / focused checks passed; integration check pending. Changes and remaining limits are separately recorded in docs/steps/WEB-01.md; preserve the existing 13 logs and distinguish code, source integration, deployment, provider activation and actual editorial review.

WEB-02 (25 November 2026) — System / Product / Architecture / Validation / Decision: Added a guided creation/revision form for all story fields, sources, qualified historical comparisons, conditional scenarios, timeline events and gaps. New forms begin with blank research attestations; advanced JSON remains available. Three focused tests passed for blank-state honesty, round-trip contract normalization and browser program parsing. Status: IMPLEMENTED / focused authoring checks passed. Changes and remaining limits are separately recorded in docs/steps/WEB-02.md; preserve the existing 13 logs and distinguish code, source integration, deployment, provider activation and actual editorial review.

WEB-03 (25 November 2026) — System / Product / Architecture / Validation / Decision: Added a lead story based on the latest covered event, seven-day recency, publication/research filtering, URL-preserved feed criteria and format-specific story links. Seven focused navigation/browser-program checks passed. Coverage dates remain distinct from source-check freshness. Status: IMPLEMENTED / feed navigation checks passed. Changes and remaining limits are separately recorded in docs/steps/WEB-03.md; preserve the existing 13 logs and distinguish code, source integration, deployment, provider activation and actual editorial review.

WEB-04 (25 November 2026) — System / Product / Architecture / Validation / Decision: Added explicit IndexedDB saved-reader copies, shell-only service-worker opt-in, timestamped offline read views, bookmarks/copy distinction and removal controls. Saved data is validated and reader-projected; editorial metadata, credentials and media files are not persisted. Three focused offline contract tests passed; cold-start browser behavior is checked in the integrated QA step. Status: IMPLEMENTED / offline contract checks passed; browser QA pending. Changes and remaining limits are separately recorded in docs/steps/WEB-04.md; preserve the existing 13 logs and distinguish code, source integration, deployment, provider activation and actual editorial review.

WEB-05 (25 November 2026) — System / Product / Architecture / Validation / Decision: Connected an explicitly invoked browser canvas recorder to the media studio, correct MP4/WebM format selection, progress/cancel controls, transcript/VTT/provenance downloads and a version/hash-bound upload-for-review action. Added WebM validation and playback MIME handling. Nine video planning/contract checks passed; actual browser capture is recorded in WEB-07 rather than claimed by Node tests. Status: IMPLEMENTED / nine contract checks passed; capture QA pending. Changes and remaining limits are separately recorded in docs/steps/WEB-05.md; preserve the existing 13 logs and distinguish code, source integration, deployment, provider activation and actual editorial review.

WEB-06 (25 November 2026) — System / Product / Architecture / Validation / Decision: Added browser-local text preferences, explicit opt-in aggregate counts, optional notifications limited to publication changes while the site is open, a same-origin web manifest/icon, and connected settings/help/privacy pages. Three focused checks passed for safe defaults, publication-change detection and same-site manifest/browser parsing. No background push subscription, provider credential or native app release is claimed. Status: IMPLEMENTED / preference and alert-contract checks passed. Changes and remaining limits are separately recorded in docs/steps/WEB-06.md; preserve the existing 13 logs and distinguish code, source integration, deployment, provider activation and actual editorial review.


## WEB-07 — 25 November 2026 navigation completion

Actual implementation and record date: 25 November 2026. Scope, evidence and recovery: [WEB-07](steps/WEB-07.md).

| Log | Entry |
| --- | --- |
| Business Learning | Explicitly distinguish research preview, approved publication and operational readiness. |
| System | Worker build plus 74 website and 54 Python checks passed. |
| Architecture | Keep browser helper serialization executable after bundling. |
| Automation | Queued route loads and refresh guards protect unfinished work; schedules unchanged. |
| Recommendation | Retain physical-device, provider and cold-start verification as outstanding. |
| Experiment | Browser exercised guided form dirty state, discard dialog, workspace, reader and offline saving. |
| External Evidence | No new source claims introduced by this change. |
| Risk & Assumption | Browser capability support varies; retain explicit unsupported/error states. |
| Data & Integration | No migrations or production editorial changes. |
| Product / Feature | Connected navigation, unknown routes, unsaved work and failure recovery. |
| Merchant & Fulfilment | Not applicable. |
| Expansion | Browser website only; native-store milestones remain separate. |
| Decision | Preserve existing green editorial interface, Site audience and publication controls. |

## Daily follow-up — 25 November 2026

Evidence: [D25 verification](DAILY_DEVELOPMENT.md#25-november-2026--freshness-and-private-access-verification).
Actual work and record date: 25 November 2026. Baseline main `4863d32`.

| Log / ID | Observation and action | Status / next action |
| --- | --- | --- |
| Business Learning D25-BL | Verified maintenance does not require a feature change. | No invented development milestone. |
| System D25-SY | Status, intake and independent status returned HTTP 200. | VERIFIED; active Site v6 retained. |
| Architecture D25-AR | Status confirmed durable successful intake and unchanged draft v1/sequence 0. | VERIFIED; no schema change. |
| Automation D25-AU | One bounded intake; 24–30 November run window preserved. | No schedule creation/extension. |
| Recommendation D25-RE | Review candidate relevance before editing claims. | Owner approval/publication remain pending. |
| Experiment D25-EX | 45 local Python/SQLite tests passed; PR #3 and latest merged PR release runs successful. | Documentation PR CI required before merge. |
| External Evidence D25-EE | Federal Register processed 20 matches at 09:49:10.065 UTC. | UNREVIEWED; not necessarily new and not verified developments. |
| Risk & Assumption D25-RA | Search freshness differs from research freshness. | Latest event 6 Nov; full research/retrieval 23 Nov retained. |
| Data & Integration D25-DI | Attempt 09:49:09.816 UTC and success 09:49:10.065 UTC independently confirmed. | Persisted; five story events unchanged. |
| Product / Feature D25-PF | No observed failure requiring application changes in this bounded check. | No code change or visual-QA claim. |
| Merchant & Fulfilment D25-MF | No commerce scope. | NOT APPLICABLE. |
| Expansion D25-EP | Agency response, operational status and broader coverage remain gaps. | Preserve selected-source boundaries. |
| Decision D25-DE | Preserve owner-only access and existing source; isolate from ongoing checkout work. | Site v6 unchanged; documentation only, no deployment. |

Release/check and merge evidence is linked below after the follow-up PR is opened.
No real editorial attestation, approval or publication was performed.


D25 follow-up: [PR #5](https://github.com/Utpal-Mishra/EPSTMC/pull/5), evidence
commit [c5efb25](https://github.com/Utpal-Mishra/EPSTMC/commit/c5efb25922d252acb3e8520d38ecf540eceacd09).
The PR is the authoritative release-check and merge record. No application or
deployment changes belong to this documentation follow-up.


## WEB-08 — 25 November 2026 verified source and deployment events

Actual integration, deployment and record date: 25 November 2026. [Separate event record](steps/WEB-08.md).

| Log | Release entry |
| --- | --- |
| Business Learning | Website delivery and editorial launch remain separate outcomes. |
| System | 74 website and 54 Python tests passed locally; build succeeded. |
| Architecture | Worker, D1 and R2 runtime retained; no new WEB-phase migrations. |
| Automation | No schedule changes; GitHub workflow configured but remote results unverified. |
| Recommendation | Activate providers only with actual configured credentials; complete device QA before broad launch. |
| Experiment | Local browser verified guided creation, unsaved dialog, workspace, reading and offline saving. |
| External Evidence | Publishing service returned successful v7 deployment; GitHub returned merged PR #6. |
| Risk & Assumption | Authenticated live browser and remote CI remain unverified; paid outputs and native delivery remain open. |
| Data & Integration | Main tree matches local release tree; local-to-remote commit mapping recorded. |
| Product / Feature | Connected website is deployed privately as v7. |
| Merchant & Fulfilment | Not applicable. |
| Expansion | Native apps and app-store launch not claimed. |
| Decision | Preserve owner-only access, approval gates, existing data and published history; v6 remains rollback option. |


## DESIGN-01 / NEWS-01 / NEWS-02 — 25 November 2026

Planned, implemented and recorded on 25 November 2026. Separate implementation records and commits: DESIGN-01 selected reference, NEWS-01 regional intake, NEWS-02 reader integration. Release is tracked separately as REL-09.

| Log | Entry |
| --- | --- |
| Business Learning | Headlines and EPSTMC editorial review are distinct surfaces. |
| System | Worker build and 82 website / 54 Python checks passed. |
| Architecture | Additive regional news/status/market/refresh tables; allowlisted bounded feed importer. |
| Automation | On-open/open-page refresh capped at 15 minutes; no existing schedule changed. |
| Recommendation | Keep coverage, source freshness and global-context classification visible. |
| Experiment | Live intake: 244 records / 223 canonical URLs, 11 feeds, 64 ECB observations. Browser exercised region/category filtering and rate table. |
| External Evidence | BBC regional/topic RSS, ECB, Parliament, Federal Reserve, NASA; retrieved_at preserved per snapshot. |
| Risk & Assumption | Selected sources cannot ensure exhaustive coverage. General source topics use explicit rule-based labels; partial errors preserve previous records. |
| Data & Integration | Stable source IDs and URL deduplication; dated rates from ECB, no fabricated market data. |
| Product / Feature | Playfair/DM Sans editorial theme; visual edition + timeline + market panel; filter/search/year/month/pagination. |
| Merchant & Fulfilment | Not applicable; private personal reader, no commerce. |
| Expansion | US and European sources plus explicitly labelled international context. |
| Decision | Match the selected reference while retaining private access and publication gates. |


## REL-09 — 25 November 2026 deployment event

System / Data & Integration: GitHub PR #7 merged; local/runtime tree equality verified. Private v8 deployment succeeded with additive regional tables. Validation: 82 website / 54 Python tests and preview browser checks passed. External Evidence: successful native deployment response and empty recent error-log result. Risk & Assumption: remote CI, authenticated production workflows and physical devices remain unverified. Automation: existing schedules unchanged; reader-open refresh only. Decision: preserve v7 rollback and all editorial history. Full event IDs and separate commit provenance: [REL-09](steps/REL-09.md).


## D26 — 26 November 2026 bounded follow-up

[Evidence and scope](steps/D26.md). Actual work/record date: 26 November 2026.

| Log | Observation / action |
| --- | --- |
| Business Learning | Maintenance can verify delivered work without adding features. |
| System | Private status/intake/status HTTP 200; deployment v8 succeeded. |
| Architecture | D1 draft v1, five events and sequence 0 preserved; no schema change. |
| Automation | One intake at 09:11 UTC; seven-run 24–30 November window unchanged. |
| Recommendation | Review candidate relevance before editing or approving claims. |
| Experiment | 54 local Python tests passed; release CI all five jobs successful. |
| External Evidence | 20 Federal Register matches processed at 09:11:22.778 UTC; UNREVIEWED. |
| Risk & Assumption | Latest covered event 6 Nov; research/retrieval 23 Nov; search is not a full fact-check. |
| Data & Integration | Attempt 09:11:22.535 UTC and success 09:11:22.778 UTC independently persisted. |
| Product / Feature | Corrected stale current-release and CI documentation; application unchanged. |
| Merchant & Fulfilment | Not applicable; no commerce. |
| Expansion | Agency response, operational status, broader coverage and device QA remain open. |
| Decision | Preserve owner-private v8, source repository, prior data and editorial controls; no redeploy. |


## D27 — 27 November 2026 bounded follow-up

Actual work/record date: 27 November 2026. [Scope and evidence](steps/D27.md).

| Log | Observation / action |
| --- | --- |
| Business Learning | Healthy code needs no invented daily feature. |
| System | Anonymous status 403; authenticated status/intake/status 200; v8 deployment succeeded. |
| Architecture | D1 draft v1 / five events / sequence 0 unchanged. |
| Automation | One intake; existing 24–30 November window unchanged. |
| Recommendation | Review candidate relevance and primary evidence before claims. |
| Experiment | 54 local Python tests passed; prior merged head CI all five jobs successful. |
| External Evidence | 20 UNREVIEWED Federal Register matches; completion 09:10:59.292 UTC. |
| Risk & Assumption | Latest covered event 6 Nov; original research/retrieval 23 Nov; search differs from fact-check. |
| Data & Integration | Attempt 09:10:59.051 UTC and success 09:10:59.292 UTC confirmed by separate read. |
| Product / Feature | No observed regression justifies an application change. |
| Merchant & Fulfilment | Not applicable. |
| Expansion | Agency response, operational status, coverage and physical-device QA gaps retained. |
| Decision | Preserve owner-only Site v8, source and prior data; documentation only, no redeploy. |


## INT-01 — 28 November 2026

System / Data & Integration / Product: shared provider setup checks and missing-setting display. Risk & Assumption: configured means presence only; keys and live account access remain pending. See [step](steps/INT-01.md). No schedule change.


## INT-02 — 28 November 2026

Architecture / Automation / Product: bounded asynchronous Shotstack render with explicit polling, private R2 import and existing approval controls. Experiment: 93 website tests passed; post-fix focused set 33/33. External Evidence: official Shotstack Edit API and hosting contracts checked. Risk: temporary provider output is external; permanent CDN destination excluded. Decision: silent captioned explainer; no automatic paid retry or publication. See [step](steps/INT-02.md). No schedule change.


## INT-03 — verified release, 28 November 2026

| Log | Recorded outcome |
| --- | --- |
| Business Learning | Configuration presence and real provider output are separate readiness states. |
| System | Private Site version 9 deployment succeeded. |
| Architecture | Persisted provider render IDs; explicit status refresh; private R2 import. No migrations. |
| Automation | No new background schedule. No automatic paid retries. |
| Recommendation | Configure provider keys, then validate real outputs before editorial release. |
| Experiment | 93 website tests and 33 final focused media checks passed; fixtures only. |
| External Evidence | Official Shotstack Edit API and hosting contracts checked. |
| Risk & Assumption | Provider activation pending; external temporary output exists even with permanent CDN excluded. |
| Data & Integration | Same D1/R2 bindings; no live story edits or media approvals. |
| Product / Feature | Missing-setting guidance and hosted captioned-video workflow deployed. |
| Merchant & Fulfilment | Not applicable; no purchase or subscription activation. |
| Expansion | Captioned silent MP4 integration added; native apps remain separate. |
| Decision | Preserve existing private audience, schedule, story history and publication controls. |

[INT-03 release evidence](steps/INT-03.md), [merged PR #10](https://github.com/Utpal-Mishra/EPSTMC/pull/10). Remote workflow 46101660350 passed. Authenticated production UI and real provider outputs remain unverified.

## WEB-09 — timeline filter alignment, 28 November 2026

- Product / Feature: aligned the timeline dropdowns and buttons with a shared control height and a two-column layout on narrow screens.
- System / Experiment: the Worker build and 93 website tests passed. Desktop browser measurements confirmed the aligned edges and filter actions were checked.
- Decision: scoped the layout change to the timeline filters. See [WEB-09](steps/WEB-09.md).

- WEB-09-QA Experiment: at a 360 px content viewport, the dropdowns and buttons formed two aligned rows of 44 px controls with no horizontal overflow in the filter group.
- WEB-09-REL System: Site version 10 deployed privately. The production URL reached the owner sign-in gate.


## D28 — 28 November 2026 bounded follow-up

Actual work/record date: 28 November 2026. [Evidence](steps/D28.md).

| Log | Observation / action |
| --- | --- |
| Business Learning | Reconcile existing deployed work before proposing new features. |
| System | Owner-only v10 succeeded; anonymous status 403; private status/intake/status 200. |
| Architecture | Draft v1/five events/sequence 0 unchanged; D1 retained. |
| Automation | One intake; existing 24–30 November window unchanged. |
| Recommendation | Review candidate relevance and original evidence before claims. |
| Experiment | 54 local Python tests passed; PR #11 all five CI jobs passed. |
| External Evidence | 20 UNREVIEWED Federal Register matches; retrieval 09:14:24.015 UTC. |
| Risk & Assumption | Latest event 6 Nov; full research/retrieval 23 Nov; search is not fact-check. |
| Data & Integration | Attempt 09:14:23.779 UTC / success 09:14:24.015 UTC independently persisted. |
| Product / Feature | Existing timeline layout PR #11 merged; no new application change. |
| Merchant & Fulfilment | Not applicable; no paid activation. |
| Expansion | Agency response, operational status, coverage and device QA gaps retained. |
| Decision | Keep owner-only v10 and source; no redeploy or editorial approval. |

## 2 December 2026 — SRC-01 publisher links

| Register | Record |
|---|---|
| Product / Feature | [SRC-01](steps/SRC-01.md) adds direct publisher destinations to news credits and claim-level evidence, including the reader and media. |
| Data & Integration | The exact article URL is used for a headline credit. Story evidence resolves through the current version's attached source IDs. |
| Decision | Reachability and editorial review have independent evidence. A working link cannot approve a claim. |

## Regional news coverage

| Step / log | Decision and evidence |
| --- | --- |
| GEO-01 / Product and Feature | Country selection defaults to regional coverage. Categories, dates and timeline scope apply to each map level. Hotspots and count rows open the matching stories. |
| GEO-01 / Data and Integration | Match headline and available publisher summary text against Natural Earth v5.1.2. Admin 1 names and city places share a parent geography. No new feed or migration is required. |
| GEO-01 / Risk and Assumption | Counts measure matched coverage. Place-name matching is approximate and some articles lack local evidence. The legend reports how many matching records have detail at the selected level. |

## GLOBE-01 — Globe detail and rotation

| Register | Record |
| --- | --- |
| Product / Feature | [GLOBE-01](steps/GLOBE-01.md) sharpens map rendering and adds default rotation and manual control. |
| System | Screen size, hardware texture support and the software frame rate bound the render cost. |
| Experiment | The focused globe and Atlas tests and the Worker build passed. |

## KG-06 — Regional news progression

| Register | Record |
| --- | --- |
| Product / Feature | [KG-06](steps/KG-06.md) adds related coverage comparisons, cumulative timeline arcs and markers for newly linked places. |
| Data & Integration | A dated event controls when its geography reaches the timeline. Comparison arcs are derived from matched reports and link to both source records. |
| External Evidence | The browser preview showed the source-linked Savannah River event and the China–Pakistan comparison from the existing feed. |
| Risk & Assumption | Matching coverage is a browsing cue. Direction requires an explicitly recorded evidence-linked mechanism. |
| Decision | Keep the current graph metadata schema and event and editorial records. |

## 8 December 2026 — GLOBE-ACTIONS-01 Linked insights

| Register | Record |
| --- | --- |
| Product / Feature | [GLOBE-ACTIONS-01](steps/GLOBE-ACTIONS-01.md) aligns the three story actions and gives wrapped rows the same spacing as the rest of Explore. |
| Experiment | Worker builds passed. The Site checkout passed 208 tests and the GitHub checkout passed 202. |


## 14 December 2026 — Phase A release integration

All 13 audit registers and P0-01–P0-10 acceptance results are recorded in [PHASE-A](steps/PHASE-A-2026-12-14.md). PR #27 merged as `099bf27207f19078cb5c64e5ab6778fc6eb699d2`; superseded PR #25 closed. Both pre-merge and post-merge CI passed all five jobs; merged website suite 208/208. Owner-private Site publication, authenticated browser QA and live feed refresh remain blocked by missing hosting access. No video, editorial approval, paid provider activation or privacy changes.

| ID / log | Change | Evidence and status |
| --- | --- | --- |
| TIMELINE-05 · Product / Feature | Link headlines to recorded events and carry the selected event between timeline formats and Atlas. | Event identity comes from the existing graph and original source URLs. Related coverage retains its publication date. |
| UI-READ-LISTEN-01 · Product / Feature | Give Read and Listen matching dimensions across story and timeline views. | Shared format styling uses an 88 × 44 CSS pixel target with wrapping. |

## 20 December 2026 — GLOBE-CLARITY-01

| Register | Record |
| --- | --- |
| Product / Feature | [GLOBE-CLARITY-01](steps/GLOBE-CLARITY-01.md) frames active story locations, uses compact labelled markers, and reduces overlapping map labels and paths. |
| System | Both renderers use a bounded onscreen resolution. The software renderer interpolates a 4096 × 2048 base texture and retains its smaller frame during interaction. |
| Data & Integration | Map focus uses existing geographic evidence. More detailed water outlines can appear at regional zoom when the tile provider supplies them. |
| Risk & Assumption | The bundled boundaries remain visible if the tile provider is unavailable. Their source geometry determines how much detail is available in that state. |
