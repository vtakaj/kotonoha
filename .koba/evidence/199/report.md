# Evidence: spec 199 the follow-ups of spec 198 (comment on the opening of 続きを言う)

- Verification: passed (koba-verify exit code 0)
- Verifier's verdict: pass
- Human approval: not required (risk in result.json: `human_review: false`, no reasons)
- koba version: v0.11.0-30-gd0edfb5
- Date and time: 2026-12-29T18:47:36Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | Ran `git apply --check -R work-items/199-follow-ups-198.patch` and compared patch ids | met | The reverse check succeeds. `git diff origin/main...HEAD -- src \| git patch-id --stable` prints `e48a7d458b35afff3dd0ba994f52faafa2f596de`; the patch file gives the same id, and so does the spec |
| AC-2 | The tests of the changed file pass | Read `ac2.txt` and ran `npx jest src/App.test.tsx` again | met | `ac2.txt` holds `Tests:       388 passed, 388 total`, with no `failed` and no `●` lines. The verifier's own run gives the same 388 passed |
| AC-3 | Only the file in Scope changes, and only in its comment | Ran the three commands of the criterion | met | `git diff --name-only origin/main...HEAD` prints only `src/App.test.tsx` (the spec, work item and patch are already on origin/main through f38e661; the evidence folder was untracked). The count of non-comment lines prints `0`, and the count of removed lines prints `2` |
| AC-4 | The checks pass, and the number of tests is the same | Compared `verify.log`, `baseline.txt` and `result.json` | met | `verify.log` shows lint, type check and unit tests run, with `Tests: 1066 passed, 1066 total`. `baseline.txt` (koba-run, on the branch at f38e661 before the change) also has 1066 with exit 0. `result.json` has `ok: true` and `exit_code: 0` |

The verifier also checked that the new comment is true of the code: in `src/practiceSelection.ts:132-142`, `selectContinue` filters `CHUNK_SET` in order and leaves out patterns that start with `~`; with `random()` at 0, j is always 0, so the list moves round by one and the second pattern still on comes first.

## Files touched

- `src/App.test.tsx` (changed: a 2-line comment)
- Changes not in the spec: no
- Changes to tests or verification settings: no (no test assertion changed; nothing changed in `.koba/`, `package.json` or the lint settings)

## Screenshots

None. The spec asks for none.

## Verifier's findings

- Weak tests: none. No test was added or changed in what it checks
- Points that could not be checked from the evidence: `git fetch origin` could not run here, so origin/main may be behind the remote; the checks hold against the local ref (f38e661). Jest's per-test times could not be read; the touched test, run alone with `-t`, finished the suite in 0.527 s
- Conditional instructions in the spec: "Before this spec" — the success branch applies. Against origin/main (f38e661, which contains c78f3b5) both `git grep … | wc -l` print `0`, the patch applied, and the branch's diff equals the patch (AC-1). No record was needed
- Conflicts with the project's testing rules: none

## Things for a human to check

None. The values in the criteria (patch id, 388, 2, 0, 1066) all match the evidence.

## Follow-ups

None
