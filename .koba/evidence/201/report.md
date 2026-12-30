# Evidence: spec 201 tests for the follow-ups of spec 200

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (risk in result.json: no reasons)
- koba version: v0.11.0-30-gd0edfb5
- Date and time: 2026-12-30T03:27:42Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | Whether the branch change is exactly the patch | met | Re-run by the verifier: `git apply --check -R work-items/201-follow-ups-200.patch` succeeds; `git diff origin/main...HEAD -- src \| git patch-id --stable` and `git patch-id --stable < work-items/201-follow-ups-200.patch` both print `0410975010a3024d52dff6b23d89cbf3937cd3b6`, the id the spec gives |
| AC-2 | The tests of the changed files pass | The tests of the two changed files, recorded in `ac2.txt` | met | `ac2.txt` holds only `Tests: 395 passed, 395 total`, with no `●` failure line and no `failed` |
| AC-3 | Only the files in Scope change, and the existing tests change only as listed | Changed files, added/removed/renamed tests, count of removed lines | met | Re-run by the verifier: `git diff --name-only origin/main...HEAD` prints only `src/App.test.tsx` and `src/phraseSets/chunkSet.test.ts`; the `test\|it\|describe` grep prints `0`; the removed-line count prints `6`. The diff touches only the two listed tests |
| AC-4 | The tests catch a first block of one word where the sentence has no core, and a sentence with a core that does not follow its pattern | The two breaks, recorded in `ac4.txt` | met | `st` printed `1 1` for both. Break 2: 5 failed, 1070 passed (1 answerBlocks, 3 Practice, 1 App = the spec 162 test). Break 3: 8 failed, 1067 passed (4 chunkSet incl. the spec 200 "valid split" test, 2 chunkSwaps, 1 swapCards, 1 chunkExamples). Final patch id equals AC-1's; `.bak/` gone; `git status` shows only the evidence folder |
| AC-5 | The checks pass, and the number of tests is the same | `verify.log`, `baseline.txt`, `result.json` | met | `verify.log`: lint and type check ran, `Test Suites: 75 passed`, `Tests: 1075 passed, 1075 total`. `baseline.txt` (koba-run at main 68fa40d, exit 0): `Tests: 1075 passed, 1075 total`. `result.json`: `ok: true`, exit code 0 |

## Files touched

- `src/App.test.tsx` (changed)
- `src/phraseSets/chunkSet.test.ts` (changed)
- Changes not in the spec: no
- Changes to tests or verification settings: yes — the two tests the spec lists, both made stricter (`toBeGreaterThan(0)` → `toHaveLength(6)`; the `?? []` fallback → an assertion that the fixed words are defined). `.koba/verify.sh`, `.koba/config.json`, `package.json` and the lint settings are unchanged

## Screenshots

None (E2E is off the gate; the spec asks for no screenshot).

## Verifier's findings

- Weak tests: none found. The expected value 6 comes from the data (`src/phraseSets/chunkSet.ts:84-85`: both sentences of `walk-you-through` have no core and are 6 words each). The chunkSet test asserts that `fixed` is defined before checking the core.
- Points that could not be checked from the evidence: the evidence holds no output of the pre-checks themselves (`git grep … | wc -l` and `git apply --check`). `git fetch origin` cannot run in the sandbox; the local `origin/main` (68fa40d) is the merge of this spec on top of ca06309, so the base matches what the spec expects.
- Conditional instructions in the spec: "Before this spec" — if `git apply --check` fails, stop and record. The success branch was taken: the patch id matches and the reverse check succeeds; no record was needed and `.koba/log/` does not exist.
- Conflicts with the project's testing rules: none. Both are unit tests; the App test uses Jest fake timers; the App test takes 222 ms and the chunkSet test 1 ms.

## Things for a human to check

None. The spec's literal values (6 words, 395 tests, 1075 tests, the 5/1070 and 8/1067 splits, and the patch id) agree with the data and with the tests.

## Follow-ups

None.
