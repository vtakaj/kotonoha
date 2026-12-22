# Evidence: spec 109 notice tests (new day, set toggles, tap closes フレーズ集, serial replacements)

- Verification: passed (exit code 0)
- Verifier's verdict: pass
- Human approval: not required (risk in result.json: human_review false, no reasons)
- koba version: v0.11.0
- Date and time: 2026-12-22T02:39:00Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/109-notice-tests.patch` on HEAD; `git diff HEAD~1 HEAD` compared with the patch, `index` lines removed | met | The reverse check succeeds. The commit diff and the patch are byte-identical |
| AC-2 | Only tests change | `git diff --name-only origin/main...HEAD` | met | It prints only `src/App.test.tsx` and `src/dailyNotice.test.ts`. The spec, work item and patch were already on main. `.koba/evidence/109/` is untracked. `git fetch` failed (no network), so `origin/main` is the local ref; it equals HEAD~1 (024e000, the merge of #453) |
| AC-3 | The four new tests pass | `verify.log` (736 passed); re-run in a scratch copy of HEAD with the four names, `--verbose` | met | `Tests: 274 skipped, 4 passed, 278 total` |
| AC-4 | Each new test catches what it is for | `ac4a.txt` to `ac4d.txt`; the verifier made each of the four changes again, one at a time, in a scratch copy, with a restore between runs | met | Each evidence file shows the named test as the only failure (`1 failed, 267 skipped` for a to c, `1 failed, 9 skipped` for d). The changed source lines exist as the spec quotes them (`src/App.tsx:402`, `404`, `455`; `src/dailyNotice.ts:44`) |
| AC-5 | Checks pass, with 4 more tests | `verify.log` and `result.json` (ok: true, exit 0, head 6ed86f1); full `npx jest` on a `git archive` of the merge-base and of HEAD | met | Merge-base: `Tests: 732 passed`. HEAD: `Tests: 736 passed` (732 + 4). Lint, type check and unit tests ran; E2E skipped, as the project's rules allow |

## Files touched

- Changed: `src/App.test.tsx`, `src/dailyNotice.test.ts`
- Changes not in the spec: no
- Changes to tests or verification settings: tests added only (4 `test(` blocks, no lines removed); `.koba/verify.sh`, `.koba/config.json`, `package.json` and lint settings unchanged

## Screenshots

None (the spec asks for none; E2E is off the gate).

## Verifier's findings

- Weak tests: `src/dailyNotice.test.ts` › "two replacements that overlap…" puts back the mock implementations of `cancelAllScheduledNotificationsAsync` and `scheduleNotificationAsync` in its last lines. `beforeEach` only calls `jest.clearAllMocks()`, which does not reset implementations, so if this test fails before its end, its mocks carry over into later tests in the file. Its assertions are sound (exact `['Second']`, and cancel called 2 times). No other weaknesses: every assertion compares an exact expected value.
- Points that could not be checked from the evidence: none. (`origin/main` could not be fetched; the local ref was used.)
- Conditional instructions in the spec: "if the patch does not apply, stop and write a record" — the patch applied; the reverse check succeeds and the commit is identical to the patch, and there is no `.koba/log/`.
- Conflicts with the project's testing rules: none. The midnight test uses Jest's fake timers; the set toggle test presses a switch that stays mounted.

## Things for a human to check

- None. The change is tests only, and `human_check` is empty.

## Follow-ups

- `src/dailyNotice.test.ts`, "two replacements that overlap run one after the other": put the mock implementations back in `afterEach` (or with `mockReset`) instead of at the end of the test, so a failure of this test cannot break later tests in the file.
