# Evidence: spec 145 seven more phrase sets of ten phrases each

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: required (risk in result.json: `src/storage/database.ts`, `src/storage/database.test.ts`, `src/storage/phraseSetRepository.ts`, `src/storage/phraseSetRepository.test.ts`, `src/storage/phraseSets.ts`, `src/storage/testDatabase.ts` match the rule `src/storage/**`; the change steps the database schema to version 12 on every device)
- koba version: v0.11.0
- Date and time: 2026-12-26T03:15:18Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | Re-ran `git apply --check -R work-items/145-seven-more-sets.patch` (succeeded); `git patch-id --stable` of `git diff origin/main...HEAD -- src` and of the patch file | met | Both ids are `f04049e638fe60b29e10881e3bca56541fd610e6`, the id the spec gives; `ac1.txt` records the same. Separately, all 70 native/target pairs in `src/phraseSets/dailySets.ts` match the spec tables exactly (0 differences); ids, names and tags also match |
| AC-2 | The new tests pass | `ac2.txt` / `ac2-full.txt`, plus the verifier's own re-run of `npx jest -t "spec 145"`; all 14 tests read | met | `Tests: 857 skipped, 14 passed, 871 total`, no `●` line, in the evidence and in the re-run. The 14 names match the spec list exactly. No new test uses `.skip`, `.only`, `xit` or `todo` |
| AC-3 | Without the change, 9 named tests fail and 5 pass | `ac3.txt` / `ac3-full.txt`; the restored tree; absence of `.bak/` | met | `Tests: 9 failed, 857 skipped, 5 passed`. Each failing test named on its own line: 3 in App, 2 in the repository tests, 4 in database (not "all or none"); each name appears twice (summary and detail). The AC-1 patch-id is appended to `ac3.txt`. `.bak/` does not exist; `git status --short -- . ':!.koba'` prints nothing |
| AC-4 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` | met | Exactly the 10 `src/` files in Scope. The spec, work item and patch reached main through PR #611. The evidence folder is the only other change |
| AC-5 | The checks pass, with 14 more tests than main | `verify.log`, `result.json`; verifier re-ran `npm run lint`, `npm run typecheck`, `npx jest` | met | `verify.log`: lint, type check, `Tests: 871 passed, 871 total`; `result.json`: `ok: true`, `exit_code: 0`. The diff removes and renames no test, so main has 871 − 14 = 857. Note: the suite was not run on main itself; 857 is worked out from the diff |

## Files touched

- Added: `src/phraseSets/dailySets.ts`, `src/phraseSets/dailySets.test.ts`
- Changed: `src/storage/database.ts`, `src/storage/phraseSets.ts`, `src/storage/phraseSetRepository.ts`, `src/storage/testDatabase.ts`, `src/PhraseSets.tsx`, `src/storage/database.test.ts`, `src/storage/phraseSetRepository.test.ts`, `src/App.test.tsx`
- Deleted: none
- Changes not in the spec: no. `package.json`, the lockfile, `.koba/verify.sh` and `.koba/config.json` are unchanged
- Changes to tests or verification settings: yes, as the spec lists. The 40 named existing tests change only counts and versions (11→12, 175→245, 81→151, and so on). In "version 10 to 11 adds durationMs…" the comparison of rows now filters out the rows of the seven new sets, which the spec explicitly allows. No verification setting changed

## Screenshots

None (E2E is off the gate; no criterion asks for a screenshot).

## Verifier's findings

- Weak tests:
  - "remove and add put one of the seven back once, still off; its name cannot be taken (spec 145)" (`src/storage/phraseSetRepository.test.ts`) checks `count` = 10 and `on: false` after remove/add, but not that the tags (`日常`) survive. The matching spec 094/096 tests do. Minor: the test name does not promise tags.
  - "the ids and names are new, and the tags are tags the sets of the app already have" (`src/phraseSets/dailySets.test.ts`) checks against a hard-coded list `['ビジネス', '会議', '日常']` rather than tags taken from the existing sets. Acceptable, but it will not follow if the existing tags change.
  - No other weaknesses: expected values are written out on their own (phrases from #609, sticker colours as palette constants in order, exact row counts, order checked by index).
- Points that could not be checked from the evidence:
  - The test count on main (857) was derived from the diff, not from a run on main.
  - That `npm ci` / `npm install` were not run cannot be proven beyond `package.json` and the lockfile being unchanged.
- Conditional instructions in the spec:
  - "If the patch does not apply, stop and write a record": the patch applied (AC-1's reverse check passes, the patch-ids are identical), so the stop branch was not taken and no record was written.
- Conflicts with the project's testing rules: none (no E2E or screenshot asked, no timing dependence, no press on a removed button, every changed existing test is named in the spec as issue #174 requires).

## Things for a human to check

- The owner reads the 70 phrases of change 1 (Japanese and English).
- On the iOS simulator or a phone (390 x 844, for example iPhone 14), on フレーズ集:
  1. Scroll to the end: the seven new cards appear after 体調が悪いとき and before 自分のフレーズ, off (dashed), and 自分のフレーズ and the button that makes a set can still be reached.
  2. Turn one of the seven on and see it take its colour.
  3. Say whether what "Decisions for a human" leaves to the owner is acceptable: the 18 sets in one list, the tags, the near-duplicate of item 8 of 予定を決める・変える.
- Irreversible: database schema version 12 adds the seven sets to every device, new and existing; correcting a phrase after release needs another version step.

## Follow-ups

- `src/storage/phraseSetRepository.test.ts`, "remove and add put one of the seven back once, still off; its name cannot be taken (spec 145)": also assert that the tags of `restaurant` (`['日常']`) are still there after remove/add, as the spec 094/096 versions do.
