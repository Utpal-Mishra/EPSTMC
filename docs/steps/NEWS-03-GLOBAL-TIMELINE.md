# Global news and dated timeline expansion — 8 December 2026

## Implementation
- NEWS-03: 14 source-backed research candidates in four threads (climate negotiations, pandemic agreement, G20 African participation, El Niño). Publisher date and event date are separate. Date-only source metadata is explicitly labelled.
- NEWS-04: 6 regional BBC RSS feeds (Africa, Asia, India, Latin America and Caribbean, Middle East, Australia/Pacific), extending the existing 11 feeds to 17. Intake keeps original links, independent feed failures and URL deduplication.
- NEWS-05: dynamic regional desk, global edition, curated historical items retained ahead of rolling graph limit.
- KG-07–09: same-thread timeline playback, source-backed contextual arcs, related coverage ordering, date precision and regression tests. Ordinary headlines remain undated as events unless evidence establishes an event date. Curated articles remain research candidates; no story publication/approval or media generation.

## Evidence and limits
Original source URLs are stored with each record in web/worker/global-timeline.js. Observations of issued forecasts are distinct from their future projections. Places are approximate anchors; diplomatic and contextual arcs do not imply causal or physical flows.
The expanded region list includes all inhabited continents via selected feeds, not exhaustive coverage. Six added feeds share one publisher; locally sourced multi-publisher diversification and Antarctica-specific research coverage remain open. The static candidates do not automatically expand into new reviewed event threads. Live intake, full test suite, authenticated browser and hosted deployment verification remain pending.
No media generation, paid provider requests, or editorial publication were performed.

## Audit
Business Learning: prioritize regional breadth without inventing chronology. System: reuse existing feed and graph APIs. Architecture: source-backed records plus thread IDs. Automation: retain existing refresh schedule. Recommendation: diversify local sources and review newly retrieved events. Experiment: new regression tests. External Evidence: source URLs in data file. Risk & Assumption: source concentration, retention limits, approximate geography and date precision. Data & Integration: URL deduplication and independent feed status. Product: global desk and timeline. Merchant & Fulfilment: not applicable. Expansion: six regional feeds. Decision: keep videos unchanged and editorial approval separate.
