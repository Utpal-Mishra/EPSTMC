# GLOBE-REL — Private globe and regional timeline release

Planned, deployed, verified and recorded on 2 December 2026 (Europe/Dublin).

Scope: publish [GLOBE-01](GLOBE-01.md) and [KG-06](KG-06.md) after a Worker build and browser checks. Source integration is recorded in [PR #20](https://github.com/Utpal-Mishra/EPSTMC/pull/20). The two GitHub implementation trees matched the local trees.

Deployment: private Site version 31 succeeded from Site source commit `303575c2a3d80a1267a3d392e234719a992b4e6e`. The Site access list was verified with one user. No database migration was required.

Evidence: 198 web tests and 54 Python tests passed locally. Browser checks confirmed visible rotation in the software renderer, a newly linked place in recorded playback, retention of an earlier connection, and source links for related coverage. The authenticated live globe asset matched the packaged SHA-256 `7c3e0a7746d53e78e1c6c325d281aa3c064db28da6b87565238100c5570116cf`. The browser did not exercise the WebGL renderer.

Recovery: use the previous private Site version or revert the feature commits and rebuild. The release added no event claims and changed no stored editorial records.
