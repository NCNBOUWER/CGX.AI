# Read a stage bundle without a workspace

Extract the H4 ZIP, open **browser/stage-viewer.html** locally, and select the extracted FT5 files. Select the manifest plus one section for narrow review, or select the whole set and use **Verify all sections**. Search by a stable key such as `structure:S033` or by terms like "restoration". Opening a section shows named prerequisites and open gates. The file stays a viewer: it makes no changes, never runs a capability, and does not require CGX.AI to be installed.

The optional expected manifest digest should come from a separately trusted source. Without it, the reader verifies only that the files match the manifest supplied alongside them. Neither test establishes signatures, native admission, approval, or trust in an arbitrary source. Partial search states exactly how many sections it has checked; it does not claim the rest of the library has been searched.

```sh
node tools/portable-stage.mjs verify EXTRACTED_DIRECTORY
node tools/portable-stage.mjs verify EXTRACTED_DIRECTORY EXPECTED_MANIFEST_SHA256
node tools/portable-stage.mjs search EXTRACTED_DIRECTORY restoration
node tools/portable-stage.mjs resolve EXTRACTED_DIRECTORY structure:S033 > result.ft5
node tools/portable-stage.mjs section EXTRACTED_DIRECTORY S10.ft5 > optics-section.ft5
```

The CLI is optional and is shipped in the repository. To rebuild the standalone viewer, run `node scripts/build-stage-viewer.mjs`. Use [stage export](STAGE-EXPORT.md) to make a new bundle and verify against a trusted checkout. The browser viewer does not modify an earlier bundle and can open compatible exports made before the viewer existed.
