# Tasks: Animated Email Signature Creator

**Input**: Design documents from `/specs/001-animated-email-signature/`

**Tests**: Written before the code they cover.

## Phase 1: Setup
- [x] T001 Add dependencies and test scripts in `package.json`

## Phase 2: Foundational
- [x] T002 [P] Tests for links and Drive conversion in `tests/unit/links.test.ts`
- [x] T003 [P] Tests for validation in `tests/unit/schema.test.ts`
- [x] T004 [P] Tests for colors in `tests/unit/color.test.ts`
- [x] T005 Implement `lib/engine/links.ts`, `lib/engine/schema.ts`, `lib/engine/color.ts`

## Phase 3: User Story 1 - Create and export (P1)
- [x] T006 [P] [US1] Tests for GIF frames, first frame, size and flashing in `tests/unit/gif.test.ts`
- [x] T007 [P] [US1] Tests for email HTML in `tests/unit/html.test.ts`
- [x] T008 [US1] Implement ring animation and drawing in `lib/engine/animations.ts`, `lib/engine/draw.ts`
- [x] T009 [US1] Implement encoding in `lib/engine/gif.ts` and card template in `lib/engine/html.ts`
- [x] T010 [US1] Implement client profiles in `lib/engine/clients.ts`
- [x] T011 [US1] Implement `lib/platform/node.ts` and `scripts/generate.ts` with tests in `tests/integration/generate.test.ts`
- [ ] T012 [US1] Send real messages through Gmail, Outlook and Apple Mail; record results in `research.md` by copy and paste **(needs real accounts)**
- [x] T013 [US1] Implement `lib/platform/browser.ts` and background worker
- [x] T014 [US1] Build editor, live preview and local saving in `components/` and `app/page.tsx`
- [x] T015 [US1] Build export panel in `components/export-panel.tsx`
- [x] T016 [US1] Browser test of create, edit, reload and export in `tests/e2e/create.spec.ts`

## Phase 4: User Story 2 - Customize (P2)
- [x] T017 [US2] Add five more templates in `lib/engine/templates/`
- [x] T018 [US2] Add five more animations and "none" in `lib/engine/animations.ts`
- [x] T019 [US2] Show photo and logo together (FR-003), and add photo, logo, link check, color, font, speed and loop controls in `components/`
- [x] T020 [US2] Test every template and animation pair in `tests/unit/matrix.test.ts`

## Phase 5: User Story 3 - Agent skill (P2)
- [ ] T021 [US3] Write `skills/animated-signature/SKILL.md` and package the generator with it
- [x] T022 [US3] Import and export `signature.json` in the web creator
- [ ] T023 [US3] Web versus agent comparison in `tests/integration/parity.test.ts`
- [ ] T024 [US3] Try 10 varied agent requests and record results

## Phase 6: User Story 4 - Install help (P3)
- [x] T025 [US4] Per-client steps and size warnings in `components/install-guide.tsx`

## Phase 7: Polish
- [ ] T026 [P] Accessibility, dark mode, right-to-left and long-text checks
- [ ] T027 [P] Rewrite `README.md`
- [ ] T028 Run `quickstart.md` in full

## Dependencies
Phase 2 blocks everything. T012 was a gate; the user chose on 2026-12-22 to build the editor first. US2, US3 and US4 depend on US1.
