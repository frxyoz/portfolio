---
version: 1
slug: "src-components-minddoshowcase-tsx"
primary_target: "src/components/MinddoShowcase.tsx"
related_targets: ["src/components/minddo/ui.tsx","src/components/minddo/Architecture.tsx","src/components/minddo/Lifecycle.tsx","src/components/minddo/Pipeline.tsx","src/components/minddo/Scaling.tsx","src/components/minddo/DataModel.tsx","src/components/minddo/SsrfGuard.tsx","src/components/minddo/AwsPlan.tsx","src/app/projects/minddo/page.tsx"]
---

## Scope
Standalone engineering case study at `/projects/minddo`. Mode: Read. Serve recruiting skims and careful technical review.

## Direction contract
THESIS: An engineering notebook whose evidence is easier to read than its interface. Preserve all eleven sections and their facts, caveats, interactive diagrams, recordings, and tables.
OWN-WORLD: Inherit Paper Trails cream, brown ink, Archivo body and headings, and restrained typewriter metadata. Plain rules and light figure surfaces; no decorative keepsakes or themed navigation.
STORY: Understand the pipeline, inspect the produced output, then follow architectural decisions, failures, measurements, and limitations. Existing project and contact exits remain available.
FIRST VIEWPORT: A small author navigation above a clear project title, opening explanation, and concise factual project record. The demo moves into What it produces. A quiet desktop contents rail and a native mobile contents disclosure provide direct section access.
FORM: seed: none (pinned). User: “Engineering notebook too, but don't theme this page too much, prioritize information over widgets and whatnot”. Existing eleven-section document expanded with stronger reading hierarchy. Signature interaction is accessible section navigation and existing selectable diagram nodes; motion is limited to native scrolling and existing state changes.
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Constraints
Keep all technical claims and content. Preserve keyboard diagram interaction, fullscreen focus trapping and restoration, semantic tables, sliders, demo embeds, reduced motion, and mobile horizontal scrolling within figures. Do not restore the transit-sign aesthetic. Global DESIGN.md remains authoritative; refresh only its sidecar as requested.

## Navigation override
No top navigation bars. Remove shared TravelNav. Any mobile case-study contents disclosure stays in document flow rather than sticking to the top of the viewport.
