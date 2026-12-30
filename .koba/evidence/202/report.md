# Evidence: spec 202 the extensions data of the chunk set

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (risk in result.json: `human_review: false`, no reasons)
- koba version: v0.11.0-30-gd0edfb5
- Date and time: 2026-12-30T03:46:25Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/202-extensions.patch` succeeds on HEAD. The patch-id of `git diff origin/main...HEAD -- src` and of the patch file are both `01b53f6674c08e11ca6267b7e3fdc10c23dfd9b2`, the id the spec names. | met | The verifier re-ran both commands. `origin/main` is at `84726d1`, which is HEAD~1. |
| AC-2 | The new tests pass | `ac2.txt` holds `Tests:       5 passed, 5 total`, with no `●` lines and no `failed`. | met | `.koba/evidence/202/ac2.txt`; the verifier re-ran the test file: 5 passed. |
| AC-3 | Only the files in Scope change, and no existing test changes | Only `src/phraseSets/chunkExtensions.ts` and `src/phraseSets/chunkExtensions.test.ts` changed (the spec and work-item files were already merged to main by PR #816, so the changed files are a subset of what is allowed). `--diff-filter=M` on `src` prints nothing. Added `test`/`it`/`describe` lines: `6`. | met | The verifier re-ran the three commands. |
| AC-4 | The tests catch the eight kinds of broken data | `ac4.txt` has steps 2 to 9. `st` gives `1 1` for steps 2 to 8 and `0 1` for step 9. Every run has 1080 tests, every failure is under `FAIL src/phraseSets/chunkExtensions.test.ts`, and the counts and failing tests match the spec (2, 3, 4, 8: 1; 5: 2; 6: 1; 7: 1; 9: 5). The patch-id after the breaks matches AC-1; `.bak/` is gone and `git status` is clean apart from the evidence folder. | met | `.koba/evidence/202/ac4.txt` |
| AC-5 | The checks pass, and the tests are 5 more | `verify.log`: lint, type check and unit tests passed, `Tests: 1080 passed, 1080 total` in 76 suites. `baseline.txt` (main `84726d1`, exit 0): `Tests: 1075 passed, 1075 total` in 75 suites. | met | `.koba/evidence/202/verify.log`, `baseline.txt`, `result.json` |

## Files touched

- Added: `src/phraseSets/chunkExtensions.ts`, `src/phraseSets/chunkExtensions.test.ts`
- Changes not in the spec: no (no other module imports `chunkExtensions`)
- Changes to tests or verification settings: no (`.koba/`, `package.json`, lint settings and existing tests have no diff against `origin/main`)

## Screenshots

None (nothing visible changes; E2E is off the gate).

## Verifier's findings

- Weak test: in "33 extensions build on … the 4 others have a new core", the branch without `from` only checks that `core + mark` is none of the pattern's phrase targets. It never compares it with the phrases' spec-200 `core` values. So `be-out` passes as a "new core" even though its core `I'll be out` is the `core` of both phrases of that pattern (`src/phraseSets/chunkSet.ts:111-112`).
- Weak test (minor): in "the extension is none of the phrases, swaps or examples", the Japanese is compared with exact `===` and is not normalised, while the English is trimmed and lower-cased first.
- Conditional instructions: "If `git apply --check` fails, stop and write a record" — the success branch was taken. The committed `src` diff has the patch's id (AC-1), and `chunkSet.ts` already had `core?: string` from spec 200. No record was needed.
- Conflicts with the project's testing rules: none (pure unit tests on data; each test runs in 1–5 ms).

## Things for a human to check

- The 37 extensions of "The extensions" in `specs/202-extensions.md` (a proposal): that each core is a short sentence of its pattern, that the chunk after it is one natural chunk, that the Japanese says the same, and in particular the questions of "Decisions for a human": the 4 new cores; I haven't read the document yet this week.; Once we know the cause, I'll fix it right away.; Let's wrap up the demo and move on to questions now.; What do you mean by that number exactly?; Please speak more slowly for the new members.
- The spec counts `I'll be out ~` among the "4 new cores", but its core `I'll be out` is not new: it is the spec-200 `core` of both phrases of that pattern; only the chunk `tomorrow morning` is new. The other three (`Ideally, we'd meet`, `Looks like there's a typo`, `It takes about an hour`) really are new cores. The test follows the data because it only compares with the phrases' full sentences. Decide whether that is fine or whether `I'll be out ~` needs another core.

## Follow-ups

- `src/phraseSets/chunkExtensions.test.ts`, test "33 extensions build on … the 4 others have a new core": without `from`, it should also check that the core differs from the spec-200 `core` of the pattern's phrases. As written, `be-out` (core `I'll be out`, the same as both phrases' core) passes as "new".
