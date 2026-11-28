# MED-15 — Natural browser narration

Planned and record date: 2026-11-28. Implementation date: 2026-11-28.
Dependencies: existing version-bound transcript, speech controls and media lifecycle.
Scope: select a higher-quality available English voice, expose a remembered voice choice and fine speed adjustment, speak bounded sentence groups with heading/chapter pauses, and preserve reliable pause/resume/stop/navigation behavior. No content rewriting, provider activation or paid generation.
Rationale: browser speech currently forces en-IE without assigning a voice and reads entire chapters as one utterance; quality and pacing vary and long playback can stall.
Acceptance: deferred voices supported; voice choice and safe speed retained; original text/qualifications preserved; cancellation cannot advance old chapters; pause/resume works during speech and pauses; offline/no-speech fallbacks preserved; full build and regression checks pass.
Files: worker/media-ui.js, tests/narration.test.mjs, supporting traceability and logs.
Status: IMPLEMENTED and locally validated. Native deployment pending; subjective audio-quality listening remains unverified.
Implementation: explicitly select available English voices, prioritizing natural/neural, enhanced/premium and Google-labelled options with regional tie-breaks. Remember a manual voice and speed on this browser; add 0.9x and 1.1x speeds. Group sentences without dropping words; use slower headings and short inter-passage/chapter pauses. Handle delayed voice lists, interrupted timers, stale speech events and paused chapter changes. Existing approved recordings are retained.
Evidence: 12/12 focused narration tests and 139/139 full website tests passed; local dry-run build succeeded; git diff --check passed. Browser preview verified voice/speed controls and unavailable-voice error with transcript retained. Cloud test browser had no usable voice; no claim of listening-based quality verification.
Validation interruption: automatic approval review initially rejected the dry-run build based on possible private bundle transmission. Inspection of build.mjs, the installed Wrangler dryRun branch and official Cloudflare documentation established that this local build skips uploading the Worker. Retry succeeded using that evidence and the owner's existing build/deployment authorization.
Implementation commit: MED-15 commit containing this record; resolve with git log --all --grep="MED-15".
Rollback: redeploy private version 11; no storage/schema migration. Existing approved audio recordings remain unchanged.
External evidence: MDN SpeechSynthesis.getVoices and SpeechSynthesisUtterance.voice documentation consulted 28 November 2026.

Cloudflare dry-run reference: https://developers.cloudflare.com/workers/wrangler/commands/workers/#deploy

Integration: source push found concurrent WEB-10 commit db2708c. Merged its listening/storyboard control layout and responsive CSS, retaining those changes and adding the new voice field across the settings row. Generated bundle conflicts are resolved by rebuilding merged source. No remote history rewritten. Final merged build/tests remain required before release.
