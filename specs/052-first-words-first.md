---
id: 052
title: The answer shows the first words first — the opening chunk together, the rest a moment later
status: done               # draft / approved / done (only a human can set approved)
work_item: work-items/052-first-words-first.md
irreversible: []
issues: [201]
human_check: [the points under Decisions for a human, answered on the pull request; the merge approves the code, and the owner feels the 1000 ms pause on a build after the merge]
---

## Purpose

Decision 009 makes getting the first words out the main practice. Today the answer flows in one word at a time, so the opening chunk of a sentence is never seen as one piece. With this spec the first words of the answer appear together, alone, and the rest follows a moment later, so the user checks the first words they said before reading on.

## Scope

- In: `src/Practice.tsx`, a new module `src/firstWords.ts` (or a function in an existing module outside `src/storage/`), `src/App.tsx` (to give phrase practice the pattern of each phrase of the chunk set), and the tests named below.
- Out: `src/storage/**` (nothing stored changes); the delay before the answer and its setting (spec 040); the pattern card (spec 035); the highlight of the pattern words (spec 035); the marks, 「聞く」, 「もう一度流す」 itself and the end of practice; the home screen (spec 051); `design/practice.html`; the requirements.

## The changes

1. **The first words of a phrase.** A function `firstWordCount(target: string, pattern?: string): number` gives how many words, from the start of `target` (words as `splitWords` cuts them), are the first words. With N the number of words (N ≥ 1):
   - **Rule A (pattern).** When `pattern` is given, does not start with `~`, and `patternWords(pattern, target)` is defined: the length of the run of positions 0, 1, 2, … at the start of `patternWords(pattern, target)` (the words of the opening fixed part). Examples: `"I'm about to ~"` with `"I'm about to leave."` → 3; `"Once we know ~, I'll ~"` with `"Once we know the date, I'll book it."` → 3; `"Could you say ~ again"` with `"Could you say that again?"` → 3.
   - **Rule B (otherwise).** The words up to and including the first word that ends with `,`, if that is within the first three words; else the first three words. Never more than N. Examples: `"Nice to meet you"` → 3; `"Sorry, could you say that again?"` → 1; `"Thanks."` → 1; `"~ turned out to be ~"` with `"The bug turned out to be a typo."` → 3 (rule B, the pattern starts with `~`).
2. **The pattern of a phrase.** In pattern practice it is the pattern of its entry, as today. In phrase practice, a phrase that is in the chunk set (`chunkEntries` in `App.tsx`) gets the pattern of its `chunkId` from `CHUNK_SET`; any other phrase has none. Phrase practice only uses it for the first words: the pattern chip and the highlight of pattern words stay as today (pattern practice only).
3. **The flow of the answer.** For a phrase of N words with k first words, timed from the moment it is shown (after the pattern card, if any), with D the delay (`answerDelayMs`):
   - before D: every word hidden, as today
   - at D: words 1 to k fresh, the rest hidden
   - at D + 1000 ms: words 1 to k shown; if k < N, word k + 1 fresh; if k = N, the answer is whole
   - then, as today, each `STEP_MS` (240 ms) the fresh word becomes shown and the next becomes fresh; the answer is whole one step after the last word became fresh, that is at D + 1000 + 240 × (N − k) ms
   - The looks of hidden, fresh and shown words, and of shown pattern words, do not change. What waits for the whole answer today (「聞く」, the marks becoming enabled) waits for it as today.
4. **The same flow every time.** A phrase that comes back after 「言えなかった」, the next phrase, and 「もう一度流す」 all start from waiting and follow change 3. No timer is left when the view is closed.

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | Rule A: `firstWordCount` gives 3 for `"I'm about to leave."` with `"I'm about to ~"`, 3 for `"Once we know the date, I'll book it."` with `"Once we know ~, I'll ~"`, 3 for `"Could you say that again?"` with `"Could you say ~ again"`, and 3 for `"It depends on the day."` with `"It depends on ~"` | `src/firstWords.test.ts`: "the first words of a pattern" |
| AC-2 | Rule B: 3 for `"Nice to meet you"` (no pattern), 1 for `"Sorry, could you say that again?"`, 1 for `"Thanks."`, 2 for `"Hi there"`, 3 for `"The bug turned out to be a typo."` with `"~ turned out to be ~"`, and 3 for `"I left early today."` with `"I'm about to ~"` (does not follow the pattern) | `src/firstWords.test.ts`: "the first words without a pattern" |
| AC-3 | Phrase practice, `"Nice to meet you"`, default delay: at 1999 ms all hidden; at 2000 ms `fresh, fresh, fresh, hidden`; at 2999 ms the same; at 3000 ms `shown, shown, shown, fresh`; at 3239 ms the same; at 3240 ms all shown and 「聞く」 there | `src/Practice.test.tsx`: "the first words come first" |
| AC-4 | Pattern practice, a phrase `"I'm about to leave the office."` of `"I'm about to ~"`, after its pattern card: at the delay `fresh ×3, hidden ×3`; 1000 ms later the first three shown in the pattern look and `the` fresh; the answer whole 240 × 3 ms after that | `src/Practice.test.tsx`: "the pattern opens the answer" |
| AC-5 | Phrase practice in the app, with the chunk set on: the phrase of the set `"I'm still working on the slides."` (pattern `"I'm still working on ~"`) shows `fresh ×4, hidden ×2` at the delay (rule A); a phrase of one's own `"We can talk about it later today."` shows `fresh ×3, hidden ×4` (rule B). Neither shows the pattern chip, and once whole, every word of both has the plain shown look (no pattern look) | `src/App.test.tsx`: "phrase practice shows the first words of a pattern" |
| AC-6 | A sentence whose first words are all its words (`"Thanks."`): fresh at the delay, whole at D + 1000 ms | `src/Practice.test.tsx`: "a phrase that is all first words" |
| AC-7 | With a delay of 1000 ms set, the first words appear at 1000 ms and the next word at 2000 ms | `src/Practice.test.tsx`: "the first words wait for the delay given" |
| AC-8 | A phrase that comes back after 「言えなかった」, the next phrase, and 「もう一度流す」 all start with every word hidden and, at the delay, show `fresh, fresh, fresh, hidden` for `"Nice to meet you"` and `fresh, fresh` for `"Thank you"` | `src/Practice.test.tsx`: "every showing starts on the card with nothing shown" (updated) |
| AC-9 | No timer is left when the view is closed while waiting, while the first words are fresh (at D + 500 ms), while the rest flows in, and when answered | `src/Practice.test.tsx`: "the timers are cleared when the view is closed" (updated) |
| AC-10 | `src/storage/**` and `app.json` are not changed | `git diff --stat origin/main...HEAD` lists neither |
| AC-11 | `npm test`, the type check and the lint pass | the gate |

## Existing tests this spec changes

Only the times and the expected looks at those times change; what each test checks stays.

- `src/Practice.test.tsx`:
  - "the answer appears after 2 seconds" (`Good morning`: `fresh, fresh` at 2000 ms)
  - "the first word appears as a hint" (the first three words fresh at 2000 ms)
  - "the answer flows in after 2 seconds" (the steps of AC-3)
  - "the looks of the three kinds of word" (checked at 3000 ms, where three words are shown and one fresh)
  - "the label holds only the words that are visible" (the label at 2000 ms is `Nice to meet`)
  - "whitespace does not make words"
  - "one word" (`Hello` is whole at 3000 ms)
  - "the marks are usable with the whole answer" (the moment of the whole answer moves)
  - "every showing starts with no hint"
  - "every showing starts with no hint, after a mark and after 次へ" (`Thank you`: `fresh, fresh`)
  - "every showing starts on the card with nothing shown"
  - "the hint timers are cleared when the view is closed" and "the timers are cleared when the view is closed"
  - "聞く comes with the whole answer"
  - "the answer waits for the delay given" and "a delay of one second"
  - "the pattern words stand out in the answer"
- `src/App.test.tsx`:
  - the helper `reveal()` waits 7000 ms in place of 6000 ms (the longest phrase of these tests is whole later now), and its comment gives the new flow
  - "the chosen delay is used and kept" and "a practice started before the stored delay is read uses 2000": with two or more fresh words, `getByTestId('answer-word-fresh')` becomes a check that at least one is there (`getAllByTestId`)
- E2E (`e2e/*.yaml`) waits for 「聞く」 and so is not changed (not confirmed; E2E is outside the gate).

## Decisions for a human

- The pause between the first words and the rest is 1000 ms. Longer or shorter?
- Rule B for phrases without a pattern: up to the first comma, at most three words. Good enough, or a different number?
- The first words appear in the fresh (soft) look for that 1000 ms, then turn to shown. Should they be shown (dark) from the start instead?
