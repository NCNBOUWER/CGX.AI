# Stage-first capability atlas

Open [the atlas](../stages/index.html) from the checkout. Its headings are ordinary HTML; they do not require JavaScript. Each stage folder has an `index.ft5` that links its structures, skills, tool entry points, dependencies, and open gates. The canonical S4–S15 structures live with their stage. S0–S3 continue to resolve the existing shared definition source rather than copying it. The two local training vectors live under [S2](../stages/S2/training/training.ft5).

```sh
node tools/stage-atlas.mjs list
node tools/stage-atlas.mjs open S7
node tools/stage-atlas.mjs verify
```

The [Five-Trit manifest](../stages/atlas.ft5) gives each index's digest, plus shared entries and the baseline and policy digests. The [supplemental bindings](../stages/tool-bindings.ft5) map remaining local tools to stages without duplicating those already in the baseline. Regenerate with `node scripts/build-stage-atlas.mjs`.

Structural definitions are not executable. A local reference binding is not a native session, production deployment, or authority to run. Unbound workflows and stage requirements remain visible. H5/H6 are hydration/qualification questions, not new stages beyond S15.

The [Five-Trit execution guide](FIVE-TRIT-EXECUTION.md) shows the S10 evaluator and S15 review program separately from native deployment.
See [Five-Trit skill planning](SKILL-PLANNING.md) for discovery across stage boundaries and explicit gaps in unbound paths.

External Libraries and inbox proposals remain supporting lanes. The public atlas does not import BouwerBase task records, tailored workspace state, or RömerGrex and CGX.CCC packages. It indexes the generic capacities those products can later reference.
