# Evidence: spec 071 test set-up follow-ups

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (`risk.human_review` is false in result.json)
- koba version: v0.11.0
- Date and time: 2026-12-20T04:39:45Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | `reveal()` needs fake timers | `reveal` in `src/App.test.tsx` (lines 134-137) | met | The two old lines are gone. In their place is a comment explaining why ("would leave the timers the practice already started real") and `if (!fakeTimers) throw new Error('reveal() needs fake timers from before the practice starts');`. `reveal` no longer calls `jest.useFakeTimers()` or sets `fakeTimers`. Every test that calls `reveal()` still passes (240 of 240 when re-run). |
| AC-2 | One database wrapper | `bothSetsDatabase` and "a new install shows the default set" | met | Both copies of the wrapper are replaced by `wrapDatabase(new DatabaseSync(':memory:'))`, loaded with `require('./storage/testDatabase')`. Neither calls `migrate` or `createTestDatabase`. `wrapDatabase` in `src/storage/testDatabase.ts` does not migrate, so the database is still unmigrated before `prepareDatabase`. No `raw.prepare(sql)` is left in the diff. |
| AC-3 | Spy restored in `finally` | "a new install shows the default set" | met | The steps from `render(<App />)` to the last assert are inside `try { … } finally { spy.mockRestore(); }`. |
| AC-4 | No `addMany` on back | Both back tests (lines 1692-1712) | met | Both assert `expect(mockAddManyCalls).toBe(0)` after `expectList()`. The counter goes up inside the mocked addMany (line 89) and is reset before each test (line 110), so this is a real check. |
| AC-5 | No time bar during the words | `src/Practice.test.tsx` "the screen while the words appear" | met | `expect(styleOf(screen.getByTestId('time-left')).opacity).toBe(0)` sits inside the `for` loop, after the colour check. |
| AC-6 | Only the two test files change | `git diff --name-only origin/main...HEAD` and the hunks | met | Only `src/App.test.tsx` and `src/Practice.test.tsx` changed. Every hunk falls inside `reveal`, `bothSetsDatabase`, "a new install shows the default set", the two back tests, or "the screen while the words appear". |
| AC-7 | `koba-verify 071` passes | `.koba/evidence/071/verify.log`, `result.json`, verifier's own re-run | met | The log shows lint, type check and unit tests passing (32 suites, 456 tests). `result.json` has `ok: true` and `exit_code: 0` at head `d08606d`. The verifier's re-run: the two files passed 240 of 240, and lint and typecheck both exited 0. |

## Files touched

- `src/App.test.tsx` (changed)
- `src/Practice.test.tsx` (changed)
- Changes not in the spec: no
- Changes to tests or verification settings: yes, the tests named by the spec (asserts added, set-up tightened). `.koba/verify.sh`, `.koba/config.json`, `package.json` and the lint settings are unchanged

## Screenshots

None (E2E is off the gate, and the spec asks for none).

## Verifier's findings

- Weak tests: none that block. AC-1 is checked by reading the code, not by a test that shows `reveal()` throws when fake timers are off. The spec asks for exactly that, so the verifier accepts it.
- Points that could not be checked from the evidence: none.
- Conditional instructions in the spec: none.
- Conflicts with the project's testing rules: none.

## Things for a human to check

- None. `human_check` is empty; only test files change.

## Follow-ups

- None
