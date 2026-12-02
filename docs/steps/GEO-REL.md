# GEO-REL — Regional news heatmap release

Planned, deployed, verified and recorded on 2 December 2026 (Europe/Dublin).

Scope and dependencies: release [GEO-01](GEO-01.md) to the existing private Site after building the Worker and testing the map and its filters.

Implementation and integration: [PR #19](https://github.com/Utpal-Mishra/EPSTMC/pull/19) merged into main. GitHub feature tree was verified against the local feature tree, and the feature files were synchronized to the Site source checkout.

Deployment: private Site version 30 succeeded from Site source commit `e20bb37844319be3b54b3d587486719606dbd731`. No database migration was required.

Evidence: 194 website tests and 54 Python tests passed. The browser preview checked US regional counts and category-filtered New York city results. The production globe asset returned HTTP 200 and its SHA-256 matched the tested build. Live story interactions require the signed-in reader and were tested in the preview.

Recovery: restore the previous private Site version or revert the feature commit and rebuild. No stored story changes are required.
