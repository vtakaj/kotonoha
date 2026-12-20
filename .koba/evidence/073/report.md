# Evidence: spec 073 the Android back closes the 3-second challenge

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (`risk.human_review` is false in result.json)
- koba version: v0.11.0
- Date and time: 2026-12-20T06:35:30Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | During the challenge, back is handled (`true`), `challenge-card` is gone, `stopSpeaking` was called, `attemptCount(db)` is still 0, home shows; a second back is not handled (`false`) | `src/App.test.tsx`, "the system back on Android": "back during the 3-second challenge brings home back". It presses `challenge-entry`, waits for `challenge-card`, spies on `speech.stopSpeaking` just before the back, and asserts all five points plus the second `pressBack()` returning `false` | met | The verifier re-ran the test alone (1 passed); `verify.log` shows 463/463 passed. On this path only Challenge's unmount effect can call `stopSpeaking` (App's own call is in the `practising` branch), so the spy tests the intended path |
| AC-2 | Existing tests are not changed | `git diff --numstat origin/main...HEAD -- src/App.test.tsx` | met | `20 0`: no lines deleted |
| AC-3 | Nothing else changes | `git diff --name-only origin/main...HEAD` | met | Prints only `src/App.tsx` and `src/App.test.tsx`; the evidence folder was untracked at the time |
| AC-4 | The checks pass | `.koba/evidence/073/verify.log`, `result.json` | met | Lint, type check and unit tests ran (32 suites, 463 tests passed); E2E skipped as the project allows. `ok: true`, `exit_code: 0`, head `0ca8146` matches HEAD with nothing uncommitted |

## Files touched

- `src/App.tsx` (changed): the `hardwareBackPress` handler gets `if (challenge) { setChallenge(null); return true; }` after the `practising` case, and `challenge` is added to the effect's dependency list
- `src/App.test.tsx` (changed): the new test and `import * as speech from './speech'`
- Changes not in the spec: no
- Changes to tests or verification settings: no (nothing under `.koba/`, `package.json` or lint settings; no existing test modified)

## Screenshots

None (E2E is off the gate; the spec asks for no screenshot).

## Verifier's findings

- Weak tests: the `attemptCount(db)` is `0` assertion in AC-1 would pass even without the change, because the challenge never saves anything. It is still a valid guard against regressions, and the other assertions (`true`/`false` from back, card gone, `stopSpeaking`) do depend on the change. Not blocking.
- Points that could not be checked from the evidence: none.
- Conditional instructions in the spec: none.
- Conflicts with the project's testing rules: none. No E2E flow or screenshot; every press targets a mounted element, so the `fireEvent` rule does not come into play; no existing test changed, so issue #174 does not apply.

## Things for a human to check

- The spec's `human_check` is empty.
- The Maestro E2E flows are off the gate and were not run, so this has not been checked on a real Android device (`CLAUDE.md` says Android is not verified yet).

## Follow-ups

- None
