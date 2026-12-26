# Work item 149: haptics, and a larger end for the milestones

## Request

Do the last part of #608 (the owner's decisions after a review with three votes): 言えた is felt as a light tap (impact Light), finishing today's amount as the success tap (notification Success), and only the milestones (the first completion, 今週5日, 100 phrases said) make the celebration larger. The owner approved `expo-haptics` as a new dependency and no sound effects. How much larger, and whether haptics can be turned off in the settings, were left to the assistant. 今週○日 is counted as spec 147 counts it (from Monday). Spec 148 (the colours, with the gold) is not on main in source yet; this work must not collide with it.

## Decisions

1. The patch is made on `koba/147-week-grows` e0ec75b (the same tree as main 3ba7c2f, the merge of #628).
2. `expo-haptics` `~58.0.8` (the version of `expo` 58) is added; `src/licenses.json` follows it. No config plugin, no change of `app.json`.
3. `src/haptics.ts` is the only file that uses the library: `saidTap()` (impact Light) and `doneTap()` (notification Success); errors are swallowed.
4. No switch in the app: the system setting decides (the smallest change).
5. 言えた taps at the press, on sentences, cards of 替えて言う and steps of 続きを言う and 質問に答える in 練習する; 言えなかった and 答えを見る do not.
6. The success tap comes once, when the end screen comes, for a practice that finished today's amount in itself, or reached a milestone.
7. `src/milestones.ts` decides the milestone: the first completion (on the first day with a try), 100 phrases with a try (each once), the fifth day of this week (from Monday); one at a time in that order.
8. A milestone adds, under 「今日の分は終わり」 on the end screen, a short bar (64 x 8, `palette.sticker1`, not read) and one line. The bar takes `palette.gold` in a one-line follow-up once spec 148 is on main.
9. 9 tests are added; none is changed, renamed or removed.
10. The spec is written as approved, as the owner asked.
11. The change is kept as `work-items/149-haptics-and-milestones.patch` (as specs 130 to 148).

Refs #608.
