# Structural templates and composites

[Browse the Five-Trit atlas](../definitions/templates.ft5) · [Download the compiled structural blank](../examples/blank-composite.ft5)

These are reusable **blanks**, not example business records, copied files, trained skills, or installed plugins. Each template carries its S stage, permitted parent kinds and named, unbound contract rows. The program validates structure and emits typed Five-Trit without reading referenced files or running anything.

```sh
node tools/templates.mjs catalog local-template-atlas.ft5
node tools/templates.mjs example blank.json
node tools/templates.mjs compile blank.json blank.ft5
node tools/templates.mjs inspect blank.ft5
```

Open the generated FT5 in the capability browser's language section for another read-only view.

The [skill registry](SKILLS.md) maps each template kind to a typed reference skill contract, including explicit unbound cases.

## Build upward, downward, and across

- **Downward / containment:** start with a single S0 product at the empty path. Put sparse components in slots 1–173. Each descendant's immediate parent must exist and accept its kind.
- **Across / reuse:** use dependency IDs to point to a shared format, tool, skill, or capability. A named component is not copied each time it is referenced. Missing dependencies and cycles are rejected. This compiler does not resolve external objects.
- **Upward / composite:** put related structure under a composite and link its dependencies. Compilation produces a canonical ordering, nested Five-Trit addresses, and explicit hydration labels. Labels describe a requested representation, never a grant.
- **Formats and semantic data:** file identity is distinct from media type; transport, typed values, and presentation have separate contracts. JSON conversion preserves supported values, not source text. HTML has no semantic converter in this catalogue. Unknown formats are not silently converted.
- **No content:** only `id`, `kind`, `path`, `hydration`, and `requires` are accepted in the input. Content belongs to a separately authorized source store, not the template. The blank is inert even if its kind is tool, operator, workflow or plugin.

The 26 templates cover every current **stage**, not every possible component implementation. To make a template operational, build and independently verify a versioned adapter against its contract, then bind it under appropriate authority.
