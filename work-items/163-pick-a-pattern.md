# Work item 163: 型をえらぶ chooses a pattern, counts its sentences, is gone back to after やめる, and keeps its scene

## Request

On 型をえらぶ a pattern could not be pressed (only the scene could be chosen); the note said 「次の4つの型」 while the practice counted 「残り 8」; やめる went home and the scene went back to すべて; the tile of 型をえらぶ had the book of フレーズ集 and 質問に答える had refresh; the pills of the steps of a ladder were all yellow (#604). The owner decided on 2026-12-27 to take every recommendation: (1) a pattern pressed starts the practice from it, as the name 型をえらぶ says; (2) the note gives the number of patterns and of sentences, as 「4つの型（8問）」; (3) after やめる the app goes back to 型をえらぶ, which keeps the scene last chosen; (4) 型をえらぶ and 質問に答える get other icons; (5) the pills of the steps take the colours of the tiles.

## Decisions

1. All five points go in one spec, written as approved (owner's instruction).
2. A pattern pressed starts the practice with that pattern first and the other patterns shown after it, in their order; 練習する starts them in the order shown, as before. The pattern is a card with the border of what is tapped and a ＞, read as 「<pattern>、<meaning>。この型から練習する」 (assistant's choice).
3. The note reads 「次のNつの型（M問）を練習します」, M the sentences of the patterns shown, which is the 残り the practice starts with.
4. `Practice` takes `onQuit`; やめる calls it when given, ホームに戻る still calls `onClose`. The app goes back to 型をえらぶ after やめる (and the system back) of a practice started there; ladders go home as before (assistant's choice).
5. The scene last chosen is kept in the settings table under the key `patternScene` (the id, or empty for すべて), saved when a chip is pressed and read when the app starts; no change of the schema and no migration. A kept id that is not a scene with patterns on shows すべて (assistant's choice).
6. Icons: 型をえらぶ `tag` (already drawn, unused), 質問に答える a new line icon `bubble` (a speech bubble) in `src/Icon.tsx`, also added to `design/kit.js`; no dependency (assistant's choice).
7. Colours: the tiles have had no colour since spec 146, so the pills take the colours those tiles had (続きを言う `sticker2`, 質問に答える `sticker3`), kept as `PRACTICE_COLOURS` in `src/theme.ts`; 替えて言う stays `sticker1`; the tiles are not changed (assistant's choice).
8. Spec 162 is expected to be merged first. The change does not touch the timers or the first-run notes (`tileHint`); the new App tests are one group of their own after the group of spec 143. If the patch no longer applies after spec 162, it is made again on the new `origin/main` and not merged by hand.
9. 7 tests are added and 9 changed (none removed or renamed); the tests go from 942 to 949.
10. `docs/` is not changed; what decision 011 may say is in Decisions for a human of the spec. The words and the scene names of 質問に答える are left to #603.
11. The change is kept as `work-items/163-pick-a-pattern.patch` (assistant's choice).

Refs #604.
