# Capacity atlas and nested T173 objects

[Download the typed atlas](../definitions/capacity-atlas.ft5) · [Download the three-object fixture](../examples/nested-t173-example.ft5)

Five-Trit is the language, not the object series. In this reference, a T173 object has a type slot in 1–173, an independent stable identity, and a digest of its versioned Five-Trit definition. Each nested containment edge pins a child identity and revision digest. Renumbering a parent path does not rewrite the child. Slot 174 is not a T173 type or slot. No canonical assignment of all 173 type names is claimed; the worked example uses provisional fixture slots. A typed self-reference is allowed; self-containment and ancestry cycles are not.

The atlas starts at S0 and spans S15 with three initial entries per stage. It relates the Cognigrex collective, capacity lifecycles, skills and plugins, contract structure, and individual tasks. The lifecycle describes a capability moving from proposal to retirement. The contract entry captures structural fields only; it does not interpret law, decide a jurisdiction, or enforce an agreement.

```sh
node tools/capacities.mjs atlas local-capacities.ft5
node tools/capacities.mjs describe cgx:capacity:elapsed-time
node tools/capacities.mjs nested-example local-tree.ft5
node tools/capacities.mjs resolve-fixture local-tree.ft5 local-result.ft5
node tools/templates.mjs inspect local-result.ft5
```

The worked fixture resolves **collective → task → skill** along slots **8 → 173**. Traversal requests a single path, checks digest and declared identity at every step, and lowers hydration under the parent, request and child ceilings. These are local reference checks, not an authorization service or proof of a mint. CLI references call existing commands; descriptors for other capabilities do not install or execute plugins. The local-call interface only accepts five fixed, inert local functions, never scripts or executable data supplied in a request.

Sources are cited as design or contract references, never copied wholesale. The upstream node-exchange contract is pinned in the atlas. No private or proprietary training corpus was accessed or ingested; the new teaching vectors and decomposition are original synthesis.
