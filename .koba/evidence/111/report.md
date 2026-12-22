# Evidence: spec 111 notification mocks start from their defaults, constant-only cap check goes

- Verification: passed (exit code 0)
- Verifier's verdict: pass
- Human approval: not required (`risk.human_review` is false in result.json, no reasons)
- koba version: v0.11.0
- Date and time: 2026-12-22T03:16:05.954Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/111-test-cleanup.patch` on HEAD 2c2eda6 | met | It succeeded. The forward `git apply --check` fails, so the patch is already applied. The diff of commit 2c2eda6, with the `index` lines removed, is byte-identical to the patch (checked with `cmp`). |
| AC-2 | Only the two test files change | `git diff --name-only origin/main...HEAD` | met | It prints only `src/dailyNotice.test.ts` and `src/practiceSelection.test.ts`. The spec, work item and patch were already on main in c9f103b. `origin/main` = `main` = merge-base = e5697d9. Both printed files are on the allowed list. |
| AC-3 | The checks pass, with the same number of tests | `verify.log`, plus a re-run of lint, type check and jest at HEAD and at the merge base | met | `verify.log` shows lint, type check and unit tests passing, with `Tests: 748 passed, 748 total`, and `result.json` has `ok: true`, `exit_code: 0`, head 2c2eda6. Re-runs: at HEAD jest gives 748 passed out of 748, `tsc --noEmit` passes, and `oxlint --deny-warnings src` exits 0. At the merge base e5697d9 (run from a `git archive` copy) jest also gives 748 out of 748. Same total. |

## Files touched

- Changed: `src/dailyNotice.test.ts`, `src/practiceSelection.test.ts`
- Changes not in the spec: no
- Changes to tests or verification settings: yes, the two test changes the spec asks for. One assertion goes, `expect([TODAY_DUE_MAX, TODAY_NEW_MAX]).toEqual([20, 5])` (#454); the caps are still checked through the `todayAmount` result assertions in the same test. The mock defaults move into the file's `beforeEach` (#456). `.koba/`, `package.json` and the lint settings did not change.

## Screenshots

None (tests only; E2E is off the gate).

## Verifier's findings

- Weak tests: none that block this merge. The spec adds no new tests. No acceptance criterion checks behaviour; the spec lists this under "Decisions for a human" and AC-1 pins the change.
- Points that could not be checked from the evidence: none.
- Conditional instructions in the spec: "If the patch does not apply, stop and write a record." The patch needs spec 109 (#455) on main. Commit 5f87077 merged it into main before the base, and the patch applied: the reverse check succeeds and the commit matches the patch exactly. So the "applies" branch was taken and no record was needed. `.koba/log/` does not exist, which fits that branch.
- Conflicts with the project's testing rules: none. Jest unit tests only, no E2E or screenshots. The spec names both existing tests it changes (issue #174). Neither change depends on timing.

## Things for a human to check

- None. `human_check` is empty, and the change is to tests only, so nothing a user sees changes.

## Follow-ups

- None
