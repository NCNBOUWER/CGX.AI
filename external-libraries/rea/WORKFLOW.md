# Run the REA evidence-review view

This is an original CGX.AI workflow in the REA folder. It reuses the pinned-source and Five-Trit intake checks. The new step is an evidence-linked report that states its limits and can be replayed from the same request and receipt. It does not launch REA or run analysis on arbitrary targets.

```sh
node tools/external-library.mjs coverage rea
node tools/external-library.mjs run rea external-libraries/rea/example-request.ft5 rea-review.ft5
node tools/external-library.mjs replay rea external-libraries/rea/example-request.ft5 rea-review.ft5
```

Run from the repository root. The example selects three findings: provenance, proposal, and availability. You can encode a Five-Trit request with just the sections you want. Unknown fields or sections are rejected, and the output is a new file, never an overwrite.

The [coverage map](coverage.ft5) distinguishes reused tools, the local tested workflow, and functionality not included. The report verifies receipt and proposal consistency against the pinned registry; it does not independently retrieve the original Git blobs. Use the [pinned source review](../../docs/REA-REVIEW.md) for that separate check.

The REA source remains a design reference. Its external candidate keys are not promoted. No REA implementation, runtime, or downloadable package is included, and full REA parity has not been achieved.
