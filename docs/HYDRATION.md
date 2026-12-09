# Component hydration: S0 product identity

[Worked Five-Trit query](../examples/identity-query.ft5) · [Verified H4 result](../examples/identity-h4.ft5)

This is one implemented H4 component, not an upgrade to every object in the library. Five-Trit encodes the input and result. The T173 definitions retain separate identity, revision digest and child slots. The S0 comparison never fetches the child object; an S3 link in the intermap is not a child hydration or execution.

| Level | S0 output |
|---|---|
| H0 | Stable identity reference |
| H1 | Revision digests and child-slot inventory |
| H2 | Identity continuity, type continuity, changes to containment edges and links |
| H3 | Deterministic local replay receipt (unsigned) |
| H4 | Qualification of this component against continuity and replay checks, with an intermap to S3, S14 and S15 |

```sh
node tools/hydrate-s0.mjs example identity-query.ft5
node tools/hydrate-s0.mjs run identity-query.ft5 4 identity-h4.ft5
node tools/hydrate-s0.mjs verify identity-query.ft5 identity-h4.ft5 4
node tools/templates.mjs inspect identity-h4.ft5
```

In the worked example slot 5 is added, the revision digest changes, and identity stays stable. The result is a **local reference qualification**. It is not a signature, canonical promotion, independent-peer readback or authority. H5 is not implemented: qualify each component independently before comparing their versioned H4 results across stages. The existing nested resolver remains at its original H0–H3 limits.
