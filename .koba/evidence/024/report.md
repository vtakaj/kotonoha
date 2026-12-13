# Evidence: spec 024 tests — the three points the verifier left on specs 021 and 023

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: required (`src/storage/phraseRepository.test.ts` matches `src/storage/**`. The change is test-only; the data shape is unchanged)
- koba version: v0.10.2
- Date and time: 2026-12-13T15:15:28Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | A run finds out what makes "an error of the library is swallowed" fail with `.catch(() => {})` and the listener assertion taken out; its output is saved | `.koba/evidence/024/ac1-without-catch-and-assertion.txt` | met | The file holds `FAIL src/speech.test.ts` and the `● an error of the library is swallowed` header. The failure message is `no voice`, with the full stack through `quietly`/`stopSpeaking`, and the summary is `Tests: 1 failed, 3 passed, 4 total`. The code frame (lines 55-56) shows the listener was still in place for that run. The failure is `no voice`, not a matcher message, which fits the assertion having been taken out. The shortened output never shows the assertion line itself (spec notes allow shortening). |
| AC-2 | The test keeps only what works, by the case the AC-1 run shows | The diff of `src/speech.test.ts`; `git grep -c "process.on(" -- src/speech.test.ts`; `.koba/evidence/024/ac2-final-without-catch.txt` | met | The AC-1 run failed, so the first case applies. The grep prints nothing. `unhandled`, `process.on` and `process.off`, the try/finally and the assertion are gone. The `setImmediate` wait stays, with the comment "Jest fails the test if the rejection is not handled…". The ac2 file shows the final code frame (line 55 is `const results = [...]`, with no listener), and the test fails with `no voice` plus its stack and summary. |
| AC-3 | After AC-1, `src/speech.ts` is as on the base branch | `git diff --name-only origin/main...HEAD -- src/speech.ts` and `git status --porcelain src/speech.ts` | met | Both print nothing. `origin/main` = `main` = merge-base `1a94617`. `.catch(() => {})` is back in `quietly`. |
| AC-4 | "a removed phrase takes its results with it" asserts one `ok` and one `ng` per phrase before the removal | `src/storage/phraseRepository.test.ts`, "a removed phrase takes its results with it" | met | For each of a, b and c: filter by `phraseId`, then `map(result).sort()` `toEqual(['ng','ok'])`. That means exactly two results per phrase, one of each. The total of 6 stays. The test passes when re-run. |
| AC-5 | "the launch screen is the leaf on the ground colour" compares the whole `expo-font` entry with `toEqual` | `src/appConfig.test.ts`, "the launch screen is the leaf on the ground colour" | met | `expect(font).toEqual(['expo-font', { fonts: [700Bold, 900Black] }])` checks the whole entry, and `toEqual` rejects extra keys. This matches `app.json`. The test passes when re-run. |
| AC-6 | Nothing else changes | The four git commands from the spec, plus `git diff --name-only origin/main...HEAD` | met | The commands all print nothing. Only the three test files are in the diff. |
| AC-7 | The checks pass | `.koba/evidence/024/verify.log` and `result.json` | met | Lint, type check and unit tests ran: 14 suites, 207 tests passed, `exit_code: 0`, head `6961e93`, nothing uncommitted. The verifier re-ran the three changed files: 13/13 passed. |

## Files touched

- `src/appConfig.test.ts` (changed)
- `src/speech.test.ts` (changed)
- `src/storage/phraseRepository.test.ts` (changed)
- Changes not in the spec: no
- Changes to tests or verification settings: yes — the three tests the spec names, as the spec asks. Verification settings (`.koba/verify.sh`, `.koba/config.json`, lint settings) are untouched. The removed listener assertion is one the run showed never decides the outcome; the ac2 run shows the final test still catches a missing `.catch`.

## Screenshots

None (unit tests only; E2E is off the gate).

## Verifier's findings

- Weak tests: none found. All the new assertions compare exact expected values taken from the spec and `app.json`. None are skipped or conditional.
- Conditional instructions in the spec:
  - AC-2, which form the test takes: the first case was taken (Jest fails the test). Both saved outputs fail with `no voice`. Everything the spec ties to that case was done: listener removed, wait kept, comment added, second run saved.
  - "If a new assertion fails against the app, stop and write a `kind: stopped` record": the condition never arose. The new assertions pass and the app files are unchanged; no record exists for 024 in `.koba/log/`.
  - "Put both files back": done. AC-3 is clean for `speech.ts`, and the final test file is the committed one.
- Conflicts with the project's testing rules: none. The `setImmediate` wait is one turn of the event loop and asserts nothing about a moment in time.
- Not checked because a permission was denied: the verifier could not re-run the AC-1/AC-2 experiment itself (a scratch copy of the repo and git commands from another directory were denied). Those two criteria were judged from the saved outputs alone.

## Things for a human to check

- `result.json` flags `risk.human_review: true` because `src/storage/phraseRepository.test.ts` matches `src/storage/**`. The change is test-only and the data shape (`database.ts`, the repositories) is unchanged, but a human has to approve by merging.

## Follow-ups

- AC-1 evidence, `.koba/evidence/024/ac1-without-catch-and-assertion.txt`: the shortened output does not include Jest's per-test `✕` line or a diff of the edited files. The file therefore does not show directly that `expect(unhandled).not.toHaveBeenCalled();` was removed for that run; only the `no voice` failure suggests it. Future experiment evidence could save the `git diff` of the temporary edit next to the Jest output.
