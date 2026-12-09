# Capacity source map

This is a prioritized worklist, not a list of installed tools. Start with the reviewed sources, then move to candidates. The public inventory below verifies repository visibility, not readiness. The private repo inventory is deliberately kept outside this public repository.

## Already reviewed through pinned intake

| Library | Verified scope | Next step |
| --- | --- | --- |
| [REA](rea/README.md) | Pinned README and licence; one callable local evidence review, not upstream parity. | Reuse its evidence and limitations view when reviewing more sources. |
| [JSON Schema Test Suite](json-schema-test-suite/README.md) | Pinned licence and one test-description file; no upstream tests run. | Reuse the structural review contract, with authored fixtures. |

## Next seeds by branch

Start with the four Priority 1 entries. The first facet is a proposed scope, not an assertion that the project already fits CGX.

### permissioned workflow and state

Review dependencies: operations.

- [LangGraph](https://github.com/langchain-ai/langgraph) (priority 1): Compare checkpoint and approval interfaces using a local fixture; no agent execution.
- [OpenTelemetry specification](https://opentelemetry.io/docs/specs/otel/) (follow-on): Compare trace identifiers and spans against CGX receipts; no exporters or telemetry upload.

### provenance, testing and assurance

Foundational review branch.

- [W3C PROV-O](https://www.w3.org/TR/prov-o/) (priority 1): Map entity, activity and agent onto source, review action and reviewer without treating provenance as authorization.
- [SPDX specification](https://spdx.github.io/spdx-spec/) (follow-on): Map source attribution and licence expressions without inferring permission.
- [SLSA specification](https://slsa.dev/spec/v1.2/) (follow-on): Compare build provenance fields; an unsigned CGX receipt must not imply SLSA conformance.
- [OpenAI Evals](https://github.com/openai/evals) (follow-on): Compare evaluation definitions using authored fixtures, not upstream datasets or remote model calls.

### tabular analysis and interchange

Review dependencies: operations.

- [DuckDB](https://github.com/duckdb/duckdb) (follow-on): Compare a read-only synthetic table query and result projection.
- [Apache Arrow](https://github.com/apache/arrow) (follow-on): Compare typed columns, schemas and missing values using authored examples.

### model, tensor and graph contracts

Review dependencies: operations.

- [ONNX](https://github.com/onnx/onnx) (priority 1): Inspect model, tensor shape and operator-set metadata on a synthetic fixture without executing it.
- [PyTorch](https://github.com/pytorch/pytorch) (follow-on): Compare tensor shape, dtype and device declarations without loading models or pickles.

### language-model configuration and inference interfaces

Review dependencies: ml, workflow.

- [Hugging Face Transformers](https://github.com/huggingface/transformers) (follow-on): Compare configuration, tokenizer metadata, and model interfaces without weights or remote code.
- [llama.cpp](https://github.com/ggml-org/llama.cpp) (follow-on): Compare local inference configuration contracts without servers, binaries, or weights.

### scene, geometry and game engines

Review dependencies: operations.

- [Khronos glTF](https://github.com/KhronosGroup/glTF) (priority 1): Inspect typed scene, mesh and material relationships using self-authored fixtures, not executable assets.
- [Godot](https://github.com/godotengine/godot) (follow-on): Compare node and resource composition using a static scene description; no application scripts or engine launch.

### accessible browser and interaction

Review dependencies: operations.

- [W3C WCAG 2.2](https://www.w3.org/TR/WCAG22/) (follow-on): Map accessibility criteria to the offline viewer and workbench with observable checks.

## Public project inventory

- [NCNBOUWER/Raphael](https://github.com/NCNBOUWER/Raphael): repository located; not a reviewed intake in this map.
- [NCNBOUWER/Platform.CCC](https://github.com/NCNBOUWER/Platform.CCC): repository located; not a reviewed intake in this map.
- [NCNBOUWER/CGX.AI](https://github.com/NCNBOUWER/CGX.AI): repository located; not a reviewed intake in this map.
- [NCNBOUWER/UniSpace](https://github.com/NCNBOUWER/UniSpace): empty in the inventory check; no source to ingest.
- [NCNBOUWER/CGX.CCC](https://github.com/NCNBOUWER/CGX.CCC): empty in the inventory check; no source to ingest.
- [achillesromer-coder/Romer-MPL](https://github.com/achillesromer-coder/Romer-MPL): repository located; not a reviewed intake in this map.
- [achillesromer-coder/LightSpeed](https://github.com/achillesromer-coder/LightSpeed): repository located; not a reviewed intake in this map.
- [achillesromer-coder/Operations](https://github.com/achillesromer-coder/Operations): repository located; not a reviewed intake in this map.
- [achillesromer-coder/Data](https://github.com/achillesromer-coder/Data): repository located; not a reviewed intake in this map.

Raphaël, LightSpeed and the Römer project repositories remain owner-specific. A public repo link does not move its contents into the generic capacity library. Native runtime, permissions and private sources are unchanged.

## Use the map

The [Five-Trit node tree](seed-map.ft5) is the machine-readable source: branches declare prerequisite branches; reviewed records have exact pins; candidates have neither an accepted revision nor rights clearance. The [AI reader contract](SEEDS-AI.md) explains the meanings. Stage records are not installation instructions.

```sh
node tools/seed-library.mjs verify
node tools/seed-library.mjs open prov-o
node tools/seed-library.mjs stage first-seeds.ft5 prov-o langgraph onnx gltf
node tools/intake-session.mjs inspect first-seeds.ft5
```

Keep the session outside Git. Before any new intake, pin the relevant official release or commit, verify the specific documentation or fixture and its licence, and compare that one interface with the baseline. Write an independent fixture before any generic promotion. A complete tailored release would be a separate CGX.CCC decision.

## Local-first additions

See the [capability alignment guide](../docs/LOCAL-CAPABILITIES.md). The Five-Trit seed map now includes formal mathematics (Mathlib), database consistency (SQLite), operating-system interfaces (POSIX and WASI), and civilian result-file metadata (NASA GMAT). These remain candidates; project-specific MPL stays with its owner. Map the missing interface, not the entire upstream product.
