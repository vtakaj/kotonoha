---
id: 102
title: Every text is in the system typeface, in two weights, and the bundled M PLUS Rounded 1c is removed
status: done                 # draft / approved / done (only a human can set approved)
work_item: work-items/102-system-font.md
irreversible: []
issues: [393]
human_check: [the owner builds the app (app.json and package.json change, so a new build is needed) and looks at home, practice and フレーズ集 on an iPhone and on an Android phone, in the system typeface]
---

## Purpose

#393: the rounded typeface M PLUS Rounded 1c makes English phrases and numbers look a little soft, and reads as childish for an app used at work. The owner chose the system typeface of each platform for every text, with the levels made by weight, size and colour, and asked that the font files and their settings go in the same change. The colours, sizes and layout do not change.

## Scope

- In scope: `src/theme.ts`, `src/textStyles.ts`, `src/ui.tsx`, `src/App.tsx`, `src/Challenge.tsx`, `src/ContinueIt.tsx`, `src/PhraseSets.tsx`, `src/Practice.tsx`, `src/SceneSay.tsx`, `src/SetContents.tsx`, `src/Settings.tsx`, the tests `src/App.test.tsx`, `src/Challenge.test.tsx`, `src/ContinueIt.test.tsx`, `src/Practice.test.tsx`, `src/SceneSay.test.tsx`, `src/theme.test.ts`, `src/appConfig.test.ts`, `src/lookHelpers.testutil.ts`, and `app.json`, `package.json`, `package-lock.json`, `design/kit.css`
- Out of scope: `docs/` (decision 003 and R-18 are changed in a separate PR the owner merges), the other mocks under `design/`, `e2e/`, every other file

## The change

The change is exactly what `work-items/102-system-font.patch` makes: apply it with `git apply work-items/102-system-font.patch` and change nothing else. In words:

1. **`src/theme.ts`**: `fonts` becomes `{ body: { fontWeight: '400' }, heavy: { fontWeight: '700' } } as const`, with no `fontFamily`, so every text is in the system typeface (iOS: SF Pro, with Hiragino Sans for Japanese; Android: Roboto, with Noto Sans CJK). The `Platform` import, now unused, goes.
2. **Every style** that had `fontFamily: fonts.body` or `fontFamily: fonts.heavy` has `...fonts.body` or `...fonts.heavy` in its place (115 places in `src`, styles and tests). The comment of `src/textStyles.ts` says the weight comes from `fonts`.
3. **Tests that read the face** read the weight: where a test checked `fontFamily` against `fonts.body` / `fonts.heavy` and `fontWeight` to be undefined, it now checks `fontWeight` against `fonts.body.fontWeight` / `fonts.heavy.fontWeight` and `fontFamily` to be undefined (`expectEveryTextThemed` and `expectText` in `src/lookHelpers.testutil.ts`, and lines of `src/App.test.tsx` and `src/Practice.test.tsx`).
4. **`src/theme.test.ts`**: the test "two typefaces" and its helper `fontsOn` give way to one test, "the system typeface in two weights, with no font file".
5. **`app.json`**: the `expo-font` plugin entry with the two `.ttf` files goes. **`package.json` / `package-lock.json`**: the dependency `@expo-google-fonts/m-plus-rounded-1c` goes. `expo-font` itself stays.
6. **`src/appConfig.test.ts`**: the test "the font package is M PLUS Rounded 1c and not Zen Maru Gothic" becomes "no font is bundled: no font package and no expo-font plugin"; the expected plugin list and the launch-screen test no longer name `expo-font`.
7. **`design/kit.css`**: the two `@font-face` rules go; the body is in `-apple-system, 'Hiragino Sans', system-ui, sans-serif` at 400, and the weights 800 / 500 become 700 / 400.

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/102-system-font.patch` succeeds on the branch (the patch is applied in full) |
| AC-2 | No font file, package or name is left | `git grep -n -i -e "m-plus-rounded" -e "MPLUSRounded" -e "RoundedMplus" -e "'Rounded'" -- src app.json package.json package-lock.json design/kit.css ':!*.test.ts' ':!*.test.tsx'` prints nothing (the test of change 6 names `m-plus-rounded` to check it is absent) |
| AC-3 | No text sets a typeface | `git grep -n "fontFamily:" -- src` prints nothing |
| AC-4 | The two faces are the system typeface in two weights | `src/theme.test.ts` › "the system typeface in two weights, with no font file" passes |
| AC-5 | The test of every text catches a text that sets its own typeface | In the working tree, change the first `...fonts.heavy` of `src/ui.tsx` to `...fonts.heavy, fontFamily: 'System'` (the weight stays) and run `npx jest src/App.test.tsx -t "every text has a palette colour and the typeface"`; record in `.koba/evidence/102/` the Jest output, which must show the test failing at an `expect(...fontFamily).toBeUndefined()` line of `src/lookHelpers.testutil.ts`, with `Received: "System"`; revert |
| AC-6 | The app config bundles no font | `src/appConfig.test.ts` › "app.json" › "no font is bundled: no font package and no expo-font plugin" passes |
| AC-7 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` prints only the files listed in Scope, `specs/102-system-font.md`, `work-items/102-system-font.md`, `work-items/102-system-font.patch`, and files under `.koba/evidence/102/` |
| AC-8 | The checks pass, with the same number of tests | `.koba/verify.sh` passes; the `Tests:` line of `npx jest` shows the same total as on `git merge-base origin/main HEAD` (one test of `src/theme.test.ts` is replaced by one) |

Existing tests that change:

- `src/theme.test.ts` › "two typefaces": replaced by "the system typeface in two weights, with no font file" (change 4).
- `src/appConfig.test.ts` › "app.json" › "the font package is M PLUS Rounded 1c and not Zen Maru Gothic": replaced by "no font is bundled: no font package and no expo-font plugin"; "the launch screen is the leaf on the ground colour" and "the release signing plugin is the last plugin and the others are unchanged" no longer name `expo-font` (change 6).
- These tests change only in that an expected style with `fontFamily: fonts.body` / `fontFamily: fonts.heavy` now has `...fonts.body` / `...fonts.heavy` (change 2), or a check of the face reads the weight (change 3); no expected colour, size or layout changes:
  - `src/App.test.tsx` › "the times said, as a number"
  - `src/App.test.tsx` › "the settings screen"
  - `src/App.test.tsx` › "the look of the choices"
  - `src/App.test.tsx` › "the phrase sets screen › the tag row"
  - `src/App.test.tsx` › "the phrase sets screen › the sets in the app"
  - `src/App.test.tsx` › "the phrase sets screen › the contents of a set of the app"
  - `src/App.test.tsx` › "the phrase sets screen › the switches look themed"
  - `src/App.test.tsx` › "the phrase sets screen › making a set"
  - `src/App.test.tsx` › "the phrase sets screen › editing a set"
  - `src/App.test.tsx` › "the look of the dashboard"
  - `src/App.test.tsx` › "the look of today's card"
  - `src/App.test.tsx` › "the look of the row"
  - `src/App.test.tsx` › "the look of the entry"
  - `src/App.test.tsx` › "the look of the scenes"
  - `src/App.test.tsx` › "the look of 復習する"
  - `src/App.test.tsx` › "the answers in the list › a tap shows the answer of that card only, and a second tap hides it"
  - `src/App.test.tsx` › "the footer and the calendar › the カレンダー tab opens the calendar, and ホーム brings home back"
  - `src/App.test.tsx` › "the footer and the calendar › the calendar shows what moved off home, in order, and only the days and the months can be pressed"
  - `src/App.test.tsx` › "the footer and the calendar › the 型の練習 chip comes first in the scenes, and starts pattern practice"
  - `src/App.test.tsx` › "the month view of the calendar › the month: its title, the weekdays, the days filled by tries, today framed, the key and the total"
  - `src/App.test.tsx` › "the month view of the calendar › today is chosen when the calendar opens, and its list shows the phrases said, each once, the last said first"
  - `src/App.test.tsx` › "the month view of the calendar › pressing a day chooses it and shows its list; a day with nothing said says so"
  - `src/App.test.tsx` › "the leaf criteria and the rules sheet › each count has its criterion in one soft line under it, and nothing else is added"
  - `src/App.test.tsx` › "the leaf criteria and the rules sheet › the ？ is a small button with a 2-point border at the top right of the leaves panel, with a hit area of 44"
  - `src/App.test.tsx` › "the leaf criteria and the rules sheet › the ？ opens the sheet 葉の色の決まり over home, with the three rules, the order of 練習する and 閉じる"
  - `src/App.test.tsx` › "what can be tapped is raised, what is only shown is flat › on home, the small things that can be tapped have a 2-point border and no edge below: the chips, 復習する and ？"
  - `src/App.test.tsx` › "home is simpler › today's phrase is heavy 36 with line height 42, and the last-said phrase heavy 20 with line height 26 on one line"
  - `src/App.test.tsx` › "home is simpler › there are no lines above 練習する; the button says how many questions, in the look of its label"
  - `src/App.test.tsx` › "続きを言う › the look of the card: the shape of 3秒で言える？ in its own colour, ending in a ▶ mark, and one flat look"
  - `src/App.test.tsx` › "場面で言う › the look of the button: the look of 復習する on the heading line, a place to press of 44, and one flat look"
  - `src/Challenge.test.tsx` › "the look of the challenge"
  - `src/ContinueIt.test.tsx` › "the look: what is tapped has a face and the border, the opening and the examples are only shown"
  - `src/Practice.test.tsx` › "the looks of the three kinds of word"
  - `src/Practice.test.tsx` › "the buttons after a failed save are large enough to press"
  - `src/Practice.test.tsx` › "the pattern card comes first"
  - `src/Practice.test.tsx` › "a phrase said four times waits three seconds, and says so while waiting"
  - `src/SceneSay.test.tsx` › "the scene mark: an existing icon where one fits, else a dot, in a ring of the scene's colour"
  - `src/SceneSay.test.tsx` › "the look: what is tapped has a face and the border, the scene, the question and the examples are only shown"
- The helpers `expectEveryTextThemed` and `expectText` of `src/lookHelpers.testutil.ts` (change 3); every test that calls them is otherwise unchanged.

(A prototype on origin/main ceed0eb was made before writing this spec: with the patch, `npx tsc --noEmit` and `npx oxlint --deny-warnings src` print no error and `npx jest` passes 658 tests, the same number as on origin/main. Home and practice were looked at on the iOS simulator: every text is in SF Pro / Hiragino Sans and home still fits on one screen.)

## Decisions for a human

- **Two weights, 400 and 700.** Regular for body text and Bold for what was ExtraBold (800); the system Bold reads as strong enough, and 800 in the system typeface looks heavier than the rounded font did.
- **No `fontFamily` at all,** so each platform uses its own typeface, as other apps do (#393). Sizes and line heights are kept; the simulator showed no text that no longer fits. If something looks off on a real phone, sizes are changed in a later spec.
- **`expo-font` stays** in `package.json`: it is a part of Expo, and removing it is not needed to remove the font.
- **The change is given as a patch,** the exact text that passed in the prototype.
