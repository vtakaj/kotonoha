---
id: 020
title: Write all phrases out as text
status: approved          # draft / approved / done (only a human can set approved)
work_item: work-items/020-export-phrases.md
irreversible: []         # hard-to-undo decisions (data shape, visibility, authentication, public API, dependencies)
issues: [58]             # numbers of the issues this spec resolves. The pull request closes them when it is merged
human_check: [the button 書き出す at the end of the list in the screenshot attached to the pull request by hand, on the simulator that pressing 書き出す opens the share sheet with one line for each phrase, that leaving the results of practice out of the copy is what the owner wants, that a line with one tab is now read as one pair without further splitting, on the simulator or a device that a copy saved through the share sheet (to Notes for example) and pasted on まとめて足す reads back every phrase (a tab lost on the way would leave every line unpaired)]
---

## Purpose

The user writes all phrases out as text, keeps it somewhere else, and gets the same phrases back by pasting it on 「まとめて足す」.

## Scope

- In scope: a function that makes the text; one rule added to the paste reader; a button on the top screen that hands the text to the system's share sheet
- Out of scope: the results of practice, a file format, reading a copy back by itself, the cloud, any new dependency

## Rules

1. **The text.** `exportText(phrases)` in `src/exportText.ts` gives one line for each phrase, in the order given: the native sentence, one tab, the target sentence, and a line feed (`\n`) after every line. Inside a sentence, every run of tabs, carriage returns and line feeds becomes one space. For no phrases it gives the empty string
2. **A tab line in the paste reader.** In `readPairs`, a line that holds exactly one tab, where each side after trimming holds at least one letter (a Japanese character or a Latin letter, as spec 012 tells them), is one pair and is not split at any other separator. The rule looks at the line as pasted: each side is trimmed and otherwise kept whole, so no list marker, `**`, backtick or quotation mark is taken off. The left side is the native sentence and the right side the target sentence; only when the left side has no Japanese character and the right side has one are the two swapped, as spec 012 does for a line in that order. Such a line takes no part in the pairing of pieces across lines, and it counts as a line between its neighbours: the line before it and the line after it are not next to each other. Its pair is checked for duplicates like any other. Every other line is read as before
3. **The button.** On the top screen, when there is at least one phrase, an outline button with the label and accessibility label 「書き出す」 is the last element of the list, after the last `phrase-card`. With no phrase it is not shown
4. **Pressing** 「書き出す」 calls React Native's `Share.share` once with `{ message: exportText(phrases) }`, where `phrases` is the list as shown. Nothing on the screen changes when the share sheet is closed, whether something was chosen or not
5. **A failure.** When `Share.share` rejects, the text 「書き出せませんでした」 is shown under the button. It goes away at the next press of 「書き出す」, before that call has finished
6. **The look** is that of spec 013

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | `exportText` of three phrases gives three lines `native<TAB>target`, each ending with `\n`, in the order given; of an empty list, `''` | `src/exportText.test.ts`: "one line for each phrase" (the result is compared with a literal) |
| AC-2 | A tab, a line feed or a carriage return inside a sentence becomes a space: the phrase with the native `あ\tい\r\nう` and the target `a\n\nb` gives the line `あ い う<TAB>a b` | `src/exportText.test.ts`: "a sentence stays on its line" |
| AC-3 | A tab line is one pair as written: `会議は3:00から（予定）<TAB>The meeting is at 3:00 (planned) - maybe.` gives exactly that native and that target; `「はい」<TAB>"Yes."` keeps its quotation marks; `Hello-ja<TAB>Hello-en` gives the native `Hello-ja` and the target `Hello-en`; `  - **聞き取れなかった** <TAB> I didn't `catch` that.  ` gives the native `- **聞き取れなかった**` and the target ``I didn't `catch` that.`` (each side trimmed, the list marker, `**` and backticks kept). In each case `unpaired` is 0 | `src/pastePairs.test.ts`: "a line with one tab is one pair as written" |
| AC-4 | The swap of spec 012 stays: `I didn't catch that.<TAB>聞き取れなかった` gives the native 「聞き取れなかった」 and the target `I didn't catch that.` | `src/pastePairs.test.ts`: "a tab line with English first" |
| AC-5 | Other lines are read as before: a line with two tabs (`聞き取れなかった<TAB><TAB>I didn't catch that.`) and a line with a tab and nothing after it (`聞き取れなかった<TAB>`) followed by the line `I didn't catch that.` each give the one pair (「聞き取れなかった」, `I didn't catch that.`) | `src/pastePairs.test.ts`: "only a line with exactly one tab and two sides is taken whole" |
| AC-6 | A tab pair counts for duplicates: the same tab line twice gives one pair and `duplicates` 1; a tab line equal to a registered pair gives no pair and `duplicates` 1 | `src/pastePairs.test.ts`: "a tab pair can be a duplicate" |
| AC-5b | A tab line stands between its neighbours: the three lines `今日のフレーズ`, `Hello-ja<TAB>Hello-en` and `Thanks!` give the one pair (`Hello-ja`, `Hello-en`) and `unpaired` 2. A line whose side has no letter is read as before: `123<TAB>456` gives no pair | `src/pastePairs.test.ts`: "a tab line does not join its neighbours" |
| AC-7 | The round trip: for a list of five phrases, among them one with `:` and brackets in both sentences, one with ` - ` and `/`, one in quotation marks, and one whose native sentence has no Japanese character, `readPairs(exportText(list), [])` gives `pairs` equal to the native and target sentences of the list in the same order, `unpaired` 0 and `duplicates` 0 | `src/exportText.test.ts`: "what is written out is read back" |
| AC-8 | The tests of spec 012 for the reader are not edited: lines are only added to `src/pastePairs.test.ts` | `npm run test` passes; `git diff --numstat origin/main...HEAD -- src/pastePairs.test.ts` prints one line whose second number is `0` |
| AC-9 | The top screen with two phrases shows the outline button 「書き出す」: it is under the `ScrollView` that holds the `phrase-card`s, under no `phrase-card`, and after everything of the second `phrase-card` (its 「直す」 included) in the order of the rendered tree; 「フレーズを足す」 comes after it. With no phrase, 「書き出す」 is not shown | `src/App.test.tsx`: "書き出す ends the list" |
| AC-10 | Pressing 「書き出す」 calls `Share.share` once with `{ message }` equal to `exportText` of the two phrases in the order shown; after the call resolves (once with a shared action, once with a dismissed one) the two `phrase-card`s with their sentences and 「書き出す」 are still shown and 「書き出せませんでした」 is not | `src/App.test.tsx`: "書き出す hands the text to the share sheet" (`Share.share` is replaced with `jest.spyOn`) |
| AC-11 | When `Share.share` rejects, 「書き出せませんでした」 is shown after the button; at a second press the text is gone before that call has finished (the test holds the second call open and checks), and it stays gone after the call resolves | `src/App.test.tsx`: "a failed share" |
| AC-12 | The look: with 「書き出す」 and 「書き出せませんでした」 shown, every `Text` has a colour of the palette and a typeface of `fonts`, `expectButton('書き出す', 'outline')` passes, and `expectText('書き出せませんでした', 'textSoft', 'body')` passes | `src/App.test.tsx`: "the look of 書き出す" |
| AC-13 | Nothing is added to the dependencies, and the storage, the E2E flows and `app.json` are untouched | `git diff --name-only origin/main...HEAD -- package.json package-lock.json app.json src/storage e2e` prints nothing |

## Notes

- What does not come back as it was, accepted here: a phrase whose native sentence has no Japanese character and whose target sentence has one comes back with the two swapped; of two phrases with the same two sentences one comes back; a tab or a line break inside a sentence comes back as a space; a phrase with a sentence that holds no letter (a target `123`) does not come back
- A side effect of rule 2, accepted here: a pasted line with one tab and English on both sides, such as the header `Japanese<TAB>English` of a spreadsheet, is now offered as a pair (the user takes it off with 「外す」); and a list marker or `**` on a tab line is kept
- The round trip is checked at the level of the two functions (AC-7). Whether a tab survives the share sheet, the app it is saved in and the paste is in `human_check`

- The E2E check is off the gate (see `CLAUDE.md`): this spec asks for no flow and no screenshot. The author of the spec takes a screenshot by hand after the run and attaches it to the pull request
- `Share` is part of React Native; no library is installed
- The commands of AC-8 and AC-13 use no variable, pipe or redirect

## Decisions for a human

The owner reads the pull request of the work and decides there. These are proposals of the spec's author:

- **The results of practice are not in the copy.** After a copy is read back, every leaf starts pale
- **The share sheet**, not the clipboard and not a file written by the app: it covers copying, saving to Files and sending, with no dependency
- **A line with one tab is one pair, taken whole.** This changes the reader of spec 012 for such lines: a sentence that holds `:`, `(` or ` - ` is no longer cut there. Without it, a copy would not always come back as it was
- **The button is at the end of the list**, where it is out of the way of practice
- **The words** 「書き出す」 and 「書き出せませんでした」
