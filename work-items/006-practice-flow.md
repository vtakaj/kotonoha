# Work item 006: Rebuild the flow of the practice screen

## Request

Practice is about saying the phrase, so the screen asks for as little else as possible. The time left before the answer is visible. One press on 「言えた」 or 「言えなかった」 saves the result and goes on. A phrase that could not be said comes back later in the same practice. During practice the app title is out of the way and the buttons sit at the bottom, within reach of the thumb.

## Requirements served

R-2 and R-3 in [docs/requirements.md](../docs/requirements.md).

The following are not in the requirements. The owner decided them on 2026-12-11, after a review of the practice screen:

- A result is saved and the next phrase is shown with one press; 「記録しました」 and the button 「次へ」 after a successful save are removed
- A phrase marked 「言えなかった」 comes back at the end of the queue, and a phrase is shown at most 3 times in one practice
- The time left is shown as a bar, without a number
- A way to stop practice at any moment, and the number of phrases left

## Background

Today each phrase takes two presses after the answer (a mark, then 「次へ」), the answer appears after 5 seconds with nothing showing that time is running, a phrase that could not be said is never asked again, and the title "kotonoha" stays above the phrase in larger type than the phrase itself. The buttons are small and at the top of the screen.

## What is already decided

- The 5 seconds before the answer stay (`REVEAL_MS`), and so does 「答えを見る」
- The data shapes and `src/storage/` do not change; each mark is one saved record, as today
- A failed save still stops nothing for good: the user can try again or go on (spec 005)
- No new dependency
- The end screen keeps its words (「おつかれさまでした」, 「一覧に戻る」). The list, the registration form and the top screen outside practice do not change
- Colors: the screen background, the secondary text color and the accent `#1F6F4A` for 「言えた」 are the owner's choice from the design draft; no other screen is restyled in this item
