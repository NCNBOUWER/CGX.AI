# Propose, review, qualify

The [one-folder inbox](INBOX.md) is the primary local entry and can prepare a proposal-only Git patch. The existing maintainer browser exports a *structure-only* Five-Trit batch. This review tool reads the batch into a local queue. Identical proposal shapes collapse to one fingerprint, keeping any previous decision. This identifies the proposal shape, not the input file or its author.

```sh
node tools/review-intake.mjs ingest - capacity-review.ft5 queue-1.ft5
node tools/review-intake.mjs list queue-1.ft5
node tools/review-intake.mjs decide queue-1.ft5 PROPOSAL_ID hold - - queue-2.ft5
node tools/review-intake.mjs receipt queue-1.ft5 queue-2.ft5 PROPOSAL_ID hold - - review-receipt.ft5
node tools/review-intake.mjs ingest queue-2.ft5 another-batch.ft5 queue-3.ft5
```

Replace `PROPOSAL_ID` with the digest listed on the queue row. Use new output files and keep the earlier snapshots. The transition receipt is computed by replaying the change and checking the resulting bytes. It is unsigned and does not authenticate the reviewer.

| Decision | What it means |
| --- | --- |
| `hold` | More information or review is needed. It can be reconsidered. |
| `duplicate` | Record an existing baseline key such as `tool:translate` instead of adding a second capability. The maintainer decides equivalence; the tool verifies the key exists. |
| `ready-for-qualification` | A supported function was declared and an evidence digest was supplied. The digest is a reference, not an assertion that evidence was independently checked. A format hint cannot advance. |
| `outside-baseline` | Route the proposal to the owning product, Grex, CGX.CCC or LOAD as appropriate. The tool does not send it there. |

For a duplicate, place the baseline key in the target argument. For qualification, leave the target as `-` and give the SHA-256 evidence reference in the next argument. Final decisions cannot be overwritten inside a snapshot. A separate change review is needed to promote a tool: locate the authorized source and rights, pin the revision, bind a typed interface and bounded adapter, test readable and rejected inputs, and obtain independent readback where needed. This queue never edits the catalogue, publishes data, installs software, mints or executes a proposal. The queue and receipts are local artifacts, not public Git content.

The [policy](../definitions/intake-policy.ft5) is also available using `node tools/review-intake.mjs policy local-policy.ft5`. Verify existing retrieval with `node tools/library.mjs audit`.
