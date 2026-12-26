# Evidence: spec 148 warm colours — off-white ground, deep green accent, pale green, a quiet gold mark

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (risk in result.json)
- koba version: v0.11.0-15-g7e33bfd
- Date and time: 2026-12-26T12:55:00Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/148-warm-colours.patch` succeeds; the patch-id of `git diff origin/main...HEAD -- src` equals the patch-id of the patch file | met | Both print `553c4879b0e4ad59c6d6701d18ad3af307fe4919`. origin/main is 8b7c49b (spec 147 merged) and the patch still applied unchanged |
| AC-2 | The new tests pass | `ac2.txt` is the single line `Tests: 899 skipped, 5 passed, 904 total`, no `●` line; full suite re-run passes 904 | met | `ac2.txt`, `ac2-full.txt` |
| AC-3 | The new tests fail without the change, and the evidence names them | `ac3.txt` shows `4 failed, 899 skipped, 1 passed`, names each of the 4 non-guard tests on its own line (twice, from Jest's two report sections), not the guard; patch-id `553c48…` appended after the restore. Failures are for the right reasons (ground check false, `onAccent`/`gold` undefined, 練習する label `#1D1B2E`). `.bak/` absent, `git status --short -- . ':!.koba'` empty | met | `ac3.txt`, `ac3-full.txt` |
| AC-4 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` lists the 12 files under `src/`, all in Scope (spec, work item and patch are already on main via PR #630) | met | git output |
| AC-5 | The checks pass | `verify.log`: lint, type check, unit tests pass with 904 tests; `ac5-main.txt`: 899 on origin/main, so exactly 5 more; verifier's own re-run of `.koba/verify.sh` also 904 passed | met | `verify.log`, `ac5-main.txt` |

## Files touched

- Changed: `src/theme.ts`, `src/ui.tsx`, `src/App.tsx`, `src/PhraseSets.tsx`, `src/Settings.tsx`, `src/theme.test.ts`, `src/App.test.tsx`, `src/ui.test.tsx`, `src/Practice.test.tsx`, `src/Leaf.test.tsx`, `src/appConfig.test.ts`, `src/lookHelpers.testutil.ts`
- Changes not in the spec: no (the diff is exactly the patch, same patch-id)
- Changes to tests or verification settings: yes — the 21 existing tests the spec lists move their expected values to the new roles (`onAccent`, `leafPale`, new hex values); none loosened, skipped or made conditional. `appConfig.test.ts` drops the two checks tying the launch screen and icon colours to the palette and keeps the literal values, as the spec decides. `.koba/`, `package.json` and lint settings unchanged

## Screenshots

None (E2E is off the gate; no criterion asks for a screenshot).

## Verifier's findings

- Weak test: "the gold is never a colour of text" (`src/theme.test.ts`) searches the source for `/color: palette\.gold\b/`; it would miss `color:palette.gold` without a space, the colour passed through a variable or style composition, and `tintColor`. Its positive half only checks that `backgroundColor: palette.gold` appears somewhere under `src`.
- Weak test: the new App.test test does not check the gap of 6 between 「できた！」 and the gold bar (`todayDoneHead: { gap: 6 }` is never asserted); it checks the bar's style, its order in the tree and that it is not accessible.
- The first new theme test checks the kind of colour (channel order, luminance ranges), not the values; acceptable because "the all-season palette" pins the exact hex values.
- The contrast test pins only 3 of the listed ratios (8.06, 5.98, 5.99) and checks the other pairs as ≥4.5, which is what the criterion requires.
- Conditional instruction "If the patch does not apply, stop and write a record": the patch applied (AC-1), so no record was needed; `.koba/log/` does not exist.
- "Do not run `npm ci` or `npm install`": cannot be checked directly; `package.json` and the lock file are unchanged.
- No conflicts with the project's testing rules (no E2E or screenshot asked; every changed existing test named in the spec; `await render`, fake time via `setNow`, no double press through `fireEvent`).

## Things for a human to check

- On the iOS simulator (an iPhone of 6.1", 390 x 844, for example iPhone 14) with the chunk set on, at the standard text size:
  1. Home: a warm off-white ground, the white card of 今日のひとこと目 with the pattern words in a deep teal, and 練習する in deep green with a white label and icon inside its black 2-point border; この7日間 on a warm grey-beige panel.
  2. Practice: 答えを見る and 言えた in the same deep green with white labels, and the progress bar in deep green.
  3. After practising until today's amount is done, home shows a short gold bar under 「できた！」.
  4. 型をえらぶ shows すべて chosen in pale green with dark text and a chosen scene in its own soft colour; the settings show the chosen choices of 答えが出るまでの時間 and 判定するところ in pale green; the phrase collections show a chosen tag in pale green.
  5. The calendar tells apart the days of 0, 1〜4, 5〜9 and 10回〜, and today's deep green frame.
  6. Whether the spec's "Decisions for a human" are acceptable: the hex values, the black border kept on the deep green, pale green for chosen chips, the teal of the pattern words, where the gold is used, the icon and launch screen left for later.
- The counts in AC-5's note are out of date: the spec says 898 against 893; the run gives 904 against 899 because spec 147 merged first and added 6 tests. The criterion ("5 tests more") is met.

## Follow-ups

- `src/App.test.tsx`, the spec 148 home test: add a check that the view holding 「できた！」 and `today-done-mark` has `gap: 6`, as change 4 of spec 148 says.
- `src/theme.test.ts`, "the gold is never a colour of text": make the search catch more than `color: palette.gold` with exactly one space (for example any `[cC]olor\s*:\s*palette\.gold`), or check the resolved styles instead of the source text.
