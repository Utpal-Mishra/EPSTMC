# GLOBE-CLARITY-01 — Globe readability for news stories

- Planned date and record date: 20 December 2026 (Europe/Dublin).
- Scope: improve map sharpness and make story and timeline locations readable across the globe.
- Dependency: the existing geographic tiles, globe projection and evidence-linked story locations.
- Acceptance: the Scottish timeline opens at a regional scale, repeat events retain their location, local arcs leave geography readable, and the same rules apply to other locations and both renderers.
- Recovery: revert this scoped rendering change. No data migration is required.
- Implementation date: 20 December 2026 (Europe/Dublin).
- Implementation: this commit updates the shared globe model, both renderers, vector overlay and story view under `web/worker/`, with regression coverage under `web/tests/`.
- Evidence: the Scotland regression checks Airdrie on successive events and the shift to Scotland area on the planning event. Geometry tests cover regional framing, dateline framing, arc relief, label de-duplication, and render limits.
- Status: implemented. Deployment and source integration are recorded separately.
