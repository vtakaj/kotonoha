---
id: 144
title: 型をえらぶ and この7日間 read and drawn well — the count of a chosen chip in the text colour, chips read 「<場面>、<n>個の型」, the note capped, the chip row to the screen edges, and 口に出したフレーズ with no lone character; with the test follow-ups of spec 143
status: done                  # draft / approved / done (only a human can set approved)
work_item: work-items/144-chips-read-well.md
irreversible: []
issues: [600, 601, 602, 597]
human_check: [on the iOS simulator (an iPhone of 6.1", 390 x 844, for example iPhone 14) with the chunk set on, the owner sets the text size and reopens the app each time; (1) at the standard size, opens 型をえらぶ and sees すべて chosen with its count 32 in dark text on the orange fill, the other counts in the soft colour, and the chips starting where they did before (in line with the heading 場面でしぼる); scrolls the chips to the side and sees them run under the screen edge, with no cut at the side padding; (2) with VoiceOver on, moves over the chips and hears 「すべて、32個の型」, 「会議で、7個の型」, 「進み具合を伝える、11個の型」 and 「考えを伝える、6個の型」, with すべて said to be selected; (3) at accessibility-extra-extra-extra-large, opens 型をえらぶ and sees the line 次の5つの型を練習します no larger than the title 型をえらぶ; (4) at accessibility-extra-extra-extra-large, on home, scrolls to この7日間 and sees 口に出した and フレーズ on lines of their own, with no ズ alone; (5) says whether what Decisions for a human leaves to the owner is acceptable (the label split into two words, the colour of a chosen scene chip, item 3 of #602 left out)]
---

## Purpose

The UI/UX review of 2026-12-26 found four small faults on 型をえらぶ (spec 143) and home.

- #600 (middle weight): the chosen chip すべて has the accent fill; its count is drawn in `palette.textSoft`, 3.43:1 on it, below WCAG AA (4.5:1). `palette.text` is 6.55:1.
- #601 (middle weight): a chip is read 「<name>の型 <count>」, so names that end in a verb read wrongly (「進み具合を伝えるの型 11」).
- #602 (low weight), items 1, 2 and 4: the note `pattern-note` has no cap and grows larger than the capped title; the chip row is cut at the side padding of the screen (24), not at its edge, so it is unclear that it scrolls; on home at accessibility-extra-extra-extra-large, この7日間 breaks 「口に出したフレー / ズ」, as #590 saw on the settings.

It also takes the three test points of #597 (spec 143, noted by the verifier).

Refs #600, #601, #602, #597.

## Before this spec

Nothing. The patch is made on main f987042 (specs up to 143 merged, release 0.16.0).

## Scope

- In scope: `src/App.tsx`, `src/App.test.tsx`
- Out of scope: every other file. Item 3 of #602 (the English example of 今日のひとこと目 breaks inside a word at large sizes): it waits for the owner's decision in #587. The words, sizes and colours of every other text; the chip colours; `MAX_FONT_SCALE`; the tab bar (it keeps its own `marginHorizontal: -24`); `src/Settings.tsx` and practice (the rest of #590); `e2e/`, `docs/`. No new dependency

## The change

The change is exactly what `work-items/144-chips-read-well.patch` makes: apply it with `git apply work-items/144-chips-read-well.patch` and change nothing else. Do not run `npm ci` or `npm install`. If the patch does not apply, stop and write a record instead of changing it. In words:

1. **`src/App.tsx`, the count of a chip on 型をえらぶ** (#600): the count of the chosen chip is drawn in `palette.text`; the counts of the other chips stay `palette.textSoft` (13 pt, body). This holds for すべて (accent fill) and for a chosen scene (its scene colour).
2. **`src/App.tsx`, what a chip is read** (#601): `accessibilityLabel` is 「<name>、<count>個の型」 (for example 「進み具合を伝える、11個の型」, 「すべて、32個の型」, 「会議で、7個の型」). `accessibilityRole="button"` and `accessibilityState={{ selected }}` are kept.
3. **`src/App.tsx`, the note** (#602, item 1): `pattern-note` has `maxFontSizeMultiplier={MAX_FONT_SCALE}`. The patterns and their meanings stay uncapped.
4. **`src/App.tsx`, the chip row** (#602, item 2): a constant `SCREEN_SIDE = 24` is the side padding of a screen (`styles.container` uses it in place of the literal 24). The scroll view `home-scene-chips` has `marginHorizontal: -SCREEN_SIDE` and its `contentContainerStyle` has `paddingHorizontal: SCREEN_SIDE`, so the first chip starts where it did and a chip that does not fit is cut at the screen edge. The vertical slop of spec 134 and the gap of 8 are kept.
5. **`src/App.tsx`, 口に出したフレーズ** (#602, item 4): the one `Text` of the label of `week-phrases` becomes a view `week-phrases-label` (a row that wraps) holding two `Text`s, 口に出した and フレーズ, each with the style and the cap of the label before (`dash.weekLabel`, `MAX_FONT_SCALE`). When the half of the panel is too narrow, フレーズ moves to the next line whole. This is the technique of the label of 毎日の通知 (spec 142, #590); `lineBreakStrategyIOS="push-out"` of spec 135 is not used, as #590 saw it leave a lone character at this size. The figure stays one element with the same `accessibilityLabel`.
6. **Tests** (#597 included): see the lists below.

New tests (5), in the new group "型をえらぶ and この7日間 at large text, read well and cut at the screen edge (spec 144)" of `src/App.test.tsx`:

- "on 型をえらぶ, the count of the chosen chip is in the text colour, at least 4.5:1 on its fill; the others stay soft (spec 144)"
- "on 型をえらぶ, every chip is read 「<scene>、<n>個の型」, also a scene whose name ends in a verb, and keeps its selected state (spec 144)"
- "on 型をえらぶ, the note 次のNつの型を練習します stops at MAX_FONT_SCALE, as the title does (spec 144)"
- "on 型をえらぶ, the row of the chips runs to the screen edges: its margin takes back the side padding of the screen, and its content is padded by as much (spec 144)"
- "on home, 口に出したフレーズ of この7日間 is two words in a row that wraps, so フレーズ moves down whole; it reads and is capped as before (spec 144)"

Renamed existing tests (1), in `src/App.test.tsx` (old → new):

- "型をえらぶ with the scenes, and 質問に答える (spec 143) › 型をえらぶ opens its screen: the title, すべて chosen, every pattern in the order of practice, and 練習する starts them; back goes home (spec 143)" → "… › 型をえらぶ opens its screen: the title, すべて chosen, the five patterns practice takes next in its order, and 練習する starts them; back goes home (spec 143)": the title only (#597, third point)

Changed existing tests (10; names kept), all in `src/App.test.tsx`:

- the label 「<name>、<count>個の型」 and the count in the text colour:
  - "the look of the scenes" (each chip is chosen before it is checked, so its count is `palette.text`)
- 口に出した and フレーズ are now two texts of この7日間:
  - "study time (R-31) › home shows the last 7 days in the place of the old leaves panel: the time, cut at 60 seconds a card, and the phrases, each once"
  - "study time (R-31) › home shows 記録なし, not 0分, when no try in the 7 days has a time, with no note on it (#462)"
  - "study time (R-31) › home counts the time of the tries that have one, with no note for a try without time"
  - "study time (R-31) › home with nothing in the last 7 days shows 0分 and 0, with no note"
  - "study time (R-31) › a mark in practice saves the time from the card being shown to the mark, and home counts it"
  - "names and places to press (spec 134) › on home, each figure of この7日間 is one element read with its unit (spec 134)"
  - "text that keeps its place at large text sizes (spec 139) › on home, the app name, the title, date and first words of 今日のひとこと目, 練習する, the names of the tiles, この7日間 and the tab names stop at MAX_FONT_SCALE, and so do the heading and the chips of the scenes on 型をえらぶ (spec 139)"
- spec 143:
  - "型をえらぶ with the scenes, and 質問に答える (spec 143) › a scene on 型をえらぶ narrows the patterns to its own, and 練習する practises those only, as a scene chip of home did (spec 143)": the first, misplaced copy of the comment "Another scene, then すべて again." is removed, and `pattern-note` is checked to read 「次の5つの型を練習します」 after 会議で (seven patterns, practice takes five) (#597, first and second points)
  - "型をえらぶ with the scenes, and 質問に答える (spec 143) › on 型をえらぶ, the title, the heading, the chips and 練習する stop at MAX_FONT_SCALE; the patterns and their meanings do not (spec 143)": `pattern-note` leaves the texts checked as uncapped (it is capped now)

Removed existing tests: none.

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/144-chips-read-well.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src` piped to `git patch-id --stable` prints the same id as `git patch-id --stable < work-items/144-chips-read-well.patch` (`a7cfb1d1708801988b2d8183418c1b6ab1e9c0e8` when this spec was written) |
| AC-2 | The new tests pass | `npx jest -t "spec 144" > .koba/evidence/144/ac2-full.txt 2>&1` exits 0, then `grep -e '● .*›' -e 'Tests:' .koba/evidence/144/ac2-full.txt > .koba/evidence/144/ac2.txt`; its `Tests:` line shows 5 passed and no `●` line |
| AC-3 | The new tests fail without the change, and the evidence names them | Save a copy with `mkdir -p .bak/s144` and `command cp -f src/App.tsx .bak/s144/App.tsx.orig`; set `B="$(git merge-base origin/main HEAD)"` and run `git show "$B":src/App.tsx > src/App.tsx`, then `npx jest -t "spec 144" > .koba/evidence/144/ac3-full.txt 2>&1` and `grep -e '● .*›' -e 'Tests:' .koba/evidence/144/ac3-full.txt > .koba/evidence/144/ac3.txt`. It must show 5 tests failed (all of them) and name each of the 5 new tests of the list above on a line of its own. Then put the copy back with `command cp -f .bak/s144/App.tsx.orig src/App.tsx`; `git diff "$B" -- src` piped to `git patch-id --stable` must print the id of AC-1 again; append that line to `ac3.txt`. Then remove the copy with `command rm .bak/s144/*.orig && rmdir .bak/s144 .bak`; `git status --short -- . ':!.koba'` must print nothing (after the evidence is committed); `.bak/` is never committed |
| AC-4 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` prints only the files in Scope, `specs/144-chips-read-well.md`, `work-items/144-chips-read-well.md`, `work-items/144-chips-read-well.patch`, and files under `.koba/evidence/144/` |
| AC-5 | The checks pass | `.koba/verify.sh` passes, and its `Tests:` line counts 5 tests more than the same run on `origin/main` (857 against 852 on main f987042 when this spec was written: 5 added, 1 renamed and 10 changed as listed above, none removed) |

(A prototype was made on main f987042: lint, the type check and `npx jest` pass, 857 tests against 852; with `src/App.tsx` put back to main, all 5 "(spec 144)" tests fail. It was not built or looked at on the simulator: how the chips scroll to the edge, what VoiceOver says and how この7日間 wraps are seen only in the human check.)

## Decisions for a human

- **The count of every chosen chip, not only すべて** (#600 names すべて): a chosen scene chip also draws its count in `palette.text`. On the scene colours the soft count passed (4.9 to 6.4:1); the text colour is darker still, and one rule for a chosen chip is simpler (assistant's choice).
- **The reading 「<name>、<count>個の型」** follows the example of #601. VoiceOver adds 「選択中」 (selected) and 「ボタン」 by itself; the wording on screen does not change. Not checked with VoiceOver.
- **口に出したフレーズ as two words, not push-out** (#602 says "the push-out of #590"). #590 found `lineBreakStrategyIOS="push-out"` (spec 135) does not keep the last character at this size, and spec 142 fixed the label of 毎日の通知 by two texts in a row that wraps; this spec uses that. The cost: at a size where the label does not fit on one line it takes two (口に出した / フレーズ), so its figure sits one line lower than that of 勉強時間 beside it. VoiceOver reads the figure as one element with its label, as before. Not seen on the simulator.
- **`SCREEN_SIDE`**: the side padding 24 of `styles.container` gets a name, so the chip row takes back exactly that. The tab bar keeps its literal `-24` (out of scope; it could use the constant in a later change).
- **The heading and the list keep the side padding.** Only the chip row runs to the edges; the first chip starts at 24 as before.
- **Item 3 of #602 is left out**: the English example of 今日のひとこと目 waits for the owner's decision in #587; #602 stays open for it.
- **What jest can and cannot show.** jest lays nothing out: the tests check the colours, the labels, the caps, the margins and paddings and the texts of the label. Whether the chips are cut at the screen edge and how この7日間 wraps at the largest size is seen only on a device: the human check.
