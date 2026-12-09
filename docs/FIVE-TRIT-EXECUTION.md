# Five-Trit execution and the bootstrap boundary

The canonical decision logic is now an executable Five-Trit record, not conventional code disguised as a data file. The [S15 source-review program](../stages/S15/source-review.program.ft5) declares facts, branches, and outcomes. A small host evaluator reads its words. It has no source fetch, tool calls, or native authorisation instructions.

```sh
node tools/five-trit-program.mjs run stages/S15/source-review.program.ft5 stages/S15/source-review.example.ft5 review.ft5
node tools/five-trit-program.mjs replay stages/S15/source-review.program.ft5 stages/S15/source-review.example.ft5 review.ft5
node tools/cgx.mjs decode-json review.ft5 review.json
```

In this program dialect, state words are `00000` unresolved, `00001` present, and `00002` absent/refuted. They are not global shape or T173 address codes. Opcode `00001` selects a forward target by that state; opcode `00002` returns a result word named by the program. The example stops at the first missing or refuted prerequisite. It does not verify real-world evidence. Even its ready result means ready for human review, never approval.

The unsigned receipt records program and input digests plus the exact branch trace. A replay from different bytes will not match. The [bootstrap boundary](../definitions/bootstrap-boundary.ft5) names what remains conventional: byte transport, the codec/evaluator host, optional views, and compatibility tooling. The program and result are Five-Trit; the current host still runs on conventional hardware. This is one migrated workflow, not a claim that every legacy tool or the complete native runtime has been ported.
