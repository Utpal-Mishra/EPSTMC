# GLOBE-05 / NEWS-06 / KG-10–13 — Related evidence beside timeline playback
Date: 8 December 2026.

Previous global expansion PR #24 merged as e2689c81b9d541cedf322a6e1c010641819132de; all five CI jobs passed (run 48123411748).

## Observed issue and implementation
The first historical playback step only showed one reached article. The left pane now lists the complete filtered dated queue, including later recorded developments, with current/earlier/later/conditional labels and original source links. Linked insights adds same-thread developments; clicking a dated card seeks directly to that event. Map heat and geographic arcs continue to count reached events only. The active event supplies the context for linked insights. Unrelated events are not treated as one causal story.

Six original DOE source records (2025-07-24, 2025-09-08, 2025-09-30, 2025-11-04, 2026-07-29, 2026-11-02) extend the existing five-event federal-land AI case into an eleven-event graph thread. The last source records that a lease existed when the environmental determination was published, not an exact signing date. The four priority locations named in the July 2025 DOE announcement are mapped as contextual links, with approximate place anchors. Savannah River and Paducah are distinct projects. The original case-study version and approval remain unchanged.

## Validation and risks
Regression tests cover chronology, timeline preview versus reached counts, evidence links, distinct threads, contextual links, and four named sites. CI, hosted deployment, live feed refresh and authenticated browser QA for this follow-up must be independently verified. No media generation or editorial publication was requested or performed.

## Audit
Business learning: complete browsing context without conflating playback metrics. System: reuse existing UI and graph API. Architecture: preserve thread ID across older metadata. Automation: no changes. Recommendation: diversify publishers and continue source-backed timelines. Experiment: regression coverage added. External evidence: six original URLs in global-timeline.js. Risk and assumption: approximate geography, publication versus event dates, explicit distinctions between proposals and executed agreements. Data and integration: preserve source-linked identities and no duplicate site anchors for these curated events. Product: side-panel timeline queue and related insights. Merchant and fulfilment: not applicable. Expansion: six additional primary-source entries. Decision: no new videos.
