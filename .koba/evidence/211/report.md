# Evidence: spec 211 no way in to make or change one's own phrases

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (risk in result.json: `human_review: false`, no reasons)
- koba version: v0.11.0-30-gd0edfb5
- Date and time: 2026-12-30T14:19:21Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | Both commands, run by the verifier (no evidence file is named) | met | `git apply --check -R work-items/211-own-phrases-ways-in.patch` succeeds. `git diff origin/main...HEAD -- src e2e \| git patch-id --stable` prints `46e3cdafc602b00171bb26ccad6117d20cc18ea7`, the same id as the patch and the id the spec names. origin/main is ffa7a12, which is also the merge base and HEAD~1. The id appears again at the end of `ac4.txt`. |
| AC-2 | The tests of the changed files pass | `ac2.txt`, `ac2-spec211.txt`, and a re-run of the three test files by the verifier | met | `ac2.txt`: `Tests: 354 passed, 354 total`, no `●` lines. `ac2-spec211.txt`: `339 skipped, 5 passed, 344 total`. The verifier's own run also gave 354 passed. The 5 new tests (`src/App.test.tsx:2788-2982`) compare against expected values: tree order, `2フレーズ`, the switch states, the `set_off` rows, newest-first lists, `1回`, a database snapshot before and after with `user_version` 14, and exactly one `phrase-add-meaning` button. |
| AC-3 | Only the files in Scope change, nothing stored or native changes, and the existing tests change only as listed | Every command, run by the verifier (no evidence file is named) | met | `git diff --name-only` lists only the 14 files in Scope (the spec and work-item files were committed earlier, in 8ad3e65 and ffa7a12). The diff of the protected paths (`src/storage`, `src/Practice*`, `src/shareIntake.ts`, `src/pastePairs.ts`, `src/exportText.ts`, `app.json`, `package*.json`, `docs`) is empty. Removed test, it and describe lines: `57`; added: `14`. Removed lines per file: 322 / 157 / 24 / 1582 / 1 / 1 / 1 (listen.yaml) / 0 for each of practice, attempts, hint and look. |
| AC-4 | The tests catch つくる put back, an empty 自分のフレーズ listed, the sets of one's own left out, a pencil (直す) on the cards, 「意味を足す」 on every phrase of one's own, and the sets of one's own deleted when the app reads | `ac4.txt` | met | Each step changes one line in one file (`1 1`). The failed tests in each step have exactly the names the spec lists for steps 2 to 7, with 5, 6, 7, 7, 4 and 7 failures, all in `FAIL src/App.test.tsx`. The patch id after the steps matches AC-1. `.bak/` is gone and `git status` is clean apart from the evidence folder. The totals differ from the spec's (see "Things for a human to check"). |
| AC-5 | The checks pass, and the tests are 45 fewer | `verify.log`, `baseline.txt`, `result.json` | met | `verify.log`: lint, the type check and the unit tests pass, `Tests: 1050 passed, 1050 total`. `baseline.txt`: `Tests: 1095 passed` at ffa7a12, exit code 0. 1095 − 1050 = 45 fewer. `result.json`: `ok: true`. |

## Files touched

- Changed: `src/App.tsx`, `src/PhraseSets.tsx`, `src/SetContents.tsx`, `src/App.test.tsx`, `src/design-system/components/Button.test.tsx`, `src/design-system/tokens/typography.test.ts`, `e2e/attempts.yaml`, `e2e/hint.yaml`, `e2e/listen.yaml`, `e2e/look.yaml`, `e2e/practice.yaml`
- Deleted: `e2e/edit.yaml`, `e2e/paste.yaml`, `e2e/register.yaml`
- Changes not in the spec: no (the changes in `src` and `e2e` have the same patch id as `work-items/211-own-phrases-ways-in.patch`, and nothing outside Scope changed)
- Changes to tests or verification settings: yes, only the ones the spec lists. `.koba/verify.sh`, `.koba/config.json`, `package.json` and the lint settings are unchanged. `Button.test.tsx` drops `PhraseSets.tsx` from the list of files that use Button, and `typography.test.ts` drops the `sheetTitle` role; both still compare exact lists. The verifier found no change that weakens verification.

## Screenshots

None (E2E is off the gate, and the spec asks for no screenshot).

## Verifier's findings

- Weak tests: none that block the merge. One check in the first new test, "there is no way in …", is loose: `expect(...phrase-card...length).toBeGreaterThan(0)`. It only confirms that a set's contents opened; the "no way in" checks after it are exact.
- Conditional instructions in the spec: "If `git apply --check` fails, stop and write a record": the patch applied (the branch's patch id equals the patch's id), so the success branch was taken and no record was required; `.koba/log/` does not exist. The pre-checks themselves (`git grep … | wc -l` → `0`, `set-add-phrase` count → `1`) left no output in the evidence; their result is implied by the clean apply.
- Conflicts with the project's testing rules: none. No criterion asks for an E2E flow or a screenshot; the five affected flows are tagged `blocked-211`. No test relies on `fireEvent` pressing an element that has gone. Time-dependent behaviour uses `setClock` and fake timers. The slowest spec-211 test took 291 ms; the renamed and changed tests took 10–132 ms, and "自分のフレーズ off, the app's phrases on" took 507 ms.

## Things for a human to check

- The spec's `human_check` items were not run on a device or simulator:
  - A fresh install (delete the app, install the build): home, フレーズ集 and the contents of 会議のひとこと, 型で言う and the other sets of the app show no 登録, まとめて足す, フレーズを足す, 直す, pencil, フレーズ集をつくる or 「アプリに入っているフレーズ集は、直したりフレーズを足したりできません。」; フレーズ集 ends with the sets of the app (no 自分のフレーズ card); 練習を始める, the scenes, the calendar and the switches work as before.
  - A device that has phrases of its own and a set of its own (install this build over the current one, without deleting the app): on フレーズ集, the sets of one's own and 自分のフレーズ are still after the sets of the app with their sizes, tags and switches; each opens read-only, with its phrases newest first, タップで答え and the count of 言えた; turning one off leaves its phrases out of 練習を始める and turning it on brings them back; nothing that was there is missing (a device used since version 1 still has its first default phrases in 自分のフレーズ). Is read-only with on/off the right way to keep them until the owner decides on the existing data (see "Decisions for a human" in the spec)?
  - The contents of a set (of the app, of one's own, and 自分のフレーズ): the cards keep their look and place, the side of a card shows only the count of 言えた, the top has only the back arrow, and nothing is at the bottom of the list.
  - The share sheet, as before until its own spec: share an English sentence from Safari or Notes to the app; 意味を足す opens on it, 保存 and 「このフレーズを消す」 work; the same sentence again says 「もうあります」. Back without a meaning: in 自分のフレーズ its card has 「意味を足す」, which opens 意味を足す again; is that button right for a shared phrase left without its meaning?
  - The Android back on フレーズ集, a set's contents, 意味を足す and its question 「このフレーズを消しますか？」 does what the back arrow does, as before.
- Figures tied to the base branch (AC-4, AC-5): the spec says each AC-4 run has 1046 tests, with 1041 / 1040 / 1039 / 1039 / 1042 / 1039 passing, and gives "1046 against 1091" in AC-5. The actual runs have 1050 tests, with 1045 / 1044 / 1043 / 1043 / 1046 / 1043 passing, against a baseline of 1095. The base moved from fd13cd8 to ffa7a12 (PR #834 among others), which added 4 tests. The failure counts and test names match the spec exactly, and "45 fewer" holds.
- The five e2e flows tagged `blocked-211` (`practice`, `attempts`, `hint`, `listen`, `look`) fail under `npm run e2e:ios` until they are written again on a set of the app; run with `--exclude-tags blocked-211` meanwhile.

## Follow-ups

- None
