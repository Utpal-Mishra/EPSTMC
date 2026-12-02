# KG-REL — Connected-news release

Planned, deployed and recorded on 2 December 2026 (Europe/Dublin).
Dependencies: KG-01 through KG-04, Worker build and regression checks.
Scope: package the verified graph source, publish to the existing owner-private Site and confirm the database migration.
Source: [PR #17](https://github.com/Utpal-Mishra/EPSTMC/pull/17) and [9492b80](https://github.com/Utpal-Mishra/EPSTMC/commit/9492b8030117962ec786e29d4ac6aa47d2034caa). Matching graph application files were compared across the GitHub and hosted source layouts.
Evidence: private Site version 27 published successfully. All seven graph tables are present in D1. Worker build, 186 website tests and 54 Python tests passed.
Status: Deployed and locally validated. Live editorial enrichment remains ongoing.
Recovery: redeploy the prior owner-private version if required. Migration 0006 is additive.
