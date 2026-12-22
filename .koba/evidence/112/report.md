# Evidence: spec 112 The calendar shows no 言えた; the list of a day is every phrase practised on it

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (`risk.human_review` is false in result.json)
- koba version: v0.11.0
- Date and time: 2026-12-22T03:25:30Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/112-calendar-no-said.patch` on the branch, plus a byte comparison of the patch with `git diff origin/main HEAD` | met | The reverse check succeeds. Leaving out the `index` lines, the patch is identical to the branch diff, so the branch adds nothing beyond the patch. |
| AC-2 | The calendar behaves as above | The 16 listed tests in the diff, `verify.log`, and the verifier's own re-run of `npx jest` | met | Exactly 16 tests changed: 13 in `src/App.test.tsx`, 2 in `src/calendarMonth.test.ts` and 1 in `src/dashboard.test.ts`. They match the spec's list, including the 4 renames. Each compares exact expected values, for example `['今日', '12', '回練習']`, `'今月 24回練習'`, `['7月15日', 't-p1', 'n-p1', 't-p2', 'n-p2', 't-p3', 'n-p3', '練習 5回・3フレーズ']`, `['d','a','c','b']` and `{ tries: 3 }`. `verify.log` shows lint, type check and unit tests passing with 748 of 748; the re-run at HEAD also gives 748 of 748. |
| AC-3 | The tests catch 言えた on the calendar, and a list of the said phrases only | `ac3a-jest.txt`, `ac3b-jest.txt`, and the state of the working tree | met | (a) "the calendar shows what moved off home…" fails at line 5586 `queryAllByText(/言えた/)`, which received `今月 1回練習・言えた`. (b) "today is chosen when the calendar opens…" fails because it gets `練習 5回・2フレーズ` without p3. Each file reports `1 failed, 278 skipped`. The working tree is clean and HEAD equals the patch, so both mutations were undone. |
| AC-4 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` | met | It prints only the 6 `src/` files in Scope. The spec and work-item files were already on main. The evidence folder was untracked at the time of the check. |
| AC-5 | The checks pass, with the same number of tests | `verify.log`, `result.json`, a re-run at HEAD, and a re-run at the merge base `db2016e` | met | `verify.log`: `Tests: 748 passed, 748 total`; `result.json`: `ok: true`, `exit_code: 0`. 748 of 748 at HEAD and 748 of 748 at the merge base (run from a `git archive` copy). |

## Files touched

- Changed: `src/App.tsx`, `src/App.test.tsx`, `src/calendarMonth.ts`, `src/calendarMonth.test.ts`, `src/dashboard.ts`, `src/dashboard.test.ts`
- Changes not in the spec: no
- Changes to tests or verification settings: tests yes, exactly the 16 tests the spec lists (4 renamed); verification settings no (`.koba/verify.sh`, `.koba/config.json`, `package.json` and the lint settings are unchanged)

## Screenshots

None (E2E is off the gate; the spec asks for none).

## Verifier's findings

- Weak tests:
  - In `src/calendarMonth.test.ts`, "the totals of a month: every try" checks the empty month with `toEqual(expect.objectContaining({ tries: 0 }))`, looser than the old `toMatchObject({ tries: 0, said: 0 })`. The test makes up for it with `expect(Object.keys(july)).not.toContain('said')`, but only for July. Minor.
  - `queryAllByText(/言えた/)` in "the calendar shows what moved off home" only looks at the calendar as it first opens (this month, today chosen). Other months and days are covered by the exact-text checks in the month-view tests, so this is acceptable.
- Points that could not be checked from the evidence: the human check on a phone.
- Conditional instructions in the spec: "if it does not apply, stop and write a record" — the patch applied; the reverse check succeeds and the branch diff is identical to the patch, so no record was needed.
- Conflicts with the project's testing rules: none.

## Things for a human to check

- On a phone with the new build, the calendar shows 言えた nowhere, and the list of today has every phrase practised today.

## Follow-ups

- In `src/calendarMonth.test.ts` "the totals of a month: every try", the empty-month check uses `expect.objectContaining({ tries: 0 })`. It could also check that there is no `said` key, as the test already does for July.
- In `src/App.tsx`, the testID `day-said` on the day panel still carries the old meaning, although the panel now lists every phrase practised. Consider renaming it, together with the tests that use it.
