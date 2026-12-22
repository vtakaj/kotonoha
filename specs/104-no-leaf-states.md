---
id: 104
title: No 言えた／もうちょい／まだ, no leaf colours and no 復習する; the leaf is only a mark
status: done                 # draft / approved / done (only a human can set approved)
work_item: work-items/104-no-leaf-states.md
irreversible: []
issues: [385]
human_check: [the owner looks at home, the calendar, フレーズ集 and the end of practice on a phone and finds no 言えた／もうちょい／まだ, no leaf colour per phrase, no 復習する and no ？ sheet]
---

## Purpose

#385, R-30: the owner decided that the states 「言えた／もうちょい／まだ」 are not shown any more, since even the owner could not tell what they mean. The leaf loses its colours and stays only as a mark; 「言えた／言えなかった」 in practice stays as the judgement of the moment; 「復習する」 goes, 「練習する」 does its work. The record that orders practice (spec 083) does not change, and no data changes. This is the first of the #385 specs; the study time of the last 7 days on home (R-31) is the next one.

## Scope

- In scope: `src/App.tsx`, `src/App.test.tsx`, `src/Challenge.tsx`, `src/ContinueIt.tsx`, `src/Leaf.tsx`, `src/Leaf.test.tsx`, `src/LeafRules.tsx` (deleted), `src/PhraseSets.tsx`, `src/Practice.tsx`, `src/Practice.test.tsx`, `src/SceneSay.tsx`, `src/SetContents.tsx`, `src/dashboard.ts`, `src/dashboard.test.ts`, `src/leafState.ts`, `src/practiceSelection.ts`, `src/practiceSelection.test.ts`, `e2e/attempts.yaml`, `e2e/look.yaml`, `e2e/practice.yaml`, `e2e/register.yaml`
- Out of scope: the database and the saved attempts; the order of practice (`selectPractice`, spec 083), `todayPattern`, the choice of the 3-second challenge; `src/theme.ts` (every palette entry is still used); `docs/`; every other file

## The change

The change is exactly what `work-items/104-no-leaf-states.patch` makes, on top of spec 103: apply it with `git apply work-items/104-no-leaf-states.patch` and change nothing else. In words:

1. **Home** (`src/App.tsx`): the leaves panel goes whole: the counts 言えた / もうちょい / まだ, their criterion lines, the bar, the ？ button and the sheet 葉の色の決まり (`src/LeafRules.tsx` is deleted), and 「復習する」. Its place is left empty for now (R-31 fills it). The rest of home does not change. The names `REVIEW_SLOP` / `reviewText`, still used by 場面で言う, become `SAY_SLOP` / `sayText`.
2. **Calendar**: 「言えた 今週 +N」 and 「N / 32 の型が言えた」 go, since both count leaves that turned. The tries per day, today, the streak, the month and the list of a day stay; the colours of the days (by the number of tries) stay.
3. **フレーズ集**: no leaf per phrase in the contents of a set (`src/SetContents.tsx`); the count 「N回」 of 言えた stays. The leaf of each set in the list of sets stays (it is not a state).
4. **The end of practice** (`src/Practice.tsx`): the section 「今日、言えた」 and the leaf of each row go; one list 「練習したフレーズ」 with the label 言えた／言えなかった of each row stays, under the heading 「Nフレーズ、口に出した！」.
5. **The leaf** (`src/Leaf.tsx`): only a mark, hidden from accessibility, with two faces (`turning`, `turned`); its labels and the testIDs `leaf-${state}` / `leaf-off` go, and so does the prop `decorative` and its uses in `App`, `Challenge`, `ContinueIt`, `SceneSay` and `PhraseSets`.
6. **What only served the removed UI goes**: `LEAF_LABEL` and `LEAF_ORDER` (`src/leafState.ts`), `selectAlmost` and `Ranked.state` (`src/practiceSelection.ts`), `leaves`, `gainThisWeek`, `patterns.said` and the argument `phrases` (`src/dashboard.ts`). `leafState`, `runDays`, `intervalDays`, `isDue` and `selectPractice` stay as they are.
7. **e2e**: the four flows wait for 「練習したフレーズ」 in place of 「今日、言えた」, check `id: said-count` in place of `leaf-turning` / `leaf-pale`, and no longer assert 「はじめて／言えず」 (register checks 「Hitokotome」 instead).

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/104-no-leaf-states.patch` succeeds on the branch |
| AC-2 | No state names are left in the app | `git grep -n -e "もうちょい" -e "葉の色の決まり" -e "今日、言えた" -e "復習する" -- src ':!*.test.ts' ':!*.test.tsx'` prints nothing |
| AC-3 | The sheet and the 復習する selection are gone | `git ls-files src/LeafRules.tsx` prints nothing; `git grep -n -e "selectAlmost" -e "LEAF_LABEL" -e "LEAF_ORDER" -e "gainThisWeek" -- src` prints nothing |
| AC-4 | The order of practice does not change | `git diff origin/main...HEAD -- src/practiceSelection.ts` removes `selectAlmost` with its comment and the field `state` of `Ranked`, and adds only the lines without `state`; the group is still `last.result === 'ng' ? 1 : leafState(results) === 'turning' ? 2 : isDue(results, now) ? 3 : 4`; `src/practiceSelection.test.ts` passes |
| AC-5 | Home, the end of practice and the leaf show no state | `src/App.test.tsx` › "home has no 復習する", "no leaf criteria and no rules sheet" › "home has no criteria, no ？ and no sheet, whatever the leaves are, and back on home is left to the system", `src/Practice.test.tsx` › "the end screen has no 今日、言えた and no leaf", `src/Leaf.test.tsx` › "no leaf names a state" and `src/dashboard.test.ts` › "no leaf states in the figures" pass |
| AC-6 | The test of the end screen catches 今日、言えた | In the working tree, change `<Text style={styles.endHeading}>練習したフレーズ</Text>` in `src/Practice.tsx` to `<Text style={styles.endHeading}>今日、言えた</Text>` and run `npx jest src/Practice.test.tsx -t "the end screen has no 今日、言えた and no leaf"`; record in `.koba/evidence/104/` the Jest output, which must show that test failing at its `expect(screen.queryByText('今日、言えた')).toBeNull()`; revert |
| AC-7 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` prints only the files in Scope, `specs/104-no-leaf-states.md`, `work-items/104-no-leaf-states.md`, `work-items/104-no-leaf-states.patch`, and files under `.koba/evidence/104/` |
| AC-8 | The checks pass, with 13 fewer tests | `.koba/verify.sh` passes; the `Tests:` line of `npx jest` shows the total on `git merge-base origin/main HEAD` minus 13 (tests of the removed UI go; see below) |

Tests that go or are renamed (44 names, at the base):
  - `src/App.test.tsx` › "the list shows the leaf of each phrase"
  - `src/App.test.tsx` › "the end of practice lists the leaves that turned"
  - `src/App.test.tsx` › "the end of practice with no leaf turned"
  - `src/App.test.tsx` › "a failed save does not turn a leaf"
  - `src/App.test.tsx` › "the list shows the new state after practice"
  - `src/App.test.tsx` › "a phrase that could not be said stays pale"
  - `src/App.test.tsx` › "no mark, pale leaf"
  - `src/App.test.tsx` › "a failed save leaves the leaf pale"
  - `src/App.test.tsx` › "a corrected phrase keeps its place and its leaf"
  - `src/App.test.tsx` › "the phrase sets screen › a masked leaf keeps its count"
  - `src/App.test.tsx` › "型の練習 in the patterns panel"
  - `src/App.test.tsx` › "home has 復習する under もうちょい"
  - `src/App.test.tsx` › "home has no 復習する when the only もうちょい phrase is in a set that is off"
  - `src/App.test.tsx` › "復習する practises the もうちょい phrases"
  - `src/App.test.tsx` › "the look of 復習する"
  - `src/App.test.tsx` › "the footer and the calendar › home keeps the ways into practice and the leaves, and loses what moved to the calendar"
  - `src/App.test.tsx` › "the leaf criteria and the rules sheet › each count has its criterion in one soft line under it, and nothing else is added"
  - `src/App.test.tsx` › "the leaf criteria and the rules sheet › the ？ is a small button with a 2-point border at the top right of the leaves panel, with a hit area of 44"
  - `src/App.test.tsx` › "the leaf criteria and the rules sheet › the ？ opens the sheet 葉の色の決まり over home, with the three rules, the order of 練習する and 閉じる"
  - `src/App.test.tsx` › "the leaf criteria and the rules sheet › the examples of the sheet are what the leaf rules make of them"
  - `src/App.test.tsx` › "the leaf criteria and the rules sheet › the order line follows the selection of 練習する"
  - `src/App.test.tsx` › "the leaf criteria and the rules sheet › the sheet closes with 閉じる, a press on the shade, and the Android back"
  - `src/App.test.tsx` › "the leaf criteria and the rules sheet › the ？ and the criteria are only on home: not on the calendar, in practice or in the 3-second challenge"
  - `src/App.test.tsx` › "what can be tapped is raised, what is only shown is flat › on home, the small things that can be tapped have a 2-point border and no edge below: the chips, 復習する and ？"
  - `src/App.test.tsx` › "what can be tapped is raised, what is only shown is flat › on home, the last-said row and the leaves panel are flat, and only 復習する and ？ in them can be pressed"
  - `src/App.test.tsx` › "home is simpler › on home, the leaves are only in the leaves panel: none on 今日のひとこと目 or on the last-said row"
  - `src/App.test.tsx` › "home is simpler › the order of 練習する is told only in the ？ sheet"
  - `src/App.test.tsx` › "one flat look on every screen › home, the rules sheet, the calendar and the settings: what is tapped has a face and a 2-point border, what is shown is flat"
  - `src/Leaf.test.tsx` › "one shape, three colours"
  - `src/Leaf.test.tsx` › "the label names the state"
  - `src/Leaf.test.tsx` › "three faces"
  - `src/Leaf.test.tsx` › "a decorative leaf"
  - `src/Leaf.test.tsx` › "a decorative masked leaf"
  - `src/Practice.test.tsx` › "the end of practice lists only the phrases whose state rose"
  - `src/Practice.test.tsx` › "ten leaves on the end screen"
  - `src/Practice.test.tsx` › "the end screen lists what was practised › with no leaf grown, the heading counts the phrases and every phrase is listed once, first shown first"
  - `src/Practice.test.tsx` › "the end screen lists what was practised › a leaf that grew is under 今日、言えた, the others under 練習したフレーズ, and no phrase twice"
  - `src/Practice.test.tsx` › "the end screen lists what was practised › when every leaf grew there is no 練習したフレーズ"
  - `src/dashboard.test.ts` › "leaves"
  - `src/dashboard.test.ts` › "a turned phrase that was missed counts as もうちょい"
  - `src/dashboard.test.ts` › "gain this week"
  - `src/dashboard.test.ts` › "gain this week, a Sunday belongs to the week that began on the Monday before"
  - `src/practiceSelection.test.ts` › "もうちょい includes a turned phrase that was missed"
  - `src/practiceSelection.test.ts` › "the もうちょい phrases"

Tests that are new or renamed (31 names, on the branch; the renamed ones check that the removed things are absent, or the same thing without the leaf):
  - `src/App.test.tsx` › "the list shows no leaf, and the count of 言えた after practice"
  - `src/App.test.tsx` › "the end of practice lists every phrase once, with no 今日、言えた"
  - `src/App.test.tsx` › "the end of practice with nothing said"
  - `src/App.test.tsx` › "a failed save adds no 言えた to the list"
  - `src/App.test.tsx` › "the list shows the new count after practice"
  - `src/App.test.tsx` › "a phrase that could not be said has no count of 言えた"
  - `src/App.test.tsx` › "no mark, no count"
  - `src/App.test.tsx` › "a failed save leaves no count of 言えた"
  - `src/App.test.tsx` › "a corrected phrase keeps its place and its count"
  - `src/App.test.tsx` › "the phrase sets screen › a phrase of a set that is off keeps its count"
  - `src/App.test.tsx` › "型の練習 is the chip on home, and the calendar has no patterns panel"
  - `src/App.test.tsx` › "home has no 復習する"
  - `src/App.test.tsx` › "the footer and the calendar › home keeps the ways into practice, has no leaves and no 復習する, and loses what moved to the calendar"
  - `src/App.test.tsx` › "no leaf criteria and no rules sheet › home has no criteria, no ？ and no sheet, whatever the leaves are, and back on home is left to the system"
  - `src/App.test.tsx` › "no leaf criteria and no rules sheet › no ？ and no criteria on the calendar, in practice or in the 3-second challenge either"
  - `src/App.test.tsx` › "what can be tapped is raised, what is only shown is flat › on home, the small things that can be tapped have a 2-point border and no edge below: the chips"
  - `src/App.test.tsx` › "what can be tapped is raised, what is only shown is flat › on home, the last-said row is flat with nothing to press, and there is no leaves panel"
  - `src/App.test.tsx` › "home is simpler › on home, the only leaf is the logo: none in the dashboard, on 今日のひとこと目 or on the last-said row"
  - `src/App.test.tsx` › "home is simpler › the order of 練習する, which named the states, is told nowhere (R-30)"
  - `src/App.test.tsx` › "one flat look on every screen › home, the calendar and the settings: what is tapped has a face and a 2-point border, what is shown is flat"
  - `src/Leaf.test.tsx` › "one shape, two colours"
  - `src/Leaf.test.tsx` › "no leaf names a state"
  - `src/Leaf.test.tsx` › "two faces"
  - `src/Leaf.test.tsx` › "the leaf is only a mark"
  - `src/Practice.test.tsx` › "the end screen has no 今日、言えた and no leaf"
  - `src/Practice.test.tsx` › "ten phrases on the end screen"
  - `src/Practice.test.tsx` › "the end screen lists what was practised › the heading counts the phrases and every phrase is listed once, first shown first"
  - `src/Practice.test.tsx` › "the end screen lists what was practised › a phrase said for the first time is listed with the others, and no phrase twice"
  - `src/Practice.test.tsx` › "the end screen lists what was practised › when every phrase was said, every phrase is under 練習したフレーズ"
  - `src/dashboard.test.ts` › "no leaf states in the figures"
  - `src/practiceSelection.test.ts` › "a turned phrase that was missed comes with the missed ones"

Existing tests that keep their name and change (61; each only loses its checks of a leaf state, the leaves panel, 復習する, the rules sheet, 今日、言えた, 今週 +N or the patterns said, or seeds no longer needed for them; what they check of the rest does not change):
  - `src/App.test.tsx` › "several phrases in a row"
  - `src/App.test.tsx` › "the title is hidden during practice"
  - `src/App.test.tsx` › "the list shows a result whose save finished after practice ended"
  - `src/App.test.tsx` › "the pairs are registered in pasted order"
  - `src/App.test.tsx` › "the top screen has the new look"
  - `src/App.test.tsx` › "a phrase is a card"
  - `src/App.test.tsx` › "a card is corrected with the pencil"
  - `src/App.test.tsx` › "the system back on Android › back during practice shows the list and keeps the marked result"
  - `src/App.test.tsx` › "the system back on Android › back at the end of practice shows the list"
  - `src/App.test.tsx` › "pattern practice ends with the end screen"
  - `src/App.test.tsx` › "the phrase sets screen › turning a set off and on"
  - `src/App.test.tsx` › "the phrase sets screen › practice › practice leaves out a set that is off"
  - `src/App.test.tsx` › "the phrase sets screen › practice › nothing to practise with every set off"
  - `src/App.test.tsx` › "the phrase sets screen › the contents of a set that is off"
  - `src/App.test.tsx` › "the phrase sets screen › 自分のフレーズ off"
  - `src/App.test.tsx` › "the phrase sets screen › 自分のフレーズ off, the app's phrases on"
  - `src/App.test.tsx` › "the phrase sets screen › turning a set of one\"
  - `src/App.test.tsx` › "the dashboard"
  - `src/App.test.tsx` › "the dashboard leaves out sets that are off"
  - `src/App.test.tsx` › "the look of the dashboard"
  - `src/App.test.tsx` › "the look of the dashboard with nothing in it"
  - `src/App.test.tsx` › "the dashboard reads aloud"
  - `src/App.test.tsx` › "the dashboard looks themed"
  - `src/App.test.tsx` › "home opens with today's first words"
  - `src/App.test.tsx` › "the card practises today's pattern"
  - `src/App.test.tsx` › "no card without the chunk set"
  - `src/App.test.tsx` › "the look of today's card"
  - `src/App.test.tsx` › "home shows the phrase said last"
  - `src/App.test.tsx` › "no row before anything was said"
  - `src/App.test.tsx` › "the row sits under today's card"
  - `src/App.test.tsx` › "home has the 3-second challenge"
  - `src/App.test.tsx` › "no challenge without the chunk set"
  - `src/App.test.tsx` › "the challenge saves nothing"
  - `src/App.test.tsx` › "home has the scenes"
  - `src/App.test.tsx` › "a scene practises its patterns"
  - `src/App.test.tsx` › "the look of the scenes"
  - `src/App.test.tsx` › "the footer and the calendar › the calendar shows what moved off home, in order, and only the days and the months can be pressed"
  - `src/App.test.tsx` › "the month view of the calendar › today is chosen when the calendar opens, and its list shows the phrases said, each once, the last said first"
  - `src/App.test.tsx` › "the month view of the calendar › the month and the day chosen follow the clock into a new month"
  - `src/App.test.tsx` › "what can be tapped is raised, what is only shown is flat › the panels of the calendar are flat; the days stay as they were"
  - `src/App.test.tsx` › "what can be tapped is raised, what is only shown is flat › home takes the sizes of the mock, so it fits on one screen of a 375 x 812 iPhone"
  - `src/App.test.tsx` › "what can be tapped is raised, what is only shown is flat › nothing on home is removed"
  - `src/App.test.tsx` › "one flat look on every screen › practice and the 3-second challenge: 言えた and 言えなかった have one shape and differ only in colour"
  - `src/App.test.tsx` › "the id of the 練習する button (spec 097) › with no phrase on, home has no element with the id practise-button"
  - `src/App.test.tsx` › "続きを言う › a whole round: ten questions from ten chunks, the count of 言えた at the end, back to home, and nothing saved"
  - `src/App.test.tsx` › "続きを言う › no 続きを言う without the chunk set"
  - `src/App.test.tsx` › "場面で言う › home has a small 場面で言う button at the end of the heading 場面からえらぶ, and no new card"
  - `src/App.test.tsx` › "場面で言う › a whole round: ten questions of the scenes, the count of 言えた at the end, back to home, and nothing saved"
  - `src/App.test.tsx` › "場面で言う › no 場面で言う without the chunk set"
  - `src/Leaf.test.tsx` › "size"
  - `src/Leaf.test.tsx` › "the masked leaf"
  - `src/Practice.test.tsx` › "going on after a failed save"
  - `src/Practice.test.tsx` › "a phrase that was said does not come back"
  - `src/Practice.test.tsx` › "practice ends when the queue is empty"
  - `src/Practice.test.tsx` › "the look after the answer"
  - `src/Practice.test.tsx` › "the look of the end screen"
  - `src/Practice.test.tsx` › "every text has a palette colour and the typeface"
  - `src/Practice.test.tsx` › "the end screen lists what was practised › the look of the end screen with the list"
  - `src/dashboard.test.ts` › "today"
  - `src/dashboard.test.ts` › "patterns"
  - `src/practiceSelection.test.ts` › "pattern practice of a scene"

(A prototype was made before writing this spec, on the branch of spec 103 (`koba/103-say-again`, 79da7e7): with the patch, `npx tsc --noEmit` and `npx oxlint --deny-warnings src` print no error and `npx jest` passes 655 tests, 668 on that branch minus 13. The same change on origin/main 4c2bbf3 (before spec 103) passed 645 of 658. On the iOS simulator, home showed no leaves panel and no 復習する, and the rest of home as before. The patch is made against spec 103; it is run after the pull request of spec 103 is merged.)

## Decisions for a human

- **The colours of the days on the calendar stay.** They show the number of tries of a day, not a state of a phrase, though they use the palette entries `leafPale`, `leafTurning` and `leafTurned`.
- **The leaf of each set in the list of sets stays,** and the leaf mark of the 3-second challenge, 続きを言う and 場面で言う stays: neither is a state of a phrase.
- **The contents of a set that is off lose their only mark of off** (a masked leaf on each phrase). The list of sets still shows off with a dashed card and the switch.
- **今週 +N and N / 32 の型が言えた go from the calendar,** since both count leaves that turned. The counts of 言えた of today, of the month and of a day stay: they count the judgement of the moment.
- **The place of the leaves panel on home is left empty** until R-31 puts the study time of the last 7 days there.
- **`e2e/` is outside the gate;** the four flows are changed only where they named what is removed. Running them is the owner's choice.
