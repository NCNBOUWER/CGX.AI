# Untailored skill library

The [Five-Trit registry](../definitions/skills.ft5) maps all 16 S stages and all 26 structural template kinds. Thirteen skill contracts run a bounded local reference; peer exchange, handshake, and physical realization stay unbound. A template mapping says what shape the skill uses, not that external software has been installed or qualified.

```sh
node tools/skills.mjs list
node tools/skills.mjs demo example-workflow.ft5
node tools/skills.mjs plan example-workflow.ft5
node tools/skills.mjs run example-workflow.ft5 example-result.ft5
node tools/skills.mjs inspect example-result.ft5
```

The included demo passes a T173 address from an S3 addressing skill into an S11 human view. Planning only verifies types, ordering and local binding availability. A separate explicit run executes the bounded reference and records input and output digests per step. A second test passes an S5 declaration into S15 readback without promotion. Requests that use incompatible types, unresolved references or bindings that require outside permissions do not run.

**Extend across facets.** A new public skill uses the versioned registry, an exact input and output contract, a template mapping, and a named fixed operator. Propose it through [intake](INTAKE.md); add or qualify the adapter separately and verify a good and a rejected input. The runner cannot load code from a workflow, fetch remote assets, open arbitrary paths, call a host, schedule itself, or grant permission. User data and tailored applications remain outside the baseline. Skills appear in the [unified catalogue](BASELINE.md) and in their exported S stages.
