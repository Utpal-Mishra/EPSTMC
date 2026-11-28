# MED-16 — Preserve playback position on speed change

Planned: 2026-11-28. Implemented: 2026-11-28. Record date: 2026-11-28.

Scope: browser-synthesised narrator in Listen and Watch. The previous speed handler used the chapter restart path and replayed the heading and any spoken text.

Dependencies: MED-15 browser narration and the existing voice preferences.

Acceptance: let the current utterance finish at its existing speed. Apply the selected speed to the next sentence or speech segment while retaining pause/resume and chapter position. Saved audio continues to use the browser's native playback-rate control.

Implementation: worker/media-ui.js keeps the existing playback queue on speed changes and hands each sentence to the synthesizer separately. tests/narration.test.mjs covers changing speed mid-sentence and while paused. All 14 focused checks passed. The implementation commit has subject MED-16 Preserve narration position when changing speed.

Rollback: revert MED-16 or redeploy private Site version 13. No migration.
