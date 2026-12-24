# Evidence: spec 126 the data of 替えて言う (R-27)

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (risk in result.json: no reasons)
- koba version: v0.11.0
- Date and time: 2026-12-24T08:15:48Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/126-swap-data.patch` succeeded; the patch-id of `git diff origin/main...HEAD -- src` and of the patch file are the same | met | Both give `a86da8b5c416de57dbedf062db96bd6821ff5ec2`; origin/main is 8e2b255, also the merge base |
| AC-2 | Every pattern has three swaps with native and target, built on a phrase of its pattern, none repeating | `ac2.txt` has `Tests: 5 passed, 5 total`; the verifier re-ran `npx jest src/phraseSets/chunkSwaps.test.ts -t "spec 126"` and got 5 passed with the five names the spec lists | met | The tests compare against expected values (32 ids against `CHUNK_SET`, kinds in the order of `SWAP_KINDS`, 96 targets, no repeats); none skipped, no `only`/`todo` |
| AC-3 | Every 〜 part swap follows its pattern; the subject/tense swaps that do not are exactly the listed ones | Both named tests passed in the re-run | met | `patternWords(...) !== undefined` for every 〜 part swap; deep equality of the breaking ids with `BREAKS_FIXED_PART` (30 + 30) |
| AC-4 | The new tests fail without the data | `ac4.txt` ends with `Tests: 5 failed, 780 skipped, 785 total`; afterwards the tree is clean and the patch-id is the AC-1 id again | met | The saved output shows the failure of the fifth test only, but the summary line gives 5 failed |
| AC-5 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` lists only `src/phraseSets/chunkSwaps.ts` and `src/phraseSets/chunkSwaps.test.ts` | met | The spec, work item and patch were already on main |
| AC-6 | The checks pass, no test removed | `verify.log` shows lint, type check, unit tests and `Tests: 785 passed, 785 total`; `result.json` has `ok: true, exit_code: 0`; `npx jest --testPathIgnorePatterns chunkSwaps` gives 780 | met | 785 − 780 = 5 added, none removed. The 759 in the spec is out of date because main has moved; the criterion is the difference |

## Files touched

- Added: `src/phraseSets/chunkSwaps.ts`, `src/phraseSets/chunkSwaps.test.ts`
- Changes not in the spec: no
- Changes to tests or verification settings: no (`.koba/verify.sh`, `.koba/config.json`, lint and Jest settings, and existing tests are unchanged)

## Screenshots

None (unit tests only; E2E is off the gate).

## Verifier's findings

- Weak test: "every swap has a Japanese native and an English target, built on a phrase of its pattern (spec 126)" checks that `base` is a valid index and that the swap differs from that phrase, but not that exactly one thing changed. The spec's `human_check` covers this; it does not block the merge.
- Not checkable from the evidence: "Do not run `npm ci` or `npm install`". `package.json` and the lockfile are unchanged, so nothing points to it having been run.
- Conditional instructions: "If the patch does not apply, stop and write a record" — the patch applied (identical patch-id, clean reverse check), so no record was written.

## Things for a human to check

- From the spec's `human_check`: read the 96 swaps in `src/phraseSets/chunkSwaps.ts` and check that each English target is natural work English that changes one thing of its base sentence, and that the Japanese native says the same. The swaps that change the fixed part are listed in `BREAKS_FIXED_PART` in `src/phraseSets/chunkSwaps.test.ts`.

## Follow-ups

- None
