# S0–S15 · H4 definitions

The full library retains 300 entries, numbered S001–S300. S0–S3 use their existing structural reader; the 230 added S4–S15 definitions are authored in versioned Five-Trit stage files under [definitions/](../definitions/). Open one component at a time: H1 identity, H2 its named fields, H3 typed relationships, H4 addressable constraints and a local structural check. H5 remains unimplemented.

```sh
node tools/series.mjs open S185 4 operator-register.ft5
node tools/series.mjs index local-series.ft5
node tools/series.mjs units local-units.ft5
node tools/series.mjs raphael local-raphael.ft5
node tools/series.mjs reflectance 1 1.5
node tools/templates.mjs inspect operator-register.ft5
```

**Definitions, not observations.** Celsius, Fahrenheit, and Kelvin are defined once. Absolute temperatures and temperature differences use separate routes. Reading values may be converted in memory with `node tools/series.mjs measure VALUE FROM TO`; that command stores no measurements. Unit IDs are local CGX labels, not a claim of UCUM conformance.

**Raphaël.** The morning's review atlas is preserved as 173 vocabulary definitions, 54 equation/term nodes and 117 dependency links. Its local source pointers are not included in this public projection. Status stays attached to each node. S185 links to the operator registry; S189–S190 link to the prior fixture. The normal-incidence reflectance operator is a tested synthetic reference. The vocabulary includes other equations and hypotheses, but does not qualify them as executable or establish universal physics.

H4 certifies structural shape only for the added entries. Runtime, rights, peer trust, native physics or mint are not enabled by a definition. Source files and readings are not copied into this library. Node.js is the host for the reference code; semantic definitions are Five-Trit.
