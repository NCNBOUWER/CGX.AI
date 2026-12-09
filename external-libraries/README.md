# External libraries

Open the [offline shelf](index.html), [source map](SEEDS.md), or [AI intake contract](SEEDS-AI.md). Each reviewed source gets a welcome page, analysis, bibliography, a Five-Trit report, and an unsigned DBR readback receipt. The receipt binds the reviewed source and licence to the proposal digest. It is not a signature, release approval, or claim that upstream code ran.

- **CGX.AI external shelf:** retains candidate keys and findings even when nothing is integrated. The keys support future cross-source comparison, not automatic equivalence or promotion.
- **CGX.AI built-in library:** only explicitly accepted, independently qualified generic contracts and tools. An external key is never a runnable alias.
- **CGX.CCC:** intended home for complete, separately approved CGX packages and their eligible data, host requirements, licence notices, and release links. A source-level licence record does not clear bundled dependencies. No CCC package is marked available from this shelf.

```sh
node tools/external-library.mjs list
node tools/external-library.mjs open rea
node tools/external-library.mjs find evidence
node tools/external-library.mjs verify
```

To add a source, register its exact scope and revision in [Discovery](../docs/DISCOVERY.md), then supply the shelf materials and verify them together. Only vetted public summaries, provenance, and source-free proposals are committed here; private files and rejected execution methods stay out.
