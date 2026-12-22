# Implementation Plan: Animated Email Signature Creator

**Branch**: `001-animated-email-signature` | **Date**: 2026-12-22 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-animated-email-signature/spec.md`

## Summary

One shared TypeScript engine turns a `signature.json` into an animated GIF and email-safe HTML. The web creator and the agent skill both call it. The GIF holds the moving parts; name, contacts and links stay real text. No image hosting in v1: users insert the GIF through their email client or paste a public link such as Google Drive.

## Technical Context

**Language/Version**: TypeScript 5, Bun 1.4, React 19

**Primary Dependencies**: Next.js 16, Tailwind 4, `zod` (validation), `gifenc` (GIF encoding), `@napi-rs/canvas` (drawing outside the browser), IBM Plex Sans (bundled font)

**Storage**: Browser local storage and downloadable `signature.json`; no database

**Testing**: `bun test` for unit and parity tests, Playwright for browser flows, manual sends for real clients

**Target Platform**: Modern browsers; Bun on Windows, macOS and Linux for the skill

**Project Type**: Web application plus command-line generator

**Performance Goals**: Preview updates within 1 second of an edit

**Constraints**: Default GIF under 1 MB; HTML within Gmail's 10,000 characters; at most 3 flashes per second; no uploads

**Scale/Scope**: 6 templates, 6 animations plus none, 3 named email clients

## Constitution Check

The constitution is still the unfilled template, so it defines no gates. Not a pass: nothing was checked. Re-check once it is written.

## Project Structure

### Documentation (this feature)

```text
specs/001-animated-email-signature/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
└── tasks.md
```

### Source Code (repository root)

```text
app/                         pages
components/                  editor, preview, export
lib/engine/                  shared engine, no browser or Node imports
lib/platform/                canvas adapters: node.ts, browser.ts
scripts/generate.ts          command-line generator
skills/animated-signature/   agent skill
tests/                       unit, parity, browser
```

**Structure Decision**: One Next.js project. The engine receives its canvas from a platform adapter, which lets the web and the skill share every template, animation and rule (FR-021).
