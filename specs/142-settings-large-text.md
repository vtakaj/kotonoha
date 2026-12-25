---
id: 142
title: Large text sizes — on the settings, the labels of the choices (3秒 to 9秒, 文ぜんぶ / ひと言目だけ) stop at MAX_FONT_SCALE and their pills grow with them, the title and the controls of 毎日の通知 are capped as in spec 139, and 1日1回 wraps whole
status: done                  # draft / approved / done (only a human can set approved)
work_item: work-items/142-settings-large-text.md
irreversible: []
issues: [586, 590, 585]
human_check: [on the iOS simulator (an iPhone of 6.1", 390 x 844, for example iPhone 14), the owner sets the text size (Settings > Accessibility > Display & Text Size > Larger Text, or `xcrun simctl ui <device> content_size <size>`) and reopens the app each time, then opens the settings with the gear; (1) at the standard size (large) the settings look as before this spec: 設定, the four pills 3秒 to 9秒 and the two pills 文ぜんぶ / ひと言目だけ of the same height as before, 今日のひとこと目を、1日1回 on one line beside the switch (the space after 、 is narrower, see Decisions for a human), − 8:00 ＋ and このアプリについて as before; (2) at extra-extra-extra-large (the largest standard size) the label of 毎日の通知 reads 今日のひとこと目を、 and then 1日1回 whole on the next line, with no 回 alone on a line, and the rest looks as before this spec; (3) at accessibility-extra-extra-extra-large, 設定 is on one line in the row of the back arrow, every label of the six pills is whole and readable inside its pill (none is cut at the top or the bottom), − and ＋ stay inside their circles, 8:00 is on one line between them, and このアプリについて is inside its row; the headings and the notes are large and the screen scrolls to the version; (4) the owner says whether what Decisions for a human leaves as it is (the headings, the label of 毎日の通知 at the largest size, practice and the cards of フレーズ集 of #590) is acceptable for now]
---

## Purpose

The UI/UX review of 2026-12-25 found two breaks on the settings at large text sizes. At accessibility-extra-extra-extra-large the labels of the choices of 答えが出るまでの時間 (3秒, 5秒, 7秒, 9秒) and of 判定するところ (文ぜんぶ, ひと言目だけ) are cut at the top and the bottom and cannot be read (#586, middle weight): the pills are `height: 48` and their text has no cap, as spec 139 left the settings out. At extra-extra-extra-large the label 今日のひとこと目を、1日1回 beside the switch of 毎日の通知 leaves 回 alone on a second line (#590, low weight; its part on practice and the cards of フレーズ集 is not in this spec).

This spec caps the text of what has a fixed size on the settings at `MAX_FONT_SCALE` (spec 139), lets the pills of the choices grow with their label, and keeps 1日1回 whole. What is read (the headings, the notes, the label of 毎日の通知, the version) grows on, as in specs 139 and 140. It also makes the フレーズ集 test of spec 139 count the tag choices exactly (#585).

Refs #586, #590, #585.

## Before this spec

Nothing. The patch is made on main f953c71 (specs 133 to 141 merged).

## Scope

- In scope: `src/Settings.tsx`, `src/App.test.tsx`
- Out of scope: every other file. The sizes, colours and words of every text; `MAX_FONT_SCALE` and the cap of spec 139 on the other screens; the headings, the notes and the version of the settings; このアプリについて (`src/About.tsx`); practice and フレーズ集 (the rest of #590); `e2e/`, `docs/` (also `docs/requirements*.md`). No new dependency

## The change

The change is exactly what `work-items/142-settings-large-text.patch` makes: apply it with `git apply work-items/142-settings-large-text.patch` and change nothing else. Do not run `npm ci` or `npm install`. If the patch does not apply, stop and write a record instead of changing it. In words:

1. **`src/Settings.tsx`, the texts that get `maxFontSizeMultiplier={MAX_FONT_SCALE}`**:

   | Text | Why |
   |---|---|
   | the title 設定 | a row of 44 between the back arrow and the other side, as the titles of spec 139 (`BackTop`); at the largest size it was drawn at about 70 pt |
   | the labels of the six choices (3秒 to 9秒, 文ぜんぶ, ひと言目だけ) | a pill of 48; #586: cut at the top and the bottom |
   | − and ＋ of the time | a circle of 48 |
   | the time (8:00) | a figure between the two circles, as the figures of spec 139 |
   | このアプリについて | a row of 48 |

   Not capped: the headings 答えが出るまでの時間, 判定するところ, 毎日の通知; the notes under the choices and under 毎日の通知; the label 今日のひとこと目を、1日1回 and 時刻; the messages; the version.
2. **`src/Settings.tsx`, the pills of the choices**: `height: 48` becomes `minHeight: 48` with `paddingVertical: 4`. At 1.4 one line of 16 pt fits in 48 as before; where the label wraps (ひと言目だけ in half the panel of a narrow screen, about 120 pt for 6 characters of 22 pt), the pill grows and the label is not cut. At the standard sizes the look does not change (one line of 16 pt is far under 48).
3. **`src/Settings.tsx`, the label of 毎日の通知** (#590): the one `Text` 今日のひとこと目を、1日1回 becomes a view `notice-label` (`flex: 1`, a row that wraps) holding two `Text`s, 今日のひとこと目を、 and 1日1回, with the style of the label before (body, 16 pt, the text colour). When the line is too short, 1日1回 moves to the next line as one and 回 is never alone. `lineBreakStrategyIOS="push-out"` (spec 135) is not used here: #590 saw that it does not keep the last character on practice at this size.
4. **`src/App.test.tsx`** (#585): in the spec 139 test of フレーズ集, the tag choices of the sheet of a new set are counted against the tags of the seeded sets (`SELECT DISTINCT tag FROM set_tags`): exactly as many, and the same ones, in place of "more than 0".
5. **Tests**: see the lists below.

New tests (3), in `src/App.test.tsx`, in the new group "the settings at large text sizes (spec 142)":

- "on the settings, the title, the labels of the choices, the steppers, the time and このアプリについて stop at MAX_FONT_SCALE; the headings, the notes, the label of 毎日の通知 and the version do not (spec 142)"
- "the choices of 答えが出るまでの時間 and 判定するところ are at least 48 high and grow with their label; no fixed height cuts it (spec 142)"
- "the label of 毎日の通知 holds 1日1回 as a word of its own, so it wraps to the next line whole, beside the switch (spec 142)"

Changed existing tests (4), all in `src/App.test.tsx`:

- "the settings screen": the style of the four choices of the delay is checked with `minHeight: 48` in place of `height: 48`
- "first-words mode in the settings › it is chosen in the settings, kept, and given to practice": the same for 文ぜんぶ and ひと言目だけ
- "the daily notification (R-35, #294) › the settings show 毎日の通知, off and at 8:00 until changed; nothing is asked or scheduled": the label is read as the text of `notice-label` (`toHaveTextContent('今日のひとこと目を、1日1回')`) in place of `getByText('今日のひとこと目を、1日1回')`, as it is now two texts
- "text that keeps its place at large text sizes (spec 139) › on フレーズ集, the title, the filters, the tags and つくる stop at MAX_FONT_SCALE, and so does the title of a screen opened over it; the names and sizes of the sets do not (spec 139)": #585, the tag choices are counted exactly (item 4); it also takes `db` from `preparedDatabase()`

Removed existing tests: none. Renamed: none.

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/142-settings-large-text.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src \| git patch-id --stable` prints the same id as `git patch-id --stable < work-items/142-settings-large-text.patch` (`7b6d6da4f68ec48700fe7e9c3ddb1a3619147215` when this spec was written) |
| AC-2 | The new tests pass | `npx jest -t "spec 142"` exits 0 with 3 tests passed; record its `Tests:` line in `.koba/evidence/142/ac2.txt` |
| AC-3 | The new tests fail without the change | Save a copy with `mkdir -p .bak/s142` and `command cp -f src/Settings.tsx .bak/s142/Settings.tsx.orig`, set `B="$(git merge-base origin/main HEAD)"` and run `git show "$B":src/Settings.tsx > src/Settings.tsx`, then `npx jest -t "spec 142"`; record the output in `.koba/evidence/142/ac3.txt`; it must show 3 tests failed (all of them). Then put the copy back with `command cp -f .bak/s142/Settings.tsx.orig src/Settings.tsx`; `git diff "$B" -- src \| git patch-id --stable` must print the id of AC-1 again; record that line in `ac3.txt` too. Then remove the copy with `command rm .bak/s142/*.orig && rmdir .bak/s142 .bak`; `git status --short -- . ':!.koba'` must print nothing (after the evidence is committed); `.bak/` is never committed |
| AC-4 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` prints only the files in Scope, `specs/142-settings-large-text.md`, `work-items/142-settings-large-text.md`, `work-items/142-settings-large-text.patch`, and files under `.koba/evidence/142/` |
| AC-5 | The checks pass | `.koba/verify.sh` passes, and its `Tests:` line counts 3 tests more than the same run on `origin/main` (845 against 842 on main f953c71 when this spec was written: 3 added, 4 changed as listed above, none removed or renamed) |

(A prototype was made on main f953c71: lint, the type check and `npx jest` pass, 845 tests against 842; with `src/Settings.tsx` put back to main, all 3 "(spec 142)" tests fail. It was built in Release and looked at on the simulator (iPhone 14, 390 x 844) at large, extra-extra-extra-large and accessibility-extra-extra-extra-large: at large the settings look as before, except the spacing after 、 (see Decisions for a human); at extra-extra-extra-large 今日のひとこと目を、 and 1日1回 are on two lines with 1日1回 whole, and the rest is as before; at the largest size 設定 is on one line, the six labels are whole inside their pills (one line each, the pills at 48), − / ＋ are inside their circles, 8:00 is on one line between them, このアプリについて is inside its row, and 判定するところ leaves ろ alone on a second line. A narrow screen (320 pt), where ひと言目だけ is expected to wrap, was not looked at.)

## Decisions for a human

- **A cap and a minimum height, both.** #586 gave the two ways. The cap alone keeps one line of 22 pt in the pill of 48 on a 6.1" screen, but on a narrow screen (320 pt) ひと言目だけ wraps in half the panel and two lines do not fit in 48; the minimum height alone would let the pills grow to about 70 pt per line at the largest size. Both together keep the pills near their size and never cut the label (assistant's choice).
- **The title 設定, − / ＋, the time and このアプリについて are capped too** (assistant's choice, the same kind as spec 139: a title in a row of 44, circles of 48, a figure between them, a row of 48). At the largest size the title was drawn at about 70 pt over the back arrow, and − / ＋ (20 pt × 3.571) would not fit in their circles. このアプリについて keeps `height: 48`: at 1.4 it is one line of 22 pt.
- **The headings are left free.** At the largest size 判定するところ leaves ろ alone on a second line, and 答えが出るまでの時間 takes two lines. Spec 139 capped 場面からえらぶ for the same break, but these headings name the sections and are read; they are left to grow (assistant's choice). If the owner wants them capped as 場面からえらぶ, it is one prop on each of the three labels.
- **1日1回 as a word of its own, not a joiner.** #590 also proposed a character that forbids a break (U+2060) inside 1日1回. Whether iOS keeps it in Japanese line breaking was not checked; a row of two texts that wraps moves 1日1回 as one by the layout itself, with the same words and style (assistant's choice). VoiceOver reads the two texts one after the other (not checked on the simulator); the switch keeps its own label 毎日の通知. The cost, seen on the simulator at the standard size: 、 now ends its own text, and iOS draws it narrower, so 1日1回 sits closer to it than before (目を、1日1回 on one line, as before). If the owner minds it, the comma can move to the start of the second text or a joining character can be tried instead.
- **Left as it is, for the owner to decide** (#590): the Japanese sentence of practice (spec 135's `push-out` did not keep す) and the phrases of 自分のフレーズ (no such handling) leave their last character alone at extra-extra-extra-large. The way to keep them (a smaller size for that sentence, or another break) changes what is read and is left to the owner and a later spec.
- **What jest can and cannot show.** jest lays nothing out: the tests check which texts carry the cap, that the pills have a minimum height and no fixed one, and how the label of 毎日の通知 is made. Whether the labels fit and where 1日1回 wraps is seen only on a device: the human check.
- **The tests write the cap out as 1.4**, as in spec 139, so that a missing cap is not read as `undefined` equal to an `undefined` constant.
