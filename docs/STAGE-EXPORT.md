# Export S0–S15 with their operating requirements

Use the [standalone browser reader](PORTABLE.md) to open and search exports offline. The whole untailored baseline can travel as 16 stage files, one shared-definition file and a manifest. A single stage can also travel on its own. Every stage includes all its indexed members, its named requirements and which steps still need qualification. Shared units appear once in the shared package; stage-specific requirements can reference or include the applicable definition. This is a portable definition and review set, not an installer.

```sh
node tools/stage-export.mjs stage S10 4 S10-H4.ft5
node tools/stage-export.mjs bundle 4 NEW_DIRECTORY
node tools/stage-export.mjs verify NEW_DIRECTORY
node tools/stage-export.mjs verify NEW_DIRECTORY --current
node tools/templates.mjs inspect S10-H4.ft5
```

For structures, H1–H4 selects identity through atomic field checks. Other members retain their declared capability, template, unit, profile or reference status rather than claiming numbered hydration that they do not implement. The operating contract lists known prerequisites and open gates; it does not certify that every skill is installed or that every stage can operate natively.

The manifest checks all 17 payload files. `--current` also compares the manifest against a fresh build from this checkout. These hashes establish integrity within the bundle, not identity, trust or permission. Generated files contain no source originals, private workspace, credentials, execution lease or live node record.

## Find new capabilities

The [pinned REA README](https://github.com/morluto/rea/blob/1230d1202d678f1ced0df44f0cc95104a4d433c4/README.md) is an external design reference. For CGX.AI use a narrower discovery step: inspect authorized interface declarations and reference documentation, translate the reusable interface shape, and put it through the [capacity review queue](INTAKE.md). Applied implementations belong in CGX.CCC or the owning Grex. No REA code is loaded or invoked, and source behavior is not inferred from opaque files. A person or authorized AI may supply a declaration and evidence reference after explicit invocation. The record cannot initiate that process or promote itself.
