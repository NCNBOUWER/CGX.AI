# Public gateway and maintainer intake

## Public: discover and get the right package

See the [Web2 surface contract](SURFACES.md) for the wider Römer walkthrough and local versus website roles.

Open [browser/gateway.html](../browser/gateway.html) from the repository checkout to search the published 48-entry Five-Trit capacity atlas. It presents four routes: use on an existing system, GUIOS, Black Hole, and CGX. The three product cards are held until a verified public release manifest names the exact approved asset, version, digest, distribution rights, and supported system. The live GitHub repo is a reference download, not a substitute for an OS installer, mobile package or system mint.

The [scoped Squarespace block](../site/romer-cgx-gateway-block.html) is a staging source for the existing [Römer Industries site](https://romer.industries/). A suggested path is `/cgx-ai`; it is not asserted to exist. The block is read-only HTML and CSS, contains no maintainer form, and links the public repo. No page was created or published, and no hostname or DNS record was changed. Stage only after checking the real page, preserving a backup, and confirming its final URL and download manifest. The installed Squarespace skill does not provide editorial API access by itself.

## Maintainer: propose reusable interfaces

Open [browser/maintainer-intake.html](../browser/maintainer-intake.html) locally. Dropping an arbitrary file produces only an unverified format class; it never opens archives, executables or model weights. A bounded file named `*.capability.json` can instead declare a supported interface:

```json
{"schema":"cgx.capacity-declaration/1","kind":"skill","inputs":["text"],"outputs":["typed-result"],"functions":["validate-structure"]}
```

The intake selects only known class and interface tokens. A proposal contains no source bytes, source hash, filename, locator, workspace topology, arbitrary metadata, weights, or tailored fields. Equivalent proposals collapse into one canonical Five-Trit record; a review batch does not auto-apply, upload, grant authority, or update Git. Validate an exported batch with `node tools/capacity-intake.mjs check-batch CANDIDATE.ft5`. Use [the local review queue](INTAKE.md) to deduplicate proposals across sessions and verify explicit review transitions. Approve and qualify a proposal separately before promoting an adapter or changing the capacity catalogue. Use [Frontier](FRONTIER.md) when the actual source bytes or a private locator must be preserved instead.

This defines the safe integration seam for future REA-compatible intake: translate approved interface descriptions into this review shape. No REA repository was copied or executed, and this release does not infer behaviors from model weights or reverse-engineer executable binaries. LOAD and Achilles are unchanged. Rebuild both browser pages with `node scripts/build-capacity-intake.mjs`.
