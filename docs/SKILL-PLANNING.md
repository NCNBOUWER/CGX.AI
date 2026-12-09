# Find a skill path using Five-Trit

The S5 planner discovers bounded chains from the existing skill contracts. It compares exact input and output schemas, and can pin the final skill where several skills produce the same output shape. It prefers a local-reference path. If a chain only exists on paper, it returns missing bindings instead of producing a workflow. Plan and fixture input are Five-Trit.

```sh
node tools/skill-planner.mjs plan stages/S5/training/address-view.request.ft5 plan.ft5
node tools/skill-planner.mjs replay stages/S5/training/address-view.request.ft5 plan.ft5
node tools/skill-planner.mjs materialize stages/S5/training/address-view.request.ft5 plan.ft5 stages/S5/training/address-view.input.ft5 workflow.ft5
node tools/skills.mjs run workflow.ft5 result.ft5
```

The reference fixture composes S3 address resolution with the S11 view, returning `8 → 173`. The [peer handoff request](../stages/S5/training/peer-handoff.request.ft5) instead returns a blocked path and the required peer, transport and independent readback. No peer call is made.

A plan is bound to the exact request and current skill registry. It proves declared schema compatibility only, not that every payload is valid or that two functions mean the same thing. Materializing it rechecks current local bindings and does not execute the workflow. The final command is an explicit invocation of the existing local fixture runner; it still grants no native or production authority.
