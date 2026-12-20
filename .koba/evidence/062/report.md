# Evidence: spec 062 two tests of spec 058 check exactly what it says

- Verification: passed (exit code 0)
- Verifier's verdict: pass
- Human approval: not required (risk.human_review is false, no reasons)
- koba version: v0.11.0
- Date and time: 2026-12-20T01:49:48Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The AC-8 test of spec 058 asserts exactly one fresh word at 7000 ms | The diff for `src/App.test.tsx` and the test body at lines 2122-2151 | met | Inside "a practice started before the stored delay is read uses 7000", `expect(screen.getAllByTestId('answer-word-fresh')).toHaveLength(1);` replaces `.length).toBeGreaterThan(0)`. That test has no `toBeGreaterThan(0)` left. (Line 2111 also has a `toHaveLength(1)`, but it is in the test before this one.) |
| AC-2 | The named test of spec 058's AC-4 covers the replay as change 2 says | `src/Practice.test.tsx` lines 1252-1260, and `src/Practice.tsx` lines 253 and 319 | met | After `reveal()` the test checks all four words shown, presses `getByRole('button', { name: REPLAY })`, checks `hidden(4)` right after the press and after `advance(6999)`, and `['fresh', ...hidden(3)]` after `advance(1)`. The retry-save button (Practice.tsx:319) has the same label but is not on screen then; `getByRole` would throw if two matched. Existing cases unchanged. The verifier ran both tests and they pass. |
| AC-3 | Only these two tests change, and nothing is removed except the replaced line | `git diff --numstat origin/main...HEAD` (origin/main = 690d0ad) | met | `src/App.test.tsx` 1 added, 1 deleted; `src/Practice.test.tsx` 9 added, 0 deleted. One hunk per file, each inside one of the two named tests. |
| AC-4 | Nothing else changes | `git diff --name-only origin/main...HEAD` | met | Lists only `src/App.test.tsx` and `src/Practice.test.tsx`. The spec and work item were already merged to main in #263. `.koba/evidence/062/` was untracked at the time of the check. |
| AC-5 | The checks pass | `.koba/evidence/062/verify.log` and `result.json` | met | Lint, type check and unit tests ran: 29/29 suites, 429/429 tests passed. `result.json`: ok=true, exit_code 0, head 01c324e (current HEAD). E2E skipped, as the project rule says. |

## Files touched

- Changed: `src/App.test.tsx`, `src/Practice.test.tsx`
- Changes not in the spec: no
- Changes to tests or verification settings: yes — the two tests named by the spec; `.koba/verify.sh`, `.koba/config.json` and the lint settings are unchanged

## Screenshots

None (E2E is off the gate; the spec asks for none).

## Verifier's findings

- Weak tests: none. Both changed checks compare exact expected values
- Points that could not be checked from the evidence: none
- Conditional instructions in the spec: none
- Conflicts with the project's testing rules: none. Both checks are unit tests using Jest fake timers; the press uses `fireEvent` once, on a mounted button

## Things for a human to check

- None (`human_check` is empty, and nothing a user sees changes)

## Follow-ups

- None
