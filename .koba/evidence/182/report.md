# Evidence: spec 182 progress as the scenes the patterns said were used in

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (risk in result.json: human_review false, no reasons)
- koba version: v0.11.0-30-gd0edfb5
- Date and time: 2026-12-28T08:34:06Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | The verifier re-ran both commands | met | `git apply --check -R work-items/182-scenes-used.patch` succeeds. `git diff origin/main...HEAD -- src \| git patch-id --stable` and `git patch-id --stable < work-items/182-scenes-used.patch` both give `c427249c40224190966b87f6aaba8025b7d3b856`, the id the spec names. `ac4.txt` ends with the same id. origin/main is ec15e4d, which is also the merge base. |
| AC-2 | The new tests pass | Read `ac2.txt` and re-ran the 8 tests | met | `ac2.txt` reads `Tests: 384 skipped, 8 passed, 392 total`, with no `failed` and no `●` lines. The verifier's own run of the `spec 182\)` tests gives the same 8 passed. |
| AC-3 | Only the files in Scope change, and the existing tests change only as listed | The name-only diff, the test-line count and the removed-line counts | met | `git diff --name-only origin/main...HEAD` lists only the 5 `src` files in Scope (the spec and work-item files were already merged in #759, so they do not show). Over `':(glob)src/**/*.test.ts*'`: 0 removed and 10 added `describe(`/`test(` lines (2 groups and 8 tests, names match the spec). Removed lines: `src/App.test.tsx` 2, `src/App.tsx` 0, `src/SceneSteps.tsx` 4. |
| AC-4 | The tests catch the listed breaks | Read `ac4.txt` against the spec's expected results | met | `st` printed `1 1` before every run. Steps 2 to 8 give 1, 4, 1, 3, 7, 1 and 2 failed out of 392, and the failing test names are exactly the ones the spec lists. The step 9 patch id is the AC-1 id. The `git status` of step 9 is not written to the file; the verifier checked it: nothing changed outside `.koba` and `.bak/` is gone. |
| AC-5 | The checks pass, and the tests are 8 more | Read `verify.log` and `baseline.txt` | met | `verify.log` shows lint, type check and unit tests passing with `Tests: 1028 passed, 1028 total`. `baseline.txt` (exit 0 at ec15e4d) has `Tests: 1020 passed`: 8 more, as the spec expects. |

## Files touched

- Added: `src/sceneUse.ts`, `src/sceneUse.test.ts`
- Changed: `src/SceneSteps.tsx`, `src/App.tsx`, `src/App.test.tsx`
- Changes not in the spec: no (the diff is exactly the patch, same patch id)
- Changes to tests or verification settings: no change to verification settings (`.koba/verify.sh`, `.koba/config.json`, lint settings untouched). Tests: 8 added; 3 existing tests changed as the spec lists, only gaining assertions; none removed or renamed

## Screenshots

None. E2E is off the gate, and the spec asks for no screenshot.

## Verifier's findings

- Weak test: "この7日間 on home says in how many scenes a pattern was said in the last 7 days, …, and says nothing at 0 (spec 182)" never checks the 0 case, even though its name says so. The 0 case is covered by "with no pattern said in the last 7 days, …" and by the `scenesUsedText(0)` check in `src/sceneUse.test.ts`, so nothing is left unchecked; only the name claims more than the test does.
- Otherwise every test compares exact values (counts, the full strings, style values), and none is skipped or conditional.
- Conditional instruction "If `git apply --check` fails, stop and write a record": the failure branch was not taken. The reverse apply check passes and the patch ids match; the pre-check values hold on origin/main (`spec 186` 25, `home-tiles` 0, `spec 185` 6, `spec 182` 0, `src/sceneUse.ts` absent). No record was required.
- No conflict with the project's testing rules: no criterion asks for E2E or a screenshot; times are checked with fixed dates; all tests are far under jest's 5 s limit (new tests 0–33 ms, changed tests 225 ms, 106 ms, 14 ms).

## Things for a human to check

- The wording (spec `human_check`, point 4 of the plan of #730): 「この場面で使えた型 N / M」 under the line of the scene screen, and 「N場面で使えました」 at the end of この7日間 on home. They are checked only as text in unit tests; there is no screenshot, since E2E is off the gate.
- The open decisions in the spec:
  - The scene screen counts over every try ever saved, while home counts the last 7 days only.
  - At 0, the scene screen shows 「この場面で使えた型 0 / M」, while home hides its line.
  - The line sits at the end of この7日間; plan row 183 (この7日間の成長) will have to keep it or move it.

## Follow-ups

- In `src/App.test.tsx`, rename the test "この7日間 on home says in how many scenes a pattern was said in the last 7 days, read with この7日間, and says nothing at 0 (spec 182)", or add a 0 case to it: as written, it never checks the 0 case its name promises.
