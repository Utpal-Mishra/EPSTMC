# WEB-11 — Capitalize chapter titles

Planned: 2026-11-28. Implemented: 2026-11-28. Record date: 2026-11-28.

Scope: chapter selectors and Watch chapter headings. Dependencies: the shared speech controls and storyboard in worker/media-ui.js.

Acceptance: capitalize the start of each word in displayed chapter titles, preserving dates and the existing casing of acronyms. Keep original speech text and selector values.

Implementation: worker/media-ui.js capitalizes rendered chapter labels. The narration test confirms dates and acronyms stay intact and speech uses the original text. All 142 website tests passed, including 15 focused narration checks. The Worker build passed. Commit subject: WEB-11 Capitalize displayed chapter titles.

Rollback: revert WEB-11 or deploy private Site version 14.
