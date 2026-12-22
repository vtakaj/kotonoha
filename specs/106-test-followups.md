---
id: 106
title: Tests only: no font file or font package, 次へ after a failed save, and a stale comment of the leaf
status: done                 # draft / approved / done (only a human can set approved)
work_item: work-items/106-test-followups.md
irreversible: []
issues: [436, 439, 442]
human_check: []
---

## Purpose

The follow-ups of specs 102, 103 and 104 (#436, #439, #442) ask for tests and a comment only. Nothing the app does changes.

## Scope

- In scope: `src/appConfig.test.ts`, `src/Practice.test.tsx`, `src/Leaf.test.tsx`
- Out of scope: every file that is not a test; every other test file; `docs/`; `e2e/`

## The change

The change is exactly what `work-items/106-test-followups.patch` makes: apply it with `git apply work-items/106-test-followups.patch` and change nothing else. It applies to main with or without spec 105. In words:

1. **#436, second point** (`src/appConfig.test.ts`): a new test checks that `app.json` names no `.ttf` or `.otf` file, and that no dependency or dev dependency has `font` in its name, except `expo-font`.
2. **#439** (`src/Practice.test.tsx`): a new test under "after 言えなかった": after a failed save of 言えなかった only 次へ shows; pressing it shows the next phrase at once, with no 言い直した, no 記録できませんでした, and the answer hidden.
3. **#442** (`src/Leaf.test.tsx`): in "one shape, two colours" the comment "The outline keeps a pale leaf visible on the light ground (spec 030)." becomes "The outline keeps the leaf visible on the light ground (spec 030).", since there is no pale face any more. What the test checks does not change.
4. **#436, first point**: no change of code. AC-4 shows, with a mutation, that `expectEveryTextThemed` alone catches a typeface on a text that no `expectText` call covers.

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/106-test-followups.patch` succeeds on the branch |
| AC-2 | Only tests change | `git diff --name-only origin/main...HEAD` prints only the files in Scope, `specs/106-test-followups.md`, `work-items/106-test-followups.md`, `work-items/106-test-followups.patch`, and files under `.koba/evidence/106/` |
| AC-3 | The new tests pass | `src/appConfig.test.ts` › "app.json › no font file and no other font package: app.json names no .ttf or .otf, and no dependency but expo-font has font in its name" and `src/Practice.test.tsx` › "after 言えなかった › a failed save of 言えなかった: 次へ goes to the next phrase at once, with no 言い直した step" pass |
| AC-4 | `expectEveryTextThemed` catches a typeface on its own | In the working tree, change `version: { ...type.soft, textAlign: 'center' },` in `src/Settings.tsx` to `version: { ...type.soft, textAlign: 'center', fontFamily: 'System' },` and run `npx jest src/App.test.tsx -t "the look of the choices"`; record in `.koba/evidence/106/` the Jest output, which must show the test failing at `expect(s.fontFamily).toBeUndefined()` in `src/lookHelpers.testutil.ts` (inside `expectEveryTextThemed`); then undo the change |
| AC-5 | The font test catches a font file | In the working tree, add the key `"font": "assets/fonts/x.ttf"` to `expo.extra` in `app.json` (create `extra` if it is missing) and run `npx jest src/appConfig.test.ts -t "no font file"`; record the output in `.koba/evidence/106/`, which must show that test failing; then undo the change |
| AC-6 | The checks pass, with 2 more tests | `.koba/verify.sh` passes; the `Tests:` line of `npx jest` shows the total on `git merge-base origin/main HEAD` plus 2 |

New tests (2):
  - `src/appConfig.test.ts` › "app.json › no font file and no other font package: app.json names no .ttf or .otf, and no dependency but expo-font has font in its name"
  - `src/Practice.test.tsx` › "after 言えなかった › a failed save of 言えなかった: 次へ goes to the next phrase at once, with no 言い直した step"

Existing tests that change (1, a comment only):
  - `src/Leaf.test.tsx` › "one shape, two colours"

(A prototype was made on origin/main before writing this spec: `npx tsc --noEmit` and `npx oxlint --deny-warnings src` print no error, and `npx jest` passes 657 tests, 655 + 2. The patch also applies on top of the patch of spec 105. The mutation of AC-4 made four tests of the settings fail, each at the line of `expectEveryTextThemed`.)

## Decisions for a human

- **#436, first point, is shown by a mutation, not by a new test,** since `expectEveryTextThemed` already checks `fontFamily`; what was missing was evidence that it works on its own.
- **The font test allows `expo-font`,** which `expo` itself depends on; it is not a bundled font.
