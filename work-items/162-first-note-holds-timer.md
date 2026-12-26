# Work item 162: while a first-run note shows, the timer under it waits

## Request

#667, the part the owner decided on 2026-12-27: while a first-run note is shown, the timer stops, and starts when the note is closed or at the first operation. The line of the 3秒チャレンジ tile is treated the same. This is the one exception to "Nothing waits for a note" of spec 153. The other part of #667 (a name of its own for each 閉じる) was done by spec 159. A second install and every later practice behave as before.

## Decisions

1. Written as approved (owner's instruction: the owner approves every spec of this kind).
2. In practice, the answer of the first sentence is held while the two lines are shown: no step of the answer is scheduled and the time bar is full and still. 閉じる starts the delay from that moment (assistant's choice, from the owner's decision).
3. "The first operation" is read from the source: before the answer, a sentence card has only 答えを見る, 閉じる of the lines and やめる, so the first operation is 答えを見る, which shows the whole answer at once as before; no timer is needed after it. The lines still go at the first mark, as in spec 153 (assistant's choice).
4. In 3秒チャレンジ, `Challenge` takes `held`, given by the App while the tile's line is shown; the three seconds start when 閉じる takes the line away. The marks are disabled until the three seconds are over, so 閉じる is the only operation that starts them; other choices are left to the owner in the spec (assistant's choice).
5. The bubble holds nothing (it comes after the answer); the pattern card, the other tiles and the time saved with a mark (R-31) are unchanged (assistant's choice).
6. The new tests are in a new file, `src/firstRunWait.test.tsx`, and in one new group of `src/App.test.tsx` placed after the group of spec 153, so that they stay away from what spec 161 (#669, #677) changes. 7 tests are added and 3 changed; none is renamed or removed.
7. `docs/` and `e2e/` are not changed; what they need is written in Decisions for a human of the spec.
8. The change is kept as `work-items/162-first-note-holds-timer.patch` (assistant's choice).

Refs #667.
