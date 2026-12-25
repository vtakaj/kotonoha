# Work item 142: the settings keep their choices readable at large text sizes

## Request

Fix #586: at accessibility-extra-extra-extra-large the labels of the choices of the settings (3秒 to 9秒, 文ぜんぶ / ひと言目だけ) are cut at the top and the bottom; give them the cap of spec 139 (`MAX_FONT_SCALE`) and a shape that does not cut them, keeping a tap area of 44 or more. Fix the settings part of #590: at extra-extra-extra-large 今日のひとこと目を、1日1回 leaves 回 alone on a second line; the part on practice is for the owner to decide. Do #585: the フレーズ集 test of spec 139 counts the tag choices exactly against the seeded data. Follow specs 139 and 140 (what has a fixed size is capped, what is read is not); take other breaks of the same kind on the settings into the change or record them.

## Decisions

1. The patch is made on main f953c71 (specs 133 to 141 merged).
2. The labels of the six choices get `maxFontSizeMultiplier={MAX_FONT_SCALE}`, and their pills `minHeight: 48` with `paddingVertical: 4` in place of `height: 48` (assistant's choice: both, so that a label that wraps on a narrow screen is not cut; the issue gave either).
3. Also capped, as the same kind as spec 139 (assistant's choice): the title 設定 (a row of 44), − and ＋ (circles of 48), the time between them, このアプリについて (a row of 48, its height kept).
4. Not capped: the headings, the notes, the label of 毎日の通知, 時刻, the messages and the version. The headings 判定するところ (ろ alone at the largest size) and 答えが出るまでの時間 are left free and recorded as a point to decide.
5. The label of 毎日の通知 is two texts in a row that wraps (`notice-label`), 今日のひとこと目を、 and 1日1回, so that 1日1回 moves to the next line whole (assistant's choice over a joining character, whose handling by iOS was not checked).
6. The rest of #590 (the sentence of practice and the cards of 自分のフレーズ) is not changed; it is recorded for the owner.
7. #585: the spec 139 test of フレーズ集 compares the tag choices with `SELECT DISTINCT tag FROM set_tags`: the same number and the same tags.
8. 3 tests are added; 4 existing tests are changed (listed in the spec); none is removed or renamed.
9. The tests write the cap out as 1.4, as in spec 139.
10. The spec is written as approved, as the owner asked.
11. The change is kept as `work-items/142-settings-large-text.patch` (as specs 130 to 141).

Refs #586, #590, #585.
