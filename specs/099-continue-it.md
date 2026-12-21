---
id: 099
title: 続きを言う - an English opening only, continued aloud in the learner's own words, with two examples on request
status: approved             # draft / approved / done (only a human can set approved)
work_item: work-items/099-continue-it.md
irreversible: []
issues: [349]
human_check: [the owner checks on a 375 x 812 iPhone that the card 続きを言う sits right under 3秒で言える？ with the same shape and reads as a card to tap in its own colour (sticker5); whether home still fits on one screen down to the bar of the leaves panel with the card added (about 59 points more; not measured); that the question screen shows no Japanese apart from the fixed labels, that the opening (heavy 36) reads well, including the longest ones (for example 「Do you have a recommendation for...」); that 例を見る shows the two example sentences on a light grey panel and that 言えた / 言えなかった feel right when pressed with or without looking at the examples; and the end screen 「n / 10 言えた」 and ホームへ]
---

## Purpose

The owner wants to practise producing English without going through Japanese (#349, format 2). 続きを言う shows only an English opening, such as 「I'm about to...」; the learner continues it freely, aloud or in their head, then can look at two example sentences and says whether they could start and keep going. There is no single right answer, no timer and no speech recognition.

## Scope

- In scope: a new screen `src/ContinueIt.tsx` and its test `src/ContinueIt.test.tsx`; a new function `selectContinue` and constant `CONTINUE_SIZE` in `src/practiceSelection.ts`, with new tests in `src/practiceSelection.test.ts`; `src/App.tsx` (one card on home, opening and closing the screen); new tests and the order lines named below in `src/App.test.tsx`
- Out of scope: `src/storage/**` (nothing is saved; no schema change); the leaves (言えた / もうちょい / まだ), today's count, the streak and the calendar; `src/Challenge.tsx`, `src/Practice.tsx`; `src/phraseSets/chunkSet.ts` (read, not changed); `src/theme.ts`, `src/ui.tsx`; `e2e/`, `docs/`, `design/`

## The changes

1. **The questions.** `selectContinue(entries, random = Math.random)`, with `entries` the chunk-set phrases that are on (as `onChunkEntries`), returns up to `CONTINUE_SIZE` (10) items `{ chunkId, opening, examples }`: one per chunk of `CHUNK_SET` that has a phrase on, in a random order (a Fisher-Yates shuffle on `random`). `opening` is `firstOf(chunk.pattern)` (for example 「I'm about to...」); `examples` are the chunk's two `phrases[].target` as they are. A pattern that starts with `~` (only 「~ turned out to be ~」) is left out, as it has no English to start from. With fewer than ten such chunks on, the round has that many.
2. **The entry.** Home shows one card `continue-entry` (role button, label 「続きを言う」) right under `challenge-entry`, before `scene-row`: the style of `challenge-entry` (`CARD`: 2-point `text` border, radius 24; minHeight 44; the same paddings) with the face `palette.sticker5`; on the left a small white pill with 「…」, then 「続きを言う」 (heavy 17 / 22) over 「英語の出だしから、自分の言葉で」 (soft 13 / 17), and on the right the ▶ mark of the challenge card (`continue-entry-mark`, the style of `challenge-entry-mark`, `icon-play` 16). It is shown when `selectContinue` gives at least one item, that is when the chunk set has a phrase on. Pressing it opens the screen with ten items chosen then and fixed while it is open. Nothing else on home changes.
3. **A question.** As the challenge: 「残り n」 at the top left and 「やめる」 at the top right; the heading 「自分の言葉で続けよう」; a white card (`continue-card`, `palette.card`, radius 36, no border: only shown) with the opening (`continue-opening`, heavy 36, `text`). Under it an outline button 「例を見る」. No Japanese is shown other than these fixed labels and the marks: not the chunk's `native`, not its `gloss`. The marks 「言えなかった」 (secondary) and 「言えた」 (primary) are enabled from the start; there is no timer.
4. **例を見る.** Replaces the button with a light grey panel (`continue-examples`, `palette.flat`, no border) holding the chunk's two example sentences (`continue-example`, body 18, `text`), in their order in `CHUNK_SET`.
5. **Marks.** 「言えた」 or 「言えなかった」 goes to the next opening, with the examples hidden again. Only the count of 言えた is kept, in the screen, for the end screen. Nothing is saved: no attempt, no leaf state, no change to home's figures.
6. **The end.** After the last question: the leaf (decorative), 「おつかれさま」, 「{言えた} / {questions} 言えた」 (`continue-score`) and a primary 「ホームへ」 that closes the screen. 「やめる」 and the hardware back button close it at any time. While it is open the header and the tab bar are hidden, as for the challenge.
7. **The look (spec 093).** What can be tapped (the entry, 例を見る, the marks, やめる, ホームへ) has a coloured face and `TAPPABLE` through `Button` or `CARD`; what is only shown (the opening card, the examples panel, the remaining pill) is white or `flat`, with no border.

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | `selectContinue` over all chunks gives 10 items from 10 different chunks, each `opening` equal to `firstOf(pattern)` and `examples` equal to the chunk's two targets | `src/practiceSelection.test.ts`: "the questions of 続きを言う › ten chunks of those on, each once, with the first words of the chunk and its two sentences as they are" |
| AC-2 | The only pattern starting with `~` is `turned-out-to-be`, and it is never given | same describe: "a pattern that starts with ~ is left out, as it has no English to start from" |
| AC-3 | Only chunks with a phrase on (duplicates and unknown ids ignored); three chunks give three items; none gives `[]` | same describe: "only chunks with a phrase on; fewer than ten gives fewer; none gives none" |
| AC-4 | The order follows the random function | same describe: "the order is random: it follows the random numbers it is given" |
| AC-5 | Before 例を見る: 「残り 10」, the heading, `continue-opening` equal to the item's opening, no `continue-examples`, none of the chunk's examples, natives or gloss; every text holding Japanese is one of the fixed labels; both marks enabled | `src/ContinueIt.test.tsx`: "the English opening only: no Japanese but the fixed labels, and no example yet" |
| AC-6 | After 例を見る: the two `continue-example` texts equal the chunk's targets in `CHUNK_SET`; 例を見る is gone; still no Japanese outside the fixed labels | `src/ContinueIt.test.tsx`: "例を見る shows the two sentences of the chunk, still with no Japanese" |
| AC-7 | A mark goes to the next opening (「残り 9」, then 「残り 8」) with the examples hidden; the screen takes only `items` and `onClose` | `git grep -nF "export default function ContinueIt({ items, onClose }: { items: ContinueItem[]; onClose: () => void })" -- src/ContinueIt.tsx` prints 1 line; and this test passes:  `src/ContinueIt.test.tsx`: "a mark goes to the next opening, with its examples hidden again" |
| AC-8 | Ten questions; after 6 言えた and 4 言えなかった, the end shows 「おつかれさま」 and `continue-score` reads 「6 / 10 言えた」; ホームへ calls `onClose` once | `src/ContinueIt.test.tsx`: "ten questions, then the end with the count of 言えた, and ホームへ closes it" |
| AC-9 | やめる closes it on a question, with the examples shown, and on the end screen | `src/ContinueIt.test.tsx`: "やめる closes it on a question, with the examples shown, and on the end screen" |
| AC-10 | `expectOneFlatLook` passes on the question, after 例を見る and on the end screen; the card is `card` with no border; the examples panel `flat` with no border; 例を見る outline, 言えなかった secondary, 言えた primary, ホームへ primary (`expectButton`); every text themed | `src/ContinueIt.test.tsx`: "the look: what is tapped has a face and the border, the opening and the examples are only shown" |
| AC-11 | Home: one `continue-entry` (role button, name 「続きを言う」, with 「続きを言う」 and 「英語の出だしから、自分の言葉で」) right after `challenge-entry` and right before `scene-row` among the dashboard's children; pressing it opens 「残り 10」 without the dashboard, the tab bar or the header; the examples shown are a chunk's targets and the opening that chunk's `firstOf`; no Japanese outside the fixed labels; やめる brings home back | `src/App.test.tsx`: "続きを言う › home has one card 続きを言う, right under 3秒で言える？, that opens ten English openings" |
| AC-12 | A whole round from home: ten different chunks, 「7 / 10 言えた」, ホームへ goes home; the attempts in storage stay 0 and the leaves panel is unchanged; no last-said row | `src/App.test.tsx`: "続きを言う › a whole round: ten questions from ten chunks, the count of 言えた at the end, back to home, and nothing saved" |
| AC-13 | The hardware back button closes the screen | `src/App.test.tsx`: "続きを言う › the back button closes it and brings home back" |
| AC-14 | No `continue-entry` with only own phrases, nor with the chunk set off | `src/App.test.tsx`: "続きを言う › no 続きを言う without the chunk set" |
| AC-15 | The card has the style of `challenge-entry` but the face `sticker5`; it ends in `continue-entry-mark` with the style of `challenge-entry-mark` and `icon-play` 16; `expectOneFlatLook` passes on home and on the screen | `src/App.test.tsx`: "続きを言う › the look of the card: the shape of 3秒で言える？ in its own colour, ending in a ▶ mark, and one flat look" |
| AC-16 | The screen does not touch storage or the leaves, does not speak, and has no timer | `git grep -n -e storage -e Gateway -e onMark -e leafState -e Attempt -e 聞く -e speak -e setTimeout -e setInterval -- src/ContinueIt.tsx` prints nothing; `git diff --name-only origin/main...HEAD -- src/storage` prints nothing |
| AC-17 | Existing tests change only in the four order lines named below | `git diff --numstat origin/main...HEAD -- src/practiceSelection.test.ts` shows 0 deleted lines; `git diff --numstat origin/main...HEAD -- src/App.test.tsx` shows 4 deleted lines, and in `git diff -U0 origin/main...HEAD -- src/App.test.tsx` each deleted line is `expect(X.indexOf('scene-row')).toBe(X.indexOf('challenge-entry') + 1);` with `X` `contents` or `children` |
| AC-18 | The number of unit tests is the base count plus 16 (4 + 7 + 5 new; none removed): the seven of `src/ContinueIt.test.tsx` are those of AC-5 to AC-10 and AC-20 | the `Tests:` line of `npx jest` on the branch, against the same line on `git merge-base origin/main HEAD` (the commit the branch started from, not a later main) |
| AC-19 | Nothing else changes | `git diff --name-only origin/main...HEAD` prints only `src/ContinueIt.tsx`, `src/ContinueIt.test.tsx`, `src/practiceSelection.ts`, `src/practiceSelection.test.ts`, `src/App.tsx`, `src/App.test.tsx`, `specs/099-continue-it.md`, `work-items/099-continue-it.md` |
| AC-20 | The items given to the screen in its tests are ten chunks of `CHUNK_SET`, each with its first words as the opening and its two targets as the examples | `src/ContinueIt.test.tsx`: "the items are ten chunks with their first words and their two sentences" |
| AC-21 | The checks pass | `.koba/verify.sh` passes |

## Existing tests this spec changes

In `src/App.test.tsx`, the card now sits between `challenge-entry` and `scene-row`, so each line `expect(X.indexOf('scene-row')).toBe(X.indexOf('challenge-entry') + 1);` is replaced by `expect(X.indexOf('continue-entry')).toBe(X.indexOf('challenge-entry') + 1);` and `expect(X.indexOf('scene-row')).toBe(X.indexOf('continue-entry') + 1);`. Nothing else in these tests changes:

- "the row sits under today's card" (one line, `contents`)
- "home has the 3-second challenge" (two lines, `children`: with nothing said and after a phrase was said)
- "home has the scenes" (one line, `children`)

"nothing on home is removed", "home takes the sizes of the mock, so it fits on one screen of a 375 x 812 iPhone" and "one flat look on every screen › home, the rules sheet, the calendar and the settings: …" pass unchanged: they do not list every child of the dashboard, and they check styles, not the total height. `e2e/` is not changed and not run by the gate; no flow uses the place under 3秒で言える？ (not verified by running them).

(A prototype was tried on origin/main 5205b5c: 637 tests pass (621 there), and the type check and lint pass.)

## Decisions for a human

- **Not checked by a criterion:** that the ten items stay the same while the screen is open (they are chosen when the card is pressed), and the white 「…」 pill and the subtitle style of the card. The owner sees them in `human_check`.

- The marks are enabled from the start, without pressing 例を見る first: the judgement is whether the learner could start and keep going, which does not need the examples, and on a train one may skip them. Requiring 例を見る first is a small change.
- The opening is `firstOf(pattern)`, the first words that 今日のひとこと目 and the 3-second challenge already use (「I'm about to...」, 「Once we know...」, 「Please...」). 「~ turned out to be ~」 is left out, as its opening would start with 「~」. Some openings are short and open (「Please...」); they stay, as the owner said "any chunk's opening".
- Questions come from the chunks of 型で言う that have a phrase on (the same condition as 3秒で言える？), in a random order each round, one per chunk. The examples are the two sentences of `CHUNK_SET`, not the learner's edited copies.
- The card's face is `sticker5` (lavender): today's card is `sticker1`, 3秒で言える？ `sticker4`; on home `sticker5` is otherwise only on the chip 考えを伝える. Its left mark is a small white pill with 「…」 in place of the challenge's bar.
- The heading is 「自分の言葉で続けよう」; the examples panel is light grey (`flat`) as it is only shown.
- 聞く (speaking the examples) is not added, to keep the screen simple; it can be added like the challenge's.
- Home grows by one card (about 51 points plus the gap of 8). Whether home still fits on one 375 x 812 screen down to the bar of the leaves panel is not measured here; the owner checks it on the phone.
