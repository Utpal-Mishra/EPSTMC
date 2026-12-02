# SRC-01 — Direct publisher links for news and evidence

Planned 2 December 2026 (Europe/Dublin).

Scope: make reader and editorial source references open the exact publisher article or document. Check the available source inventory and record reachability separately from editorial approval.

Dependencies: existing story provenance, graph evidence and publisher feed allowlists.

Acceptance: headline and research references link to the exact source, including facts, timeline entries, graph evidence, and media transcripts. Invalid destinations never become clickable. Check available URLs and report any restricted, missing or unverifiable destinations. Preserve story versions and existing Site access.

Status: planned. Implementation, verification and release evidence are pending.

Recovery: revert the isolated source-link change. No data migration is planned.

Implemented and recorded on 2 December 2026 (Europe/Dublin).

Implementation: the commit carrying this record adds `web/worker/source-links.js` and uses it in Latest News, the globe and its evidence panel, the story reader, Editorial Review and media transcripts. `reader.py` links standalone-reader claims directly to their source documents. Publisher credits link to the cited article. Invalid or missing destinations show an unavailable source label.

Evidence: 13 targeted browser-program tests and all 54 Python tests passed. The source inventory and private deployment are tracked separately from implementation and editorial approval.
