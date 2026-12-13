---
name: add-plantuml
description: Use when the user asks for PlantUML, .puml or C4-PlantUML diagrams, the project already uses PlantUML, or a board or image must become diagrams-as-code, such as "draw a C4 diagram", "нарисуй C4", "диаграмма в PlantUML". Creates, ports or restyles context, container, component and code views.
---
# PlantUML diagrams

Choose the view by the question it answers (see add-architecture `references/views.md`). Reuse existing `.puml` files, style includes and naming before adding new ones. Model from evidence: read code, config and existing boards; never present a guessed diagram as current fact.

Layout of a diagram set: one folder per system (e.g. `docs/c4/`), one shared `_style.puml`, one file per view named by level: `01-context.puml`, `02-containers.puml`, `03-components.puml`, `04-1-code-<scenario>.puml`, `04-2-code-<scenario>.puml`. Each file starts with `@startuml <file-name>`, includes the standard library (`!include <C4/C4_Context>`, `<C4/C4_Container>` or `<C4/C4_Component>`), then `!include _style.puml`. Start from `references/style.puml`; when porting a board, take colours, font, corner radius and arrow style from the board and note its URL in the style file.

Every view has: a `header` linking the sibling levels (e.g. `1 · Context | 3 · Components | 4.1 · Code`); a two-line `title` (system · view name, then C4 level and scope); a boundary for the system or container in focus; neighbours and externals in a separate `Boundary(..., $tags="label_only")`; a `legend bottom left` explaining colours and arrows and naming the evidence (repo, commit, paths). Keep element names identical across levels. Descriptions are short; put the code path or config key in `<i>...</i>` on the last line. Label every significant arrow with intent and protocol; number arrows in code-level views when order matters (`1. calls`, `2. stores token`).

Readability: orthogonal lines (`skinparam linetype ortho`) need large `nodesep`/`ranksep` or labels land on boxes; `LAYOUT_LEFT_RIGHT()` swaps the axes, so swap the spacing values too. Pin placement with `Lay_R`/`Lay_D` and use directional `Rel_R/Rel_D/Rel_L/Rel_Back` to stop arrows crossing. Prefer two smaller views over one crowded view. See `references/example-containers.puml`.

Verify before reporting: render every changed file (`plantuml -tsvg docs/c4/*.puml`, or `java -jar plantuml.jar`); zero errors, then open the output and check for overlapping labels, crossing arrows and clipped text. Rendering needs Graphviz for non-sequence diagrams. If PlantUML is unavailable, say the diagrams were not rendered; do not send private diagrams to a public render server without approval. Do not commit generated images unless the project already does.
