# Use CGX.AI offline

Download the repository as a ZIP and extract it. Open [browser/offline.html](../browser/offline.html) from disk in a modern browser with local Web Crypto. It runs numeral conversion, declared unit conversion, and the T173 address-to-human-view chain. The workbench can save a typed task, result, and replay receipt. Nothing is saved or uploaded unless you choose to export a file.

The same repo supplies its offline stage reader, byte-preserving Frontier, structure-only maintainer intake, and browser catalogue. For the full reference CLI, including SQLite replay and the 13 local skill bindings, use Node.js 24. There is no package install or network dependency once the source and optional runtime are on the device. These are supported host profiles, not a claim that every browser, device, or native adapter works.

```sh
node tools/offline-workbench.mjs profile
node tools/offline-workbench.mjs example address-task.ft5
node tools/offline-workbench.mjs run address-task.ft5 address-result.ft5
node tools/offline-workbench.mjs replay address-task.ft5 address-result.ft5 replay.ft5
node tools/templates.mjs inspect replay.ft5
```

[The S8–S9 fixture](HANDOFF.md) verifies signed local readback using ephemeral test keys and a persistent, one-use claim. Live peer enrollment remains unbound.

[Capacity slices](CAPACITY-SLICE.md) add bounded prerequisite lookup and exact replay for S4, S5 and the local S7 reference store.

The stable [Five-Trit offline profile](../definitions/offline-profile.ft5) gives every S stage its existing offline lane and open gate. H1–H4 remain structural views. One bounded H5 reference is implemented: local replay of the S3 address to S11 view composition, with matching handoff hashes. Numeral and unit tools are single-operation H4 references. H6 is explicitly unqualified here: comparing browser and Node host paths using shared code is not independent peer or implementation acceptance. Live handshakes, printing, model hosting, peer exchange, and native mint are not part of the offline kit.

Rebuild the browser workbench with `node scripts/build-offline-workbench.mjs`. The browser and Node share the exact Five-Trit codec and primitives. Follow the [skill guide](SKILLS.md) to extend those capabilities through review rather than installing or running a proposal automatically.
