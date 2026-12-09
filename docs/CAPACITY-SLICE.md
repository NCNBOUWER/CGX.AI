# Reproducible S4 → S5 capacity slices

Resolve the existing stage contract into exact catalogue keys, without installing or running those capabilities. S4 selects bounded prerequisites and follows named catalogue references. S5 reopens those same definitions and records their local-reference, named-CLI or definition-only status. An S7 reference store can then reopen the exact Five-Trit receipt.

```sh
node tools/capacity-slice.mjs example slice-query.ft5
node tools/capacity-slice.mjs resolve slice-query.ft5 slice-receipt.ft5
node tools/capacity-slice.mjs verify slice-receipt.ft5
node tools/capacity-slice.mjs store local-review.db slice-receipt.ft5
node tools/capacity-slice.mjs read local-review.db RECEIPT_DIGEST
```

The example shares the facet resolver between S3 and S4 without loading it twice, preserves both requirements, and connects the exact key-set hash from S4 to S5. Use `tools/templates.mjs inspect` to view either file. The query allows one to four stage names, zero to three reference hops and an explicit maximum of 128 nodes. Required roots never disappear to fit a budget; optional omitted references and still-open gates remain visible.

The result is an unsigned reference lookup and replay receipt, not an execution plan or installation. Catalogue links remain references, not command dependencies. The existing fixture store keeps Raphaël and capacity-slice verification profiles separate; nothing is added to LOAD, published to a live DataSpace, or sent to native execution. Replaying after catalogue or contract changes requires the original checkout to match the embedded digests.
