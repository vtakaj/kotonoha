# Evidence: spec 065 tests of specs 061 and 064 made strict

- Verification: passed (exit code 0)
- Verifier's verdict: pass
- Human approval: not required
- koba version: v0.11.0
- Date and time: 2026-12-20T03:30:46.039Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The regex catches 「n秒」 | In "the bar drains in three seconds", the regex is now `/\d+(\.\d+)?\s*(秒\|s\b)/`. The old `(秒\|s)\b` form no longer appears in `src/Challenge.test.tsx`. The exclusion for `3秒で、出だしを言ってみよう` is unchanged. | met | diff of HEAD 14706ef, grep |
| AC-2 | Only 0 ms timers are run before the count | `expectNoTimerLeft` now calls `jest.advanceTimersByTime(0)` and has the comment the spec asks for. `advanceTimersByTime(1)` is gone from `src/Challenge.test.tsx`. It still appears in `src/App.test.tsx:2109/2144` and `src/Practice.test.tsx:77`, but those are other helpers the spec leaves out of scope. | met | diff, grep |
| AC-3 | No default for minHeight | `grep "minHeight ?? 44"` prints nothing. "the look of the entry" asserts `Number(styleOf(challengeEntry()).minHeight)` `toBeGreaterThanOrEqual(44)`. | met | diff, grep |
| AC-4 | All five lists are compared | "every pattern has one scene" contains `expect(SCENES.map((s) => s.chunkIds)).toEqual([...])`. All five lists were compared, item by item and in order, with the spec and with `src/scenes.ts`, and they match. `SCENES[3].chunkIds` is gone. | met | diff, `src/scenes.ts` lines 6–33 |
| AC-5 | The ancestor is a ScrollView | The test stores the type in a local variable (`const upType = (up as ...)?.type;`) and then asserts `upType === ScrollView \|\| upType === 'RCTScrollView'`. That is the same check as the spec's `up?.type === ...` and the helper at line 813. The `horizontal` and `not.toBe(row)` asserts are still there. | met | diff |
| AC-6 | Only the named tests change | `git diff --name-only origin/main...HEAD` lists only the three test files. The spec and work item were already merged to main in #276. Each hunk falls inside the test or helper the spec names. | met | git diff |
| AC-7 | The checks pass | In `verify.log`, lint, the type check and the unit tests all passed (32 suites, 456 tests). `result.json` has `ok: true`, `exit_code: 0` and head `14706ef`, the same as HEAD. The verifier re-ran the three changed test files: 165 passed. | met | `.koba/evidence/065/verify.log`, `.koba/evidence/065/result.json`, verifier's re-run |

## Files touched

- `src/App.test.tsx` (changed)
- `src/Challenge.test.tsx` (changed)
- `src/scenes.test.ts` (changed)
- Changes not in the spec: no
- Changes to tests or verification settings: yes — the three test files, as the spec asks; all five edits make their tests stricter. `.koba/verify.sh`, `.koba/config.json` and the lint settings are unchanged.

## Screenshots

None (only unit tests changed).

## Verifier's findings

- Weak tests: none found in what was changed
- Points that could not be checked from the evidence: none
- Conditional instructions in the spec: none
- AC-5 is written through a local variable `upType`, because the test's `Instance` type has no `type` property and the literal form fails the type check; the check is the same

## Things for a human to check

- None (`human_check` is empty; nothing a user sees changes)

## Follow-ups

- None
