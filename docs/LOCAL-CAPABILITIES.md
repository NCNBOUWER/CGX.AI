# Existing capabilities first

Check the local worktree and authorised Drive evidence before taking an external seed. Catalogue reusable contracts and gaps, not the contents of private sources. Use the [Five-Trit alignment map](../definitions/capability-alignment.ft5) to distinguish reuse, bounded reuse, missing bindings, and review-only references.

| Area | What to keep | Gap to qualify |
| --- | --- | --- |
| Arithmetic and units | Host arithmetic and existing Five-Trit converters | [Lean Mathlib](https://github.com/leanprover-community/mathlib4) is for theorem identity, assumptions, and proof-check evidence, not a second arithmetic engine |
| Data and receipts | The existing SQLite-backed fixture store and exact receipt replay | [Transactions](https://www.sqlite.org/lang_transaction.html), [backup and restore](https://www.sqlite.org/backup.html), and migration checks need their own tests before use on live data |
| OS portability | Existing browser and host adapters | Compare [POSIX](https://pubs.opengroup.org/onlinepubs/9799919799/) and [WASI](https://wasi.dev/) capability contracts. A packaged request does not confer host access |
| Civilian mission tools | Keep project-specific MPL integration with the owner | [NASA GMAT](https://github.com/nasa/GMAT) is a candidate for civilian result-file metadata, units and frames only, not a scenario runner or guidance implementation |

See the [S7 directory receipt backend](S7-RECEIPTS.md) for a Five-Trit alternative to SQLite in the verified fixture workflows. Existing SQLite consumers have not moved.

## Inventory a selected local Python source

```sh
python3 -I -S tools/python-inventory.py py my_tool.py > dependency-inventory.json
node tools/cgx.mjs encode-json dependency-inventory.json dependency-inventory.ft5
python3 -I -S tools/python-inventory.py freeze requirements.txt > package-inventory.json
```

On Windows use the installed Python 3.11+ executable with the same flags. The tool accepts one bounded UTF-8 file per call. It parses source imports without loading modules, follows no dependencies, and retains no source code. A fixed import-to-capability hint only suggests an existing match; it does not assert equivalence. Relative imports, unknown names and dynamic imports remain unresolved. Freeze mode records simple exact version pins only; it does not follow includes or URLs, and never invokes pip. Keep dependency inventories private until reviewed because module names and version pins may be confidential.

To turn an inventory entry into a working CGX capability, point it at an existing qualified binding where possible. If no binding exists, write a typed interface and acceptance fixture before running or publishing anything. Nothing here supplies a general Python runner or a blanket import grant.
