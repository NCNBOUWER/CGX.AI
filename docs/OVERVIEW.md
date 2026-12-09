# CGX.AI

A runnable library of CGX capabilities, converters, skills, facets, methods, and workflows. The separate CGX repository is maintained manually and is outside this project.

**Start:** [Offline landing shell](../index.html) · [Folder guide](../docs/REPOSITORY.md) · [Five-Trit machine map](../definitions/repository-map.ft5) · [Rights-reviewed discovery](../docs/DISCOVERY.md) · [Capacity inbox and PR handoff](../docs/INBOX.md) · [Offline handoff fixture](../docs/HANDOFF.md) · [Resolve a capacity slice](../docs/CAPACITY-SLICE.md) · [Offline workbench](../docs/OFFLINE.md) · [Cross-facet skills](../docs/SKILLS.md) · [Portable bundle reader](../docs/PORTABLE.md) · [Export S0–S15](../docs/STAGE-EXPORT.md) · [Capacity intake and review](../docs/INTAKE.md) · [Unified baseline catalogue](../docs/BASELINE.md) · [Web2 surface map](../docs/SURFACES.md) · [Public gateway](../browser/gateway.html) · [Gateway and maintainer guide](../docs/GATEWAY.md) · [Frontier drag-and-drop](../browser/front-door.html) · [Intake guide](../docs/FRONTIER.md) · [User guide](../docs/MANUAL.md) · [Structural templates](../docs/TEMPLATES.md) · [Capacity atlas](../docs/CAPACITIES.md) · [Component hydration](../docs/HYDRATION.md) · [S0–S15 through H4](../docs/FULL-SERIES.md) · [S0–S3 walkthrough](../docs/STRUCTURE.md) · [Capability browser](../index.html) · [Five-Trit atlas](../definitions/atlas.ft5) · [Training vectors](../stages/S2/training/training.ft5) · [Run the toolkit](../docs/TOOLKIT.md)

## S0 — Foundations

The starting point is object identity, declared input/output contracts, and independently verifiable results. Resolve by capability ID or nested facet address. A reference or projection does not execute its source or grant authority.

## S1–S15 — Capability map

| Stage | Entry | Reference status |
|---|---|---|
| S1 | Binary Door and source identity | [Runnable](../tools/cgx.mjs) |
| S2 | Intake, reversible conversion and reassembly | [Runnable](../tools/toolkit.mjs) |
| S3 | FileSpace and nested geometry | [Raphaël fixture](../tools/raphael.mjs) |
| S4 | Multidirectional computation and interaction | [Crosswalk](../definitions/crosswalk.ft5) |
| S5 | LOAD and internal library surfaces | [Integration sequence](../docs/INTEGRATION.md) |
| S6 | UniSpace surfaces | [Capability browser](../index.html); no live surface claim |
| S7 | DataSpace | [Local replay store](../src/fixture-store.mjs) |
| S8 | Decentralized networks | Mapped; peer enrollment not implemented here |
| S9 | Rolling handshake and connections | Mapped; no grant issuance |
| S10 | Computation, engines and renderers | [Raphaël synthetic fixture](../tools/raphael.mjs) |
| S11 | GUIOS and human–machine interaction | [Browsable atlas](../index.html) |
| S12 | PrintSpace and physical realization | Mapped; physical qualification not included |
| S13 | Intelligence and independent surfaces | Mapped; no native agent execution |
| S14 | Object lifecycle, Press/Mint and version control | Mapped; no native mint |
| S15 | Runtime, verification and governance | [Local conformance and replay](../test/), no production authority |

## Shells and upstreams

- [Browser shell](../index.html) and [command-line shell](../tools/toolkit.mjs)
- [Raphaël upstream](https://github.com/NCNBOUWER/Raphael) and [LightSpeed upstream](https://github.com/NCNBOUWER/LightSpeed) are separate repositories; references are not deployments.
- [Upstream intake and review](../docs/UPSTREAM.md) · [Integration sequence](../docs/INTEGRATION.md)

## Languages and translators

[Language specification](../docs/SPEC.md) · [Converter source](../src/reference.mjs) · [Command-line translator](../tools/cgx.mjs)

Five-Trit is the typed interchange model. Other representations are projections or explicit adapters: compare the decoded values and their schema, not whether the files use identical bytes. If the original file itself matters, preserve its exact bytes separately through the Binary Door.

Run `node --test test/*.test.mjs` with Node.js 24 for the full reference including the local SQLite replay store. No external packages are required.
