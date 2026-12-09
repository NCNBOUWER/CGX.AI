# Find your way around CGX.AI

Start with [index.html](../index.html), the only file at the repository root. It works offline after extracting a full download of the repo. On GitHub, start with the [repository overview](../.github/README.md).

| Folder | What belongs there |
| --- | --- |
| [browser/](../browser/) | Offline workbench, stage reader, library search, intake, and surface map |
| [tools/](../tools/) | Node command-line entry points |
| [external-libraries/](../external-libraries/) | Source reviews, bibliography, receipts and non-integrated candidate keys |
| [definitions/](../definitions/) | Five-Trit catalogues, contracts, and stage definitions |
| [examples/](../examples/) | Worked inputs, receipts, and templates that are safe to inspect |
| [stages/](../stages/) | S0–S15 indexes, stage-owned definitions and training vectors |
| [docs/](.) | User guides and specifications |
| [inbox-proposals/](../inbox-proposals/) | Reviewed proposals only, never raw drops |
| [src/](../src/) | Implementation shared by the tools and browser builds |
| [test/](../test/) | Offline verification |
| [scripts/](../scripts/) | Browser builders and templates |
| [site/](../site/) | External site integration snippets; not deployments |
| [.github/](../.github/) | GitHub overview and metadata |

**Reuse before intake:** [Local capability alignment](LOCAL-CAPABILITIES.md) covers Python imports, frozen dependencies, and gaps worth bridging.

**Starting intake:** Open the [Intake workspace](../browser/maintainer-intake.html) to drop files or list sources; follow the [intake workflow](INTAKE-WORKFLOW.md) through review and Git.

**Choosing a format:** [File routes](../browser/file-routes.html) suggests the right intake or inspection tool, including for hybrid wrappers and unknown file types.

**For AI and scripts:** [repository-map.ft5](../definitions/repository-map.ft5) is a typed directory and entry-point map. Turn it into a readable view with:

```sh
node tools/cgx.mjs decode-json definitions/repository-map.ft5 repository-map.json
node tools/library.mjs audit
```

Commands in the guides run from the repository root. Update old commands from `node NAME.mjs` to `node tools/NAME.mjs`; secondary HTML shells moved into `browser/`. Git history and pinned releases retain their original paths. The move does not change capability IDs, stage IDs, or grants. Your private drop folder remains outside Git.
