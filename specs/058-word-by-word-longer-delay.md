---
id: 058
title: The answer flows in one word at a time again, and the delay before it is 3, 5, 7 or 9 seconds (7 by default)
status: approved             # draft / approved / done (only a human can set approved)
work_item: work-items/058-word-by-word-longer-delay.md
irreversible: []
issues: [248]
human_check: []
---

## Purpose

The owner found that the answer read better when it flowed in one word at a time, as before spec 052, than with the opening chunk shown together. They also want more time to say the phrase before the answer starts. With this spec the answer flows in word by word again, and the delay before it can be 3, 5, 7 or 9 seconds, 7 by default.

## Scope

- In scope: `src/Practice.tsx`, `src/App.tsx` (the first-words pattern given to practice), `src/storage/settingsRepository.ts`, `src/Settings.tsx` (only if needed to show four new choices), the removal of `src/firstWords.ts` and `src/firstWords.test.ts`, `docs/requirements.md` and `docs/requirements.ja.md` (the line "Details fixed in specs"), and the tests named below
- Out of scope: the pattern card (spec 035) and the highlight of pattern words; the marks, 「聞く」, 「もう一度流す」 and the end of practice; the home screen; the database schema (the setting is still one row under `answerDelayMs`); decision 009 (its text is not changed); E2E (`e2e/*.yaml`, outside the gate)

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
| AC-7 | Settings shows the choices `3秒`, `5秒`, `7秒`, `9秒` in that order with `7000` checked by default; choosing 9秒 checks it, stores `9000`, and the next practice waits 9000 ms before the first word | `src/App.test.tsx`: the settings tests (updated) |
| AC-8 | A practice started before the stored delay is read uses 7000 | `src/App.test.tsx`: "a practice started before the stored delay is read uses 7000" (renamed from "… uses 2000") |
| AC-9 | `src/firstWords.ts` and `src/firstWords.test.ts` are gone, and `grep -rn "firstWordCount\|firstPatterns\|FIRST_WORDS_PAUSE_MS" src` prints nothing | `git diff --name-status origin/main...HEAD` shows both as `D`; the grep |
| AC-10 | The requirements give the new delay | `grep -n "7 seconds by default" docs/requirements.md` and `grep -n "既定で7秒" docs/requirements.ja.md` each print one line; neither file has other changed lines (`git diff --numstat` shows 1 added, 1 deleted for each) |
| AC-11 | Nothing else changes | `git diff --name-only origin/main...HEAD` prints only files named in the scope, `specs/058-word-by-word-longer-delay.md`, `work-items/058-word-by-word-longer-delay.md`, and files under `.koba/evidence/058/`; `app.json` and the database schema are not among them |
| AC-12 | The checks pass | `.koba/verify.sh` passes |

## Existing tests this spec changes

Only the times, the delay values and the expected looks at those times change; what each test checks stays. The tests that spec 052 changed go back to one fresh word at a time.

- `src/Practice.test.tsx`: the tests that check the looks or the moment of the whole answer at given times (those listed in spec 052 under "Existing tests this spec changes"), and the tests named in AC-1 to AC-5. Tests about the first words alone ("the first words come first", "the pattern opens the answer", "a phrase that is all first words", "the first words wait for the delay given") are replaced by AC-1 to AC-3.
- `src/App.test.tsx`: the helper `reveal()` and its comment (it waits long enough for the longest phrase at 7000 ms plus 240 ms a word); "phrase practice shows the first words of a pattern" is removed; the settings tests and the tests that advance 2000 ms for the answer move to the new delays.
- `src/storage/settingsRepository.test.ts`: the values of AC-6. `src/storage/database.test.ts` only if it names a delay value.
- E2E waits for 「聞く」 with a timeout of 15000 ms; with 7000 ms plus the words it should still fit, but this is not confirmed (E2E is outside the gate).

## Decisions for a human

- None (2026-12-20: the owner asked to go ahead with #248 as written there)
