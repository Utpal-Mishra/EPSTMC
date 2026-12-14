# TIMELINE-05 — Connect news to timeline events

Requested and recorded 14 December 2026. Depends on the graph catalogue and Atlas event selector.

Acceptance: a directly sourced headline opens its dated event, Read and Listen share the selection, and the globe opens at that event. Topic matches retain publisher links and publication dates. Rollback: revert the timeline UI change.

Implemented 14 December 2026 in `web/worker/timeline-library.js` and `web/worker/knowledge-ui.js`. An event-specific link requires a unique graph article or source match. The existing catalogue supplies event dates and provenance. The Worker build passed. Integration and deployment evidence is tracked separately.
