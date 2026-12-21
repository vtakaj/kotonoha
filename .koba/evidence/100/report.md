# Evidence: spec 100 the test of no 続きを言う registers an own phrase first; the screenshot of attempts is 008-set

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (risk in result.json: `human_review: false`, no reasons)
- koba version: v0.11.0
- Date and time: 2026-12-21T15:46:38Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The test registers an own phrase before checking the card is absent | Ran the `git grep -n -A10` from the spec, and ran the test | met | The order is right: line 7535 `addPhrase('おはよう', 'Good morning')`, then 7536 `goHome()`, then 7537 `getByTestId('practise-button')`, then 7538 `queryByTestId('continue-entry')`, the first `continue-entry` check in the test. `npx jest src/App.test.tsx -t "no 続きを言う without the chunk set"` passed (1 passed). |
| AC-2 | The test fails when the card shows for own phrases alone | The Jest output in the evidence, plus the verifier's own run of the mutation | met | `ac2-mutation-jest.txt` shows the test failing at `src/App.test.tsx:7538:52`, the first `queryByTestId('continue-entry')).toBeNull()`, right after `practise-button`. The evidence file does not show the code change, so the verifier changed line 923 of `src/App.tsx` to `onPhrases.length > 0 ? ...` and the test failed at the same line, 7538; `src/App.tsx` was restored with `git checkout`, and `git status` showed only the untracked evidence folder. |
| AC-3 | The screenshot is renamed | Ran both greps from the spec | met | `git grep -n "008-list" -- e2e` prints nothing; `git grep -n "takeScreenshot: 008-set" -- e2e/attempts.yaml` prints one line (`e2e/attempts.yaml:48`). |
| AC-4 | Only these lines change | `git diff --numstat` / `--name-only origin/main...HEAD` | met | `e2e/attempts.yaml` shows 1 added and 1 deleted; `src/App.test.tsx` shows 3 added and 0 deleted. Only those two files changed. The spec and the work item are already on origin/main (merged in #427), so they are not in this diff. |
| AC-5 | The checks pass, with the same number of tests | `verify.log`, `result.json`, and the test definitions | met | `verify.log` shows lint, the type check and the unit tests passing (Tests: 639 passed, 639 total). `result.json` records `ok: true` and `exit_code: 0` at HEAD 4df59b7. The diff adds no test, only 3 lines inside an existing one; `src/App.test.tsx` has 239 `test(`/`it(` definitions on both origin/main and HEAD, so the total cannot have changed. The verifier did not run the full suite on the merge-base. |

## Files touched

- `e2e/attempts.yaml` (changed)
- `src/App.test.tsx` (changed)
- Changes not in the spec: no
- Changes to tests or verification settings: yes — 3 lines added inside the existing test "続きを言う" › "no 続きを言う without the chunk set", as the spec asks. `.koba/verify.sh`, `.koba/config.json`, `package.json` and the lint settings are unchanged; no test was removed or skipped.

## Screenshots

None (E2E is off the gate; no screenshot was taken in this run).

## Verifier's findings

- Weak tests: none. The new `practise-button` check shows that a phrase is on, and the mutation run shows the test now fails if the card appears whenever any own phrase is on, which is what #426 asked for.
- Points that could not be checked from the evidence: the AC-2 output file does not show the code change that produced it; the verifier reproduced it. The full suite was not run on the merge-base; the test count was compared by definitions instead.
- Conditional instructions in the spec: none.
- Conflicts with the project's testing rules: none. No criterion asks for an E2E flow or a screenshot; the spec names the one existing test it changes (#174); the test uses `await render(...)`.

## Things for a human to check

- `human_check`: the owner runs `npm run e2e:ios` and sees the flow `e2e/attempts.yaml` pass with the screenshot `008-set`. This verification did not run the E2E flows.

## Follow-ups

- None
