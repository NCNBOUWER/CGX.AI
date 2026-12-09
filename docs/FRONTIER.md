# Frontier: Shredder front door

Open [the standalone drag-and-drop front door](../browser/front-door.html) from a local copy of CGX.AI, or use the CLI below. Drop one file to preserve exact bytes, or list a URL or other source as an unresolved reference. A candidate describes the resource; it does not evaluate its HTML, start an application, follow a URL, or grant permissions. A browser file or CLI path may reference any type of file within the local byte limit, but only the generic inert carrier is qualified here. Larger resources can be listed without provisioning bytes. Avoid placing secrets in a locator or sharing a candidate with sensitive bytes.

```sh
node tools/frontier.mjs file INPUT local-candidate.cgx
node tools/frontier.mjs inspect local-candidate.cgx
node tools/frontier.mjs restore local-candidate.cgx NEW_RESTORED_FILE
node tools/frontier.mjs reference 'catalogue:an-example-source' unresolved.cgx
```

One portable candidate carries its own typed Five-Trit manifest and, for a file, the raw evidence inside the Binary Door. The browser isn't its durable state. The ID is based on source bytes or exact locator, with distinct namespaces; labels and media metadata do not become object identity. Inspection independently re-derives the manifest, checks both the wrapper digest and the source digest, and refuses unexpected fields or payload bytes for references. This is a source-preserving intake envelope, not a universal semantic converter.

## On screen, local, and system

| State | What is real here |
|---|---|
| On-screen review | A transient view of an inert candidate. It establishes no registry identity. |
| Local export | A self-retained portable candidate with a verifiable hash, which another reader can reopen and restore. No mint authority. |
| System mint | A separate authorized registry acceptance, with identity, revision, acceptance and verifiable receipt. This front door does not attempt or claim it. |

The [pinned UniSpace ObjectSpace contract](https://github.com/achillesromer-coder/LightSpeed/blob/5f041fb7d687f3439acf6cce6ad6870ecba186d8/cgx/domain_templates/unispace_objectspace_current_contract.json) distinguishes review from native admission and names Frontier Overlay Resolve, FileSpace, and LOAD as reused responsibilities. CGX.AI implements a blank reference front door and receipt shape for those boundaries; it does not import the UniSpace environment, workspace tailoring, customer sources, or LOAD knowledge store. No network operation or repository write follows intake. Later, an independently qualified Achilles adapter could inspect the candidate using the same contract without adopting the reviewing environment as its identity. Achilles is not changed by this release.

Build the browser wrapper from the same codec and core with `node scripts/build-frontier-shell.mjs`. Browser tests cover scripted drag-and-drop and Node readback.

## Wire profile

The Binary Door media type is `application/vnd.cgx.frontier-candidate` with `exec:false`. Its payload is a 4-byte big-endian Five-Trit manifest length, those ASCII trits, then the exact source byte sequence (zero bytes for listed references). The two digests are integrity checks, not signatures. See [the typed route profile](../definitions/frontier-route.ft5) for the S014 Frontier and S219 drag-and-drop links.
