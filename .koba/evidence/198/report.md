# Evidence: spec 198 tests for the follow-ups of specs 182, 186 and 188

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (risk in result.json: `human_review: false`, no reasons)
- koba version: v0.11.0-30-gd0edfb5
- Date and time: 2026-12-29T18:17:03Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/198-follow-ups-182-186-188.patch`; `git diff origin/main...HEAD -- src \| git patch-id --stable` and `git patch-id --stable < …patch`, run again | met | Reverse check succeeds; both print `bbb553c156269cf9298dddcb94bd5056d36d7930`, the id the spec names. Step 5 in `ac4.txt` records the same id |
| AC-2 | The changed tests, and the scan of #773, pass | `.koba/evidence/198/ac2.txt` | met | `Tests: 395 passed, 395 total`, with no `●` failure lines and no `failed` |
| AC-3 | Only the files in Scope change, and the existing tests change only as listed | The three commands, run again | met | `--name-only` prints only `src/App.test.tsx` (spec and work-item files are already on the merge base `bd799a9`); the `test/it/describe` count is `0`; the count of removed lines is `5` |
| AC-4 | The tests catch a line of the scenes shown at 0, an opening of 続きを言う that is the whole pattern, and the colour of a token written in a template literal | `.koba/evidence/198/ac4.txt` | met | `st` printed `1 1` in each step. Step 2: 8 failed of 1066 (1 in `sceneUse.test.ts`, 7 in `App.test.tsx`), including "…says nothing at 0 (spec 182)". Step 3: 4 failed of 1066 (1 in `practiceSelection.test.ts`, 1 in `talkSteps.test.ts`, 2 in `App.test.tsx`), including "(spec 186, #752)". Step 4: 1 failed of 1066, the colour-scan test of specs 188 and 191. Step 5 printed the patch id of AC-1; `.bak/` is gone and `git status` shows only the untracked evidence folder |
| AC-5 | The checks pass, and the number of tests is the same | `.koba/evidence/198/verify.log`, `baseline.txt`, `result.json` | met | verify.log `Tests: 1066 passed, 1066 total`; baseline.txt (base `bd799a9`, exit 0) `1066 passed, 1066 total`; result.json `ok: true`, exit code 0, no uncommitted files |

## Files touched

- Changed: `src/App.test.tsx`
- Changes not in the spec: no (the diff is exactly the patch, same patch id)
- Changes to tests or verification settings: tests yes, as the spec lists (the two tests of "Changed existing tests, not renamed"; the `selectContinue` and `entriesOf` helpers and the derived expected value removed, replaced by a written-out string). Verification settings: no (`.koba/`, `package.json`, lint and jest settings unchanged)

## Screenshots

None (E2E is off the gate; the spec asks for no screenshot).

## Verifier's findings

- Weak tests: none found.
  - #758: the expected opening is now a literal, `"I'm still working on..."`, not a copy of what the implementation computes. A check that `still-working-on` is on comes before it.
  - #762: the 0 case checks that nothing about the scenes shows, three ways: no `week-scenes` testID, no text matching `/場面で使えました/`, and no label matching it.
  - Both changed tests fail under their break (AC-4 steps 2 and 3).
- Points that could not be checked from the evidence: the output of the pre-check commands of "Before this spec" is not kept in the evidence. `git fetch` could not run in the sandbox, so the local `origin/main` ref was used. It matches the merge base `bd799a9`, which contains the spec. It does not block.
- Conditional instructions in the spec: "If `git apply --check` fails, stop and write a record" was not taken. The patch is applied and its id matches, so the check succeeded; no record was needed.
- Conflicts with the project's testing rules: none. No E2E or screenshot; the changed tests use `await render` and do not press a button twice.
- Time per test: the three tests matching the changed names ran in 0.83 s in total, far below 40% of jest's 5 s limit.

## Things for a human to check

None. The spec's `human_check` is empty, and this change touches only unit tests in `src/App.test.tsx`; nothing the learner sees changes.

## Follow-ups

- `.koba/evidence/198/ac4.txt` (spec 198, AC-4): every `FAIL` and `●` line of steps 2 to 4 appears twice. The `run` helper writes them with `tee -a`, and they seem to be captured into the file a second time. The `Tests:` counts are right, but a reader may think the failures are doubled.
- `src/App.test.tsx`, test "(spec 186, #752)": the new comment "the shuffle puts second the pattern first: …" is hard to read. It should say plainly that `Math.random` at 0 makes the second pattern still on, in the order of `CHUNK_SET`, come first.
