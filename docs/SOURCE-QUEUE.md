# One private source review queue

The source queue joins Drive inventory and intake sessions, selected local identities, immutable Git revisions, and existing capability proposals. It stores a single Five-Trit manifest and bounded, digest-checked parts, with an offline aggregate view. It uses no SQLite and is separate from the live execution queue.

```sh
node tools/source-queue.mjs build QUEUE_DIR OUTSTANDING_LISTINGS drive=INVENTORY.json identities=IDENTITIES.json session=INTAKE.ft5
node tools/source-queue.mjs verify QUEUE_DIR
node tools/source-queue.mjs next QUEUE_DIR drive 12
node tools/source-queue.mjs next QUEUE_DIR local 12
node tools/source-queue.mjs next QUEUE_DIR git 12
node tools/source-queue.mjs next QUEUE_DIR proposal 12
```

Pass any combination of those input types. A reference-only source queue is valid. An identity register has schema `cgx.source.queue.identities/1` and an `identities` list. A local row is `{kind:"local",host,path,label}`; a Git row is `{kind:"git",repo,revision,label}`, with a full revision and no access token. These are locators, not verified bytes. The directory must be new. Keep it outside Git.

| Plane | How it works |
| --- | --- |
| FileSpace | Original content stays at its trusted source. Existing Binary Door applies when a chosen file is explicitly preserved. |
| DataSpace | Store one semantic queue keyed by Drive ID, scoped local identity, or exact Git revision. Equivalent proposals use the canonical Five-Trit body digest. Separate source IDs are not merged just because names match. |
| UniSpace | Open the generated `index.html` for the aggregate view. Use the next-review output to see the named action for each selected source class. |
| Capability review | Compare an evidence-backed declaration with the baseline. The two intake routes remain distinct: a source locator never turns into a capacity by itself, and a proposal never counts as admitted. |

Held and inventory-only entries never enter next review. The discovery backlog is a separate number, not a count of source records already read. A displayed title is metadata, not content understanding. The queue does not open documents, authorise an agent, or dispatch work. The [Five-Trit flow](../definitions/source-queue-flow.ft5) describes the stages for another consumer. An authenticated host binding and the existing release gates remain separate.

## Bind selected Drive evidence without changing the queue

Use `node tools/source-evidence.mjs build QUEUE SELECTED_WITNESSES.json OVERLAY.ft5`, then repeat with `replay`. A witness has `documentId`, connector-reported `revisionId`, `sourceTab`, `paragraphs` (ordered `{start,end,text}`), and `findings` (a permitted facet, short summary, and the supporting `starts`). The overlay verifies the queue manifest and binds each finding to the hashes of its observed text ranges. A held or unidentified source cannot be bound.

Keep both the exact selected text and the overlay private. This test replays the recorded observation, not the provider itself, and a source document's statements are not proof of deployed behavior, acceptance, or current authority. Follow-on Git and local checks must be recorded separately.

## Map content, context, and function separately

`node tools/source-understanding.mjs build QUEUE WITNESSES.json OVERLAY.ft5 ANNOTATIONS.json OUTPUT.ft5` binds reviewer-written annotations to the replayed observations. Each annotation identifies `documentId` and zero-based `findingIndex`, gives `context`, `function`, `limit`, a disposition (`reuse-reference`, `needs-comparison`, `outside-baseline`, or `held`), and `baselineKeys` that must exist. The result counts mapped versus selected findings; it does not claim unreviewed source coverage. Re-run with `replay` for exact readback. Reusing a reference is not verified equivalence, execution authority, or a capacity promotion.

For a local byte-level duplicate review which preserves every provider identity, see [source-byte comparison](SOURCE-BYTE-COMPARISON.md).
