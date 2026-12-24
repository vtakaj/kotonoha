# Evidence: spec 129 続きを言う and 場面で言う as the last steps of the ladder

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (risk in result.json: no reasons)
- koba version: v0.11.0
- Date and time: 2026-12-24T08:54:27Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/129-continue-scene-steps.patch` was run; the patch-id of `git diff origin/main...HEAD -- src` and of the patch file were computed | met | Both ids are `19a47bbec5b71d925a051f4bd9570b93ae7d466a`, the id the spec gives |
| AC-2 | The opening and the question come from the data of 続きを言う and 場面で言う, none where the data has none | `src/talkSteps.test.ts`: fixed literal values for once-we-know, waiting-for and turned-out-to-be, `continueStepOf` matches `selectContinue`, havent-yet, a pattern starting with ~ and own-pattern give undefined; re-run | met | `ac2.txt`: `1 passed, 1 total`; re-run passed |
| AC-3 | `Practice` shows the opening then the question after the swaps, no timer, 例を見る, not recorded, examples on a miss, no return, skips a step with no data, none without `talkSteps` | The 4 Practice tests: order (swaps, opening, question, phrases), no `time-left` and no 答えを見る, 例を見る and its examples, the pattern colour, `onMark` calls equal the sentence ids only, a missed step shows its examples and does not come back, a step with no data is skipped, the pill style, nothing without `talkSteps` | met | `ac3.txt`: `4 passed`; re-run passed |
| AC-4 | 練習する and a tapped notification show the two steps after the swaps; nothing saved, 今日 N / M unchanged, ten sentences; ▶ shows none | The 3 App tests: attempt count stays at 2 through both steps, 今日 N unchanged, end screen shows `PRACTICE_SIZE` and the stored count is `PRACTICE_SIZE`, literal strings after a tapped notification, the ▶ path shows no `talk-label` | met | `ac4.txt`: `3 passed`; re-run passed |
| AC-5 | The new tests fail without the change | Rebuilt in a scratch copy: HEAD with `App.tsx` and `Practice.tsx` from the merge-base | met | `ac5.txt` and the verifier's run both give `5 failed, 793 skipped, 3 passed, 801 total` |
| AC-6 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` | met | Only the 6 files in Scope; the spec and work-item files were already on main |
| AC-7 | The checks pass, and no test is removed | `.koba/verify.sh` (lint, type check, unit tests); lint and type check re-run; full jest on an `origin/main` scratch copy | met | `verify.log`: `801 passed, 801 total`; `origin/main`: `793 passed`, so 8 added, none removed |

## Files touched

- Added: `src/talkSteps.ts`, `src/talkSteps.test.ts`
- Changed: `src/App.tsx`, `src/App.test.tsx`, `src/Practice.tsx`, `src/Practice.test.tsx`
- Changes not in the spec: no (the change is exactly the patch, AC-1)
- Changes to tests or verification settings: no change to verification settings. In `src/App.test.tsx`, only the edits the spec allows: the `passSwaps` helper also calls `passTalks`, and the spec 128 test gains one line, `await passTalks();`. No assertion was removed

## Screenshots

None (E2E is off the gate; the spec asks for screenshots in a pull-request comment from the operator).

## Verifier's findings

- Weak tests:
  - The first spec 129 test in `src/App.test.tsx` takes its expected values from the implementation (`continueStepOf(chunk.id)`, `sceneStepOf(chunk.id)`). The notification test checks fixed strings (`'I feel like...'`, `'What do you want to do tonight?'`) and `src/talkSteps.test.ts` checks fixed values, so this is minor.
  - In `src/Practice.test.tsx`, the 場面で言う step is never checked with its examples open after 例を見る; only after 言えなかった, and only in the test without swaps. Minor.
- Points that could not be checked from the evidence: that `npm ci` / `npm install` were not run (beyond `package.json` and the lock file being unchanged).
- Conditional instructions in the spec: "If the patch does not apply, stop and write a record." The patch applied (the reverse check succeeds and the patch-id matches), so the fallback was not taken and no record was written; `.koba/log/` does not exist.
- Conflicts with the project's testing rules: none. No E2E or screenshot is asked for; no test relies on a second `fireEvent` press on a removed button (`passTalks` presses only while `talk-label` is shown); the changes to existing tests are named in the spec (issue #174).

## Things for a human to check

- From `human_check`, on the simulator with the chunk set on:
  - after the swaps of 練習する, the 続きを言う step and then the 場面で言う step look right, with 例を見る and 言えた / 言えなかった, and no timer
  - 「今日 N / M」 does not move on these steps
  - a tapped daily notification shows the same two steps
  - the ▶ of 今日のひとこと目 shows none
  - the 続きを言う and 場面で言う tiles on home still open their own screens
  - whether the ladder is now too long
- The operator's screenshots of both steps, before and after 例を見る, in a comment on the pull request
- The open points under "Decisions for a human": the disc of the scene, and whether the time on these steps should count toward the study time later

## Follow-ups

- `.koba/evidence/129/.txt` is an empty file with no name before the extension, probably a variable that did not expand. Remove it, and check that the koba evidence step does not write such a file.
- In `src/App.test.tsx`, the spec 129 test "練習する shows the opening of 続きを言う and the question of 場面で言う…" takes its expected opening and question from `continueStepOf` / `sceneStepOf`. Pin the literal strings for the WEDNESDAY chunk instead.
- In `src/Practice.test.tsx`, the spec 129 group never checks the examples of the 場面で言う step after 例を見る. Add one assertion.
