# Evidence: spec 209 the follow-up of spec 208 (card and pair styles kept when the answer shows)

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (risk.human_review is false in result.json)
- koba version: v0.11.0-30-gd0edfb5
- Date and time: 2026-12-30T14:35:00Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | Reran `git apply --check -R work-items/209-follow-ups-208.patch` and both patch-id commands | met | The reverse check succeeds. `git diff origin/main...HEAD -- src \| git patch-id --stable` and the patch file both give `eeaa619ee60a089114d03982b5abe54e66c75c61`, the id in the spec. `ac4.txt` ends with the same id. |
| AC-2 | The tests of the changed test file pass | `.koba/evidence/209/ac2.txt` | met | It holds `Tests: 183 passed, 183 total`, with no `●` lines and no `failed`. |
| AC-3 | Only the Scope file changes, and existing tests change only as listed | Reran the three commands | met | `--name-only` gives only `src/Practice.test.tsx` (the spec and work-item files are already in the merge base 6a35c36). The `test/it/describe` count is `0` and the removed-line count is `0`. The diff adds 5 lines inside the one test the spec names. |
| AC-4 | The test catches a card or pair style that changes when the answer shows | `.koba/evidence/209/ac4.txt` | met | `st` gives `1 1` four times. Breaks 2 and 3 with the new test: `FAIL src/Practice.test.tsx` on the named spec 208 test, `1 failed, 1094 passed, 1095 total`. With the old test file: `1095 passed, 1095 total`. The final patch id matches AC-1. `.bak/` is gone and `git status` shows only `.koba/evidence/209/`. |
| AC-5 | The checks pass, and the test count is the same | `verify.log`, `baseline.txt`, `result.json` | met | `verify.log`: lint, type check and unit tests pass, `Tests: 1095 passed, 1095 total`. `baseline.txt` (koba-run, untouched main 6a35c36, exit 0): `1095 passed, 1095 total`. `result.json`: `ok: true`, `exit_code: 0`. |

## Files touched

- Changed: `src/Practice.test.tsx`
- Changes not in the spec: no
- Changes to tests or verification settings: yes — assertions added to the one test the spec names (`expect(looks()).toEqual(waitingLooks)` inside `expectSame` and once more after 答えを見る); no verification settings changed

## Screenshots

None (nothing visible changes; E2E is off the gate).

## Verifier's findings

- Weak tests: none. The test compares the flattened styles of `answer-card` and `answer-pair` against the values saved while the answer is still waiting; AC-4 shows it fails on a real break and that the old test did not.
- Points that could not be checked from the evidence: the two `git grep … | wc -l` pre-checks have no saved output, but the spec does not ask for one.
- Conditional instructions in the spec: "If `git apply --check` fails, stop and write a record" — the failure branch was not taken. The committed change has exactly the patch's id and `git apply --check -R` succeeds.
- The changed test alone ran in 1.302 s, under the 2 s mark; no `testTimeout` override.

## Things for a human to check

- `origin/main` (a51d8ac, which includes #846 for spec 211) is ahead of the merge base 6a35c36. It does not touch `src/Practice.test.tsx` as far as the diff shows, but CI on the PR will run against the newer main.

## Follow-ups

None
