# Evidence: spec 197 each hit sample of the font and weight scan is checked against its exact matches

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (risk in result.json: `human_review: false`, no reasons)
- koba version: v0.11.0-30-gd0edfb5
- Date and time: 2026-12-29T17:47:39Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | Whether the branch change is exactly the patch | met | `git apply --check -R work-items/197-follow-up-196.patch` succeeded on re-run. `git diff origin/main...HEAD -- src \| git patch-id --stable` and `git patch-id --stable < work-items/197-follow-up-196.patch` both print `01c9117462c1d01abb257b46e3a057799990f008`, the id the spec names. `ac1.txt` records the same results. |
| AC-2 | The changed test passes | Whether the changed test passes | met | `ac2.txt` holds `Tests: 5 passed, 5 total` and no `failed` or `●` line. A re-run of `npx jest src/design-system/tokens/typography.test.ts` passed 5 of 5. |
| AC-3 | Only the files in Scope change, and the existing tests change only as listed | Which files changed, how many test declarations changed, and how many lines were removed | met | `git diff --name-only origin/main...HEAD` prints only `src/design-system/tokens/typography.test.ts` (the spec and work-item files came in earlier with #800, already in origin/main). The test/it/describe grep prints `0` and the removed-line count prints `16`. Re-runs match `ac3.txt`. |
| AC-4 | The test catches a hit sample that matches another text than the one it was written for | Whether the test fails when the scan is broken (steps 2 and 3) | met | `ac4.txt` shows `1	1` from `st` for both breaks, and each run reports `1 failed, 4 passed, 5 total`, the failing test being "no file of src names a font or writes a weight itself: … (spec 190; spec 196)". The final patch id equals AC-1's. No `.bak/` left; `git status` shows only `.koba/evidence/197/`. The verifier did not repeat the breaks (they edit the working tree). |
| AC-5 | The checks pass, and the number of tests is the same | Whether verify passes and the test count is unchanged | met | `verify.log` shows lint, the type check and the unit tests passing, with `Tests: 1066 passed, 1066 total`. `baseline.txt` (written by koba-run at a110c19, exit 0) has `Tests: 1066 passed, 1066 total`. `result.json` has `ok: true` and `exit_code: 0`. |

## Files touched

- Changed: `src/design-system/tokens/typography.test.ts`
- Changes not in the spec: no
- Changes to tests or verification settings: yes — the one test listed in the spec ("no file of src names a font or writes a weight itself: … (spec 190; spec 196)") now compares each hit sample's matches with `toEqual` instead of `length > 0`. Verification settings (`.koba/`, `package.json`, lint config) are unchanged.

## Screenshots

None (the spec asks for none; nothing the learner sees changes).

## Verifier's findings

- Weak tests: none. The expected texts follow from the scan's regexes; the four partial matches (`fontWeight']: weight`, `fontFamily={family`, `fontWeight="bold">`, `'NotoSansJP_4`) are the ones the spec writes out. AC-4 shows that a match of the wrong text, though it still matches something, fails the test.
- Points that could not be checked from the evidence: the pre-apply `git grep -l 'spec 197' -- src | wc -l` output is not recorded. `git fetch origin` could not be run (no network in the sandbox); the local `origin/main` (a110c19) was used.
- Conditional instructions in the spec: "Before this spec" — the success branch of `git apply --check` was taken. The patch went in unchanged (its reverse applies cleanly and the patch ids match), so no record was needed; there is no `.koba/log/` folder.
- Conflicts with the project's testing rules: none. Unit test only; the whole file runs in about 0.25 s.

## Things for a human to check

None. The spec's `human_check` is empty, and this change is tests only: nothing the learner sees or does changes.

## Follow-ups

None
