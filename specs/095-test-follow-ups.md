---
id: 095
title: The tests of specs 092 and 093 check what they meant to, and the e2e flows match the new label of 練習する
status: approved             # draft / approved / done (only a human can set approved)
work_item: work-items/095-test-follow-ups.md
irreversible: []
issues: [395, 409]
human_check: [the owner runs `npm run e2e:ios` and sees the flows that tap 練習する pass (attempts, hint, listen, look, practice, and the checks in default-set, paste, register)]
---

## Purpose

The verifier of spec 092 (#395) and that of spec 093 (#409) each left a few points about tests that pass too easily or say the wrong thing, one whitespace slip, and flows that no longer find the button. This spec closes them. Nothing the user sees changes.

## Scope

- In scope: `src/App.test.tsx`, `src/lookHelpers.testutil.ts`, `e2e/*.yaml` (the 練習する line only), `src/theme.ts` (one space), `src/App.tsx` (two style lines, see change 7)
- Out of scope: every other file under `src/`; `docs/`; `design/`; the palette; sizes, texts and behaviour

## The changes

1. **`src/App.test.tsx`, "home is simpler" › "there are no lines above 練習する; the button says how many questions, in the look of its label"**: before the order is compared, `order.indexOf('#icon-play', from)` is asserted to be at least 0, so that a button with no ▶ fails the test (without it, -1 passes the comparison).
2. **"home is simpler" › "the count is the questions 練習する gives: PRACTICE_SIZE at most, fewer when fewer phrases are on"**: the enabled check becomes `expect(button).toBeEnabled()`, which fails for a disabled button and does not depend on `accessibilityState` being set.
3. **"what 練習する practises"**: the test "the order line follows the selection of 練習する" is renamed "練習する gives the groups in order: new, missed, one try, due, then not due yet" (it checks the order of the questions; there is no order line on home since spec 092). The test of the same old name in "the leaf criteria and the rules sheet" is not changed.
4. **`e2e/*.yaml`**: where a flow taps or asserts the home button, the matcher `'練習する'` becomes `'[0-9]+問.*練習する'` (the button reads 「10問 練習する」). It is not `'.*練習する'`, which would also match the chip labelled 「すべての型を練習する」. Files: attempts, default-set, hint, listen, look (three lines), paste, practice, register. No other line of the flows changes.
5. **Tests that assert a border where `TAPPABLE` applies** (directly, or through `CARD` and `SMALL`, which spread it, or the dashed 新しいタグ button, which has the same colour) assert `palette.text` instead of `palette.line`, so that they do not depend on the two being equal: see the list below.
6. **`src/lookHelpers.testutil.ts`, `expectButton`**: `minHeight` is checked for equality (56, 56, 44), as spec 093 AC-4 says, instead of "at least".
7. **`src/theme.ts`**: `const STICKERS =[` becomes `const STICKERS = [`. **`src/App.tsx`**: `challengeMark` and `tabs.pillOn` write `...TAPPABLE` instead of `borderWidth: 2, borderColor: palette.line`. Both are the same 2-point border in the same colour (`line` equals `text`), so nothing visible changes. The mark of 3秒で言える？ sits inside a card that is tapped, and `pillOn` is the shown tab; in both the border is the tappable look and not a decoration, so spec 093's rule is kept and the AC-11 grep now sees them. Dropping the border would change the look and is not done here.

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | Change 1 is in the test, and the test fails when the button has no ▶ | `src/App.test.tsx`, "home is simpler": "there are no lines above 練習する; the button says how many questions, in the look of its label" passes. Then remove `icon="play"` from the 練習する `Button` in `App.tsx` in the working tree, run the test, record in `.koba/evidence/095/` the Jest output, which must show the failure at the assertion of change 1, and revert |
| AC-2 | Change 2 is in the test, and the test fails when the button is disabled | "home is simpler": "the count is the questions 練習する gives: PRACTICE_SIZE at most, fewer when fewer phrases are on" passes. `git grep -n "toBeEnabled()" -- src/App.test.tsx` prints a line inside that test, and `git grep -n "accessibilityState?.disabled" -- src/App.test.tsx` prints no line inside it. Then pass `disabled` to that `Button` in the working tree, run the test, record in `.koba/evidence/095/` the Jest output, which must show the failure at the `expect(button).toBeEnabled()` line, and revert |
| AC-3 | The renamed test exists once and the old name remains once | `git grep -c "the order line follows the selection of 練習する" -- src/App.test.tsx` prints 1 (in "the leaf criteria and the rules sheet"); `git grep -n "練習する gives the groups in order" -- src/App.test.tsx` prints one line, inside "what 練習する practises"; the test passes |
| AC-4 | The e2e matchers are changed | `git grep -n "'練習する'" -- e2e` prints nothing; `git grep -c "\[0-9\]+問\.\*練習する" -- e2e` prints 1 for attempts, default-set, hint, listen, paste, practice and register, and 3 for look; `git diff -U0 origin/main...HEAD -- e2e` shows only those lines changed |
| AC-5 | The tests listed below assert `palette.text` where `TAPPABLE` applies, so they do not depend on `line` and `text` being equal | The tests pass. Then change `line` in the palette of `src/theme.ts` to `'#FF0000'` in the working tree (`text` and `TAPPABLE` stay as they are), run `npx jest src/App.test.tsx`, record in `.koba/evidence/095/` the Jest output, which must show every test in the list below passing, and any test that fails failing only on the switch track (`set-switch-track-…`, which keeps `palette.line`; see Decisions), and revert |
| AC-6 | `expectButton` checks equality | `git grep -n "toBeGreaterThanOrEqual(spec.minHeight)" -- src/lookHelpers.testutil.ts` prints nothing; the callers pass. Then set `minHeight` of `button` in `src/ui.tsx` to 57 and its `borderRadius` to 29 in the working tree (so that only the height check can fail), run `npx jest src/App.test.tsx -t "buttons of the top, registration and paste screens"`, record in `.koba/evidence/095/` the Jest output, which must show the failure at the `minHeight` equality check (expected 56, received 57), and revert |
| AC-7 | The whitespace and the two style lines | `git grep -n "STICKERS =\[" -- src` prints nothing; `git grep -n "borderWidth: 2, borderColor: palette.line" -- src/App.tsx` prints exactly one line, that of `challengeIcon`; `challengeMark` and `pillOn` spread `...TAPPABLE`; `git diff -U0 origin/main...HEAD -- src/App.tsx src/theme.ts` shows only those three lines |
| AC-8 | Existing tests change only as listed below; every other test passes unchanged | `git diff -U0 origin/main...HEAD -- ':(glob)src/**/*.test.ts*' src/lookHelpers.testutil.ts` has hunks only in the tests and the helper named below |
| AC-9 | Nothing else changes | `git diff --name-only origin/main...HEAD` prints only `src/App.test.tsx`, `src/lookHelpers.testutil.ts`, `src/theme.ts`, `src/App.tsx`, the eight files `e2e/{attempts,default-set,hint,listen,look,paste,practice,register}.yaml`, `specs/095-test-follow-ups.md`, `work-items/095-test-follow-ups.md`, and files under `.koba/evidence/095/` |
| AC-10 | The checks pass | `.koba/verify.sh` passes |

Existing tests that change (only the value or name below; nothing they check about behaviour changes), all in `src/App.test.tsx` unless named:

- "home is simpler" › "there are no lines above 練習する; the button says how many questions, in the look of its label": one assertion added (change 1)
- "home is simpler" › "the count is the questions 練習する gives: PRACTICE_SIZE at most, fewer when fewer phrases are on": the enabled check (change 2)
- "what 練習する practises" › "the order line follows the selection of 練習する": renamed (change 3)
- "buttons of the top, registration and paste screens": 外す has border `text` (was `line`)
- "the look of the choices": the choices not chosen have border `text` (was `line`)
- "the look of today's card": `todayCard` (`...CARD`) has border `text`
- "the look of the entry": the entry of 3秒で言える？ (`...CARD`) has border `text`
- "the look of the scenes": the scene chips (`...SMALL`) have border `text`
- "the 型の練習 chip comes first in the scenes, and starts pattern practice": the chip has border `text`
- "the phrase sets screen" › "making a set": the dashed 新しいタグ button (`new-tag-add`) has border `text`
- "the phrase sets screen", helper `expectChip` (used by › "the tag row" and › "narrowing by a tag"): the chip that is off has border `text`
- "the phrase sets screen", helper `expectChoice` (used by › "making a set" and › "editing a set"): the chip that is off has border `text`
- "the leaf criteria and the rules sheet" › "the ？ is a small button with a 2-point border at the top right of the leaves panel, with a hit area of 44": the ？ has border `text`
- "what can be tapped is raised, what is only shown is flat" › "on home, the entries are cards that can be tapped: 今日のひとこと目 with a big ▶ of 60, and 3秒で言える？ ending in a ▶ mark": `challenge-entry-mark` has border `text`
- "the footer and the calendar", helper `expectTabShown`: the tab that is shown has border `text`. Its body is the only change; the tests that call it, unchanged themselves, are:
  - "the footer has ホーム, カレンダー and フレーズ集, with ホーム shown"
  - "the カレンダー tab opens the calendar, and ホーム brings home back"
  - "フレーズ集 opens the phrase sets from the calendar too, and the カレンダー tab comes back to the calendar"
  - "the phrase sets show the footer at their foot, with フレーズ集 shown, and no back arrow"
  - "from the phrase sets, ホーム and カレンダー go straight there"
  - "moving between the three tabs always shows the footer and the tab of the place"
  - "pressing フレーズ集 on the phrase sets leaves them as they are"
  - "the contents of a set have no footer, and their back arrow comes back to the phrase sets with the footer"
  - "the Android back on the phrase sets goes to home, whichever tab they were opened from"
  - "the Android back on the calendar goes to home, and on home is left to the system"
- `src/lookHelpers.testutil.ts`: `expectButton` (change 6); every caller passes unchanged

(A prototype on origin/main was tried before writing this spec: all 587 tests pass, and typecheck and lint pass. Each of the checks in AC-1, AC-2, AC-5 and AC-6 was seen to fail with the change described there. The e2e flows were not run.)

## Decisions for a human

- The e2e matcher is `'[0-9]+問.*練習する'` and not `'.*練習する'` as the issue suggests, because the second would also match the chip 「すべての型を練習する」 on home. If the owner sees a flow fail on the simulator because of how the label is read, the matcher is the first place to look.
- The switch track of each set (`track` in `src/PhraseSets.tsx`) writes `borderColor: palette.line`, and "one flat look on every screen" counts it as tappable only because `line` equals `text`. `PhraseSets.tsx` is out of scope here, and spec 094 does not change the track either; a later spec can move it to `text`.
- `challengeIcon` (the small bar on 3秒で言える？) also writes `borderWidth: 2, borderColor: palette.line` by hand. The issue does not name it, so it is left as it is; a later spec can move it to `TAPPABLE` or drop it.
