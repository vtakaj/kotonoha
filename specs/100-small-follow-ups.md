---
id: 100
title: The test of no 続きを言う registers an own phrase first, and the screenshot of attempts is named for where it is taken
status: done                 # draft / approved / done (only a human can set approved)
work_item: work-items/100-small-follow-ups.md
irreversible: []
issues: [423, 426]
human_check: [the owner runs `npm run e2e:ios` and sees the flow attempts pass, with the screenshot 008-set]
---

## Purpose

The verifier of spec 099 (#426) found that the test "no 続きを言う without the chunk set" checks "only own phrases" on an empty database, so it would pass even if the card showed whenever any phrase is on. The verifier of spec 098 (#423) found that the screenshot `008-list` of `e2e/attempts.yaml` is now taken in 自分のフレーズ, not on a list on home. This spec closes both. Nothing the user sees changes.

## Scope

- In scope: `src/App.test.tsx` (one test), `e2e/attempts.yaml` (one line)
- Out of scope: every other file under `src/` and `e2e/`; `docs/`; `design/`

## The changes

1. **`src/App.test.tsx`**, describe "続きを言う", test "no 続きを言う without the chunk set": in its first part, after home shows, it registers one own phrase with the helper `addPhrase('おはよう', 'Good morning')`, goes back with `goHome()`, and asserts `practise-button` is shown (a phrase is on) before it asserts that `continue-entry` and the text 「続きを言う」 are absent. The second part (the chunk set off) does not change.
2. **`e2e/attempts.yaml`**: the line `- takeScreenshot: 008-list` becomes `- takeScreenshot: 008-set`. No other line changes.

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The test registers an own phrase before checking the card is absent | `src/App.test.tsx`, "続きを言う" › "no 続きを言う without the chunk set" passes; `git grep -n -A10 "test('no 続きを言う without the chunk set'" -- src/App.test.tsx` prints, in this order, a line with `addPhrase('おはよう', 'Good morning')`, a line with `getByTestId('practise-button')`, and a line with `queryByTestId('continue-entry')` (the first in the test) |
| AC-2 | The test fails when the card shows for own phrases alone | In the working tree, change `onContinue={hasContinue ? startContinue : undefined}` in `src/App.tsx` to `onContinue={onPhrases.length > 0 ? startContinue : undefined}` and run `npx jest src/App.test.tsx -t "no 続きを言う without the chunk set"`; record in `.koba/evidence/100/` the Jest output, which must show the test failing at the first `expect(screen.queryByTestId('continue-entry')).toBeNull()` of the test, the one right after `getByTestId('practise-button')` (the version of the test on `git merge-base origin/main HEAD` fails only later, in its part with the chunk set off, so the first part is what this spec adds); revert |
| AC-3 | The screenshot is renamed | `git grep -n "008-list" -- e2e` prints nothing; `git grep -n "takeScreenshot: 008-set" -- e2e/attempts.yaml` prints 1 line |
| AC-4 | Only these lines change | `git diff --numstat origin/main...HEAD -- e2e/attempts.yaml` shows 1 added and 1 deleted; `git diff --numstat origin/main...HEAD -- src/App.test.tsx` shows 0 deleted lines; `git diff --name-only origin/main...HEAD` prints only `src/App.test.tsx`, `e2e/attempts.yaml`, `specs/100-small-follow-ups.md`, `work-items/100-small-follow-ups.md`, and files under `.koba/evidence/100/` |
| AC-5 | The checks pass, with the same number of tests | `.koba/verify.sh` passes; the `Tests:` line of `npx jest` shows the same total as on `git merge-base origin/main HEAD` |

Existing tests that change: "続きを言う" › "no 続きを言う without the chunk set" (lines added in its first part, change 1). No other test changes.

(A prototype on origin/main was tried before writing this spec: the test passes, and with the change of AC-2 it fails at the first `queryByTestId('continue-entry')` check.)

## Decisions for a human

- The phrase is registered through the screens (`addPhrase`), as other tests of home do, not written into the database directly.
- `e2e/` is outside the gate; AC-3 checks only the text of the flow. The flow with the new name is the owner's `human_check`.
