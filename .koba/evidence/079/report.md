# Evidence: spec 079 three App tests check what they claim

- Verification: passed (exit code 0)
- Verifier's verdict: pass
- Human approval: not required (`risk.human_review` is false in result.json)
- koba version: v0.11.0
- Date and time: 2026-12-20T07:20:41Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The status bar test checks `getByRole('header', { name: 'フレーズを足す' })` right after the first 閉じる of まとめて足す, and passes | "the status bar is dark": `expect(screen.getByRole('header', { name: 'フレーズを足す' })).toBeTruthy()` sits right after the first 閉じる and before `bar()` | met | Diff hunk at `src/App.test.tsx:1186`. `getByRole` throws if the header is missing, so the check can fail. Passed on re-run and in `verify.log` |
| AC-2 | The 復習する test, after turning `chunks-1` back on and returning home, checks `dash-almost` is `1` and `almost-review` is there, and passes | After the existing checks the test calls `openSets()`, presses `set-switch-chunks-1`, waits with `act`, presses `back-button`, waits for `dashboard`, then checks `dash-almost` is `'1'` and `getByTestId('almost-review')` | met | Diff hunk at `src/App.test.tsx:4879-4885`. The expected `'1'` comes from the test's own data (one phrase in chunks-1, attempt `ok`). Passed on re-run |
| AC-3 | The practice test has no `shown` variable, loops `PRACTICE_SIZE` times, and passes | `shown` and `expect(shown).toBe(10)` are gone; the loop runs `i < PRACTICE_SIZE`, imported from `./practiceSelection` | met | Diff hunks. `PRACTICE_SIZE = 10` (`src/practiceSelection.ts:5`). Passed on re-run |
| AC-4 | Only these three tests and the import of `PRACTICE_SIZE` change | The diff of `src/App.test.tsx` has four hunks: the import line and the three named tests | met | `git diff main...HEAD`; `origin/main` and `main` are the same commit (2072896) |
| AC-5 | Nothing else changes | `git diff --name-only origin/main...HEAD` prints only `src/App.test.tsx` | met | The spec and work item were already merged on main (#319); the output is within the allowed set |
| AC-6 | The checks pass | `verify.log`: lint, type check and unit tests pass, 32 suites and 464 tests; E2E skipped per the project rule | met | `result.json`: `ok: true`, `exit_code: 0`, `head` 4ac65c4 = HEAD, `uncommitted` empty |

## Files touched

- `src/App.test.tsx` (changed)
- Changes not in the spec: no
- Changes to tests or verification settings: yes, the three tests named in the spec and one import, as the spec asks. `.koba/verify.sh`, `.koba/config.json` and lint settings are unchanged. The removed `shown` check could never fail (#284)

## Screenshots

None (E2E is off the gate; the spec asks for none).

## Verifier's findings

- Weak tests: none found. All three tests now compare against concrete expected values
- Points that could not be checked from the evidence: none
- Conditional instructions in the spec: none
- Conflicts with the project's testing rules: none. Unit tests only; no button pressed twice after removal; the spec names every test it changes (#174)

## Things for a human to check

- None. `human_check` is empty; nothing changes what a user sees

## Follow-ups

- None
