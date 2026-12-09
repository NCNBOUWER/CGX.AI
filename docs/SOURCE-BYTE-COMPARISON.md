# Check exact bytes without merging source identities

The S1 tool `tool:source-byte-comparison` revisits a Drive or local duplicate report without confusing matching titles with matching bytes. Create a private Five-Trit request with schema `cgx.source.byte-comparison/1` and `sources`: up to 32 `{id, expectedDigest}` records. A digest is a lowercase SHA-256 or null. Use opaque source occurrence IDs; requests must contain no paths.

```sh
node tools/source-byte-comparison.mjs build REQUEST.ft5 RECEIPT.ft5 ID1 COPY1 ID2 COPY2
node tools/source-byte-comparison.mjs replay REQUEST.ft5 RECEIPT.ft5 ID1 COPY1 ID2 COPY2
```

The operator explicitly chooses up to 16 local files (2 MiB each). The tool checks exact byte equality before grouping, records provider digest disagreements without grouping them, and retains any unbound occurrence as not read. The private receipt never exposes a path or the original content, and never changes, merges, moves or deletes a source. It grants neither rights nor archive approval.
