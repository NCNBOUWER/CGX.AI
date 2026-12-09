# Intake: from a drop or source list to Git review

For consolidated Drive, local and Git review, see the [private source queue](SOURCE-QUEUE.md).

Open [Intake workspace](../browser/maintainer-intake.html) from a full local checkout. Drop files at the top level or choose an inbox folder. Use [file routing](../browser/file-routes.html) if unsure, and [Frontier](../browser/front-door.html) when you need to preserve original bytes. Keep the originals and private sessions outside Git.

| Information phase | What it means | Where it belongs |
| --- | --- | --- |
| Source | Original bytes or a listed locator, not a finding | Private inbox or evidence owner |
| Classification | A suffix hint, not proof of the format | File route map and temporary intake |
| Understanding | A declared or documented interface shape with its provenance separate | Five-Trit proposal and local evidence |
| Reasoning | A recorded judgment: hold, duplicate, candidate for qualification, or outside the baseline | The local review queue |
| Qualification and acceptance | Test evidence and a human-reviewed proposed repository change | A Git review branch; not the intake session |

The [Five-Trit workflow map](../definitions/intake-workflow.ft5) gives AI readers the same phases, S-stage labels, and entry points.

List plain HTTPS links or `registry:SOURCE-ID` entries to revisit later. The private session groups unresolved references and source-free proposals in one portable file. It does not download the links. Use [discovery](DISCOVERY.md) separately for an exact locally available source with reviewed rights evidence. A citation alone never becomes a capability.

```sh
node tools/intake-session.mjs inspect cgx-intake-session.ft5
node tools/intake-session.mjs ingest - cgx-intake-session.ft5 queue-1.ft5
```

For another intake, replace `-` with the previous queue file and write a new file. Equivalent proposals collapse without overwriting earlier decisions. References stay in the private session and never enter the queue or patch. The CLI also accepts `pack BATCH SOURCES.txt OUTPUT` if you prefer plain-text source lists.

In [review](INTAKE.md), an explicit declared interface with a function and an evidence digest can be marked ready for qualification. Then use the [inbox handoff](INBOX.md) to prepare a proposal-only patch, inspect it, and run `git apply --check` before choosing to commit. Intake itself neither commits nor runs code.
