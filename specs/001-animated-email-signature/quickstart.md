# Quickstart Validation

Prerequisite: Bun 1.4 or later. Run `bun install`.

1. **Tests**: `bun test --coverage`. All pass with at least 80% coverage.
2. **Generate**: `bun scripts/generate.ts examples/signature.json`. Prints `"success": true` and writes three files.
3. **Look**: open `signature-output/signature.html`. The portrait animates and links work.
4. **Bad input**: remove `identity.name` and run again. Exit code 1, and the error names `identity.name`.
5. **Real email**: upload `signature.gif` to Google Drive, share it as "Anyone with the link", set `hostedGifUrl` to the share link and generate again. Open the HTML, copy the signature, paste it into the client's signature settings and send a message. Record whether it animates in Gmail, Outlook and Apple Mail.

See [the command contract](./contracts/generate-cli.md).
