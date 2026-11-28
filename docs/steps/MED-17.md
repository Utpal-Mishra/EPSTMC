# MED-17 — Animated case study

Planned: 2026-11-28. Implemented: 2026-11-28. Record date: 2026-11-28.
Scope: author and integrate a continuous animated news study of the federal-land AI infrastructure evidence. The previous Watch fallback only displayed chapter text and a static diagram.
Dependencies: bundled case-study evidence, private media API, Pillow and FFmpeg for rendering.
Acceptance: visual concepts move and evolve across policy, project and oversight events. The player supports seeking and captioning. The research preview is available only for the matching evidence snapshot and respects existing private access.
Rollback: revert MED-17 or redeploy private Site version 15. No migrations.

Implementation: the render script makes seven illustrated beats with animated transitions, original graphics and locally synthesized narration. Watch uses the private MP4, captions, transcript and source links for the matching story/script. Other stories can still play approved video assets.

Files: scripts/render_study_animation.py, worker/study-animation-data.json, worker/study-animation.js, worker/media.js, worker/media-ui.js, tests/media.test.mjs.

Evidence: 88.18 seconds at 960×540, H.264 video and AAC audio. Local Chrome played the case study and exposed captions and a seekable timeline. Worker build and 143 website tests passed, including version matching, byte ranges and private access. Implementation commit subject: MED-17 Add the federal-land AI animated study.
