---
id: 058
title: The answer flows in one word at a time again, and the delay before it is 3, 5, 7 or 9 seconds (7 by default)
status: done                 # draft / approved / done (only a human can set approved)
work_item: work-items/058-word-by-word-longer-delay.md
irreversible: []
issues: [248]
human_check: [the owner practises on a build after the merge — the answer appears one word at a time after about 7 seconds, and settings shows 3秒, 5秒, 7秒, 9秒]
---

## Purpose

The owner found that the answer read better when it flowed in one word at a time, as before spec 052, than with the opening chunk shown together. They also want more time to say the phrase before the answer starts. With this spec the answer flows in word by word again, and the delay before it can be 3, 5, 7 or 9 seconds, 7 by default.

## Scope

- In scope: `src/Practice.tsx`, `src/App.tsx` (the first-words pattern given to practice), `src/storage/settingsRepository.ts`, `src/Settings.tsx` (only if needed to show four new choices), the removal of `src/firstWords.ts` and `src/firstWords.test.ts`, `docs/requirements.md` and `docs/requirements.ja.md` (the line "Details fixed in specs"), and the tests named below
- Out of scope: the pattern card (spec 035) and the highlight of pattern words; the marks, 「聞く」, 「もう一度流す」 and the end of practice; the home screen; the database schema (the setting is still one row under `answerDelayMs`); decision 009 (its text is not changed, though its point that the answer shows the first words first no longer matches the app; left for a follow-up); E2E (`e2e/*.yaml`, outside the gate)

## The changes

1. **Word by word again.** For a phrase of N words (N ≥ 1), timed from the moment it is shown (after the pattern card, if any), with D the delay:
   - before D: every word hidden
   - at D + 240 × (k − 1) ms, for k = 1 … N: word k becomes fresh and the words before it are shown
   - at D + 240 × N ms: the answer is whole (every word shown); what waits for the whole answer today (「聞く」, the marks becoming enabled) waits for this moment
   - The looks of hidden, fresh and shown words, and of shown pattern words, do not change. A phrase that comes back after 「言えなかった」, the next phrase, and 「もう一度流す」 all start again from every word hidden. No timer is left when the view is closed.
2. **The first words are gone.** `firstWordCount`, `src/firstWords.ts`, its test, `FIRST_WORDS_PAUSE_MS`, and the first-words pattern that `App.tsx` gives practice (`firstPatterns`) are removed. Nothing else uses them.
3. **The delays.** `DELAY_CHOICES` becomes `[3000, 5000, 7000, 9000]` and `DEFAULT_DELAY_MS` becomes `7000`. Settings shows 3秒, 5秒, 7秒, 9秒, in that order. Practice with no delay given uses `DEFAULT_DELAY_MS` (not a separate 2000).
4. **A stored delay no longer offered.** A stored `1000` or `2000` (or any value outside the four) reads as 7000, as an unknown value reads as the default today; nothing is written until the learner chooses again. A stored `3000` or `5000` is kept.
5. **The requirements.** In `docs/requirements.md` "2 seconds until the answer starts to appear" becomes "7 seconds by default (3, 5, 7 or 9) until the answer starts to appear"; in `docs/requirements.ja.md` 「答えが出始めるまで2秒」 becomes 「答えが出始めるまで既定で7秒（3・5・7・9秒から選ぶ）」.

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | Phrase practice, `"Nice to meet you"`, default delay: at 6999 ms all hidden; at 7000 ms `fresh, hidden, hidden, hidden`; at 7239 ms the same; at 7240 ms `shown, fresh, hidden, hidden`; at 7720 ms `shown, shown, shown, fresh`; at 7959 ms no 「聞く」; at 7960 ms all shown and 「聞く」 there | `src/Practice.test.tsx`: "the answer flows in one word at a time" |
| AC-2 | Pattern practice, a phrase `"I'm about to leave the office."` of `"I'm about to ~"`, after its pattern card: at the delay only `I'm` fresh, 240 ms later `I'm` shown in the pattern look and `about` fresh; the answer whole 240 × 6 ms after the delay | `src/Practice.test.tsx`: "the pattern words flow in like the others" |
| AC-3 | With a delay of 3000 ms given, the first word is fresh at 3000 ms and the second at 3240 ms | `src/Practice.test.tsx`: "the answer waits for the delay given" (updated) |
| AC-4 | A phrase that comes back after 「言えなかった」, the next phrase, and 「もう一度流す」 all start with every word hidden and, at the delay, show only the first word fresh | `src/Practice.test.tsx`: "every showing starts on the card with nothing shown" (updated) |
| AC-5 | No timer is left when the view is closed while waiting, while the words flow in, and when answered | `src/Practice.test.tsx`: "the timers are cleared when the view is closed" (updated) |
| AC-6 | `settingsRepository`: with no row the delay is 7000; a stored `1000`, `2000` and `abc` each read as 7000 and leave the row as it was; `3000`, `5000`, `7000`, `9000` are kept and read back; `setAnswerDelayMs(1000)` and `setAnswerDelayMs(2000)` throw | `src/storage/settingsRepository.test.ts` (updated) |
| AC-7 | Settings shows the choices `3秒`, `5秒`, `7秒`, `9秒` in that order with `7000` checked by default; choosing 9秒 checks it and stores `9000`; in the next practice no word is fresh at 8999 ms and exactly one word is fresh at 9000 ms | `src/App.test.tsx`: "the settings screen" and "the look of the choices" (the four choices and the default), "the chosen delay is used and kept" (9秒, stored, and the 8999/9000 ms check) |
| AC-8 | A practice started before the stored delay is read uses 7000 | `src/App.test.tsx`: "a practice started before the stored delay is read uses 7000" (renamed from "… uses 2000") |
| AC-9 | `src/firstWords.ts` and `src/firstWords.test.ts` are gone, `firstWordCount`, `firstPatterns`, `FIRST_WORDS_PAUSE_MS` and `DEFAULT_ANSWER_DELAY_MS` appear nowhere in `src` | `git diff --name-status origin/main...HEAD` shows both as `D`; `grep -rn "firstWordCount\|firstPatterns\|FIRST_WORDS_PAUSE_MS\|DEFAULT_ANSWER_DELAY_MS" src` prints nothing |
| AC-10 | The requirements give the new delay | `grep -n "7 seconds by default" docs/requirements.md` and `grep -n "既定で7秒" docs/requirements.ja.md` each print one line; `git diff --numstat origin/main...HEAD -- docs/requirements.md docs/requirements.ja.md` shows `1 1` for each |
| AC-11 | Nothing else changes | `git diff --name-only origin/main...HEAD` prints only files named in the scope, `specs/058-word-by-word-longer-delay.md`, `work-items/058-word-by-word-longer-delay.md`, and files under `.koba/evidence/058/`; `app.json` and the database schema are not among them |
| AC-12 | The checks pass | `.koba/verify.sh` passes |

## Existing tests this spec changes

In the tests below only the times, the delay values, the expected looks at those times, and the comments about them change; what each test checks stays. A test that, after the change, would pass while checking nothing (for example one that looks only before 2000 ms) moves its times so that it checks the same thing at the new delay.

- **Removed** (the first words are gone; AC-1 to AC-3 take their place):
  - `src/Practice.test.tsx`: "the first words come first", "the pattern opens the answer", "phrase practice with first patterns gives the first words of the pattern", "a phrase that is all first words", "the first words wait for the delay given"
  - `src/App.test.tsx`: "phrase practice shows the first words of a pattern"
  - `src/firstWords.test.ts` (the whole file)
- **Renamed and rewritten:**
  - `src/Practice.test.tsx`: "the first words appear as a hint" becomes "the answer flows in one word at a time" (AC-1); "the answer appears after 2 seconds" becomes "the answer appears after 7 seconds"; "a delay of one second" becomes "a delay of three seconds" (3000 ms, the shortest choice)
  - `src/App.test.tsx`: "a practice started before the stored delay is read uses 2000" becomes "… uses 7000" (AC-8)
- **Helpers:** `reveal()` in `src/Practice.test.tsx` and `reveal()` in `src/App.test.tsx`, with their comments, wait long enough for the longest phrase of their tests at 7000 ms plus 240 ms a word; `markAndSave` in `src/Practice.test.tsx` follows `reveal()`
- **Times or delays only**, in `src/Practice.test.tsx` — every other test of the file, where it waits for or looks at the answer: "the answer waits for the delay given", "the pattern card bar is in the accent", "the timer is cleared when the view is closed", "mark buttons appear with the answer", "one press saves and shows the next phrase", "asks for one save per mark", "a failed save stops on the phrase", "trying again saves the same result and goes on", "going on after a failed save", "a phrase that was said does not come back", "a phrase that could not be said comes back at the end", "a phrase is asked at most 3 times", "practice ends when the queue is empty", "shows how many phrases are left", "the time-left bar is seen only while the answer is hidden", "やめる closes practice in every state", "buttons are large enough to press", "buttons of practice", "the look before the answer", "the look after the answer", "the end of practice lists only the phrases whose state rose", "the look of the end screen", "ten leaves on the end screen", "every text has a palette colour and the typeface", "every text on the end screen with no leaf", "nothing of the answer while waiting", "the looks of the three kinds of word", "the sentence is one text", "the label holds only the words that are visible", "the screen while the words appear", "the marks are usable with the whole answer", "the whole answer stays whole", "one word", "whitespace does not make words", "every showing starts with no hint", "every showing starts with no hint, after a mark and after 次へ", "the answer stays whole while saving and after a failed save", "the hint timers are cleared when the view is closed", "a phrase without a chunk is unchanged", "聞く comes with the whole answer", "聞く comes with the whole answer, by waiting it out", "聞く speaks the answer", "聞く speaks the target as stored", "nothing is spoken by itself", "a mark in a phrase shown alone", "次へ and もう一度 after a failed save", "やめる and 一覧に戻る", "unmounting", "a second press of a mark stops once", "the look of 聞く", "the buttons after a failed save are large enough to press", "the question and the place of the answer on one card", "the native sentence keeps its look", "the time bar keeps its place", "the marks wait for the whole answer", "聞く keeps its place", "no 答えを見る", "もう一度 has the refresh icon", "聞く has the speaker icon", "やめる has the door icon", "no leaf above the card", "after a failed save, もう一度 retries the save", "もう一度 starts the showing again", "もう一度 is not a showing", "no もう一度 while saving or after a failed save", "every showing starts on the card with nothing shown", "the answer card is a sticker", "the time bars", "the timers are cleared when the view is closed", "the pattern card comes first", "a phrase of a pattern shows its answer like any phrase", "the pattern words stand out in the answer", "each phrase of a pattern is saved", "a failed save in pattern practice", "a phrase of a pattern that comes back", "the count in pattern practice", "leaving pattern practice", "every text of pattern practice has a palette colour and the typeface", "ordinary practice has no group"
- **Times or delays only**, in `src/App.test.tsx`: "a registered phrase is listed with both sentences and the fields are emptied", "the list shows the leaf of each phrase", "the end of practice lists the leaves that turned", "practice starts with ten phrases, the oldest new one first", "what was missed comes first next time", "the end of practice with no leaf turned", "a phrase that could not be said stays pale", "a corrected phrase keeps its place and its leaf", "back during practice shows the list and keeps the marked result", "back at the end of practice shows the list", "back on the list is not handled", "no pattern practice without the chunk set", "pattern practice ends with the end screen", "the settings screen", "the chosen delay is used and kept", "a failed save of the delay", "the look of the choices", "practice leaves out a set that is off", "自分のフレーズ off", "turning a set of one\'s own off", "no screen shows kotonoha", "home moves to the new day at midnight", "home moves to the new day when the app comes back", "the midnight timer and the AppState listener are removed on unmount"
- **Values only**, in `src/storage/settingsRepository.test.ts`: the values of AC-6; `src/storage/database.test.ts` only if it names a delay value
- E2E is not changed (outside the gate). `e2e/practice.yaml` waits 10000 ms for 「聞く」, which a phrase of more than 12 words would miss at 7000 ms, and `e2e/practice.yaml` and `e2e/look.yaml` mention "the default delay of 2 seconds" in comments. Both are left for a follow-up.

## Decisions for a human

- None (2026-12-20: the owner asked to go ahead with #248 as written there)
