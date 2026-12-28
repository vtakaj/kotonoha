---
id: 179
title: The card of 今日の練習 is redrawn as the owner's mock — TODAY'S PRACTICE, 今日のN問 (the sentences 練習を始める runs) and 約N分で練習できます, 今週は N日 続いています at its right, the scene and today's step as pills beside a drawn picture of the scene with today's first words, the example, and a full-width 練習を始める with a chevron and no microphone in place of 練習する
status: approved                  # draft / approved / done (only a human can set approved)
work_item: work-items/179-today-practice-card.md
irreversible: []
issues: []
human_check:
  - "The look of the card of 今日の練習 on an iPhone (375 x 812): the head (TODAY'S PRACTICE, 今日の10問, 約3分で練習できます, 今週は N日 続いています with its thin line), the scene and step pills beside the drawn picture, and 練習を始める with its chevron; and whether home still fits on one screen (spec 136)"
  - "The words 練習を始める, 今週は N日 続いています and TODAY'S PRACTICE (see Decisions)"
---

## Purpose

The owner wants the card of today on home to say what today's practice is and where it stands, as in the mock of #730: how much (今日の10問, about 3 minutes), how the week goes (今週は N日), which scene and step it counts for (spec 178), and one large 練習を始める with no microphone, since the app does not listen. This spec redraws the card and renames its button; what the practice runs and records does not change.

Refs #730.

## Before this spec

The patch was made on `origin/main` (33c1538) with spec 178 merged (PR #742, `origin/koba/178-today-follows-the-scene`, 00cfd7f): it reads `todayStep`, `currentScene` and the steps of spec 178 in `src/App.tsx`, and changes lines of `src/App.test.tsx` that spec 178 changed, so it applies only once spec 178 is in. Before applying it, check, from the root of the repository:

```sh
git fetch origin
grep -c '^export function todayStep' src/stepProgress.ts
grep -c "todayStep" src/App.tsx
grep -c '練習を始める\|today-title' src/App.tsx
git apply --check work-items/179-today-practice-card.patch
```

The first `grep -c` must print `1` and the second `2` (spec 178 is in), the third `0` (not applied yet), and `git apply --check` must succeed. If `git apply --check` fails, do not change the patch by hand and do not apply it with `--3way` or `--reject`: stop, write a record that names the hunks that failed (the output of `git apply --check -v work-items/179-today-practice-card.patch`), and leave the patch to be made again on the new `origin/main`. The id of AC-1, the counts of AC-3, AC-4 and AC-5, and the lists of changed tests are then written again from the new patch.

## Scope

- In scope: `src/App.tsx` (the card of 今日の練習 in `Dashboard`, the button of home, what home passes to the card), `src/ui.tsx` (`Button` takes a `trail` icon), and the tests in `src/App.test.tsx`
- Out of scope: every other file. Not touched: what 練習を始める runs and records (spec 178: the ladder, today's share, the step recorded), `src/Practice.tsx`, `src/paths.ts`, `src/stepProgress.ts`, `src/HomeHero.tsx`, `src/storage/`, the tiles, the row 今日言えた, この7日間 (its 今週○日 stays, R-31), 型をえらぶ (its button stays 練習する), `e2e/`, `docs/`, `store-listing/`. No photo file, no new dependency, no migration

## The change

The change is exactly what `work-items/179-today-practice-card.patch` makes: apply it with `git apply work-items/179-today-practice-card.patch` and change nothing else.

- **The head of the card.** On the left: a small pill 「TODAY'S PRACTICE」 (`today-label`, pale green, read by VoiceOver as 今日の練習); the title 「今日のN問」 (`today-title`, heavy 26); under it 「約M分で練習できます」 (`today-minutes`, soft 14), which goes once today's amount is done, as 「10問・約3分」 went (spec 146). They take the place of the title 今日のひとこと目, the date and the row 「10問・約3分」「10問で終わります」 (`today-plan`).
  - **N** is the number of sentences 練習を始める runs: the sentences of today's pattern and the phrases after them, at most PRACTICE_SIZE, counted as `startLadder` takes them. It is the T of 「N / T」 at the top of that practice (spec 161): 10 whenever ten or more phrases are on, fewer otherwise.
  - **M** is the 3 minutes of spec 146 for ten sentences, in proportion to N, rounded, and at least 1 (so 3 for 10, 2 for 5, 1 for 2).
- **今週 at the right.** When at least one day of this week has a try, a column at the right of the head, apart from it by a line of 1 point (`today-rule`, the colour of what is off; a view, not a border, since what is only shown has no border, spec 093), reads 「今週は」「N日」「続いています」 (`today-week`, one element, read as 今週はN日続いています). N is 今週○日 of R-31 (`daysThisWeek`, the days with a try from Monday). It is not shown at 0, as beside この7日間. この7日間 keeps its 「今週○日」.
- **The mark of today done** (spec 167, drawn by spec 169) stays at the top right of the card: at the top of that column, over 今週 (once today's amount is done, today has a try, so the column is there).
- **The scene and today's step.** Under the head, while today's pattern is one of the current scene (spec 178): a square of the flat colour with the drawn icon of the scene (`today-scene-picture`, the `icon` of `PATH_SCENES`, spec 175: the calendar for 仕事, the bubble for 日常生活; hidden from VoiceOver), the place of a photo in the owner's mock; beside it two pills, the scene (`today-step-scene`, pale green) and today's step (`today-step-name`, flat), read as one element 「仕事、基本のひとこと」 (`today-step`). The step is `todayStep` of spec 178, the one a practice from the card counts for, so it moves to 表現を広げる once 基本のひとこと of the scene is practised. With no pattern of the scene on (today's pattern then comes from every pattern on, and the practice counts for no step), there is no picture and no pills.
- **Today's first words and meaning** stay under the pills, at 28 / 34 (were 36 / 42) and 16 (was 18), beside the picture. The example (たとえば, the pattern words in the colour of the pattern, the Japanese, 聞く) stays as it is (spec 130).
- **The button.** 「練習する」 becomes 「練習を始める」: the same button (`practise-button`, deep green, full width, 2-point border), with no icon before the label (the play triangle goes) and a chevron at its far end (`practise-button-trail`). Once today's amount is done it is the outline 「もう少し練習する」 with the same chevron (spec 146). With no card (no chunk on) the button at the bottom of home is the same 「練習を始める」. `Button` in `src/ui.tsx` takes `trail`, an icon placed at its far end, with room kept for it on both sides so the label stays in the middle.
- No shadow, no sticker, palette colours only.

What leaves the card: the title 今日のひとこと目, the date (「7月1日」), 「10問・約3分」 and 「10問で終わります」, the play icon of the button. What moves: the done mark, from beside the title and date to the top of the column of 今週. What is new: TODAY'S PRACTICE, 今日のN問, 約M分で練習できます, 今週は N日 続いています, the picture and pills of the scene and step, the chevron.

New tests (5), in `src/App.test.tsx`, group "the card of 今日の練習 (spec 179)":

- "the card shows TODAY'S PRACTICE, 今日の10問 and 約3分で練習できます, the scene and today's step beside a drawn picture of the scene, and 練習を始める across the card with a chevron and no microphone (spec 179)"
- "今週は N日 続いています sits at the right of the title, read as one element, and is not shown at 0; この7日間 keeps its 今週○日 (spec 179)"
- "the step on the card is the one 練習を始める counts for: 表現を広げる once 基本のひとこと is practised, and that of the scene saved, here 日常生活 (spec 179)"
- "with fewer phrases on than ten, the title counts the sentences 練習を始める runs, the T of its N / T, and the minutes follow (spec 179)"
- "with no pattern of the scene on, the card shows no scene and no step, and a practice from it counts for no step (spec 179)" (also the first point of follow-up #743: a practice from the card records nothing when the scene has no pattern on)

### Changed existing tests (99), all in `src/App.test.tsx`

Names are kept, with their old words (練習する, 今日のひとこと目, 「10問・約3分」) as handles, except one renamed (below). None is removed.

**The button's word only (78).** In each, every changed line differs from the line before only in 練習する → 練習を始める in a query of the button of home (`getByText`, `queryByText`, `getByRole(… { name })`, `expectButton`, `expectText`, `treeOrder`); nothing else in them changes:

- "a new install shows the default set"
- "the + button with no phrase"
- "the registration screen"
- "nothing is registered when a field is empty"
- "a registered phrase is listed with both sentences and the fields are emptied"
- "the title is hidden during practice"
- "the list shows no leaf, and the count of 言えた after practice"
- "practice starts with ten phrases, the oldest new one first"
- "what was missed comes first next time"
- "the list shows a result whose save finished after practice ended"
- "the pairs are registered in pasted order"
- "a failed save leaves no count of 言えた"
- "buttons of the top, registration and paste screens"
- "every text has a palette colour and the typeface"
- "the count follows a practice"
- "直す opens the phrase"
- "a corrected phrase keeps its place and its count"
- "a removed phrase leaves the list"
- "removing the last phrase"
- "a failed share"
- in "the system back on Android": "back during practice shows the list and keeps the marked result"
- "pattern practice starts from the home screen"
- "no pattern practice without the chunk set"
- "pattern practice ends with the end screen"
- "the gear opens the settings"
- "the settings screen"
- "back from the settings"
- "the chosen delay is used and kept"
- "a practice started before the stored delay is read uses 7000"
- in "the phrase sets screen": "a failed switch"
- in "the phrase sets screen": "自分のフレーズ off"
- in "the phrase sets screen": "自分のフレーズ off, the app's phrases on"
- in "the phrase sets screen": "turning a set of one's own off"
- "no screen shows kotonoha"
- "the look of the dashboard with nothing in it"
- "the card practises today's pattern"
- "home shows the phrase said last"
- in "first-words mode in the settings": "it is chosen in the settings, kept, and given to practice"
- "練習する puts a turned phrase not due yet after one that is due"
- in "the footer and the calendar": "the footer has ホーム, カレンダー and フレーズ集, with ホーム shown"
- in "the footer and the calendar": "home keeps the ways into practice, has no leaves and no 復習する, and loses what moved to the calendar"
- in "the footer and the calendar": "練習する is full width, with no book beside it"
- in "the footer and the calendar": "the カレンダー tab opens the calendar, and ホーム brings home back"
- in "the footer and the calendar": "the footer is not shown in practice, in the 3-second challenge, on the settings, or on the contents of a set"
- in "no leaf criteria and no rules sheet": "no ？ and no criteria on the calendar, in practice or in the 3-second challenge either"
- in "what 練習する practises": "練習する gives the groups in order: new, missed, one try, due, then not due yet"
- in "what can be tapped is raised, what is only shown is flat": "nothing on home is removed"
- in "home is simpler": "the count is the questions 練習する gives: PRACTICE_SIZE at most, fewer when fewer phrases are on"
- in "home is simpler": "with no phrase on there is no button and no count; the count is not shown on the calendar"
- in "one flat look on every screen": "home, 型をえらぶ, the calendar and the settings: what is tapped has a face and a 2-point border, what is shown is flat"
- in "one flat look on every screen": "practice and the 3-second challenge: 言えた and 言えなかった have one shape and differ only in colour"
- in "the sets of spec 094": "turned on, a set takes its colour and its phrases are practised"
- in "the sets of spec 096": "turned on, 体調が悪いとき takes its colour and its 10 phrases are practised"
- in "the id of the 練習する button (spec 097)": "with phrases on, the 練習する button of home has the id practise-button"
- in "the daily notification (R-35, #294)": "practice today takes today's notification away"
- in "練習する starts with today's pattern (spec 124)": "練習する shows the card of today's pattern, its sentences, then today's share: PRACTICE_SIZE sentences in all (spec 124)"
- in "練習する starts with today's pattern (spec 124)": "the pattern of 練習する is the one on the card of 今日のひとこと目 (spec 124)"
- in "練習する starts with today's pattern (spec 124)": "with no chunk on, 練習する starts at the first sentence with no pattern card (spec 124)"
- in "練習する starts with today's pattern (spec 124)": "the sentences of 練習する do not stay for the practice of today's pattern after it (spec 124)"
- in "もう少し練習する (spec 125)": "もう少し練習する climbs the next pattern, then today's share goes on (spec 125)"
- in "替えて言う after the sentences of the pattern (spec 128)": "練習する shows the SWAP_CARDS swaps of today's pattern after its two sentences; they are not saved, do not move N / T, and are not among the ten (spec 128)"
- in "続きを言う and 場面で言う after 替えて言う (spec 129)": "練習する shows the opening of 続きを言う and the question of 場面で言う of today's pattern after its swaps; they are not saved, do not move N / T, and are not among the ten (spec 129)"
- in "a missed step of the ladder comes back with one hint (spec 131)": "練習する: a missed swap of today's pattern comes back after today's share with the sentence it is built on; it is not saved and the press is still ten sentences (spec 131)"
- in "after a practice ends by itself (spec 132)": "a notice practice after 練習する has ended starts at its own first sentence with no pattern card, and is ten sentences (spec 132)"
- in "after a practice ends by itself (spec 132)": "もう少し練習する shows the swaps of the next pattern after its two sentences (spec 132)"
- in "study time (R-31)": "a mark in practice saves the time from the card being shown to the mark, and home counts it"
- in "today's amount (R-33)": "home has no line of today's amount (#462): while some is left, the button is 練習する with the count of the round"
- in "today's amount (R-33)": "練習する gives what is left of the amount first; when a round leaves some, home still says 練習する and the end says nothing; the next round finishes it"
- in "today's amount (R-33)": "a set turned off is not in the amount"
- in "today's amount (R-33)": "the amount moves to the new day at local midnight"
- in "a phrase from the share menu (R-34, #390)": "a phrase with no Japanese, among phrases that can be practised, is never a question and is not in today's amount"
- in "the shape of home (spec 130)": "the card of 今日のひとこと目 shows the first words, the meaning, an example with the pattern words in the colour of the pattern, and 練習する with no count (spec 130)"
- in "the shape of home (spec 130)": "with no chunk on, 練習する stays at the bottom of home with no count, and there is no card and no tile (spec 130)"
- in "言えなかった goes on at once (spec 133)": "練習する: 言えなかった on every step of the ladder goes on to the next step at once; the sentences are saved as missed, and no step shows 言い直した (spec 133)"
- in "the end of today's amount: the praise on the end screen, a still mark on home (spec 167)": "a 練習する that finishes today's amount ends with the mark and its fireworks, and ホームに戻る works while they play; home then has no 「できた！」, a still mark at the top right of the card read as 今日の分は終わり, and もう少し練習する (spec 167)"
- in "疑問形 and the question patterns (spec 157)": "練習する shows the 疑問形 card of today's pattern second among its swaps, labelled 替えて言う・疑問形 with the 型 chip, and saves nothing (spec 157)"
- in "the end of the first practice of a new install (spec 159)": "a new install that finishes today's amount in its first 練習する ends with 今日の分は終わり, the mark and line of はじめて、今日の分が終わった, and one success tap (spec 159)"
- in "今日の練習 follows the chosen scene (spec 178)": "today's pattern is one of the scene saved, here 日常生活, and 練習する climbs it (spec 178)"

**Changed beyond the word (21):**

- "練習する in the middle, フレーズを足す as a + button": the button has `icon-chevron` and no `icon-play`
- "home opens with today's first words": 今日の10問 in place of 今日のひとこと目, no `today-date`, `icon-chevron` in place of `icon-play`
- "the card moves to the next day at midnight": the two checks of `today-date` go (the first words still change at midnight); its unused `after` goes with them
- "the look of today's card": the first words 28 / 34, the meaning 16, no `today-date`; the texts of the card start 「TODAY'S PRACTICE」, 「今日の10問」, 「約3分で練習できます」, 「仕事」, 「基本のひとこと」, then the first words and the meaning
- in "what can be tapped is raised, what is only shown is flat": "home takes the sizes of the mock, so it fits on one screen of a 375 x 812 iPhone": the title 今日の10問, its row has gap 12 (was 8), the first words 28 / 34
- in "home is simpler": "on home, the only leaf is the logo: none in the dashboard, on 今日のひとこと目 or on the last-said row": 今日の10問 and `today-first` in place of 今日のひとこと目 and `today-date`
- in "home is simpler": "today's phrase is heavy 36 with line height 42, and the last-said phrase heavy 20 with line height 26 on one line", **renamed** "today's phrase is heavy 28 with line height 34, and the last-said phrase heavy 20 with line height 26 on one line": 28 / 34
- in "home is simpler": "there are no lines above 練習する; the button says how many questions, in the look of its label": the chevron comes after the label and the button has no `icon-play`; the word
- in "one flat look on every screen": "the bubble of 今日のひとこと目 and the track of the challenge bar are flat": the first words now sit in the row of the scene, so the card itself is read for its flat white
- in "the count of the ten sentences in 練習する (spec 161)": "練習する shows 「1 / 10」 on the pattern card and, at each sentence, which of the ten it is, the same 10 as 「10問・約3分」 of home; the swaps keep the number and nothing shows 今日 N / M (spec 161)": home shows 今日の10問 and 約3分で練習できます in place of the texts of `today-plan`; the word
- in "today's amount (R-33)": "when the amount is done, the button is もう少し練習する, and it practises as 練習する did": `icon-chevron` in place of `icon-play`; the word
- in "home fits on one screen (spec 136)": "the card of 今日のひとこと目 has no stairs: its title and date stand alone, with no picture and no names of the steps (spec 136)": the head is found by 今日の10問, the card's texts start 「TODAY'S PRACTICE」, 「今日の10問」, 「約3分で練習できます」, the order starts at 今日の10問 (the names it checks absent, 声に出す … 質問に答える, are still absent)
- in "home fits on one screen (spec 136)": "with 今日のひとこと目, the empty row under home takes no height, and the card and the tiles are lower, so home fits on one screen (spec 136)": the first words 28 / 34; the word
- in "text that keeps its place at large text sizes (spec 139)": "on home, the app name, the title, date and first words of 今日のひとこと目, 練習する, the names of the tiles, この7日間 and the tab names stop at MAX_FONT_SCALE, and so do the heading and the chips of the scenes on 型をえらぶ (spec 139)": 今日の10問 and every text of `today-week` are capped, in place of the title and the date
- in "the hero of home: … (spec 146)": "before today's amount is done, the hero shows 「10問・約3分」 and 「10問で終わります」 right over 練習する, read as one element; no 「できた！」 (spec 146)": the title 今日の10問 (heavy 26) and 約3分で練習できます (soft 14), no 「…問で終わります」, the minutes before the example and the example before the button; the word
- in "the hero of home: … (spec 146)": "once today's amount is done, the same card has a mark at its top right in place of 「できた！」 (spec 167), keeps today's first words, meaning and example with 聞く, and drops 「10問・約3分」 (spec 146)": the mark is in `today-side`, in the row of the title, after the title and before `today-week` and the first words; the card's texts start 「TODAY'S PRACTICE」, 「今日の10問」; no `today-minutes`
- in "the hero of home: … (spec 146)": "once done, the way to more practice on the card is the quiet outline 「もう少し練習する」, and it climbs today's pattern as 練習する does (spec 146)": `icon-chevron` in place of `icon-play`; the word
- in "the hero of home: … (spec 146)": "with no card (the chunk set off), 練習する at the bottom stays primary, also when the amount is done, and nothing says 「10問・約3分」 or 「できた！」 (spec 146)": no `today-minutes` in place of no `today-plan`; the word
- in "the hero of home: … (spec 146)": "「10問・約3分」, 「10問で終わります」 and the mark that took the place of 「できた！」 (spec 167) stop at MAX_FONT_SCALE, as the title of the card does (spec 146)": `today-minutes` and 今日の10問 are capped
- in "the colours of #608 on home: … (spec 148)": "練習する is the deep green with a white label and keeps its 2-point border; once today's amount is done, the small gold mark went with 「できた！」 (spec 167) and the card has the mark only (spec 148)": the card's texts start 「TODAY'S PRACTICE」, 「今日の10問」; the word
- in "first-run onboarding: … (spec 153)": "a new install starts from the hero as before (10問・約3分), gets the two lines over its first sentence and the bubble over its first marks, and neither again, after a restart included (spec 153)": 今日の10問 and 約3分で練習できます in place of the texts of `today-plan`

Two helpers change with them: `monthDay` goes (no date is left to check), and `startToday` of the group of spec 178 presses 練習を始める.

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/179-today-practice-card.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src` piped to `git patch-id --stable` prints the same id as `git patch-id --stable < work-items/179-today-practice-card.patch` (`f12deb72cb74e346bb83d1fa9f6d97caf2cc2a6b` when this spec was written) |
| AC-2 | The new tests pass | The commands of "The tests (AC-2)": `ac2.txt` counts `5 passed` and no `failed` |
| AC-3 | Only the files in Scope change, and the existing tests change only as listed | `git diff --name-only origin/main...HEAD` prints only `src/App.tsx`, `src/App.test.tsx`, `src/ui.tsx`, `specs/179-today-practice-card.md`, `work-items/179-today-practice-card.md`, `work-items/179-today-practice-card.patch` and files under `.koba/evidence/179/`; no `src/Practice.tsx`, no `src/storage/`, no `e2e/`, no `package.json` or `package-lock.json`. `git diff origin/main...HEAD -- ':(glob)src/**/*.test.ts*'` removes exactly one line that starts with `test(`, `it(` or `describe(` (after its indent): the renamed test above. `git diff origin/main...HEAD -- src/App.test.tsx` removes 190 lines (lines that start with `-` and not `---`); the commands of "The changed lines (AC-3)" print `62`, the removed lines that are not a line added with 練習する → 練習を始める, each in one of the 21 tests or the helper `monthDay` listed above |
| AC-4 | The tests catch the title not counting the sentences, the minutes not following them, the scene shown when today's pattern is not of it, a step that is not today's, 今週 shown at 0, the play icon in place of the chevron, the old word 練習する, the minutes shown once today is done, and the icon of another scene | The steps of "Breaking the app (AC-4)" |
| AC-5 | The checks pass, and the tests are 5 more | `.koba/verify.sh` passes, and its `Tests:` line counts 5 tests more than the `Tests:` line of `.koba/evidence/179/baseline.txt`, the summary `koba-run` keeps of its run on the branch before the change (do not write that file by hand) (1005 against 1000 when this spec was written: 5 added, 99 changed as listed above, 1 renamed, none removed) |

## The tests (AC-2)

```sh
mkdir -p .koba/evidence/179
E=.koba/evidence/179
npx jest src/App.test.tsx -t "spec 179" > $E/ac2-full.txt 2>&1
grep -e '● ' -e 'Tests:' $E/ac2-full.txt > $E/ac2.txt
command rm $E/ac2-full.txt
```

## The changed lines (AC-3)

```sh
E=.koba/evidence/179
git diff -U0 origin/main...HEAD -- src/App.test.tsx | grep '^-[^-]' | cut -c2- | sed 's/練習する/練習を始める/g' | sort > $E/removed.txt
git diff -U0 origin/main...HEAD -- src/App.test.tsx | grep '^+[^+]' | cut -c2- | sort > $E/added.txt
comm -23 $E/removed.txt $E/added.txt | wc -l
command rm $E/removed.txt $E/added.txt
```

## Breaking the app (AC-4)

Run the steps after the change is committed on the branch, in zsh on macOS (the `sed -i ''` lines are for its BSD sed, `perl` is the one macOS ships, and `${=F}` splits the list in zsh), from the root of the repository. Each break is for the run only.

1. Keep a copy of the file the steps change (temporary), and set the helpers:

```sh
mkdir -p .bak/s179 .koba/evidence/179
: > .koba/evidence/179/ac4.txt
F="App.tsx"
for f in ${=F}; do command cp -f "src/$f" ".bak/s179/$f.orig"; done
put_back() { for f in ${=F}; do command cp -f ".bak/s179/$f.orig" "src/$f"; done; }
run() { echo "== $1" >> .koba/evidence/179/ac4.txt; npx jest src/App.test.tsx 2>&1 | grep -e '  ● ' -e 'Tests:' | tee -a .koba/evidence/179/ac4.txt; }
st() { git diff --no-index --numstat ".bak/s179/$1.orig" "src/$1" | cut -f1,2 | tee -a .koba/evidence/179/ac4.txt; }
```

2. **The title says PRACTICE_SIZE whatever the practice runs:**

```sh
sed -i '' 's/              size={todaySize}/              size={PRACTICE_SIZE}/' src/App.tsx
st App.tsx; run 2; put_back
```

3. **The minutes are always 3:**

```sh
sed -i '' 's/              minutes={Math.max(1, Math.round((todaySize \* SESSION_MINUTES) \/ PRACTICE_SIZE))}/              minutes={SESSION_MINUTES}/' src/App.tsx
st App.tsx; run 3; put_back
```

4. **The scene and step are shown when today's pattern is not of the scene:**

```sh
sed -i '' 's/              scene={todayOfScene ? { name: scene.name, icon: scene.icon, step: stepOfToday.name } : undefined}/              scene={{ name: scene.name, icon: scene.icon, step: stepOfToday.name }}/' src/App.tsx
st App.tsx; run 4; put_back
```

5. **The step on the card is always 基本のひとこと:**

```sh
sed -i '' "s/icon: scene.icon, step: stepOfToday.name }/icon: scene.icon, step: '基本のひとこと' }/" src/App.tsx
st App.tsx; run 5; put_back
```

6. **今週 is shown at 0:**

```sh
perl -0pi -e 's/done \|\| practisedDays > 0/done || practisedDays >= 0/g; s/\{practisedDays > 0 \? \(\n(\s*)<View testID="today-week"/{practisedDays >= 0 ? (\n$1<View testID="today-week"/' src/App.tsx
st App.tsx; run 6; put_back
```

7. **The button keeps the play icon and has no chevron:**

```sh
sed -i '' 's/      trail="chevron"/      icon="play"/' src/App.tsx
st App.tsx; run 7; put_back
```

8. **The button still says 練習する:**

```sh
sed -i '' "s/      label={amountDone ? 'もう少し練習する' : '練習を始める'}/      label={amountDone ? 'もう少し練習する' : '練習する'}/" src/App.tsx
st App.tsx; run 8; put_back
```

9. **The minutes stay once today's amount is done:**

```sh
sed -i '' 's/              {practise \&\& !done ? (/              {practise ? (/' src/App.tsx
st App.tsx; run 9; put_back
```

10. **The picture is the same icon for every scene:**

```sh
sed -i '' "s/<Icon name={scene.icon ?? 'bubble'} size={28}/<Icon name=\"bubble\" size={28}/" src/App.tsx
st App.tsx; run 10; put_back
```

`st` must print 1 and 1 in every step but step 6, where it prints 3 and 3. Each run has 371 tests. The runs must report:

- step 2, 1 failed ("with fewer phrases on than ten, the title counts the sentences 練習を始める runs, …") and 370 passed;
- step 3, the same 1 failed and 370 passed;
- step 4, 1 failed ("with no pattern of the scene on, the card shows no scene and no step, …") and 370 passed;
- step 5, 1 failed ("the step on the card is the one 練習を始める counts for: …") and 370 passed;
- step 6, 4 failed and 367 passed: "the look of today's card", "今週○日 sits beside the title of この7日間, …" (spec 147), "the card of 今日のひとこと目 has no stairs: …" (spec 136) and "今週は N日 続いています sits at the right of the title, …";
- step 7, 6 failed and 365 passed: "練習する in the middle, フレーズを足す as a + button", "home opens with today's first words", "there are no lines above 練習する; …", "when the amount is done, the button is もう少し練習する, …", "once done, the way to more practice on the card is the quiet outline 「もう少し練習する」, …" (spec 146) and "the card shows TODAY'S PRACTICE, …";
- step 8, 94 failed and 277 passed: the tests that press or look for 練習を始める on home (the list of the button's word above, the changed tests that read the word, and four of the new tests);
- step 9, 1 failed ("once today's amount is done, the same card has a mark at its top right …", spec 146) and 370 passed;
- step 10, 1 failed ("the card shows TODAY'S PRACTICE, …") and 370 passed.

11. Remove the copy and check that nothing is left changed:

```sh
git diff origin/main...HEAD -- src | git patch-id --stable | tee -a .koba/evidence/179/ac4.txt
command rm .bak/s179/*.orig && rmdir .bak/s179 .bak
git status --short -- . ':!.koba'
```

The patch id must be the id of AC-1, and `git status` must print nothing. `.bak/` is never committed.

## Seen when this spec was written

On `origin/main` (33c1538) with `origin/koba/178-today-follows-the-scene` (00cfd7f) merged into it: `npm run verify` passed with 1000 tests before the change and 1005 with it (committed on a local branch). The breaks of steps 2 to 10 gave the counts written under step 10. The five new tests took about 0.1 s each on a Mac; no test needs a longer timeout. The comment above `HERO_HEIGHT` in `src/HomeHero.tsx` says 練習を始める stays within easy reach under the line of the day; with this spec the button is 練習を始める, so the comment is true as it stands and follow-up #733 needs no change.

## Decisions for a human

- **練習する becomes 練習を始める, against decision 011, item 7** ("Kept as they are: the main button's word 「練習する」"). The owner's mock and #730 ask for 練習を始める; the decision is not edited here. Should the owner's PR amend decision 011, item 7? 型をえらぶ keeps its own 練習する (`patterns-start`): should it also become 練習を始める?
- **No icon before the label** (assistant's choice). #730 drops the microphone; the play triangle the button had also goes, so the button is the word and a chevron, as the mock shows apart from the microphone. Keep the triangle instead?
- **今日のN問 counts the real sentences.** N is the T of 「N / T」 of the practice the button starts (spec 161): 10 with ten or more phrases on, fewer otherwise, never a promise the practice does not keep. The minutes are spec 146's 3 for 10, in proportion and at least 1: still an estimate, not measured. Should the minutes come from the study time recorded (R-31) once there is enough of it?
- **「10問で終わります」 and the date go.** The title 今日の10問 says the size and that it ends; the mock has no date. Is anything missed without them?
- **Today's first words and meaning stay** (28 pt, beside the picture) under the scene and step pills. The mock shows the step name large and no pattern; here the step is a pill and the pattern stays the large line, because it is what the practice starts with and many specs read it. Should the step name take the large line and the first words go?
- **The example is today's pattern's** (`CHUNK_EXAMPLES[today.chunkId]`, as spec 130), not the scene's `exampleOf` of spec 175 (assistant's choice, against the plan of the series). Today's pattern is one of the scene since spec 178, so its example is a sentence of the scene; it changes every day and matches what 練習を始める practises, keeps 聞く and the pattern colour, while `exampleOf` would show the same sentence every day. `exampleOf` stays for the scene cards (spec 180). Is that right?
- **今週 is on the card and in この7日間.** R-31 puts 「今週○日」 beside the title of この7日間, and this spec does not change the requirements; spec 183 redraws この7日間 and can take it off there once the owner changes R-31. Keep both meanwhile?
- **「続いています」** is the mock's word, but 今週○日 counts days with a try, not days in a row (spec 147: no streak that breaks). 「今週は3日 練習しました」 would say exactly that. Which words?
- **TODAY'S PRACTICE is English** in a UI that is Japanese (the working rules); it is the mock's label, small, and VoiceOver reads it as 今日の練習. Keep it, or write 今日の練習?
- **The scene pill says 仕事, not 「仕事のミーティング」**: the scenes of spec 175 are 仕事 and 日常生活. Finer scenes are a later spec.
- **The picture is the drawn icon of the scene** (the calendar for 仕事, the bubble for 日常生活, chosen by spec 175) on the flat colour; photos wait for the owner's files (spec 184). Are those icons right for a picture of the scene?
- **With no pattern of the scene on**, the card shows no picture and no pills: it would name a scene the practice does not count for. The head, the first words, the example and the button stay.
- **Home may no longer fit on one screen** (spec 136): the card gains the pill, the larger title, the minutes and the row of the scene, and loses the date row and the plan row. Jest cannot measure it; this is the first item of `human_check`.
- **The E2E flows** `e2e/attempts.yaml`, `e2e/default-set.yaml`, `e2e/hint.yaml`, `e2e/listen.yaml`, `e2e/look.yaml` and `e2e/practice.yaml` press or look for 練習する or 今日のひとこと目 on home; they are off the gate and not changed here, so they fail when run by hand until a follow-up changes them.
- **Test names keep the old words** (練習する, 今日のひとこと目, 「10問・約3分」) so that each changed test is found by its name; only the one whose name gave the old size (36) is renamed. Rename them in a later spec?
- **Follow-ups.** #733: resolved with no change (see "Seen when this spec was written"); it can be closed with this spec. #743: its first point is checked by the last new test; the other three (a failed `stepProgress.record` shows nothing, a practice with もう少し練習する records one step, the notifications follow a saved 日常生活) are not about the card and remain.
