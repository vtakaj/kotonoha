---
id: 107
title: Home shows the study time and the phrases said of the last 7 days; the calendar sums them by day, month and year
status: approved             # draft / approved / done (only a human can set approved)
work_item: work-items/107-study-time.md
irreversible: [the database goes to version 11 (a column durationMs on attempts); an older build keeps working on it, since it does not read the column]
issues: [385]
human_check: [the owner, on a phone with a new build, practises a few cards and sees the time and the phrases on home and on the calendar, with the note that earlier practice has no time]
---

## Purpose

#385, R-31: the owner decided that home shows the study time and the number of phrases practised in the last 7 days, and the calendar sums them by day, month and year. Study time is the time from showing a card to its judgement, card by card, cut at 60 seconds a card. Practice saved before this change has no time, and the calendar says so, so that it does not read as 0分.

## Scope

- In scope: `src/App.tsx`, `src/App.test.tsx`, `src/Practice.tsx`, `src/Practice.test.tsx`, `src/studyTime.ts` (new), `src/studyTime.test.ts` (new), `src/storage/database.ts`, `src/storage/database.test.ts`, `src/storage/attemptRepository.ts`, `src/storage/attemptRepository.test.ts`, `src/storage/types.ts`, `src/storage/testDatabase.ts`
- Out of scope: the order of practice; the 3-second challenge, 続きを言う and 場面で言う (they still save nothing); `docs/`; `e2e/`; every other file

## The change

The change is exactly what `work-items/107-study-time.patch` makes, on top of specs 105 and 106: apply it with `git apply work-items/107-study-time.patch` and change nothing else. The patch applies only once both are merged into main (#445, #447); if it does not apply, stop and write a record instead of changing it. In words:

1. **Record** (`src/storage/database.ts`, `attemptRepository.ts`, `types.ts`): version 11 adds a nullable column `durationMs INTEGER` to `attempts`, only when it is missing (`PRAGMA table_info`), so it can run again. Rows saved before stay NULL, which means "no time". `add(phraseId, result, durationMs?)` saves the time rounded to a whole millisecond and a negative time as 0; with no time it saves NULL; `list()` gives `durationMs` only when there is one. The whole time is kept; the 60-second cut is made when times are summed.
2. **Timer** (`src/Practice.tsx`): starts when a card shows its Japanese sentence (in pattern practice, after the pattern card); stops at 言えた / 言えなかった; it is passed as the third argument of `onMark`. もう一度 and a tap on the card do not restart it; a retried save keeps the time of the mark; a missed phrase that comes back is a new card with its own time; the time after 言えなかった (言い直した／次へ) and the 1.5 s of the whole answer in first-words mode are not counted. Every way into `Practice` (練習する, 型の練習, the scene chips, 今日のひとこと目) records the time.
3. **Sums** (`src/studyTime.ts`): each card counts for at most 60 s (`CARD_CAP_MS`); a phrase is counted once in a period, whatever its tries and results; the last 7 days are today and the six local days before it; the time is shown in whole minutes rounded down, 「1分未満」 under a minute, 「H時間M分」 from 60 minutes; a period whose every try has no time shows 「記録なし」, a period with no try 「0分」.
4. **Home** (`src/App.tsx`): a flat panel `dash-week` 「この7日間」 in the place left empty by spec 104 (after the scenes), with 「勉強時間」 and 「口に出したフレーズ」 (N フレーズ). While a try without time is in the 7 days, the note 「時間を記録する前の練習は、時間に入っていません」.
5. **Calendar** (`src/App.tsx`): a flat panel `dash-study` 「勉強時間と口に出したフレーズ」 between the month and the list of the day, with three rows: the chosen day, the month shown and its year, each 「N分・Nフレーズ」. When a period has tries without time, the note above followed by 「。時間はM月D日の練習から数えています」 (the day of the first try with a time) or 「。時間は、これからの練習から数えます」 (no try with a time yet). The rest of the calendar does not change.

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/107-study-time.patch` succeeds on the branch |
| AC-2 | No new dependency | `git diff origin/main...HEAD -- package.json package-lock.json` prints nothing |
| AC-3 | The behaviour above holds | the new tests listed below pass |
| AC-4 | The test of home catches a time not cut at 60 s | In the working tree, change `export const cardMs = (durationMs: number) => Math.min(Math.max(durationMs, 0), CARD_CAP_MS);` in `src/studyTime.ts` to `export const cardMs = (durationMs: number) => Math.max(durationMs, 0);` and run `npx jest src/App.test.tsx -t "home shows the last 7 days"`; record in `.koba/evidence/107/` the Jest output, which must show that test failing; then undo the change |
| AC-5 | Old rows keep their place and get no time | `src/storage/database.test.ts` › "the time of a card (R-31) › version 10 to 11 adds durationMs, and every attempt saved before keeps its row with no time" passes |
| AC-6 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` prints only the files in Scope, `specs/107-study-time.md`, `work-items/107-study-time.md`, `work-items/107-study-time.patch`, and files under `.koba/evidence/107/` |
| AC-7 | The checks pass, with 31 more tests | `.koba/verify.sh` passes; the `Tests:` line of `npx jest` shows the total on `git merge-base origin/main HEAD` plus 31 |

New tests (31):
  - `src/App.test.tsx` › "study time (R-31) › home shows the last 7 days in the place of the old leaves panel: the time, cut at 60 seconds a card, and the phrases, each once"
  - `src/App.test.tsx` › "study time (R-31) › home says that practice from before the time was recorded has no time, and shows 記録なし, not 0分, when no try has one"
  - `src/App.test.tsx` › "study time (R-31) › home counts the time of the tries that have one, and keeps the note while a try without time is in the 7 days"
  - `src/App.test.tsx` › "study time (R-31) › home with nothing in the last 7 days shows 0分 and 0, with no note"
  - `src/App.test.tsx` › "study time (R-31) › a mark in practice saves the time from the card being shown to the mark, and home counts it"
  - `src/App.test.tsx` › "study time (R-31) › the calendar sums the chosen day, the month and its year, and says from when the time is counted"
  - `src/App.test.tsx` › "study time (R-31) › the calendar has no note when every try has a time, and 0分・0フレーズ on a day with no try"
  - `src/App.test.tsx` › "study time (R-31) › the calendar says the time is counted from now on when no try has a time yet"
  - `src/Practice.test.tsx` › "the time of a card (R-31) › the time runs from the card being shown to the mark"
  - `src/Practice.test.tsx` › "the time of a card (R-31) › the whole time is passed on: the 60-second cut is made where it is summed"
  - `src/Practice.test.tsx` › "the time of a card (R-31) › もう一度 and a tap on the card do not start the time again"
  - `src/Practice.test.tsx` › "the time of a card (R-31) › a retried save keeps the time of the mark"
  - `src/Practice.test.tsx` › "the time of a card (R-31) › a phrase that comes back is a new card, with its own time; the time after 言えなかった is not counted"
  - `src/Practice.test.tsx` › "the time of a card (R-31) › the time after 言えなかった is not counted when 言い直した is pressed either"
  - `src/Practice.test.tsx` › "the time of a card (R-31) › in first-words mode the 1500 ms of the whole answer after the mark is not counted"
  - `src/Practice.test.tsx` › "the time of a card (R-31) › in pattern practice the time starts after the pattern card"
  - `src/storage/attemptRepository.test.ts` › "the time of a card (R-31) › the time of a card is saved and read back, rounded to a whole millisecond"
  - `src/storage/attemptRepository.test.ts` › "the time of a card (R-31) › the whole time is kept; the 60 seconds cut is made when it is summed"
  - `src/storage/attemptRepository.test.ts` › "the time of a card (R-31) › an attempt without time is saved as NULL and read without durationMs"
  - `src/storage/attemptRepository.test.ts` › "the time of a card (R-31) › a time that is not a number is not saved, and a negative time is saved as 0"
  - `src/storage/database.test.ts` › "the time of a card (R-31) › a new database has the column durationMs on attempts, which may be NULL"
  - `src/storage/database.test.ts` › "the time of a card (R-31) › version 10 to 11 adds durationMs, and every attempt saved before keeps its row with no time"
  - `src/storage/database.test.ts` › "the time of a card (R-31) › version 11 can run again on a database that already has the column"
  - `src/studyTime.test.ts` › "study time (R-31) › a card counts for at most 60 seconds"
  - `src/studyTime.test.ts` › "study time (R-31) › a try without time (NULL, saved before R-31) adds no time and is counted as untimed"
  - `src/studyTime.test.ts` › "study time (R-31) › each phrase is counted once, whatever its tries and results"
  - `src/studyTime.test.ts` › "study time (R-31) › the last 7 days are today and the six local days before it"
  - `src/studyTime.test.ts` › "study time (R-31) › the calendar sums by day, month and year"
  - `src/studyTime.test.ts` › "study time (R-31) › the time is shown in whole minutes, rounded down, with hours from 60 minutes"
  - `src/studyTime.test.ts` › "study time (R-31) › a period whose every try has no time shows 記録なし, not 0分; a period with no try shows 0分"
  - `src/studyTime.test.ts` › "study time (R-31) › the time is counted from the day of the first try with a time"

Existing tests that change (40; none is renamed and none checks less):
  - `src/App.test.tsx` › "the row sits under today's card"
  - `src/App.test.tsx` › "home has the 3-second challenge"
  - `src/App.test.tsx` › "home has the scenes"
  - `src/App.test.tsx` › "場面で言う › home has a small 場面で言う button at the end of the heading 場面からえらぶ, and no new card"
  - `src/Practice.test.tsx` › "one press saves and shows the next phrase"
  - `src/Practice.test.tsx` › "trying again saves the same result and goes on"
  - `src/Practice.test.tsx` › "a phrase that could not be said comes back at the end"
  - `src/Practice.test.tsx` › "the marks wait for the whole answer"
  - `src/Practice.test.tsx` › "after a failed save, もう一度 retries the save"
  - `src/Practice.test.tsx` › "each phrase of a pattern is saved"
  - `src/Practice.test.tsx` › "a failed save in pattern practice"
  - `src/Practice.test.tsx` › "ordinary practice has no group"
  - `src/Practice.test.tsx` › "a tap on the card › while waiting, it shows the whole answer and the marks can be used"
  - `src/Practice.test.tsx` › "first-words mode › after the mark the whole answer shows for 1500 ms, then the next phrase"
  - `src/Practice.test.tsx` › "first-words mode › a phrase missed comes back and is judged on its first words again"
  - `src/Practice.test.tsx` › "after 言えなかった › the whole answer stays with 聞く, 言い直した and 次へ, and nothing goes on by itself"
  - `src/Practice.test.tsx` › "after 言えなかった › 聞く speaks the answer only when pressed"
  - `src/Practice.test.tsx` › "after 言えなかった › the end screen counts the one saved 言えなかった"
  - `src/Practice.test.tsx` › "after 言えなかった › in pattern practice the answer stays with its pattern words, then the next phrase of the pattern"
  - `src/storage/database.test.ts` › "database › a new database gets the default set"
  - `src/storage/database.test.ts` › "database › a new database gets the chunk set and the default set"
  - `src/storage/database.test.ts` › "database › an existing database keeps its phrases and gets the chunk set"
  - `src/storage/database.test.ts` › "database › version 4 adds settings"
  - `src/storage/database.test.ts` › "database › version 3 to 4 keeps rows and adds no set"
  - `src/storage/database.test.ts` › "database › version 5 adds set tags"
  - `src/storage/database.test.ts` › "database › version 4 to 5 keeps rows"
  - `src/storage/database.test.ts` › "database › the chunk set is added once"
  - `src/storage/database.test.ts` › "database › the phrases of the set are ordinary phrases"
  - `src/storage/database.test.ts` › "database › version 5 to 6 with the set out adds nothing"
  - `src/storage/database.test.ts` › "database › a second prepare at version 6 adds nothing"
  - `src/storage/database.test.ts` › "database › version 7 adds set_off"
  - `src/storage/database.test.ts` › "database › version 6 to 7 keeps rows"
  - `src/storage/database.test.ts` › "database › version 8 adds phrase_sets"
  - `src/storage/database.test.ts` › "database › version 7 to 8 keeps rows"
  - `src/storage/database.test.ts` › "the sets of spec 094 › a new database gets the eight sets, off, with their tags"
  - `src/storage/database.test.ts` › "the sets of spec 094 › version 8 to 9 adds the eight sets, off, and keeps every row"
  - `src/storage/database.test.ts` › "the sets of spec 094 › a new database that skips the default set gets none of them"
  - `src/storage/database.test.ts` › "the sets of spec 096 › a new database gets 体調が悪いとき, off, with its tag"
  - `src/storage/database.test.ts` › "the sets of spec 096 › version 9 to 10 adds 体調が悪いとき, off, and keeps every row"
  - `src/storage/database.test.ts` › "the sets of spec 096 › a new database that skips the default set does not get it"

What these changes are: in `src/App.test.tsx`, the check that the scene row is the last child of home becomes that the last two are the scene row and `dash-week`; in `src/Practice.test.tsx`, each check of the calls of `onMark` gains a third argument `expect.any(Number)`; in `src/storage/database.test.ts`, the version checks go from 10 to 11, and the inserts into `attempts` name their four columns, since the table now has five.

(A prototype was made before writing this spec, first on origin/main 83d45a5, then on the branches of specs 105 and 106 merged together (`koba/105-daily-notice` with `koba/106-test-followups`), where the two conflicts (an import line of `App.tsx` and the end of `App.test.tsx`, where both add a describe) were resolved by keeping both. With the patch, `npx tsc --noEmit` and `npx oxlint --deny-warnings src` print no error and `npx jest` passes 718 tests, 687 + 31. On the iOS simulator, on a database with earlier practice: home showed 「この7日間」 with 「記録なし」, the phrases and the note; after one card of 今日のひとこと目, 「1分未満」 and one phrase more; the calendar showed the day, the month and the year with 「1分未満・4フレーズ」 and the note that the time is counted from 12月22日.)

## Decisions for a human

- **The whole time is saved; the 60-second cut is made when it is summed,** so the cut can change later without a migration.
- **The timer stops at the mark;** a card whose save failed and that was skipped with 次へ leaves no try and no time.
- **A missed phrase that comes back is a new card** and adds its own time; the time after 言えなかった is not counted.
- **The 7 days are today and the six calendar days before it,** not the last 168 hours.
- **The phrase count is of phrases with any try in the period (言えた or 言えなかった),** named 「口に出したフレーズ」 to tell it from 「練習したフレーズ」 of the end screen; the calendar's existing 「言えた N個」 counts differently and stays.
- **The day the time is counted from is the day of the first try with a time;** no start date is stored.
- **The year on the calendar is the calendar year of the month shown,** in a new panel; the existing panels do not change.
- **The note on home shows only while a try without time is in the 7 days,** so it goes by itself a week after the update.
- **Deleting a phrase deletes its tries, and so its time,** as it does today.
- **The four ways into practice share one timer.** `App` renders one `Practice` with one `onMark` (`mark`) for 練習する, 型の練習, the scene chips and 今日のひとこと目, so the App test of 練習する and the Practice tests (including pattern practice) cover them; there is no App test per way in.
- **`e2e/` is not run;** no flow names what changes.
