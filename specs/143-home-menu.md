---
id: 143
title: The menu of home — the scenes become a filter on a screen of 型をえらぶ, 場面で言う is named 質問に答える, and home keeps 練習する and four tiles only; with the test follow-ups of spec 142
status: done                  # draft / approved / done (only a human can set approved)
work_item: work-items/143-home-menu.md
irreversible: []
issues: [594, 593]
human_check: [on the iOS simulator (an iPhone of 6.1", 390 x 844, for example iPhone 14) at the standard text size, with the chunk set on, the owner (1) opens home and sees the card of 今日のひとこと目 with 練習する, the four tiles 型をえらぶ, 質問に答える, 続きを言う and 3秒で言える？, and この7日間, with no row 場面からえらぶ and no scene chips, all of it above the tab bar; (2) presses 型をえらぶ and sees a screen titled 型をえらぶ with a back arrow, the heading 場面でしぼる, the chips すべて (chosen) and 会議で, 進み具合を伝える, 考えを伝える, 雑談で, 旅行で with their counts, the line 次の5つの型を練習します, five patterns with their meanings, and 練習する at the bottom; (3) presses 雑談で: the chip takes its colour, すべて turns white, and the list shows the four patterns of 雑談で; presses 練習する and sees the card of the first of them; やめる brings home back; (4) presses 質問に答える and sees the questions of the scenes as before (残り 10, a scene and an English question); (5) presses 練習する on home and climbs to the step after 続きを言う: its label reads 質問に答える; (6) says whether what Decisions for a human leaves to the owner is acceptable (the new screen and its words, the list of five, the docs to fix)]
---

## Purpose

Home mixes two axes in its ways into practice (#594). The four tiles say how to practise; the row 場面からえらぶ below them says what to practise, and is a second way into pattern practice beside 型をえらぶ. 「場面」 is in both 場面で言う and 場面からえらぶ with two meanings. Now that 練習する climbs the whole ladder, too many ways in take time from output (requirements, first purpose).

The owner approved plan A on 2026-12-25: the scene chips leave home and become a filter inside 型をえらぶ; 場面で言う is named 質問に答える (named by what is done), on its tile and wherever the same practice is named on a screen; home keeps 練習する and the four tiles. What 質問に答える does (answer a question of a scene in English) does not change, and pattern practice of one scene stays reachable.

It also takes the three test points of #593 (spec 142, noted by the verifier): the pills of the choices are checked for `paddingVertical: 4`, 時刻 and the messages are checked as uncapped, and the evidence of a revert names the tests that fail (AC-3 here).

Refs #594, #593.

## Before this spec

Nothing. The patch is made on main a66a13a (specs 133 to 142 merged).

## Scope

- In scope: `src/App.tsx`, `src/Practice.tsx`, `src/scenes.ts` (a comment), `src/App.test.tsx`, `src/Practice.test.tsx`
- Out of scope: every other file. What 質問に答える, 続きを言う, 3秒で言える？ and the ladder do; which patterns pattern practice takes (`selectPatterns`); the settings (`src/Settings.tsx`; #593 changes tests only); `SceneSay.tsx` (it shows no name of the practice); internal names (testIDs, functions, types, comments that name the practice of spec 101 as 場面で言う); `e2e/`, `docs/` (also `docs/decisions/011-*.md`, `docs/store-listing*.md`, `docs/requirements*.md`: see Decisions for a human). No new dependency

## The change

The change is exactly what `work-items/143-home-menu.patch` makes: apply it with `git apply work-items/143-home-menu.patch` and change nothing else. Do not run `npm ci` or `npm install`. If the patch does not apply, stop and write a record instead of changing it. In words:

1. **`src/App.tsx`, home**: the row `scene-row` (the heading 場面からえらぶ and the chips) leaves `Dashboard`, with its props `scenes` and `onScene`. Home is the card of 今日のひとこと目 (with 練習する), the row of the last phrase said, the four tiles, and この7日間. The tile `say-entry` shows and is read (`accessibilityLabel`) 質問に答える in place of 場面で言う. The tile `scene-patterns` keeps its name 型をえらぶ and is read 型をえらぶ in place of すべての型を練習する, as it now opens a screen.
2. **`src/App.tsx`, the screen of 型をえらぶ** (new, `PatternPick`, opened by the state `choosing`): `BackTop` titled 型をえらぶ; when there are scenes, `scene-row` with the heading 場面でしぼる (the style of 場面からえらぶ, capped) and the horizontal `home-scene-chips` of the chips `scene-all` (すべて and the number of patterns on) and `scene-<id>` (the scenes with their counts, as on home before); a chip is a button with `accessibilityState={{ selected }}` and `accessibilityLabel` 「<name>の型 <count>」; the chosen chip has its scene colour (すべて: `palette.accent`), the others `palette.card`; すべて is chosen when the screen opens. Under it the scroll view `pattern-list`: the note `pattern-note` 「次のNつの型を練習します」 (N: the number listed) and one flat panel `pattern-<chunkId>` per pattern practice takes next for the chosen chip (`selectPatterns`, up to five, in its order), with the pattern (heavy, 18, `palette.pattern`) and its meaning (soft, 14). At the bottom 練習する (`patterns-start`, primary, ▶) starts pattern practice of those patterns, as 型をえらぶ (すべて) and a scene chip of home did before. The back arrow and the system back on Android go home; practice ended from here goes home as before.
3. **`src/Practice.tsx`**: the label of a step of the ladder for a question of a scene (`talk-label`) reads 質問に答える in place of 場面で言う.
4. **`src/scenes.ts`**: the comment on `SCENES` says where the scenes are now.
5. **Tests** (#593 included): see the lists below.

New tests (7):

- `src/App.test.tsx`, new group "型をえらぶ with the scenes, and 質問に答える (spec 143)":
  - "home has 練習する and the four tiles 型をえらぶ, 質問に答える, 続きを言う and 3秒で言える？ only: no scenes, no 場面からえらぶ (spec 143)"
  - "質問に答える: the tile is shown and read by that name, and opens the questions of the scenes as before (spec 143)"
  - "型をえらぶ opens its screen: the title, すべて chosen, every pattern in the order of practice, and 練習する starts them; back goes home (spec 143)"
  - "a scene on 型をえらぶ narrows the patterns to its own, and 練習する practises those only, as a scene chip of home did (spec 143)"
  - "on 型をえらぶ, the title, the heading, the chips and 練習する stop at MAX_FONT_SCALE; the patterns and their meanings do not (spec 143)"
  - "the system back on 型をえらぶ goes home (spec 143)"
- `src/Practice.test.tsx`, in the group "talkSteps: 続きを言う and 場面で言う after the swaps of a pattern (spec 129)":
  - "the step of a question is labelled 質問に答える, the name of its tile on home; its question and examples are as before (spec 143)"

Two helpers are added near the top of `src/App.test.tsx`: `openPatterns()` (presses 型をえらぶ and waits for the screen) and `startPatternPractice(scene?)` (opens it, chooses the scene if given, presses 練習する).

Renamed existing tests (6), all in `src/App.test.tsx` (old → new; each also changed as said):

- "home has the scenes" → "型をえらぶ has the scenes": opens 型をえらぶ; the heading is 場面でしぼる; the order of home is no longer checked here (the new home test does)
- "the footer and the calendar › the 型の練習 chip comes first in the scenes, and starts pattern practice" → "the footer and the calendar › the 型の練習 tile comes first in the tiles, and opens 型をえらぶ, where pattern practice starts": no scene row on home; the tile is read 型をえらぶ; the border width is written as 2 (it was read from a scene chip); practice starts with `startPatternPractice()`
- "what can be tapped is raised, what is only shown is flat › on home, the small things that can be tapped have a 2-point border and no edge below: the chips" → "… › on 型をえらぶ, the small things that can be tapped have a 2-point border and no edge below: the chips": opens 型をえらぶ; `scene-all` is checked too
- "one flat look on every screen › home, the calendar and the settings: what is tapped has a face and a 2-point border, what is shown is flat" → "one flat look on every screen › home, 型をえらぶ, the calendar and the settings: what is tapped has a face and a 2-point border, what is shown is flat": `scene-meeting` leaves the home part; a part for 型をえらぶ (one flat look, the chips tapped, 練習する primary, every pattern panel flat), then back home
- "names and places to press (spec 134) › on home, the tiles are at least 44 high, and each scene chip is pressed over 44 inside a row as high as its slop (spec 134)" → "names and places to press (spec 134) › on home, the tiles are at least 44 high, and on 型をえらぶ each scene chip is pressed over 44 inside a row as high as its slop (spec 134)": the chips are checked on 型をえらぶ, six with すべて
- "text that keeps its place at large text sizes (spec 139) › on home, the app name, the title, date and first words of 今日のひとこと目, 練習する, the names of the tiles, the heading and the chips of the scenes, この7日間 and the tab names stop at MAX_FONT_SCALE (spec 139)" → "text that keeps its place at large text sizes (spec 139) › on home, the app name, the title, date and first words of 今日のひとこと目, 練習する, the names of the tiles, この7日間 and the tab names stop at MAX_FONT_SCALE, and so do the heading and the chips of the scenes on 型をえらぶ (spec 139)": the heading (場面でしぼる) and the six chips are checked on 型をえらぶ

Changed existing tests (36; names kept, including those that still say 場面で言う, the name of the practice of spec 101):

- `src/App.test.tsx`, pattern practice now starts through 型をえらぶ (`startPatternPractice()` in place of a press on 型をえらぶ or a scene chip):
  - "pattern practice starts from the home screen"
  - "pattern practice ends with the end screen"
  - "型の練習 is the chip on home, and the calendar has no patterns panel"
  - "a scene practises its patterns" (`startPatternPractice('chat')`; after ホームに戻る it waits for `dashboard` in place of `scene-row`)
  - "練習する starts with today's pattern (spec 124) › the sentences of 練習する do not stay for the practice of today's pattern after it (spec 124)"
  - "今日 N / M and もう少し練習する (spec 125) › the practice of today's pattern alone keeps 残り and ends with ホームに戻る only (spec 125)"
  - "替えて言う after the sentences of the pattern (spec 128) › the practice of today's pattern alone shows no swaps (spec 128)"
  - "続きを言う and 場面で言う after 替えて言う (spec 129) › the practice of today's pattern alone shows no step of 続きを言う or 場面で言う (spec 129)"
  - "after a practice ends by itself (spec 132) › pattern practice and scene practice after the practice of a notice has ended start with their card and nothing of the round before (spec 132)" (the loop is over no scene and 会議で)
- `src/App.test.tsx`, the order of home (この7日間 right after the tiles, in place of the scene row):
  - "the row sits under today's card"
  - "home has the 3-second challenge"
  - "続きを言う › home has one card 続きを言う, right under 3秒で言える？, that opens ten English openings"
  - "study time (R-31) › home shows the last 7 days in the place of the old leaves panel: the time, cut at 60 seconds a card, and the phrases, each once"
  - "the shape of home (spec 130) › four tiles in the order of the mock open the screens of the entrances they replace (spec 130)" (also the name 質問に答える and `startPatternPractice()`)
- `src/App.test.tsx`, the scenes on 型をえらぶ:
  - "only scenes with phrases on": opens 型をえらぶ; the colours of 進み具合を伝える and 考えを伝える are checked after each is chosen
  - "the look of the scenes": opens 型をえらぶ; the heading is 場面でしぼる; each chip is chosen before its colour is checked; it is read 「<name>の型 <count>」 in place of 「<name>の型を練習する」
  - "the footer and the calendar › home keeps the ways into practice, has no leaves and no 復習する, and loses what moved to the calendar": `scene-patterns` in place of `scene-row` among what home has; no `scene-row`
  - "the footer and the calendar › the 型の練習 chip counts the patterns on, and is not there without them": with no scene, 型をえらぶ is opened and has no `scene-row`
  - "what can be tapped is raised, what is only shown is flat › home takes the sizes of the mock, so it fits on one screen of a 375 x 812 iPhone": the styles of the scene row are checked on 型をえらぶ, after the rest; the heading is 場面でしぼる
  - "what can be tapped is raised, what is only shown is flat › nothing on home is removed": `#scene-row` and 場面からえらぶ leave the parts; `#scene-row` is checked to be gone
- `src/App.test.tsx`, the name 質問に答える:
  - "場面で言う › home has a small 場面で言う button at the end of the heading 場面からえらぶ, and no new card" (also: no `#scene-row` in place of the order against 場面からえらぶ)
  - "場面で言う › no 場面で言う without the chunk set"
  - "場面で言う › the look of the button: the look of 復習する on the heading line, a place to press of 44, and one flat look" (the part on the heading of the scenes becomes: no `scene-row`)
  - "続きを言う and 場面で言う after 替えて言う (spec 129) › 練習する shows the opening of 続きを言う and the question of 場面で言う of today's pattern after its swaps; they are not saved, do not move 今日 N / M, and are not among the ten (spec 129)"
  - "続きを言う and 場面で言う after 替えて言う (spec 129) › a tapped notification shows the opening and the question of its chunk after its swaps (spec 129)"
  - "言えなかった goes on at once (spec 133) › 練習する: 言えなかった on every step of the ladder goes on to the next step at once; the sentences are saved as missed, and no step shows 言い直した (spec 133)"
  - "names and places to press (spec 134) › 3秒で言える？ is read and pressed by the words it shows; the tiles name what they show (spec 134)"
  - "no lone last character (spec 135) › on home, the name of each tile stays on one line and gets smaller to fit, with the same words and look (spec 135)"
  - "home fits on one screen (spec 136) › the card of 今日のひとこと目 has no stairs: its title and date stand alone, with no picture and no names of the steps (spec 136)"
- `src/App.test.tsx`, #593:
  - "the settings at large text sizes (spec 142) › on the settings, the title, the labels of the choices, the steppers, the time and このアプリについて stop at MAX_FONT_SCALE; the headings, the notes, the label of 毎日の通知 and the version do not (spec 142)": 時刻 is among the uncapped texts; a failed save of the delay and of 判定するところ and a notification not allowed are made to show, and their messages are checked as uncapped
  - "the settings at large text sizes (spec 142) › the choices of 答えが出るまでの時間 and 判定するところ are at least 48 high and grow with their label; no fixed height cuts it (spec 142)": each pill has `paddingVertical: 4`
- `src/Practice.test.tsx`, the label 質問に答える:
  - "言えなかった goes on at once (spec 133) › a card of 替えて言う and a step of 続きを言う or 場面で言う: 言えなかった goes on at once, with no examples shown and no 言い直した (spec 133)"
  - "talkSteps: 続きを言う and 場面で言う after the swaps of a pattern (spec 129) › the swaps of a pattern are followed by its opening of 続きを言う, then its question of 場面で言う, then the phrases (spec 129)"
  - "talkSteps: 続きを言う and 場面で言う after the swaps of a pattern (spec 129) › a pattern with no data skips a step, the label is a pill with no line, and the card has none (spec 129)"
  - "text that keeps its place at large text sizes (spec 139) › on a step of 続きを言う or 場面で言う the label stops at MAX_FONT_SCALE, and the prompt and the examples do not; on the end, the marks of the phrases stop and the phrases do not (spec 139)"
  - "the middle of practice scrolls at large text sizes (spec 140) › on the pattern card and on a step of 続きを言う or 場面で言う the middle scrolls too; 残り, やめる, the bar and the marks stay (spec 140)"

The helper `sceneChipIds` of the spec 064 tests also leaves out `#scene-all` (it is used by "型をえらぶ has the scenes" and "only scenes with phrases on" above).

Removed existing tests: none.

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/143-home-menu.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src \| git patch-id --stable` prints the same id as `git patch-id --stable < work-items/143-home-menu.patch` (`16acec2bc4f88c3ec4cd5723bf3d9f69cbd6bc57` when this spec was written) |
| AC-2 | The new tests pass | `npx jest -t "spec 143"` exits 0 with 7 tests passed; record its `Tests:` line in `.koba/evidence/143/ac2.txt` |
| AC-3 | The new tests fail without the change, and the evidence names them | Save copies with `mkdir -p .bak/s143`, `command cp -f src/App.tsx .bak/s143/App.tsx.orig`, `command cp -f src/Practice.tsx .bak/s143/Practice.tsx.orig` and `command cp -f src/scenes.ts .bak/s143/scenes.ts.orig`; set `B="$(git merge-base origin/main HEAD)"` and run `git show "$B":src/App.tsx > src/App.tsx`, `git show "$B":src/Practice.tsx > src/Practice.tsx` and `git show "$B":src/scenes.ts > src/scenes.ts`, then `npx jest -t "spec 143" > .koba/evidence/143/ac3-full.txt 2>&1` and `grep -e '● .*›' -e 'Tests:' .koba/evidence/143/ac3-full.txt > .koba/evidence/143/ac3.txt` (the table writes no shell pipe here, so nothing needs unescaping). It must show 7 tests failed (all of them) and name each of the 7 failed tests of the list above on a line of its own (#593: the `Tests:` line alone is not enough). Then put the copies back with `command cp -f .bak/s143/App.tsx.orig src/App.tsx`, `command cp -f .bak/s143/Practice.tsx.orig src/Practice.tsx` and `command cp -f .bak/s143/scenes.ts.orig src/scenes.ts`; `git diff "$B" -- src \| git patch-id --stable` must print the id of AC-1 again; append that line to `ac3.txt`. Then remove the copies with `command rm .bak/s143/*.orig && rmdir .bak/s143 .bak`; `git status --short -- . ':!.koba'` must print nothing (after the evidence is committed); `.bak/` is never committed |
| AC-4 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` prints only the files in Scope, `specs/143-home-menu.md`, `work-items/143-home-menu.md`, `work-items/143-home-menu.patch`, and files under `.koba/evidence/143/` |
| AC-5 | The checks pass | `.koba/verify.sh` passes, and its `Tests:` line counts 7 tests more than the same run on `origin/main` (852 against 845 on main a66a13a when this spec was written: 7 added, 6 renamed and 36 changed as listed above, none removed) |

(A prototype was made on main a66a13a: lint, the type check and `npx jest` pass, 852 tests against 845; with `src/App.tsx`, `src/Practice.tsx` and `src/scenes.ts` put back to main, all 7 "(spec 143)" tests fail. The two spec 142 tests strengthened for #593 pass with and without this change: they check the code of spec 142, which this spec does not touch. It was built in Release and looked at on the simulator (iPhone 14, 390 x 844) at the standard text size, after a fresh install: home holds the card of 今日のひとこと目 with 練習する, the four tiles 型をえらぶ, 質問に答える, 続きを言う, 3秒で言える？ (each name on one line) and この7日間, with room left above the tab bar; 型をえらぶ shows すべて 32 chosen, 会議で 7 and 進み具合を伝える 11 (the other scenes scroll to the side), 次の5つの型を練習します and five patterns, and 練習する at the bottom; 会議で narrows the list to five meeting patterns and 練習する starts with I couldn't make it to ~; 質問に答える opens 残り 10 and a question of a scene as before. The label 質問に答える on a step of the ladder was not looked at on the simulator.)

## Decisions for a human

- **型をえらぶ had no screen of its own.** Before this spec the tile started pattern practice of the five patterns `selectPatterns` takes, at once; the plan speaks of 「型をえらぶの画面」. This spec adds the screen: the scenes as a filter, the patterns that practice takes for the chosen filter, and 練習する (assistant's choice). The cost: practice of every pattern takes one press more than before (型をえらぶ, then 練習する). If the owner prefers, the chips could start practice at once (one press, as on home before) and すべて become a button; then there is no filter to choose and no list.
- **The list shows the five patterns practice takes next, not every pattern.** Pattern practice takes at most five patterns (`PATTERN_PRACTICE_SIZE`), and which five follows the record; listing all 32 would show patterns that 練習する does not start. すべて counts every pattern on (32 with the chunk set on), as the scene chips count theirs, and the line 「次の5つの型を練習します」 says why five are listed. Choosing single patterns to practise is not in this spec (no requirement asks for it; requirements: "choosing which phrases to practise" is in no requirement).
- **New words on screens** (assistant's choice, for the owner to confirm): the heading 場面でしぼる (場面からえらぶ said "start from a scene", which a filter no longer does), the chip すべて (as the tag filters of フレーズ集), the line 「次のNつの型を練習します」, the label 練習する on the button, the reading 「<name>の型 <count>」 of a chip.
- **How a chosen chip looks.** As the tag filters of フレーズ集: the chosen chip in colour (its scene colour, すべて the accent), the others white; read as selected. Before this spec every scene chip was always in its colour. `accessibilityRole` stays `button` with `selected`, as the tag filters (not `radio` as the choices of the settings).
- **The tile 型をえらぶ is read 型をえらぶ**, not すべての型を練習する, as it now opens a screen (spec 134: a tile is read by the words it shows).
- **Internal names are kept** (recommended): testIDs `say-entry`, `scene-patterns`, `scene-row`, `home-scene-chips` (its name says home; it is on 型をえらぶ now), `scene-<id>`; `SceneSay`, `startSay`, the talk kind `scene`, and the comments and test names that call the practice of spec 101 場面で言う. Only what is shown and read changes. New testIDs: `scene-all`, `pattern-list`, `pattern-note`, `pattern-<chunkId>`, `patterns-start`.
- **Practice started from 型をえらぶ ends on home**, as before, not back on 型をえらぶ.
- **Home on one screen.** Home loses the row of the scenes (about 60 points), so it is shorter than in spec 136; nothing is added to it.
- **Docs that still say 場面で言う or describe the scene chips** (not changed here; for a pull request the owner merges):
  - `docs/store-listing.ja.md` line 52: 「・場面で言う、続きを言う：英語の問いかけや書き出しだけを見て、英語のまま答えます」 → 「・質問に答える、続きを言う：…」 (the rest as it is)
  - `docs/store-listing.md` line 52: "Say it in the scene, and continue it: …" → "Answer a question, and continue it: …" (the rest as it is)
  - `docs/decisions/011-redesign-practice-first.md` lines 9 and 22, and `docs/decisions/011-redesign-practice-first.ja.md` lines 9 and 22: the ladder's last step 場面で言う → 質問に答える (in a decision record the owner may rather leave the text and add a note that spec 143 renamed it)
  - `docs/requirements*.md`: nothing says 場面で言う or 場面からえらぶ; nothing to change
  - Earlier specs (for example the human check of spec 136) keep the old names as history
- **#593, the third point.** AC-3 here keeps the lines that name the failed tests (`●` with the group), not only the `Tests:` line. The evidence of spec 142 itself is not rewritten.
- **What jest can and cannot show.** jest lays nothing out: the tests check what home and 型をえらぶ hold, their order, the words, what is read, the caps and which patterns are practised. Whether home fits and how the new screen looks is seen only on a device: the human check.
