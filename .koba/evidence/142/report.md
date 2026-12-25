# Evidence: spec 142 settings at large text sizes

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (risk in result.json: `human_review: false`, no reasons)
- koba version: v0.11.0
- Date and time: 2026-12-25T04:56:02Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | The reverse patch check, and the patch-id of the branch diff against the patch-id of the patch file | met | `git apply --check -R work-items/142-settings-large-text.patch` succeeds. `git diff origin/main...HEAD -- src \| git patch-id --stable` and `git patch-id --stable < work-items/...patch` both print `7b6d6da4f68ec48700fe7e9c3ddb1a3619147215`, the id the spec gives. |
| AC-2 | The new tests pass | The 3 new tests exist in `src/App.test.tsx` under "the settings at large text sizes (spec 142)", have the titles the spec gives, and compare expected values | met | `ac2.txt` shows `Tests: 842 skipped, 3 passed, 845 total`. The verifier re-ran `npx jest -t "spec 142"` and got the same result. |
| AC-3 | The new tests fail without the change | Whether the evidence shows the 3 tests failing without the change, and the patch-id after the file was put back | met | `ac3.txt` shows `Tests: 3 failed, 842 skipped, 845 total` and then `7b6d6da4...`, the AC-1 id. Not re-run (it changes the working tree). The code is consistent with the failure: the main version of `Settings.tsx` has no caps, has `height: 48` and has no `notice-label`. `git status --short -- . ':!.koba'` prints nothing and `.bak/` is gone. The spec asked for "the output", but only the `Tests:` line was kept (see Follow-ups). |
| AC-4 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` | met | It prints only `src/App.test.tsx` and `src/Settings.tsx`. The spec and work-item files were already merged into main (#591). |
| AC-5 | The checks pass | `verify.log`, and the verifier's own run of `.koba/verify.sh` | met | Both show lint, the type check and the tests passing: `Tests: 845 passed, 845 total` (842 on main + 3). The diff adds exactly 3 `test(` entries and removes or renames none; no `.skip`, `.only` or `xit`. |

## Files touched

- Changed: `src/App.test.tsx`, `src/Settings.tsx`
- Changes not in the spec: no (the diff has the patch's patch-id and touches only the two files in Scope)
- Changes to tests or verification settings: tests changed as the spec lists (3 added, 4 changed). Nothing under `.koba/`, in `package.json` or in the lint settings changed. The #585 test is stricter than before: exact count and exact set in place of `> 0`.

## Screenshots

None (E2E is off the gate; the spec asks for none).

## Verifier's findings

- Weak tests:
  - "the choices ... are at least 48 high ... (spec 142)" checks `minHeight: 48` and that there is no `height`. It does not check `paddingVertical: 4`, which change item 2 of the spec asks for.
  - The test of what is not capped checks the headings, the delay note, `notice-note`, `app-version` and the two parts of the notification label. It does not check 時刻 or the messages, which the spec also lists as not capped.
- Points that could not be checked from the evidence: AC-3 was not re-run; `ac3.txt` keeps only the `Tests:` summary line, so it does not name which tests failed.
- Conditional instructions in the spec: "If the patch does not apply, stop and write a record": the patch applied (the patch-ids match), so the stop branch was not taken. There is no `.koba/log/`, which fits with no record being written.
- Conflicts with the project's testing rules: none. No criterion asks for an E2E run or a screenshot; `render` is awaited, and no test presses a button twice.

## Things for a human to check

The spec's `human_check` (on the iOS simulator, iPhone 14, 390 x 844):

1. At the standard size the settings look as before, apart from the narrower space after 、.
2. At extra-extra-extra-large, 1日1回 moves to the next line whole, with no 回 alone on a line.
3. At accessibility-extra-extra-extra-large:
   - 設定 is on one line.
   - All six pill labels are whole inside their pills.
   - − and ＋ stay inside their circles, and 8:00 is on one line between them.
   - このアプリについて stays inside its row.
   - The screen scrolls down to the version.
4. Whether the points left as they are in "Decisions for a human" (the headings, the label of 毎日の通知 at the largest size, practice and the フレーズ集 cards of #590) are acceptable for now.

Jest lays nothing out, so none of the above can be checked by the tests.

## Follow-ups

- `src/App.test.tsx`, spec 142 test "the choices ... are at least 48 high": add a check for `paddingVertical: 4` on the six choice pills, as change item 2 of the spec says.
- `src/App.test.tsx`, spec 142 test of what is not capped: add 時刻 (and the save messages, when shown) to the texts expected to have no `maxFontSizeMultiplier`.
- `.koba/evidence/142/ac3.txt`: AC-3 asked for the jest output when the change is reverted, but only the `Tests:` summary line was kept. The evidence does not name which tests failed.
