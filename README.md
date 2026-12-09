# CGX.AI

A runnable library of CGX capabilities, converters, skills, facets, methods, and workflows. The separate CGX repository is maintained manually and is outside this project.

**Start:** [Rights-reviewed discovery](DISCOVERY.md) · [Capacity inbox and PR handoff](INBOX.md) · [Offline handoff fixture](HANDOFF.md) · [Resolve a capacity slice](CAPACITY-SLICE.md) · [Offline workbench](OFFLINE.md) · [Cross-facet skills](SKILLS.md) · [Portable bundle reader](PORTABLE.md) · [Export S0–S15](STAGE-EXPORT.md) · [Capacity intake and review](INTAKE.md) · [Unified baseline catalogue](BASELINE.md) · [Web2 surface map](SURFACES.md) · [Public gateway](gateway.html) · [Gateway and maintainer guide](GATEWAY.md) · [Frontier drag-and-drop](front-door.html) · [Intake guide](FRONTIER.md) · [User guide](MANUAL.md) · [Structural templates](TEMPLATES.md) · [Capacity atlas](CAPACITIES.md) · [Component hydration](HYDRATION.md) · [S0–S15 through H4](FULL-SERIES.md) · [S0–S3 walkthrough](STRUCTURE.md) · [Capability browser](index.html) · [Five-Trit atlas](atlas.ft5) · [Training vectors](training.ft5) · [Run the toolkit](TOOLKIT.md)

## S0 — Foundations

The starting point is object identity, declared input/output contracts, and independently verifiable results. Resolve by capability ID or nested facet address. A reference or projection does not execute its source or grant authority.

## S1–S15 — Capability map

| Stage | Entry | Reference status |
|---|---|---|
| S1 | Binary Door and source identity | [Runnable](cgx.mjs) |
| S2 | Intake, reversible conversion and reassembly | [Runnable](toolkit.mjs) |
| S3 | FileSpace and nested geometry | [Raphaël fixture](raphael.mjs) |
| S4 | Multidirectional computation and interaction | [Crosswalk](crosswalk.ft5) |
| S5 | LOAD and internal library surfaces | [Integration sequence](INTEGRATION.md) |
| S6 | UniSpace surfaces | [Capability browser](index.html); no live surface claim |
| S7 | DataSpace | [Local replay store](src/fixture-store.mjs) |
| S8 | Decentralized networks | Mapped; peer enrollment not implemented here |
| S9 | Rolling handshake and connections | Mapped; no grant issuance |
| S10 | Computation, engines and renderers | [Raphaël synthetic fixture](raphael.mjs) |
| S11 | GUIOS and human–machine interaction | [Browsable atlas](index.html) |
| S12 | PrintSpace and physical realization | Mapped; physical qualification not included |
| S13 | Intelligence and independent surfaces | Mapped; no native agent execution |
| S14 | Object lifecycle, Press/Mint and version control | Mapped; no native mint |
| S15 | Runtime, verification and governance | [Local conformance and replay](test/), no production authority |

## Shells and upstreams

- [Browser shell](index.html) and [command-line shell](toolkit.mjs)
- [Raphaël upstream](https://github.com/NCNBOUWER/Raphael) and [LightSpeed upstream](https://github.com/NCNBOUWER/LightSpeed) are separate repositories; references are not deployments.
- [Upstream intake and review](UPSTREAM.md) · [Integration sequence](INTEGRATION.md)

## Languages and translators

[Language specification](SPEC.md) · [Converter source](src/reference.mjs) · [Command-line translator](cgx.mjs)

Five-Trit is the typed interchange model. Other representations are projections or explicit adapters: compare the decoded values and their schema, not whether the files use identical bytes. If the original file itself matters, preserve its exact bytes separately through the Binary Door.

Run `node --test test/*.test.mjs` with Node.js 24 for the full reference including the local SQLite replay store. No external packages are required.
