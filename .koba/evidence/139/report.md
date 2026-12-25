# Evidence: spec 139 cap the text scale of fixed controls at MAX_FONT_SCALE

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (`risk.human_review` is false in result.json, no reasons)
- koba version: v0.11.0
- Date and time: 2026-12-25T03:00:18Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | The verifier re-ran `git apply --check -R work-items/139-text-scale-cap.patch` (succeeds). `git diff origin/main...HEAD -- src \| git patch-id --stable` and `git patch-id --stable < work-items/139-text-scale-cap.patch` both print `502f95bd7f38155fa61aab9b587086ca5aed072f` | met | Local `origin/main` is 8557f09, also the merge base. `git fetch` failed (SSH broken pipe), so the local ref was used |
| AC-2 | The new tests pass | All 9 named tests exist in their stated groups: 4 in `src/App.test.tsx`, 3 in `src/Practice.test.tsx`, 2 in `src/ui.test.tsx`. Each compares against the literal 1.4, or against `undefined` for text that must grow | met | `ac2.txt`: `Tests: 826 skipped, 9 passed, 835 total` |
| AC-3 | The new tests fail without the change | With the five source files put back, 8 tests fail; the 8 listed failures do not include "on home, the meaning of the first words, the example and the phrase said last grow with the text size, with no cap (spec 139)", so that is the one that passes. After restoring, the patch-id matches AC-1. `.bak/` is gone; `git status` shows only the untracked `.koba/evidence/139/` | met | `ac3.txt`: `Tests: 8 failed, 826 skipped, 1 passed, 835 total` and `502f95bd... 0000...` |
| AC-4 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` lists only the 8 files in Scope. The spec, the work item and the patch were already on main through PR #577 | met | The verifier's own command output |
| AC-5 | The checks pass, and no test is changed or removed | `verify.log` shows lint, the type check and the unit tests passing with `Tests: 835 passed, 835 total`, E2E skipped as the project intends. The verifier re-ran `npm run verify` and got the same 835. The diff removes no lines from any test file. The 826 skipped tests in the AC-2 run match the count on main | met | `verify.log`, `result.json` (`ok: true`, head 8b39626) |

## Files touched

- Changed: `src/App.test.tsx`, `src/App.tsx`, `src/PhraseSets.tsx`, `src/Practice.test.tsx`, `src/Practice.tsx`, `src/textStyles.ts`, `src/ui.test.tsx`, `src/ui.tsx`
- Changes not in the spec: no (the patch-id matches the approved patch)
- Changes to tests or verification settings: no change to verification settings (`.koba/verify.sh`, `.koba/config.json`, lint, `package.json`, jest/tsconfig unchanged). Tests: 9 added, none changed or removed

## Screenshots

None. E2E is off the gate and the spec asks for no screenshot; the screenshots at the three text sizes are part of the human check.

## Verifier's findings

- Weak tests:
  - `src/App.test.tsx`, test "on フレーズ集, …": the spec's table lists "the tag choices and 新しいタグ of the sheet" as capped, but no test opens the sheet. Of the `BackTop` titles, only フレーズを足す is checked; まとめて足す, フレーズを直す and 意味を足す are not.
  - `src/App.test.tsx`, home test: the scene chips are found with `getAllByTestId(/^scene-…$/)`, but the test never asserts there are 5. It would still pass if some chips were missing.
  - `src/App.test.tsx`, calendar test: it checks for at least 28 day numbers (`toBeGreaterThanOrEqual(28)`) rather than the exact count. Every text found must still carry the cap, so this is only loose.
  - `src/Practice.test.tsx`: only the 続きを言う step is reached (`talkSteps`, `passTo(2)`). The label of 場面で言う is not checked separately.
  - The "no cap" test on home passes with or without the change. This is by design (the spec says so in AC-3), but on its own it does not show the change.
- Points that could not be checked from the evidence: `git fetch` failed, so `origin/main` is the local ref (8557f09).
- Conditional instructions in the spec:
  - "If the patch does not apply, stop and write a record": the patch applied; the matching patch-id shows it, and `.koba/log/` does not exist, so no record was needed.
  - "Do not run `npm ci` or `npm install`": `package.json` and the lockfile are unchanged; nothing in the evidence shows either was run.
- Conflicts with the project's testing rules: none.

## Things for a human to check

- The spec's `human_check`: on the iOS simulator (iPhone 14, 390 x 844), with the chunk set on, look at home, the calendar, フレーズ集 and practice at large, extra-extra-extra-large and accessibility-extra-extra-extra-large, reopening the app each time; attach the screenshots in a comment on the pull request.
- Whether what the spec leaves as it is can stay for now: at the largest size やめる in practice cannot be reached; the names of the sets wrap into very short lines; the heading of the study on the calendar is very large.
- Jest lays nothing out, so whether a text actually fits can only be seen on a device.

## Follow-ups

- `src/App.test.tsx` (spec 139, test "on フレーズ集"): add checks that the tag choices and 新しいタグ in the tag sheet carry `maxFontSizeMultiplier` 1.4, as the spec's table requires.
- `src/App.test.tsx` (spec 139): check the cap on the other `BackTop` titles (まとめて足す, フレーズを直す, 意味を足す), not only フレーズを足す.
- `src/App.test.tsx` (spec 139, home test): assert that exactly 5 scene chips are found before checking their caps.
- `src/Practice.test.tsx` (spec 139): add a check that the label of a 場面で言う step is capped at 1.4.
