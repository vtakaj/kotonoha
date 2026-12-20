# Evidence: spec 066 tests of spec 057 prove the timer is set again

- Verification: passed (exit code 0)
- Verifier's verdict: pass
- Human approval: not required
- koba version: v0.11.0
- Date and time: 2026-12-20T04:08:10Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The return test uses the late time and the short advance | Read the test "home moves to the new day when the app comes back" in `src/App.test.tsx` (around lines 4068-4099) and the diff against main | met | It now uses `jest.setSystemTime(new Date(2026, 6, 3, 23, 59))` and `jest.advanceTimersByTime(61 * 1000)`. Neither `15 * 60 * 60 * 1000` nor `new Date(2026, 6, 3, 10)` is left in the test. The verifier also checked that the test really proves the timer is set again: in `node_modules/@sinonjs/fake-timers`, `setSystemTime` moves every active timer's `callAt` forward by the same jump, so the timer set at 7/1 12:00 is still about 12 hours away at 7/3 23:59 and cannot fire within 61 seconds. `7月4日 0回` can only appear if the `[now]` effect in `src/App.tsx:193-197` set a new timer. |
| AC-2 | Both tests check that reads were counted | Diff hunks at about lines 4054 and 4077 | met | Both named tests have `expect(before).toBeGreaterThan(0);` on the line right after `const before = reads.n;`. |
| AC-3 | Only the two tests change | `git diff --name-only origin/main...HEAD` and the hunk positions | met | The only file listed is `src/App.test.tsx`. The spec and work item reached main earlier through PR #278, and `origin/main` is the same commit as `main` (94d73f6). All 4 hunks fall inside the two named tests. `.koba/evidence/066/` is untracked, which is allowed. |
| AC-4 | The checks pass | `.koba/evidence/066/verify.log` and `result.json`, plus a rerun | met | The log shows lint and the type check passing, with 32 test suites and 456 tests passing; the E2E step was skipped, as the gate expects. `result.json` has `ok: true`, `exit_code: 0`, and a `head` equal to HEAD f7f8e88. The verifier reran `npx jest src/App.test.tsx -t "home moves to the new day"`: 2 passed. |

## Files touched

- `src/App.test.tsx` (changed)
- Changes not in the spec: no
- Changes to tests or verification settings: yes, the two tests named in the spec (4 lines added, 2 removed). `.koba/verify.sh`, `.koba/config.json`, `package.json` and the lint settings did not change

## Screenshots

None (E2E is off the gate).

## Verifier's findings

- Weak tests: none. `toBeGreaterThan(0)` is exactly the check AC-2 asks for; the change to the return test closes the gap where the old timer could fire inside the long advance
- Points that could not be checked from the evidence: a mutation test (stop the timer from being set again and confirm the test fails) was not run, because the command was not allowed. The verifier worked from the `setSystemTime` source in `node_modules/@sinonjs/fake-timers` instead
- Conditional instructions in the spec: none

## Things for a human to check

- None (`human_check` is empty)

## Follow-ups

- None
