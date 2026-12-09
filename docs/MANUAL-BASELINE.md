# Manual baseline and freeze gates

CGX.AI is the stable reference library, not an applied workflow catalogue. Tailored outputs belong in CGX.CCC or their owner’s product. Complete the generic contracts, document their limits, verify a pinned revision, then change the baseline only for a compatibility issue, correction, or genuinely missing reusable primitive. A monitoring check does not trigger a build.

The [Five-Trit gates](../definitions/manual-baseline-gates.ft5) cover language/transport, stage/skill coverage, offline replay, source review, and the owner's freeze decision. Keep native and external bindings explicit rather than declaring them complete. Passing the offline suite is not an owner release decision.

## Manually continue Achilles Drive

```sh
node tools/drive-resume.mjs inspect PRIOR_DIRECTORY
node tools/drive-resume.mjs pick PRIOR_DIRECTORY 84
node tools/drive-resume.mjs close PRIOR_DIRECTORY OBSERVATIONS.json NEXT_DIRECTORY
```

The tool reads only the verified digest-matched resume shards. In the manually supplied observations object, `selected` and `complete` are arrays of folder IDs; `discovered` contains new metadata-only folder rows. Mark a folder complete only after its final provider page. The tool retains partial folders and held archives, then emits a new Five-Trit checkpoint linked to the previous manifest digest. It never calls Drive, fetches contents, or closes a held archive. The next checkpoint is an operator-reported listing record, not an external attestation.

Keep Drive first, then reconcile Git, then verify local evidence. Do not copy the private queue into Git or treat a reference as an admitted capability.
