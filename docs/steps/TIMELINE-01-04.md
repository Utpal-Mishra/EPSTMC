# TIMELINE-01–04 / NEWS-07 — Timeline library and synchronized Read/Listen
Execution date: 8 December 2026.

## Root cause
The Timeline nav was rewritten to the last selected editorial story and the journal only used feedItems[0]. Graph research candidates were not exposed as independent reader timelines. A merge of PR #25 was blocked by the concurrent PR #26 button-layout change; this branch starts from current main, reconciles PR #25 changes, preserves PR #26 styles and carries the earlier six federal-land records forward.

## Changes
- Timeline root displays all graph-derived multi-event groups; dates, original source links, event count, Read, Listen and globe deep links.
- Latest News cards distinguish explicit source/event membership ("Timeline") from named topical matches ("Related timeline") using an accessible timeline glyph. No event date or causal relation is inferred from a headline.
- Seven new dated records: four Scotland data-centre developments and three EU AI Act milestones, with original URLs. Separate publication and event dates, including EIA and GPAI milestones. Initial catalogue has seven groups and 32 events (27 curated plus five original).
- Read and Listen share the same filtered chronological chapters. Browser speech supports play/pause/resume, previous/next and speed applied from the next chapter without restarting narration. Related headlines remain separate publication-dated context and link to publishers. Existing versioned story and existing media retained. No new video or paid media.
- Tests cover grouping, source provenance, matching, navigation and program syntax. Hosted deployment and authenticated live browser/speech verification pending.

## Audit
Business Learning: users expect a cross-story index rather than a pinned case. System: graph-derived catalog and existing API. Architecture: stable thread IDs and exact source matches with narrow topical rules. Automation: existing refresh cadence, rebuild index after refresh. Recommendation: expand source-supported threads and review candidates rather than treating all headlines as events. Experiment: regression tests. External Evidence: original URLs in global-timeline.js. Risk & Assumption: heuristic topic matches can miss or misclassify; these remain explicitly related, not event members. Browser voice availability varies. Data & Integration: one shared source set for read/listen, retain event and publication dates. Product: Timeline navigation, card indicator, chronological chapters, original links. Merchant & Fulfilment: not applicable. Expansion: Scotland and EU policy. Decision: preserve existing video and defer all new video generation. No automatic editorial approvals. Full hosted deployment requires separate verification.
