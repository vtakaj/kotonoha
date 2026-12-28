# Evidence: spec 178 today's practice follows the chosen scene

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (risk in result.json: `human_review: false`, no reasons)
- koba version: v0.11.0-30-gd0edfb5
- Date and time: 2026-12-28T02:15:50Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/178-today-follows-the-scene.patch`; patch-id of `git diff origin/main...HEAD -- src` against the patch's own patch-id | met | The reverse check succeeded. Both patch-ids are `725a0bb3f95e5897482ad3e8bbd00f658bef2fa5`, the id the spec names. `ac4.txt` step 12 records the same id. |
| AC-2 | The new tests pass | `ac2.txt`; the 6 new tests read and re-run | met | `ac2.txt` holds `Tests: 374 skipped, 6 passed, 380 total` and no `failed` or `●` line. The re-run gave the same result. All 6 tests compare exact expected values. |
| AC-3 | Only the files in Scope change, and the existing tests change only where today's pattern is named | `git diff --name-only origin/main...HEAD`; removed `test(`/`it(`/`describe(` lines; removed lines in `src/App.test.tsx`; `git grep` of `pathScene`/`stepProgress.` | met | Only the 6 in-scope `src/` files changed. No test-declaration line was removed. `src/App.test.tsx` loses exactly 33 lines, all in the 11 listed tests or the `lookingForward`/`missedYesterday` helpers. The `git grep` prints only `src/App.tsx:357`, `src/App.tsx:358` (the two reads of `reload`) and `src/App.tsx:482` (`record`). |
| AC-4 | The tests catch the listed breaks | `ac4.txt` counts against the spec's expected counts for steps 2 to 11; step 12 checked | met | Every step prints `1 1`. Step 2: 12 failed, 368 passed, failing names match the spec's list. Steps 3 to 11: 1 failed, 379 passed each, with the expected test named. The extra `● Console` line in step 3 is console output picked up by grep; the `Tests:` line still says 1 failed. Step 12's patch-id matches AC-1; `.bak/` is gone and `git status --short -- . ':!.koba'` prints nothing. |
| AC-5 | The checks pass, and the tests are 6 more | `Tests:` line of `verify.log` against `baseline.txt`; `result.json` | met | `verify.log`: `Tests: 1000 passed, 1000 total`. `baseline.txt` (koba-run's summary at 33c1538, exit 0): `994 passed`. Exactly 6 more. `result.json`: `ok: true`, `exit_code: 0`, head `c816d2e`. |

## Files touched

- Changed: `src/App.tsx`, `src/App.test.tsx`, `src/paths.ts`, `src/paths.test.ts`, `src/stepProgress.ts`, `src/stepProgress.test.ts`
- Changes not in the spec: no (the diff of `src` is the patch itself, same patch-id)
- Changes to tests or verification settings: no change to verification settings (`.koba/`, `package.json`, lint and jest settings untouched). Existing tests changed only as the spec lists: 11 tests and 2 helpers swap the old pattern for `walk-you-through`; no assertion loosened

## Screenshots

None (E2E is off the gate; the spec asks for no screenshot).

## Verifier's findings

- Weak tests: none that block this merge. All new tests compare exact values (`toEqual` on the `step_progress` rows, the exact pattern text and id, the exact `todayStep` ids including ties and 実践). Some behaviours are covered only indirectly (see Follow-ups).
- Points that could not be checked from the evidence: the output of the pre-check `grep -c` commands of "Before this spec" is not kept in the evidence folder. `git fetch origin` was not possible (no network), so the checks used the local `origin/main` (33c1538), which already contains the spec's merge.
- Conditional instructions in the spec: "Before this spec" says to stop and record if `git apply --check` fails. The normal branch was taken: the patch applied, and the patch-id on the branch equals the patch's. No record was needed.
- Conflicts with the project's testing rules: none. No E2E or screenshot asked for; new tests use `await render`; no double press after unmount. The slowest test touched is 1304 ms ("もう少し練習する climbs the next pattern, then today's share goes on (spec 125)"), under 40% of the 5 s limit; the 6 new tests take 184 ms or less each.

## Things for a human to check

- **What users see changes, though the spec says "no visible change on home".** On every device, today's pattern on the card of 今日のひとこと目 and in the daily notifications now comes from the scene 仕事 (the recommended scene, since nothing sets a saved scene yet). For example, on 1 July 2026 it is 「I'll walk you through ~」 instead of 「I'm looking forward to ~」. The spec states this on purpose and `human_check` is empty, but nobody is asked to look at it.
- The spec's "Decisions for a human" are still open: the ladder does not change with the step; 実践 is never today's step; once the three steps are practised, the one practised longest ago comes back; the rest of the ten and もう少し練習する are not narrowed to the scene.

## Follow-ups

- src/App.test.tsx: no App-level test checks that a practice from the card records nothing when the scene has no pattern on (the `scene.chunkIds.includes(today.chunkId)` guard in `startPractice`). Only step 2 of AC-4 touches it, indirectly.
- src/App.test.tsx: no test checks that a failed `stepProgress.record` shows nothing and leaves the marks saved (the `try/catch` in `endTodayRun`).
- src/App.test.tsx: no test checks that a 練習する practice followed by もう少し練習する records exactly one step when the sitting ends.
- src/App.test.tsx: the notification test for spec 178 checks only the default scene. No test checks that the notifications follow a saved scene such as 日常生活.
