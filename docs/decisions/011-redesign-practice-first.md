English | [日本語](011-redesign-practice-first.ja.md)

# Decision 011: Redesign the app so that opening it starts practice (proposal B)

Status: proposed. On 2026-12-23 the owner asked for a large redesign rather than small improvements; the assistant made mock-ups in four directions and recommends proposal B. The merge of the pull request that adds this file and the requirement changes approves it as the owner's decision. No redesign spec is written before that merge. The mock-ups are in `design/redesign/` (the brief in `design/redesign/BRIEF.md`, each proposal's `README.md`).

## Decision

1. **Opening the app shows the first card of practice.** The home dashboard and the tab bar go. The records, phrase collections, adding a phrase, the settings and the kinds of practice (the usual practice, pattern practice, 3秒で言える？, 続きを言う, 場面で言う) move to a sheet pulled up from a handle at the bottom. No feature is removed
2. **The practice screen shows four things only**: the Japanese, the waiting line, the English, and 言えた / 言えなかった. The numbers are one line, 「今日 3 / 20」. While waiting, the answer's place is blank, shows neither the number nor the length of the words, and gives nothing to a screen reader (#507)
3. **A mark is given with the buttons or by swiping**: right is 言えた, left is 言えなかった. For a few seconds after a mark, 「取り消す」 is shown. With VoiceOver and TalkBack the buttons are used
4. **On the first card only, the line waits until the screen is touched**, so opening the app where one cannot speak does not start the time
5. **The look is a paper-coloured ground, black text and one vermilion.** The coloured stickers and thick outlines go; large text and space make the layout, and the line and the swipe give the feedback. This replaces decision 003
6. **The kinds of practice come first in the sheet.** On the first opening the handle shakes once, and the end screen shows one line, 「ほかの練習」

## Order (specs)

1. The sheet: the entries of today's home and the destinations of the tabs move to the sheet (home stays for now)
2. Opening starts practice: home and the tabs go and practice is the root; on the first card the line waits for a touch
3. The look: `src/theme.ts` becomes paper and vermilion; the stickers and outlines go. The icon and the launch screen are a separate spec
4. Marking by swipe, with 「取り消す」
5. The end screen and 「ほかの練習」

The findings of today's review, #508 (the layout breaks with large text), #509 (touch targets under 44 pt) and #511 (numbers read apart from their units), are fixed in the specs that rebuild those screens. #510 (a label that differs from the visible words) is no longer needed once home is gone.

## The other proposals

| Proposal | Why not |
|---|---|
| A, a conversation in a scene | Every phrase needs a scene and the other person's line, a large job of writing data; reading the other person's English takes time from speaking |
| C, habit and growth | It reverses R-30 (no status and no leaf colours) and moves pattern practice back (decision 009). "Yours after four times" can be added to the records later |
| D, a work tool | Many features that are not in the requirements (meeting preparation, an inbox, multiple selection, a theme switch); the top of home is empty for someone with few English meetings |

## Watch for

- The owner once called the first look 「つまらな過ぎる」 (R-18). Whether the quiet look reads as dull is checked on a device after step 3
- Practice inside the sheet is harder to find; steps 1 and 5 make up for it
- Decision 008 (the home dashboard) is replaced when step 2 is merged
