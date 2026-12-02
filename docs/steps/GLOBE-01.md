# GLOBE-01 — Higher-resolution rotating globe

Planned and recorded on 2 December 2026 (Europe/Dublin).

Scope: improve Night Atlas globe rendering and make the default all-news globe rotate. Depends on GEO-01 geography and the existing WebGL and software renderers.

Acceptance: render the WebGL map at up to 4096 × 2048 with sharper edges and intact picking, rotate in the default view in both renderers, respect reduced motion, and allow a manual pause/resume. Keep focused views stable by default.

Implementation, verification and release are tracked separately. Recovery is to revert the feature commit and rebuild the globe bundle.

Implemented on 2 December 2026 in the [globe feature branch](https://github.com/Utpal-Mishra/EPSTMC/tree/codex/globe-regional-timeline). The map renderers, Atlas controls and regression tests changed. The WebGL map texture scales up when supported. The fallback renders at a bounded resolution and frame rate. Both pause over the globe while a reader interacts with it. Seventeen focused tests and the Worker dry build passed.
