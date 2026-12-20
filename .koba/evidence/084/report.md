# Evidence: spec 084 the tests check that a turned phrase not due goes last, and that 練習する reads the clock

- Verification: passed (koba-verify exit code 0)
- Verifier's verdict: pass
- Human approval: not required (`risk.human_review` is false in result.json)
- koba version: v0.11.0
- Date and time: 2026-12-20T14:48:58.781Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The selection test checks the nine practised phrases with and without `now`, passes, and its nine-phrase assertion fails if `isDue` ignores `now` | The test at `src/practiceSelection.test.ts` lines 87–119; the verifier's re-run; `mutation-check.md`; `isDue` in `src/leafState.ts`:51 | met | Re-run passed. The test uses five phrases said on days 5–6 (due on day 9), four said on day 9 (turning), and `notdue` (said days 2–4, due day 11). It compares exact orders: with `now` = day 10 it expects g0–g3, t0–t4, notdue; without `now` it expects g0–g3, notdue, t0–t4. The evidence records that with `isDue` always true and the first assertion removed, the test fails at line 117 with notdue before t0–t4. Line 117 is where the nine-phrase assertion lands once one line is removed, and working the order by hand gives the same result. |
| AC-2 | The App test passes, and fails if `App.tsx` calls `selectPractice` without `new Date()` | The new test at the end of `src/App.test.tsx`; `App.tsx`:291 calls `selectPractice(onPhrases, attempts, new Date())`; `setNow` (fake timers, line 3812); `mutation-check.md` | met | Re-run passed. It checks exact values: 「残り 2」 shown, `native-sentence` is いま, あとで not shown. By hand: あとで (said days 1–3) is due on day 10, いま (said days 4–5) is due on day 8, and the clock is on day 9, so いま comes first. Without `now` the order goes by time and あとで comes first. The evidence records that failure ("Received: あとで"). |
| AC-3 | Only the nine-new-phrases block changes in the selection test; App test lines are only added after the last line on origin/main | `git diff -U0 origin/main...HEAD` on the two files | met | In `practiceSelection.test.ts`, only the old lines 107–110 (the nine-new-phrases block) were replaced. `App.test.tsx` has 5308 lines on origin/main, and the hunk is `@@ -5308,0 +5309,19` (additions only). |
| AC-4 | Nothing else changes | `git diff --name-only origin/main...HEAD` | met | Prints only `src/App.test.tsx` and `src/practiceSelection.test.ts`. The spec and work item were already merged to main in #357. The evidence folder was untracked at the time of the check. |
| AC-5 | The checks pass | `.koba/evidence/084/verify.log`, `result.json` | met | Lint, type check and unit tests passed: 34 suites, 519 tests. `result.json` has `ok: true`, `exit_code: 0`, head `abb2c7f` (the current HEAD), and nothing uncommitted. E2E was skipped, which is allowed because it is off the gate. |

`git fetch` failed (SSH broken pipe), so the verifier compared against the local `origin/main` (3a4044d), which is the merge base of HEAD.

## Files touched

- Changed: `src/App.test.tsx`, `src/practiceSelection.test.ts`
- Added (evidence): `.koba/evidence/084/` (`mutation-check.md`, `verify.log`, `result.json`, `report.md`, `verdict.json`)
- Changes not in the spec: no
- Changes to tests or verification settings: tests only, as the spec asks (the old "nine new phrases" assertion was replaced by a stricter one). `.koba/`, `package.json` and the lint settings are unchanged

## Screenshots

None (E2E is off the gate; the spec asks for no screenshot).

## Verifier's findings

- Weak tests: none that block. In the new App test, `spy.mockRestore()` comes after the assertions rather than in a `finally`. If an assertion fails, the `openDatabase` spy stays active for later tests. Other tests in the file use the same pattern.
- Points that could not be checked from the evidence: the verifier did not re-run the two mutation checks (AC-1, AC-2), because that means editing files. It worked out the outcome by hand from the code; it matches `mutation-check.md`.
- Conditional instructions in the spec: none.
- Conflicts with the project's testing rules: none. The time-dependent behaviour is checked in unit tests with Jest fake timers; no E2E flow or screenshot is asked for.

## Things for a human to check

- `human_check` is empty. Only tests change and nothing a user sees changes.
- If you want the mutation checks confirmed by a fresh run rather than the recorded one, re-run AC-1 and AC-2 by hand.

## Follow-ups

- `src/App.test.tsx`, test "練習する puts a turned phrase not due yet after one that is due": move `spy.mockRestore()` into a `finally` (or an `afterEach`) so a failing assertion does not leave the `openDatabase` spy active for later tests.
