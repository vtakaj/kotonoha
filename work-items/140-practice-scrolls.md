# Work item 140: the middle of practice scrolls at large text sizes, so やめる stays on the screen

## Request

Fix #576: at the largest accessibility text size (`accessibility-extra-extra-extra-large`), the Japanese sentence of practice is two or three characters to a line, the card pushes the pill at the top (今日 N / M, 残り N) and やめる off the top of the screen, and practice does not scroll, so やめる cannot be pressed. Keep the pill and やめる where they can always be seen, let only the card scroll, keep 答えを見る and the other buttons at the bottom, and change nothing at the standard text sizes. Look at the other screens of practice (3秒で言える？, 続きを言う, 場面で言う) for the same break.

## Decisions

1. Before this spec, the middle of practice, of 3秒で言える？, of 続きを言う and of 場面で言う was a plain `View` of `{ flex: 1, justifyContent: 'center', gap: 16 }` between a row with the pill and やめる and the buttons at the bottom; only the end of practice scrolled (found in `src/`).
2. The patch is made on main f202cce (specs 133 to 138 merged) with the patch of spec 139 applied; spec 139 must be merged first.
3. The middle becomes a vertical `ScrollView`; the row at the top and the buttons at the bottom stay outside it (the way the issue put first). The cap on the sentence and the answer (the issue's other way) is not taken: it would change the size the person chose and would not keep a long sentence on the screen (assistant's choice; in the spec's Decisions for a human).
4. The scroll view is one shared component, `PracticeMiddle` in `src/ui.tsx`: style `{ flex: 1 }`, content `{ flexGrow: 1, justifyContent: 'center', gap: 16 }`, so what fits is centred as before, and `alwaysBounceVertical={false}`, so a middle that fits does not move when dragged (assistant's choice).
5. On practice the card, the pattern card and the steps of 続きを言う / 場面で言う take it; the end of practice keeps its own scroll view.
6. 3秒で言える？, 続きを言う and 場面で言う have the same column and an uncapped text of 30 to 36 pt in their card, so they take it in the same change (assistant's choice; the owner may split them out). Their end screens and the cap of their pill 残り are left (in the spec's Decisions for a human).
7. No text gets or loses a cap, no size, colour or word changes.
8. No existing test is changed, renamed or removed; 6 tests are added (1 in `src/ui.test.tsx`, 2 in `src/Practice.test.tsx`, 1 each in `src/Challenge.test.tsx`, `src/ContinueIt.test.tsx` and `src/SceneSay.test.tsx`).
9. The spec is written as approved, as the owner asked.
10. The change is kept as `work-items/140-practice-scrolls.patch` (assistant's choice, as specs 130 to 139).

Refs #576.
