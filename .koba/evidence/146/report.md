# Evidence: spec 146 one hero on home — 10問・約3分 before, できた！ after; the tiles step back

- Verification: passed (koba-verify exit code 0)
- Verifier's verdict: pass
- Human approval: not required (risk.human_review is false in result.json, no reasons)
- koba version: v0.11.0
- Date and time: 2026-12-26T03:27:49Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | Ran `git apply --check -R work-items/146-home-hero.patch` and compared the patch-id of `git diff origin/main...HEAD -- src` with the patch-id of the patch file | met | The reverse check succeeded. Both patch-ids are `7fc23e7a250f2a0ced0e2836d11efa2078d8377a`, the id the spec gives. |
| AC-2 | The new tests pass | Read `ac2.txt` and re-ran `npx jest src/App.test.tsx -t "spec 146"` | met | `ac2.txt` shows `Tests: 857 skipped, 6 passed, 863 total` and no `●` line. The verifier's re-run also gave 6 passed. |
| AC-3 | The new tests fail without the change, and the evidence names them | Read `ac3.txt` and `ac3-full.txt`, and checked why each test failed | met | `ac3.txt` shows `5 failed, 857 skipped, 1 passed` and names the 5 non-guard tests, one per line (each name appears twice because the summary repeats it). The failures come from real assertions: `Unable to find an element with testID: today-plan` / `today-done`, and a disc colour `Expected "#FFFFFF" / Received "#FF7A59"`. The patch-id line `7fc23e7…` was appended. `.bak/` is gone; `git status --short` showed only `.koba/evidence/146/`, not yet committed. |
| AC-4 | Only the files in Scope change | Ran `git diff --name-only origin/main...HEAD` | met | Lists only `src/App.test.tsx` and `src/App.tsx`. The spec and work-item files were already on main (merge 3e361ca). |
| AC-5 | The checks pass | Read `verify.log` and `result.json`, and counted tests added and removed in the diff | met | lint, the type check and the unit tests passed: `Tests: 863 passed, 863 total`, `ok: true`, `uncommitted: []`. The diff adds 6 `test(` and removes none, matching 857 + 6. The suite was not re-run on main. |

## Files touched

- `src/App.tsx` (changed)
- `src/App.test.tsx` (changed)
- Changes not in the spec: no (`src/App.tsx` matches the patch exactly, same patch-id)
- Changes to tests or verification settings: tests yes — the 6 existing tests the spec lists had their expected values moved to the new look (`fonts.body`, `palette.textSoft`, `palette.ground`); no assertion removed, no test renamed. Verification settings: no (`.koba/verify.sh`, `.koba/config.json` and the lint settings unchanged)

## Screenshots

None (the spec asks for no E2E flow and no screenshot).

## Verifier's findings

- Weak test: "once today's amount is done, the same card says 「できた！」…" checks the font, size 28 and colour of `today-done`, but not the line height 34 that the spec requires.
- Weak test: "the four tiles step back…": the loop over the icon strokes passes even if a tile has no stroke. Covered elsewhere: the changed test "what can be tapped is raised…" asserts that `challenge-entry` has a stroke of `palette.textSoft`.
- Not checkable from the evidence: whether `npm ci` / `npm install` were run (the spec says not to). No package files changed.
- AC-5's 857 on main was taken from the spec and the test count in the diff, not from a re-run on main.
- Conditional instruction "If the patch does not apply, stop and write a record": the patch applied (AC-1 patch-ids match), so no record was needed; there is no `.koba/log/` folder.
- No conflicts with the project's testing rules: no E2E or screenshot asked for, `render` is awaited, no timing dependence, and the spec names every existing test it changes (issue #174).

## Things for a human to check

The spec's `human_check`, on the iOS simulator (6.1", e.g. iPhone 14) with the chunk set on:

1. At the standard text size, before practice: one card holding 今日のひとこと目 and the date, the first words, the meaning, the example with 聞く, 「10問・約3分」 with 「10問で終わります」 beside it, and 練習する under it; the four tiles with pale grey discs and soft names, and この7日間, all above the tab bar.
2. After today's amount is done (end screen says 今日の分は終わり): 「できた！」 at the top of the same card, today's first words, meaning and example still there, no 「10問・約3分」, and a white outlined 「もう少し練習する」 in place of the orange 練習する; 聞く plays the example; 「もう少し練習する」 opens the card of the next pattern.
3. At accessibility-extra-extra-extra-large: 「10問・約3分」 and 「10問で終わります」 show whole (the second may wrap) and no larger than the title 今日のひとこと目; then set the text size back to large.
4. Whether what "Decisions for a human" leaves to the owner is acceptable (the words of the end condition, when the card counts as done, how the tiles step back).

## Follow-ups

- `src/App.test.tsx`, test "once today's amount is done, the same card says 「できた！」…" (spec 146, AC-2): also assert `lineHeight: 34` on `today-done`.
- `src/App.test.tsx`, test "the four tiles step back behind the hero…" (spec 146): first assert that each tile has at least one stroke, so the soft-icon check cannot pass with no strokes.
