# Evidence: spec 147 この7日間 grows with seven small bars, and a quiet 今週○日

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (risk in result.json: human_review false, no reasons)
- koba version: v0.11.0-11-g958ce9d
- Date and time: 2026-12-26T12:34:13Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | I ran `git apply --check -R work-items/147-week-grows.patch` and compared patch-ids. | met | The reverse check succeeds. `git diff origin/main...HEAD -- src \| git patch-id --stable` gives `5b4f9ced5d12a725cd3687736a27efaf4462ad3c`. The patch file gives the same id, and it is the id the spec names. |
| AC-2 | The 6 new tests pass | I read `ac2.txt` and `ac2-full.txt`, then ran `npx jest -t "spec 147"` again myself. | met | `ac2.txt`: `Tests: 893 skipped, 6 passed, 899 total`, with no `●` line. My run gives the same result. The spec adds 6 tests, so the count of 6 agrees. |
| AC-3 | The new tests fail without the change, and are named | I read `ac3.txt`, then checked the working tree for `.bak/` and leftover changes. | met | `ac3.txt`: `Tests: 6 failed, 893 skipped, 899 total`. All 6 new test names appear, each on its own line, under their describe paths. The restore line shows the AC-1 patch-id. `.bak/` does not exist. `git status` shows only the untracked `.koba/evidence/147/`; the evidence is not committed yet, and the criterion allows for that. |
| AC-4 | Only the files in Scope change | I ran `git diff --name-only origin/main...HEAD`. | met | It lists only `src/App.tsx`, `src/App.test.tsx`, `src/studyTime.ts` and `src/studyTime.test.ts`. All four are in Scope. The merge-base is `origin/main` (`ae71439`). |
| AC-5 | The checks pass, with 6 tests more than main | I read `verify.log` and `result.json`, and counted the tests added and removed in the diff. | met | `verify.log`: lint, type check and unit tests all pass, with `Tests: 899 passed, 899 total`. `result.json` has `ok: true` and `exit_code 0` at HEAD `768eb0a`. The evidence has no run on `origin/main`. But `origin/main` differs from `18af467` only in the spec and work-item files, and the diff adds 6 `test(` and removes none. That makes 893 on main, 6 fewer than 899. |

## Files touched

- Changed: `src/App.tsx`, `src/App.test.tsx`, `src/studyTime.ts`, `src/studyTime.test.ts`
- Changes not in the spec: no. The `src` diff is identical to the patch: the patch-ids match.
- Changes to tests or verification settings: tests yes, as the spec lists: 6 tests added and exactly the 6 existing tests the spec names changed, each in the way the spec describes (for example the footer test's check went from `/今週/` to `/今週 ?\+/`). Nothing changed in `.koba/`, `package.json`, `tsconfig.json` or the lint settings.

## Screenshots

None. The project's rules keep E2E off the gate and the spec asks for no screenshot; what the screen shows is checked in unit tests.

## Verifier's findings

- Weak test: "この7日間 shows 7 bars …" asserts the row's `flexDirection`, `alignItems` and `height: 28`. It does not assert the `gap` of 6 from change 2, or `flex: 1` on each bar's slot (the "equal share of the width"). Heights, colours, `PILL` and order are all checked with exact values.
- Weak test: "今週○日 sits beside the title …" asserts `type.soft` and `fontSize: 13`. It does not assert the `lineHeight: 20` from change 3.
- Weak test: "今週○日 stops at MAX_FONT_SCALE …" compares to the literal `1.4`, not the `MAX_FONT_SCALE` constant. Minor, because the title is checked against the same value.
- Conditional instruction "If the patch does not apply, stop and write a record instead of changing it": the patch-id match shows the patch applied unchanged, so the record branch was not needed; `.koba/log/` does not exist.
- Conditional instruction "Do not run `npm ci` or `npm install`": cannot be told from the evidence whether either was run. `package.json` and the lockfile are not in the diff.
- Conflicts with the project's testing rules: none. The rule from issue #174 (name every changed existing test) is followed.

## Things for a human to check

On the iOS simulator (an iPhone of 6.1", 390 x 844, for example iPhone 14) with the chunk set on and some practice on a few days of the last week:

1. At the standard text size, open home: この7日間 shows, under the title, seven small bars (oldest left, today right) whose heights follow each day's study time, a thin line on a day with no practice, and under them 勉強時間 and 口に出したフレーズ as before; beside the title a small soft 「今週○日」 with the number of days practised since Monday; all above the tab bar.
2. With VoiceOver on, move through この7日間: you hear the title, 「今週○日」 and the two figures, and nothing for the bars.
3. At accessibility-extra-extra-extra-large, scroll home: 「今週○日」 is whole beside or under the title and no larger than it, and the bars keep the same height. Then set the text size back to large.
4. Say whether what the spec's "Decisions for a human" leaves to the owner is acceptable: the look of the bars, 「今週○日」 hidden at 0, and the place of 「今週○日」.

jest lays nothing out, so this is the only check of the look; the evidence has no screenshot.

## Follow-ups

- `src/App.test.tsx`, the spec 147 bars test: also assert `gap: 6` on `week-bars` and `flex: 1` on each bar's slot, so the "equal share of the width, gap of 6" in spec 147 change 2 is covered.
- `src/App.test.tsx`, the spec 147 test "今週○日 sits beside the title…": also assert `lineHeight: 20` on `week-days`, and compare caps to `MAX_FONT_SCALE`, not the literal `1.4`.
