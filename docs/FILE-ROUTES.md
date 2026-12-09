# Choose a file route

Open [File routes](../browser/file-routes.html) from a full local checkout, or run:

```sh
node tools/file-routes.mjs suggest apple.cgx.html
node tools/file-routes.mjs suggest part.unknown
node tools/file-routes.mjs list
```

The [Five-Trit route map](../definitions/file-routes.ft5) is shared by the CLI and browser. It matches the longest known suffix without reading the file, and does not emit the submitted name or path. Unknown extensions get an opaque fallback, not an error or guessed format.

| Route | What CGX.AI does |
| --- | --- |
| Byte preservation | [Frontier](../browser/front-door.html) keeps eligible original bytes inside a Binary Door. It does not parse, preview, install, or execute the source. |
| Interface proposals | [Maintainer intake](../browser/maintainer-intake.html) extracts bounded, supported interface declarations or descriptions as data. Proposals stay in review. |
| Typed inspection | The [Five-Trit inspector](../index.html#languages) shows decoded fields; the [stage reader](../browser/stage-viewer.html) verifies portable bundles separately. Neither executes the record. |

The route is a suggestion, not validation. A known suffix is not evidence of the real format, licence, or authority. A hybrid HTML wrapper can be preserved without opening its scripts. Native operation and format-specific editing require separately qualified tools. Keep raw drops outside Git; only reviewed proposals go into the library.
