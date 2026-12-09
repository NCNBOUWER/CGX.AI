# S7 local receipt storage without a database engine

The S7 directory backend stores immutable Five-Trit receipts by SHA-256 and replays them with the same verifiers as the SQLite fixture store. It supports the existing Raphaël reference and S4–S5 stage-slice receipt profiles. A duplicate produces the same address. A corrupt entry or wrong profile fails verification.

```sh
node tools/capacity-slice.mjs example slice-query.ft5
node tools/capacity-slice.mjs resolve slice-query.ft5 slice-receipt.ft5
node tools/receipt-directory.mjs add stage-slice s7-receipts slice-receipt.ft5
node tools/receipt-directory.mjs read stage-slice s7-receipts PRINTED_SHA256 restored.ft5
```

A receipt is written and synced before being linked into place without overwriting an existing entry. Use an owner-controlled local filesystem supporting hard links. This is not a multi-record transaction manager, cross-device sync, SQL engine, or a power-loss guarantee. SQLite stays in place for existing consumers; no live store has been migrated.

## Bulk Drive and local intake

Select metadata first and deduplicate source references. Keep the private intake session outside Git. Then verify selected source evidence, retain its rights and provenance separately, and pass only source-free proposals to review. An unresolved reference or a directory listing is not a verified receipt. This backend does not mirror Drive, download sources, or admit a batch automatically.
