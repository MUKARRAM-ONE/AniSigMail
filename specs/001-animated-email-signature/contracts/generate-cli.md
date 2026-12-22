# Contract: command-line generator

`bun scripts/generate.ts <signature.json> [--out <folder>] [--client gmail|outlook|apple-mail]`

- **Input**: a file matching [data-model.md](../data-model.md).
- **Output folder**: `signature.html`, `copy.html` (opens from disk with a copy button), `signature.gif`, `signature.json`. Default `./signature-output`. The input file is never overwritten; if it is `signature.json` in the output folder, only the other three files are written.
- **stdout**: JSON `{ "success": true, "data": { "files": [], "gifBytes": 0, "htmlChars": 0, "used": {}, "leftOut": [] }, "warnings": [], "error": null }`.
- **Failure**: same shape, `success: false`, `data: null`, `error: { "message": "", "fields": [{ "field": "identity.email", "message": "" }] }`, exit code 1. No files are written.
- **Choices**: `--options` prints every field and choice as `data`, without generating anything.
- **Placeholders**: details that look like sample text add a warning and do not stop the run.
