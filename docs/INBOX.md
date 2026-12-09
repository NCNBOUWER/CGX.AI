# One capacity inbox

Create one folder outside your checkout, for example **CGX-Inbox**. Drop temporary source files directly into it. The only additional folder the tool creates there is **capacities/**. Scanning does not move, delete, execute, or copy the original files.

```sh
node tools/inbox.mjs init ~/CGX-Inbox
node tools/inbox.mjs refresh ~/CGX-Inbox
```

Use PowerShell's `$HOME/CGX-Inbox` or an explicit local path on Windows. Refresh is explicit, bounded to 64 top-level files and excludes hidden files, nested directories, and symlinks. The browser maintainer form can select a folder when supported and still has ordinary drag and drop. It exports a batch; it does not write into a native folder without your choosing the destination.

- Ordinary files are classified by known suffix only; the tool does not read their content.
- A bounded `*.capability.json` can declare supported input, output, and function classes.
- OpenAPI 3.0/3.1 JSON or an object JSON Schema can yield a **documented-interface** shape. This proposes validation of declared structures; it does not call endpoints, infer executable behavior, or follow schema references. Paths, operation IDs, descriptions, filenames, examples, credentials, payloads and source data are not put in the reusable batch.
- Source-free Five-Trit batches deduplicate by interface shape. An invalid recognized descriptor is held, not guessed. Original source may be removed manually after review, but the tool does not delete it.

## Import from Git, with no automatic fetch

Use [rights-reviewed discovery](DISCOVERY.md) for registered public sources with exact license and interface evidence.

```sh
node tools/inbox.mjs git-import ~/CGX-Inbox /path/to/local/checkout FULL_COMMIT_SHA path/example.capability.json
```

This reads one bounded descriptor at a full, locally available commit in a repository you already possess. It never follows a branch name, fetches, clones, uses remote references, executes that repository, or copies the original into the output. Use a Git version supporting `--no-lazy-fetch` (verified with Git 2.56). The [REA reference](https://github.com/morluto/rea/blob/1230d1202d678f1ced0df44f0cc95104a4d433c4/README.md) informed the review boundary; REA itself isn't bundled or run. This is interface discovery, not arbitrary binary reverse engineering.

## Prepare a pull-request change

1. Ingest the generated batch with [the review queue](INTAKE.md), keeping the local queue snapshots under `capacities/`.
2. A pure documentation shape or file hint cannot advance. Supply an explicit declaration and an evidence digest separately. Record a `ready-for-qualification` decision on the declared proposal.
3. Run `node tools/inbox.mjs prepare-pr INBOX REVIEWED_QUEUE PROPOSAL_ID`. The resulting local patch only adds `inbox-proposals/PROPOSAL_ID.ft5`. It leaves the evidence reference and source in the local review lane.
4. Inspect the patch, then deliberately run `git apply --check PATCH` and apply it on an appropriate review branch. Open a PR only once you've reviewed what will be shared. Nothing in the inbox opens or merges a PR, writes the canonical catalogue, or activates a proposal.

The patch records a review request, not acceptance, installation, or a qualified implementation. Applied or tailored capacities still belong to CGX.CCC or the owning Grex.
