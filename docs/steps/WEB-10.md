# WEB-10 — Align listening controls

Planned: 2026-11-28. Implemented: 2026-11-28. Record date: 2026-11-28.

Scope: browser narration and captioned storyboard controls in Listen and Watch. The labels currently precede selectors of different widths on consecutive lines, so the selectors begin at different horizontal positions and crowd the playback buttons.

Dependencies: the shared browser narration controls in `web/worker/media-ui.js`, reader styles in `web/worker/ui.js`, and the existing private Site deployment.

Acceptance: give playback buttons a common height, align the chapter and narration speed selectors beneath their labels, and keep the fields within the panel on mobile. Chapter selection, speed, start, pause and stop retain their existing bindings.

Implementation: `web/worker/media-ui.js` groups the shared playback actions and labelled fields. `web/worker/ui.js` aligns both fields on wider screens and stacks them on narrow ones. The source change is in the GitHub commit with subject `WEB-10 Align listening and storyboard controls`. Site source commit: `db2708c`.

Evidence: the Worker build and 127 website tests passed. In local Chromium, Listen and Watch had one aligned button row and matched 44 px control heights at desktop width and a 360 px mobile content viewport. Chapter selection updated the caption. Stop reset the chapter and retained the selected narration speed.

Status: implemented and locally validated. GitHub integration and Site deployment are tracked separately.

Rollback: revert the dedicated layout commit or redeploy private Site version 11. No data migration.
