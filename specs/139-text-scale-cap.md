---
id: 139
title: Large text sizes — the text of what has a fixed size (buttons, tabs, the app name, titles, pills, chips, tiles, the cells of the calendar, the figures in half a panel) stops growing at MAX_FONT_SCALE (1.4); what is read grows on
status: approved              # draft / approved / done (only a human can set approved)
work_item: work-items/139-text-scale-cap.md
irreversible: []
issues: [508]
human_check: [on the iOS simulator (an iPhone of 6.1", 390 x 844, for example iPhone 14), with the chunk set on, the owner sets the text size (Settings > Accessibility > Display & Text Size > Larger Text, or `xcrun simctl ui <device> content_size <size>`) and reopens the app each time; (1) at the standard size (large) home, the calendar, フレーズ集 and practice look as before this spec; (2) at extra-extra-extra-large (the largest standard size) they also look as before this spec (the cap of 1.4 is over the scale of 1.353 of that size); (3) at accessibility-extra-extra-extra-large, on home, 練習する stays inside its button, the tab names ホーム, カレンダー and フレーズ集 are each on one line under their icons, Hitokotome is on one line beside the leaf, 今日のひとこと目 and its date are each on one line, the first words break between words only, the names of the four tiles and the scene chips are each on one line, and この7日間 shows its figures with their units; the meaning and the example of the card are large and home scrolls; (4) at the same size, on the calendar, 今日 0回練習 and 続けて 0日 are each a label and one line of figure and unit, the weekdays and the days stay in their cells, and the key is on two lines; on フレーズ集 the title and the filters are as at the standard size and the names of the sets are large; (5) the owner says whether what Decisions for a human leaves as it is (practice at the largest size, the names of the sets, the heading of the study on the calendar) is acceptable for now; the operator attaches screenshots of home, the calendar, フレーズ集 and practice at the three sizes in a comment on the pull request]
---

## Purpose

The UI/UX review of 2026-12-23 found that at the largest accessibility text size (`accessibility-extra-extra-extra-large`) home breaks (#508, middle weight): the label of the primary button runs off both sides, the tab names wrap into two lines, the app name wraps, and 今日のひとこと目 becomes a narrow column. No `Text` in `src` set `maxFontSizeMultiplier`, so the text of fixed-size controls grew without a limit.

This spec caps the text scale of what has a fixed size or stands on one line at one constant, `MAX_FONT_SCALE = 1.4`, and leaves what is read free. Home, the calendar, フレーズ集 and practice were looked at on the simulator at the same size, and the same kind of break there is in the same change.

Refs #508.

## Before this spec

Nothing. The patch is made on main f202cce (specs 133 to 138 merged).

## Scope

- In scope: `src/textStyles.ts`, `src/ui.tsx`, `src/App.tsx`, `src/Practice.tsx`, `src/PhraseSets.tsx`, `src/App.test.tsx`, `src/Practice.test.tsx`, `src/ui.test.tsx`
- Out of scope: every other file. The sizes, colours and words of every text; the layout of every screen; `src/Settings.tsx`, `src/About.tsx`, `src/SetContents.tsx`, `src/Challenge.tsx`, `src/ContinueIt.tsx`, `src/SceneSay.tsx` (they take the cap only through `Button`); a scroll view for practice; `e2e/`, `docs/` (also `docs/requirements*.md`). No new dependency

## The change

The change is exactly what `work-items/139-text-scale-cap.patch` makes: apply it with `git apply work-items/139-text-scale-cap.patch` and change nothing else. Do not run `npm ci` or `npm install`. If the patch does not apply, stop and write a record instead of changing it. In words:

1. **`src/textStyles.ts`**: a new constant `MAX_FONT_SCALE = 1.4`, the only place of the value. React Native scales text on iOS by 1.353 at extra-extra-extra-large, the largest standard size, and by 1.786 at accessibility-medium, the first accessibility size, up to 3.571 at accessibility-extra-extra-extra-large (`RCTAccessibilityManager.mm`). 1.4 leaves every standard size as it is.
2. **The texts that get `maxFontSizeMultiplier={MAX_FONT_SCALE}`**:

   | File | Text | Why |
   |---|---|---|
   | `src/ui.tsx` | the label and the lead of every `Button` (primary, secondary, outline), so on every screen | a pill of 56 (44); #508: 練習する ran off its button |
   | `src/App.tsx` | the tab names (ホーム, カレンダー, フレーズ集) | a tab of 44 under its icon; #508: they wrapped |
   | | the app name Hitokotome | one line beside the leaf and the gear; #508: it wrapped |
   | | the title of the calendar, the title of a screen opened over another (`BackTop`: フレーズを足す, まとめて足す, フレーズを直す, 意味を足す) | a row of 44 |
   | | the title 今日のひとこと目 and the date of the card | the head of the card; #508: a narrow column |
   | | the first words of the card (`today-first`, 36 pt) | on the simulator they cut a word in the middle (Ideal / ly,) at the largest size |
   | | the names of the tiles | a tile of 76 (one line since spec 135) |
   | | the heading 場面からえらぶ, the name and the count of every scene chip | the heading left ぶ alone on a line; a chip of 38 on one line |
   | | この7日間: its title, the labels, the numbers and the unit | a figure and its label in half the panel |
   | | the calendar: 今日 and 続けて with their numbers and units, the month, the weekdays, the numbers of the days (also of the future days and the chosen day), the key | half a panel; a row of 44; cells of 44; a label beside a swatch of 12 |
   | `src/Practice.tsx` | the pill at the top (今日 N / M, 残り N) | a pill in a row with やめる |
   | | 型 and the pattern of the chip, the labels 替えて言う・…, 続きを言う, 場面で言う | a pill on one line |
   | | the marks 言えた / 言えなかった of the end list | a pill beside a phrase |
   | `src/PhraseSets.tsx` | the title フレーズ集 | a row of 44 |
   | | the filters, the tags of a set, the tag choices and 新しいタグ of the sheet | a chip of 40; a small pill |

   Not capped (they grow with the text size as before): the meaning of the first words, the example and its lead たとえば, the row 「今日言えた」; the study of the calendar (its heading 勉強時間と口に出したフレーズ, the rows) and the phrases of the chosen day; the sentence, the answer, the pattern card and its heading, the prompts and the examples, the counts and the phrases of the end of practice; the names and sizes of the sets; the messages; every text of the screens out of scope except their buttons.
3. **Tests**: see the list below.

New tests (9):

- `src/App.test.tsx`, in the new group "text that keeps its place at large text sizes (spec 139)":
  - "on home, the app name, the title, date and first words of 今日のひとこと目, 練習する, the names of the tiles, the heading and the chips of the scenes, この7日間 and the tab names stop at MAX_FONT_SCALE (spec 139)"
  - "on home, the meaning of the first words, the example and the phrase said last grow with the text size, with no cap (spec 139)"
  - "on the calendar, the title, 今日 and 続けて, the month, the weekdays, the numbers of the days and the key stop at MAX_FONT_SCALE; the study and the phrases of the day do not (spec 139)"
  - "on フレーズ集, the title, the filters, the tags and つくる stop at MAX_FONT_SCALE, and so does the title of a screen opened over it; the names and sizes of the sets do not (spec 139)"
- `src/Practice.test.tsx`, in the new group "text that keeps its place at large text sizes (spec 139)":
  - "on practice, the pill at the top, やめる, the chip of the pattern and the label of 替えて言う stop at MAX_FONT_SCALE; the sentence and the answer do not (spec 139)"
  - "without an amount for today the pill 残り stops at MAX_FONT_SCALE too; the pattern card and its heading do not (spec 139)"
  - "on a step of 続きを言う or 場面で言う the label stops at MAX_FONT_SCALE, and the prompt and the examples do not; on the end, the marks of the phrases stop and the phrases do not (spec 139)"
- `src/ui.test.tsx`, in the new group "text that keeps its place at large text sizes (spec 139)":
  - "MAX_FONT_SCALE leaves every standard text size of iOS as it is and stops before the accessibility sizes (spec 139)"
  - "the label and the lead of every kind of button stop at MAX_FONT_SCALE, so they stay inside the pill (spec 139)"

Changed existing tests: none. Removed existing tests: none. Renamed: none. No existing test reads `maxFontSizeMultiplier`, and the sizes and styles of the texts do not change.

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/139-text-scale-cap.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src \| git patch-id --stable` prints the same id as `git patch-id --stable < work-items/139-text-scale-cap.patch` (`502f95bd7f38155fa61aab9b587086ca5aed072f` when this spec was written) |
| AC-2 | The new tests pass | `npx jest -t "spec 139"` exits 0 with 9 tests passed; record its `Tests:` line in `.koba/evidence/139/ac2.txt` |
| AC-3 | The new tests fail without the change | Save copies with `mkdir -p .bak/s139` and `command cp -f src/<f> .bak/s139/<f>.orig` for each of `App.tsx`, `Practice.tsx`, `PhraseSets.tsx`, `ui.tsx` and `textStyles.ts`, set `B="$(git merge-base origin/main HEAD)"` and run `git show "$B":src/<f> > src/<f>` for the same five, then `npx jest -t "spec 139"`; record the output in `.koba/evidence/139/ac3.txt`; it must show 8 tests failed and 1 passed: the one that passes is "on home, the meaning of the first words, the example and the phrase said last grow with the text size, with no cap (spec 139)", which checks texts that stay without a cap. Then put the copies back with `command cp -f .bak/s139/<f>.orig src/<f>` for the five; `git diff "$B" -- src \| git patch-id --stable` must print the id of AC-1 again; record that line in `ac3.txt` too. Then remove the copies with `command rm .bak/s139/*.orig && rmdir .bak/s139 .bak`; `git status --short -- . ':!.koba'` must print nothing (after the evidence is committed); `.bak/` is never committed |
| AC-4 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` prints only the files in Scope, `specs/139-text-scale-cap.md`, `work-items/139-text-scale-cap.md`, `work-items/139-text-scale-cap.patch`, and files under `.koba/evidence/139/` |
| AC-5 | The checks pass, and no test is changed or removed | `.koba/verify.sh` passes, and its `Tests:` line counts 9 tests more than the same run on `origin/main` (835 against 826 on main f202cce when this spec was written: 9 added, none changed, removed or renamed) |

(A prototype was made on main f202cce: lint, the type check and `npx jest` pass, 835 tests against 826; with the five source files put back to main, 8 of the 9 "(spec 139)" tests fail and the one above passes. It was built in Release and looked at on the simulator (iPhone 14, 390 x 844) at large, extra-extra-extra-large and accessibility-extra-extra-extra-large: home, the calendar, フレーズ集 and practice, see Decisions for a human.)

## Decisions for a human

- **The value 1.4.** The issue asked for "the scale of the largest standard size". iOS uses 1.353 there; 1.4 is just over it, so nothing changes at the standard sizes and the capped texts stop before the first accessibility size (1.786). A lower cap (1.353, or 1.3 as Android's largest standard size) would also change extra-extra-extra-large; a higher one (up to about 1.6) lets them grow a little into the accessibility sizes. One constant, so the owner can move it alone.
- **What jest can and cannot show.** jest lays nothing out: the tests check which texts carry the cap and which do not. Whether a text fits is seen only on a device: the human check.
- **The first words, この7日間 and the figures of the calendar are capped, though they are not controls.** On the simulator at the largest size, before they were capped, the first words (36 pt × 3.571, about 128 pt) cut "Ideally," into "Ideal / ly,", and 今日 0回練習 / 続けて 0日 broke into lines of two characters in their half panels. They are short, already large or tied to half a panel; the cap keeps them whole (assistant's choice). The cost: at the largest size the meaning under the first words (18 pt, not capped, about 64 pt) is drawn larger than the first words (36 pt × 1.4, about 50 pt). If the owner wants the first words to grow with the body, the cap of `today-first` alone comes off and they will break inside words again.
- **The heading 場面からえらぶ and the key of the calendar are capped** (assistant's choice): the heading left ぶ alone on a second line (the break spec 135 removed from the tiles), and the key took five lines beside swatches of 12. The other headings (勉強時間と口に出したフレーズ on the calendar, the headings of practice and its end) are left free.
- **How home is cut at large sizes** (spec 136, Decisions for a human, "Larger text sizes"). At extra-extra-extra-large nothing changes: この7日間 is still cut by the tab bar under its title, as spec 136 recorded (the cap is over 1.353). At accessibility-extra-extra-extra-large the header, the tab bar, 練習する, the tiles, the chips and この7日間 keep their size at 1.4 and hold; what makes home long is now only the body of the card (the meaning and the example, not capped). Home scrolls; at the top it shows the header, the head of the card, the first words on two lines, the meaning and the start of the example, and the end of the scroll shows 練習する, the tiles, the scenes and この7日間 whole above the tab bar. Before this spec the first words alone filled the screen and the tab names wrapped. Spec 136's ways (a) to (c) to make the cut look intended are still open; this spec does not take them.
- **Left as it is, for the owner to decide** (seen on the simulator at accessibility-extra-extra-extra-large):
  - **Practice**: the Japanese sentence (not capped) is so large that it pushes the pill at the top and やめる off the top of the screen; the screen does not scroll, so やめる cannot be reached. 答えを見る at the bottom is still there. This is not a matter of a cap on a control: it needs a scroll view for the middle of practice or a cap on the sentence, a later spec.
  - **フレーズ集**: the names and sizes of the sets (not capped) wrap into lines of three or four characters (30フレ / ーズ); the switch and the chevron stay. The filters hold.
  - **The calendar**: the heading of the study (勉強時間と口に出したフレーズ, not capped) is very large.
  - **この7日間 at 1.4**: the label 口に出したフレーズ leaves ズ alone on a second line in its half; this is the same at extra-extra-extra-large (1.353), so it is not new.
- **The screens out of scope** (settings, このアプリについて, the contents of a set, 3秒で言える？, 続きを言う, 場面で言う) take the cap through their buttons only. Their titles in a row of 44 and their pills have the same kind of risk; they were not looked at and are left to a later spec (assistant's choice: the issue named home, practice, the calendar and the phrase sets).
- **The tests write the cap out as 1.4.** If they compared with the imported `MAX_FONT_SCALE`, a missing constant would be `undefined` on both sides and the tests would pass without the change. The ui test checks the constant itself against the iOS scales.
