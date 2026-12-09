# Rights-reviewed discovery

Track the wider work in [CGX.AI issue #1](https://github.com/NCNBOUWER/CGX.AI/issues/1). CGX.AI keeps reusable component, task-interface, and skill shapes. LOAD retains the sources and knowledge. Tailored implementations stay in CGX.CCC or their owning Grex.

The initial [Five-Trit source registry](../definitions/discovery-sources.ft5) pins the public JSON Schema Test Suite's [license file](https://github.com/json-schema-org/JSON-Schema-Test-Suite/blob/e2a68a15cd490750fd6b95e604e4054d7d978d1f/LICENSE) and [type-test document](https://github.com/json-schema-org/JSON-Schema-Test-Suite/blob/e2a68a15cd490750fd6b95e604e4054d7d978d1f/validation/tests/type.json). The registry records the observed MIT license label, the exact commit, paths, and independently computed file digests. This is a conservative metadata-only review policy, not a determination about rights to any other file. A license label, public URL or matching hash alone doesn't establish rights to reuse or publish an implementation.

```sh
node tools/source-discovery.mjs list
node tools/source-discovery.mjs review LOCAL_INBOX ALREADY_AVAILABLE_CHECKOUT json-schema-types
```

The local checkout must already contain the registered commit; nothing fetches, follows a URL, or executes an upstream tool. The license bytes must match the registered digest before the interface file is opened. The interface bytes are checked separately. A match derives only a generic structured-input validation proposal. Test cases, assertions, data, descriptions, rights texts and raw bytes do not enter the proposal. Unknown, unavailable, or mismatched evidence yields a hold and no intake batch.

The source review and optional batch stay in `capacities/` under the existing inbox. A documented interface is deliberately below the declaration required for qualification. Use [the intake queue](INTAKE.md), the existing equivalence review, and a separate typed adapter proposal with tests before PR review. An AI can be explicitly asked to prepare those records; none of the records can trigger the process.

See the [REA design review](REA-REVIEW.md) for a pinned documentation-only intake.
