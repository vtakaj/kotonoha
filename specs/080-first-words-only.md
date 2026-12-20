---
id: 080
title: First-words mode — chosen in the settings, practice judges only the first words, and the whole answer follows the mark
status: approved             # draft / approved / done (only a human can set approved)
work_item: work-items/080-first-words-only.md
irreversible: []
issues: [302]
human_check: [the owner turns on ひと言目だけ in the settings on a build after the merge, practises a few phrases of their own and of the chunk set, and checks that the first words shown are the right part of each sentence, and that the 1.5 s of the whole answer after a mark is long enough to read]
---

## Purpose

A practice mode whose unit is the first words only (#302, decision 009): the Japanese and the timer, then only the first words of the answer, the mark, then the whole sentence. It separates training the first words from learning the whole sentence. Normal practice is unchanged.

This spec is run after spec 077 is merged (both change `src/Practice.tsx`).

## Scope

- In scope: `src/firstWords.ts` and `src/firstWords.test.ts` (restored as they were before spec 058 removed them); `src/Practice.tsx`; `src/Settings.tsx`; `src/App.tsx`; `src/storage/settingsRepository.ts`; tests at the end of `src/Practice.test.tsx`, `src/App.test.tsx` and `src/storage/settingsRepository.test.ts`; the two existing test changes named below
- Out of scope: normal practice (mode off); the 3-second challenge; the database schema (the setting is one more row of `settings`); `docs/`; `e2e/`

## The changes

1. **The first words.** `firstWordCount(target, pattern?)` comes back in `src/firstWords.ts`, word for word as in commit `ad1d90b^` (spec 052: rule A, the opening fixed words of a pattern that does not start with `~`; rule B, up to and including a word ending in `,` within the first three words, else the first three), with its test file `src/firstWords.test.ts` as it was.
2. **The setting.** `settingsRepository` gets `firstWordsOnly(): Promise<boolean>` (true only when the row `firstWordsOnly` holds `'1'`) and `setFirstWordsOnly(on)` (writes `'1'` or `'0'`). Default off.
3. **Settings screen.** After the delay section (after spec 077's `delay-auto` line and the delay's save message) and before the version: a label 「判定するところ」 (the delay label's style), a panel like the delay panel with two radios, `judge-whole` 「文ぜんぶ」 and `judge-first` 「ひと言目だけ」 (the delay choices' styles), then a `type.soft` line 「ひと言目だけ：答えは文の書き出しだけが出ます。判定のあとに全文が出ます。」. A failed save puts back the stored choice and shows 「保存できませんでした」 (`testID` `judge-save-failed`).
4. **App.** Reads the setting at start, as it reads the delay (a choice made before the read finishes wins); `chooseFirstWords` saves it like `chooseDelay`; passes `firstWordsOnly` to `Practice`.
5. **Practice, mode on** (prop `firstWordsOnly`, taken once at the start like the delay). With k = `firstWordCount(target, pattern of the entry)` (no pattern in phrase practice) and N words:
   - The words 1 … k flow in as today (from the delay of the phrase — spec 077's `answerDelayFor`, shorter for a phrase said often — 240 ms apart); the words after k stay hidden.
   - The marks become usable one step after word k became fresh (delay + 240 × k ms), with words 1 … k shown. Nothing more flows in before the mark. 「聞く」 is not there yet.
   - A tap on the card (spec 078) shows words 1 … k at once and makes the marks usable.
   - After a mark is saved, the whole answer shows (every word shown, 「聞く」 there, no marks) for 1500 ms, then the next phrase, or the same phrase again after 言えなかった as today. A failed save works as today: 「記録できませんでした」 with 「もう一度」 and 「次へ」, the first words still shown; when 「もう一度」 then saves, the whole answer shows for 1500 ms as above.
   - The timer of those 1500 ms is cleared when the view closes.
6. **Mode off**: nothing changes.

## Existing tests this spec changes

- `src/App.test.tsx`, the `jest.mock('./storage/settingsRepository', …)` at the top: the object it returns starts with `...repo`, and gets `firstWordsOnly` and `setFirstWordsOnly` wrappers that await `mockBeforeReadFirstWords` / `mockBeforeSetFirstWords` when set (two new `let`s, reset to `null` in the existing `beforeEach`), like the delay's.
- `src/App.test.tsx`, "the settings screen": the screen now has 6 radios, `delay-3000` … `delay-9000`, `judge-whole`, `judge-first` (was 4).

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | `firstWordCount` is restored with its spec 052 cases | `src/firstWords.test.ts`: "the first words of a pattern", "the first words without a pattern" |
| AC-2 | `firstWordsOnly()` is false with no row and for `0`, empty, `true`, `on`, `2`, and true for `1`; `setFirstWordsOnly` writes `1` / `0` and leaves the delay row as it is | `src/storage/settingsRepository.test.ts`: "first-words mode is off with no row and for any value but 1", "first-words mode is stored as 1 or 0, beside the delay" |
| AC-3 | Mode on, "Nice to meet you": at 7000 ms `fresh, hidden, hidden, hidden`; at 7480 ms `shown, shown, fresh, hidden`, marks not usable at 7719 ms; at 7720 ms `shown, shown, shown, hidden`, marks usable, no 「聞く」; unchanged 10000 ms later | `src/Practice.test.tsx`, describe "first-words mode": "only the first words flow in, then the marks can be used" |
| AC-4 | After 言えた: `onMark('n', 'ok')`, all four words shown, 「聞く」 there, no 言えた button; still the same phrase at 1499 ms, the next (ありがとう, all hidden) at 1500 ms | same describe: "after the mark the whole answer shows for 1500 ms, then the next phrase" |
| AC-5 | After 言えなかった, the phrase comes back all hidden and is again judged on `shown, shown, shown, hidden` | same describe: "a phrase missed comes back and is judged on its first words again" |
| AC-6 | A tap on the card while waiting shows `shown, shown, shown, hidden` and the marks are usable | same describe: "a tap on the card shows the first words only" |
| AC-6b | With the mode on, a failed save of 言えた keeps `shown, shown, shown, hidden` and shows 「記録できませんでした」; 「もう一度」 then saves, all four words show, and 1500 ms later the next phrase | same describe: "a failed save shows no whole answer, and もう一度 saves and then shows it" |
| AC-6c | With the mode on and the phrase said 4 times: `delay-note` 「3秒に短縮」, all hidden at 2999 ms, and at 3720 ms `shown, shown, shown, hidden` with the marks usable | same describe: "a phrase said often waits its shorter time, then its first words" |
| AC-7 | Pattern practice, `"Once we know the date, I'll let you know."` of `"Once we know ~, I'll ~"`: after the card and delay + 240 × 3 ms, all but three words are hidden and the marks are usable | same describe: "in pattern practice the first words are the opening of the pattern" |
| AC-8 | Settings show 「判定するところ」 after `delay-auto` and the two radios before the version, 「文ぜんぶ」 checked by default, the soft line, every text themed; choosing 「ひと言目だけ」 checks it and stores `1`; with only 「Nice to meet you」 to practise, practice then shows 3 words and keeps 1 hidden at 7720 ms with the marks usable | `src/App.test.tsx`, describe "first-words mode in the settings": "it is chosen in the settings, kept, and given to practice" |
| AC-9 | A stored `1` shows 「ひと言目だけ」 checked | same describe: "a stored 1 is read at the start" |
| AC-9b | When the save fails, 「文ぜんぶ」 stays checked, nothing is stored, and `judge-save-failed` 「保存できませんでした」 (`type.soft`) shows between `judge-first` and the version; a later save that works removes it and checks 「ひと言目だけ」 | same describe: "a failed save puts the stored choice back" |
| AC-9c | With `1` stored and its read held back, choosing 「文ぜんぶ」 before the read ends keeps 「文ぜんぶ」 checked after the read, and `0` is stored | same describe: "a choice made before the stored value is read wins" |
| AC-10 | The existing tests change only as listed above; mode off keeps every other existing test passing unchanged | `git diff -U0 origin/main...HEAD -- ':(glob)src/**/*.test.ts*'` deletes only the two lines of "the settings screen" (`toHaveLength(4)` and the list of four testIDs) |
| AC-11 | Nothing else changes | `git diff --name-only origin/main...HEAD` prints only the files of the scope, `specs/080-first-words-only.md`, `work-items/080-first-words-only.md`, and files under `.koba/evidence/080/` |
| AC-12 | The checks pass | `.koba/verify.sh` passes |

(A prototype on main with spec 077's changes applied was tried before writing this spec: with the changes and tests above, all 507 tests, typecheck and lint pass; the 13 new tests of AC-2 to AC-9c fail without the changes. A test that counts timers after closing the view during the whole answer was tried and dropped: the test library leaves timers of its own there, with the mode off too.)

## Decisions for a human

- None open. Recommended choices taken: the mode is a setting (not a home button); the first words follow spec 052's rules, the same for one's own phrases and the chunk set; the whole answer shows 1500 ms after the mark, with no extra tap, to keep the tempo of #303.
