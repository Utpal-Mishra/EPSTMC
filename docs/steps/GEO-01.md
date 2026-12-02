# GEO-01 — Regional and city news coverage

Planned 2 December 2026 (Europe/Dublin).

Scope and rationale: country totals conceal where coverage is concentrated. Index named regions and cities in the existing evidence graph and use that detail for filtered heat and exact counts.

Dependencies: KG-02 aggregation, KG-04 explorer scopes, atlas globe renderers and the existing category filters.

Acceptance: selecting a country defaults to its internal regions. The world view can show category-filtered country, regional or city frequencies. Count distinct stories once per place, keep broader-only coverage visible, and apply the same geography to both globe renderers and the exact counts. Preserve date, timeline and existing graph interactions.

Status: planned. Validation, source integration and deployment are tracked with their own evidence.

Recovery: revert the isolated feature and redeploy the previous private version. The change uses the existing graph schema and requires no migration.

Implemented and recorded on 2 December 2026 (Europe/Dublin).

The commit carrying this record adds the regional and city layers to Night Atlas. The automatic map level uses countries worldwide and regions inside the selected country. The map level can be overridden. Exact counts and globe hotspots can narrow the story list, and the legend reports matching stories or known events without enough place detail for the active layer. Local heat uses approximate centres.

Source and method: the bundled Natural Earth v5.1.2 Admin 1 and Populated Places data supplies place names and approximate anchors. City-to-region matches use the gazetteer's administrative names, then unique polygon containment for unmatched city points. The app matches names in headlines and in summaries supplied by the existing feeds. Legacy headline records without summaries remain readable and gain coverage where the existing headline supplies a place. Automatic matches are unreviewed. The reviewed Savannah River location is linked to its dated evidence.

Implementation files: worker intake, graph construction/projection, both globe renderers and the Night Atlas interface, with regression coverage in the graph, news and UI tests.

Validation on 2 December 2026: Worker build, 194 website tests and 54 Python tests passed. The browser preview rendered the software globe, showed six regional matches among 20 US stories in the bundled collection, and filtered the New York city row to its one matching story. Logged metrics refer to the preview collection.
