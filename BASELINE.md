# One untailored baseline catalogue

Use a single catalogue to search, inspect or export the baseline that is already in this repo. It composes the existing canonical definitions and does not copy source files, readings, a tailored UniSpace state, or workflow implementations.

```sh
node library.mjs audit
node library.mjs search frontier tool
node library.mjs describe structure:S033 4
node library.mjs describe profile:psy
node library.mjs open profile:sai > sai-contract.ft5
node library.mjs export local-baseline.ft5
node library.mjs verify local-baseline.ft5
```

[Stage exports](STAGE-EXPORT.md) include named prerequisites and still-open gates. The generated Five-Trit catalogue has 422 unique keys: 300 S-series structures, 48 capacity entries, 26 blank templates, 12 unit definitions, one reference operator, two identity/policy profiles, and 17 grouped tool entries and 16 typed skill contracts. Stable keys are namespaced, so two related definitions can be linked without silently treating them as equivalent. H1–H4 is available for S-series structures. Callable bindings, CLI references, local fixtures, blank templates and unimplemented descriptors retain their different statuses. Catalogue inspection never executes a tool.

The existing [gateway](gateway.html) can open the full Five-Trit export locally and search it. It reads labels and state only. For a byte-for-byte check against this checkout, use `library.mjs verify` before sharing the export. No exported catalogue is stored in the repo as a second source of truth: the codec, versioned definitions, and source-index digests regenerate it.

Psy and SAI here are untailored contract profiles. Psy describes continuity and permitted references, not a provider login or memory transfer. SAI describes how a jurisdiction-specific implementation can attach policy and authority references; it is not a current jurisdiction policy, accreditation, or release. UniSpace owns assembly and local product state; CGX.CCC and Grexes own applied workflows; LOAD owns knowledge and evidence; LightSpeed owns runtime permissions and execution.
