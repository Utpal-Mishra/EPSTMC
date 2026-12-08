# GLOBE-ACTIONS-01 — Linked insights button alignment

- Planned date and record date: 8 December 2026 (Europe/Dublin).
- Scope: apply the Explore control sizing and spacing to the story actions in Linked insights.
- Dependency: the existing Linked insights renderer and Explore control styles.
- Acceptance: buttons share a height and padding, have horizontal and vertical gaps, wrap within the pane, and preserve their original actions and visibility.
- Files: `web/worker/knowledge-ui.js` and this step's records.
- Recovery: revert the isolated story action markup and styles.
- Implementation date: 8 December 2026 (Europe/Dublin).
- Status: implemented and locally validated. The implementation commit is the commit introducing this record.
- Evidence: the Worker build and 202 tests passed on the GitHub checkout. The Site build and 208 tests passed on the hosted source checkout. A rendered markup check on the hosted source confirmed button grouping and the related/clear navigation handlers.
- Remaining work at implementation: confirm deployment and record it separately.
