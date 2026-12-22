# Research

## Google Drive image links
- **Decision**: Accept Drive share links and convert them to `https://lh3.googleusercontent.com/d/<ID>`.
- **Rationale**: Tested 2026-12-22 on three public GIFs. All frames survived (16, 38, 163). `=w300` resized them and kept animation. Responses allow cross-origin reads, so photos can also be drawn in the browser. The `/file/d/<ID>/view` share link returns a web page.
- **Limits**: No Google guarantee was found for this link form, and there are web reports of Drive image links breaking. Behavior inside real email clients is untested.
- **Alternatives considered**: `uc?export=view` and `thumbnail?id=` also worked in the test, but have more reported failures or re-encode large files. Built-in hosting is deferred by the user.

## Getting the signature into email clients
- **Decision** (user, 2026-12-22): copy and paste with the GIF embedded. No Drive link is required.
- **Verified**: in Chrome, a pasted copy keeps every GIF frame and all links (`tests/e2e/create.spec.ts`).
- **Gmail, tested 2026-12-22 without saving**: pasting into the signature box keeps the layout, all six links and the moving GIF. Gmail leaves the GIF as embedded data, about 161,000 characters in total against its documented limit of 10,000, so saving is likely to be refused.
- **Not verified**: saving and sending from Gmail; anything in Outlook or Apple Mail.
- **Fallback if one drops it**: add the downloaded GIF with the client's image button.

## Animation format
- **Decision**: One GIF per signature, first frame complete.
- **Rationale**: Email clients run no scripts, and some Outlook desktop versions show only the first frame.
- **Alternatives considered**: CSS animation (uneven support); APNG and WebP (uneven support); whole signature as an image (loses real text and separate links).

## GIF encoding
- **Decision**: `gifenc` with one palette shared by all frames.
- **Rationale**: Small, runs in browsers and Bun, and avoids color flicker between frames. Its last release was in 2022, so it sits behind one module and can be replaced.

## Drawing
- **Decision**: Canvas 2D, native in the browser and `@napi-rs/canvas` elsewhere, with a bundled font.
- **Rationale**: One drawing code path. Small antialiasing differences are expected, so parity tests compare within a tolerance.

## Unit tests
- **Decision**: `bun test`. Bun is already the runtime, so no extra runner is needed.

## Client limits
- **Decision**: Gmail limit of 10,000 characters is enforced as a warning. Animation support is labeled unverified until a real send confirms it (FR-015).
