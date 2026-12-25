# Work item 143: home keeps one menu — the scenes on 型をえらぶ, and 質問に答える

## Request

Do #594 as the owner approved it (plan A, 2026-12-25): the chips 場面からえらぶ leave home and become a filter on the screen of 型をえらぶ, from which pattern practice of one scene still starts; the tile 場面で言う is named 質問に答える, and so is every place on a screen that names the same practice (the label of the step in the ladder, what VoiceOver reads), with what the practice does unchanged; home is 練習する and the four tiles 型をえらぶ, 質問に答える, 続きを言う, 3秒で言える？, and still fits on one screen as spec 136 made it. Only the text of `src` changes; where `docs/decisions/011-*.md`, `docs/store-listing*.md` or `docs/requirements*.md` say 場面で言う or 場面からえらぶ, list what to change for a separate pull request. Rename internal names as little as needed. Take the test points of #593 (spec 142) into the same spec; its point on the evidence is met by an AC that keeps the names of the failed tests.

## Decisions

1. The patch is made on main a66a13a (specs 133 to 142 merged).
2. 型をえらぶ had no screen (it started practice at once); a screen `PatternPick` is added: `BackTop` 型をえらぶ, the heading 場面でしぼる and the chips すべて and the scenes (the chips of home, moved), the patterns practice takes next for the chosen chip with their meanings, and 練習する (assistant's choice; the plan names the screen, not its parts).
3. The list shows up to five patterns, those `selectPatterns` gives, with the line 「次のNつの型を練習します」; すべて counts every pattern on (assistant's choice: pattern practice takes five, so a list of all would promise what 練習する does not do).
4. A chosen chip has its colour (すべて the accent), the others are white, as the tag filters of フレーズ集; each is a button with `selected` and is read 「<name>の型 <count>」 (assistant's choice).
5. The tile `say-entry` shows and is read 質問に答える; the label of the step of the ladder (`talk-label`, `src/Practice.tsx`) reads 質問に答える. `SceneSay.tsx` shows no name of the practice and is not changed.
6. The tile 型をえらぶ is read 型をえらぶ in place of すべての型を練習する, as it now opens a screen (spec 134).
7. testIDs, function and type names, and comments and test names that name the practice of spec 101 as 場面で言う are kept (recommended in the request); new testIDs only for the new screen.
8. The back arrow and the system back on Android close 型をえらぶ; practice started from it ends on home, as before.
9. #593: the spec 142 test of the pills checks `paddingVertical: 4`; the spec 142 test of what is not capped adds 時刻 and, made to show, the two save messages and the message of a notification not allowed; AC-3 keeps the `●` lines of the failed tests.
10. The docs that still say 場面で言う are listed in the spec for the owner (store listing, decision 011); requirements say nothing to change.
11. 7 tests are added; 6 are renamed and 36 changed (listed in the spec); none is removed.
12. The spec is written as approved, as the owner asked.
13. The change is kept as `work-items/143-home-menu.patch` (as specs 130 to 142).

Refs #594, #593.
