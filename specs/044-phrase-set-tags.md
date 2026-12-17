---
id: 044
title: Tags on phrase sets — narrow the sets by a tag, and tag a set
status: approved           # draft / approved / done (only a human can set approved)
work_item: work-items/044-phrase-set-tags.md
irreversible: [database schema version 5 adds a table `set_tags`; a database brought to version 5 is not opened by an older build]
issues: [178]
human_check: [on the simulator, the phrase sets screen with the tag row, narrowed by 会議, and the sheet that tags a set with a new tag added (the operator attaches screenshots in a comment on the pull request), the points under Decisions for a human]
---

## Purpose

A learner sees each phrase set's tags (for example ビジネス, 会議), narrows the phrase sets screen to one tag, and adds or removes tags of a set, including new ones. As more sets come (#176), they can be found by scene.

## Scope

- In scope: `src/PhraseSets.tsx` (the tag row, the tags on the cards, the tag button, the sheet); `src/App.tsx` (the state of the filter and the sheet, saving, the Android back key); `src/storage` (schema version 5, tags in the phrase sets gateway); `src/Icon.tsx` (icon `tag`); `docs/decisions/004-data-on-device.md` and its `.ja.md` (change 8); the unit tests of these
- Out of scope: tags on single phrases; the home list and practice (no filtering there); renaming or deleting a tag everywhere at once; the contents of the sets; the E2E flows; a new dependency

## The changes

1. **Storing tags.** Schema version 5 runs, after version 4, `CREATE TABLE set_tags (setId TEXT NOT NULL, tag TEXT NOT NULL, position INTEGER NOT NULL, PRIMARY KEY (setId, tag));`, then inserts the first tags of the two sets — `default`: ビジネス (0), 会議 (1); `chunks-1`: ビジネス (0), 日常 (1) — then `PRAGMA user_version = 5;` (`SCHEMA_VERSION` is 5). The tags are kept whether a set is in or out. `prepareDatabase` is otherwise unchanged
2. **The gateway.** `phraseSets.list()` gives also `tags: string[]` for each set, ordered by `position`. A new `phraseSets.setTags(id, tags)` replaces the tags of the set in one transaction (all or none): each tag is trimmed, empty ones are dropped, a repeated one is kept once (the first), and they are stored with `position` 0, 1, 2 … in the order given. An unknown id rejects
3. **The icon.** `IconName` gains `tag` (`M3 12V4h8l10 10-8 8z` and `circle cx 7.5 cy 8.5 r 1.5`, stroke 2), as in `design/kit.js`
4. **The tag row.** Under the top row of the phrase sets screen, a wrapping row of chips: 「すべて」 (testID `tag-filter-all`) and then every tag that some set has, each once, in order of first appearance (sets in the order of spec 041, tags by `position`), testID `tag-filter-<tag>`. Each chip is a `Pressable` with role `button`, `accessibilityState` `{ selected }`, height 40, radius 20. The chosen chip has `palette.accent` with a border of `palette.accentEdge` and heavy text; the others are transparent with a 2-wide border of `palette.line` and `palette.textSoft` text. 「すべて」 is chosen at first
5. **Narrowing.** Pressing a tag chooses it, and only the sets with that tag are shown, in both 「入っているフレーズ集」 and 「足せるフレーズ集」 (a section with none left shows as with no set, as spec 041 says; 「足せるフレーズ集」 stays hidden when no set shown is out). Under the row, in `type.soft`, 「「<tag>」のフレーズ集 N つ」 counts the sets shown (written 「1つ」, 「2つ」). Pressing the chosen tag again, or 「すべて」, shows every set and hides the count. If the chosen tag stops existing (no set has it after a save), 「すべて」 is chosen
6. **Tags on the cards.** Every set card shows its tags under the size, as small chips (radius 10, `overflow` hidden): each chip holds, behind its text, a layer filling it with `backgroundColor` `palette.card` and `opacity` 0.7, and the text (12, `palette.textSoft`) at full opacity above it, in a row with testID `set-tags-<id>`; a set with no tag shows no row. Every card, in or out, has a `Pressable` 44 × 44 with testID `tags-<id>`, role `button`, label 「<name>のタグ」, holding `Icon` `tag` 22 in `palette.textSoft`, before the remove or add control
7. **The sheet.** Pressing `tags-<id>` shows, over the screen with the shade of spec 041, a sheet at the bottom (testID `tags-sheet`, `palette.ground`, a white top border 4 wide, top radius 32):
   - 「「<name>」のタグ」 (heavy 18)
   - a wrapping row of chips: every tag that some set has (as in the tag row) followed by tags added in this sheet; each toggles on and off (testID `tag-choice-<tag>`, role `checkbox`, `accessibilityState` `{ checked }`, the chosen look of change 4 when on). At first, the set's own tags are on
   - a `TextInput` (testID `new-tag-input`, label 「新しいタグ」, placeholder 「タグの名前（例：旅行）」) and a chip 「新しいタグ」 with the `plus` icon (testID `new-tag-add`): pressing it adds the trimmed text as a chip that is on and clears the input; empty text adds nothing, and a tag already in the row is turned on instead of added again
   - secondary 「やめる」 (closes, nothing saved) and primary 「保存」 (saves the tags that are on, in the order of the row, with `setTags`; on success the sheet closes and the screen shows the new tags; on failure 「保存できませんでした」 shows in `type.soft` in the sheet and it stays open). A second press of 「保存」 before the first finishes does nothing. The Android back key closes the sheet like 「やめる」
8. **Decision 004.** In `docs/decisions/004-data-on-device.md` and `docs/decisions/004-data-on-device.ja.md`, the rule of a step becomes "A step only adds columns or tables (and their first rows); it never removes or changes an existing row, column or index", and the table of versions gains a row for version 4 (spec 040: the table `settings`; existing devices: nothing else changes) and one for version 5 (spec 044: the table `set_tags` with the first tags of the two sets; existing devices: get the tags)

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | A new database migrates to `user_version` 5 with `set_tags` holding the first tags of change 1; a database at version 4 migrates to 5, keeps its rows and gets the same tags | `src/storage/database.test.ts`: every existing assertion of version 4 becomes 5; new tests "version 5 adds set tags" and "version 4 to 5 keeps rows" |
| AC-2 | `list()` gives `tags` `['ビジネス','会議']` for `default` and `['ビジネス','日常']` for `chunks-1`, also for a set that is out | `src/storage/phraseSetRepository.test.ts`: "list gives the tags" |
| AC-3 | `setTags('default', [' 旅行 ', '', '会議', '旅行'])` makes `list()` give `['旅行','会議']` for `default` and leaves `chunks-1` as it was; a failure in the middle leaves the tags as they were; an unknown id rejects | same file: "setTags replaces the tags"; "setTags is all or none" |
| AC-4 | `Icon` draws `tag` with the path, the circle and stroke 2 (`icon-tag`) | `src/Icon.test.tsx`: "tag" |
| AC-5 | The phrase sets screen shows `tag-filter-all` (selected) and `tag-filter-ビジネス`, `tag-filter-会議`, `tag-filter-日常` in that order, with the looks of change 4 | `src/App.test.tsx`: "the tag row" |
| AC-6 | Pressing `tag-filter-会議` selects it, shows only `set-default` and 「「会議」のフレーズ集 1つ」; pressing it again, or `tag-filter-all`, shows both sets and hides the count. With `default` out, narrowing by 会議 shows it under 「足せるフレーズ集」 and 「ありません」 under 「入っているフレーズ集」 | `src/App.test.tsx`: "narrowing by a tag" |
| AC-7 | Each card shows `set-tags-<id>` with its tags, each chip with radius 10, a layer of `palette.card` at `opacity` 0.7 and the text at 12 in `palette.textSoft` with no opacity of its own; and `tags-<id>` (role, label 「<name>のタグ」, 44 × 44, `icon-tag`), on cards in and out | `src/App.test.tsx`: "the tags on the cards" |
| AC-8 | With 会議 chosen in the row (the count line is in `type.soft`), pressing `tags-default` shows `tags-sheet` (`palette.ground`, top border 4 of `palette.card`, top radii 32, the shade of spec 041 behind it) with the title, `new-tag-input` (label 「新しいタグ」, placeholder 「タグの名前（例：旅行）」), `tag-choice-ビジネス` and `tag-choice-会議` checked and `tag-choice-日常` not. Toggling 会議 off and 日常 on, typing 「旅行」 and pressing `new-tag-add` (a checked `tag-choice-旅行` appears and the input is cleared), then 「保存」, saves `['ビジネス','日常','旅行']`, closes the sheet, and the row and the card show 旅行. `tag-filter-会議` is then gone (only `default` had it) and 「すべて」 is selected | `src/App.test.tsx`: "tagging a set" |
| AC-9 | 「やめる」 and the Android back key close the sheet and nothing is saved; empty text in `new-tag-input` adds no chip, and an existing tag adds no second chip but turns it on; two presses of 「保存」 within one `act` call `setTags` once (a spy counts) | `src/App.test.tsx`: "the sheet without saving"; "one save" |
| AC-10 | When `setTags` fails, 「保存できませんでした」 shows in `type.soft`, the sheet stays open, and the screen keeps the old tags | `src/App.test.tsx`: "a failed save of tags" |
| AC-11 | Every text uses the palette and the typeface, on the phrase sets screen with the tag row and with the sheet open | `src/App.test.tsx`: "the tags look themed" calls `expectEveryTextThemed()` on both; Check A of spec 013 prints nothing |
| AC-12 | The tests of earlier specs still pass. Existing tests change only as AC-1 says, and in `src/storage/phraseSetRepository.test.ts` the test "list" (and any other test there that compares the whole result of `list()`) gains the `tags` of AC-2 in each expected object | `npm run test` passes; `git diff --name-only origin/main...HEAD -- ':(glob)src/**/*.test.ts*'` prints only `src/App.test.tsx`, `src/Icon.test.tsx`, `src/storage/database.test.ts`, `src/storage/phraseSetRepository.test.ts` and new test files |
| AC-13 | Decision 004 says change 8, and nothing else changes | `grep -c "adds columns or tables" docs/decisions/004-data-on-device.md` prints 1 and the table there has rows for 4 and 5; `git diff --stat origin/main...HEAD -- src/phraseSets src/Practice.tsx src/leafState.ts src/theme.ts src/ui.tsx app.json package.json package-lock.json assets docs/requirements.md docs/requirements.ja.md e2e` prints nothing; under `docs/` only the two files of decision 004 change |

## Notes

- **The mock.** `design/tags.html`. Where the mock and a criterion differ, the criterion wins
- E2E flows start with no set in; the tags exist all the same, so the row shows them
- E2E is outside the gate and not a criterion

## Decisions for a human

- **Learners can tag sets themselves,** and the two sets come with first tags (ビジネス・会議, ビジネス・日常) proposed by the operator
- **One tag at a time** narrows the screen; choosing several was not chosen
- **Tags belong to sets, not to single phrases,** and narrowing is only on the phrase sets screen
- **A tag no set has disappears;** there is no separate list of tags to manage
- **Decision 004 is widened** to allow a step that adds a table with its first rows (version 4 already did; version 5 does too)
