---
id: 041
title: The phrase sets screen — see the sets in the app, take one out, put it back
status: approved           # draft / approved / done (only a human can set approved)
work_item: work-items/041-phrase-sets-screen.md
irreversible: [taking a set out deletes its phrases and their attempts; putting it back adds the phrases anew with no attempts]
issues: [162]
human_check: [on the simulator, the settings screen with the フレーズ集 row, the phrase sets screen with both sets in, the confirmation, and the screen after one set was taken out (the operator attaches screenshots in a comment on the pull request), the points under Decisions for a human]
---

## Purpose

A learner sees which of the app's phrase sets are in their list, takes out a set they do not want (with its phrases), and puts a set back. Run after spec 040 is merged: this spec adds a row to its settings screen.

## Scope

- In scope: the settings screen of spec 040 (`src/Settings.tsx`, a row 「フレーズ集」); a new `src/PhraseSets.tsx`; `src/App.tsx` (opening it, reloading the list after a change, the Android back key); `src/storage` (a gateway for the sets); `src/Icon.tsx` (icons `chevron` and `trash`); a display name for each set; the unit tests of these
- Out of scope: the contents of the two sets (`src/phraseSets/*`); sets made by the learner; moving a phrase between sets; new sets (a third set is not added); the schema (no new column or table); `prepareDatabase`; the E2E flows; a new dependency

## The changes

1. **The sets known to the app.** A list in code of the two sets, in this order, each with an id, a name, and the text of its size:
   - `default` (`DEFAULT_SET`): 「会議のひとこと」, 「30フレーズ」 (the size is computed from the set)
   - `chunks-1` (`CHUNK_SET`): 「型で言う」, 「20の型・40フレーズ」 (computed: number of chunks and of phrases)
2. **The gateway.** `openGateway()` returns also `phraseSets` with:
   - `list(): Promise<{ id; name; size; in: boolean }[]>`: the two sets in the order above; `in` is true when at least one phrase has that `setId`
   - `remove(id)`: in one transaction, deletes the attempts of the phrases with that `setId`, then those phrases. All or none. Phrases with another or no `setId` and their attempts are untouched
   - `add(id)`: when the set is not in, adds it as `prepareDatabase` would (`addPhraseSet` for `default`, `addChunkSet` for `chunks-1`); when it is already in, does nothing (no duplicates)
   - an unknown id rejects
3. **The icons.** `IconName` gains `chevron` (`M9 5l7 7-7 7`, stroke 2.4) and `trash` (`M4 7h16`, `M9 7V4h6v3`, `M6 7l1 13h10l1-13`, `M10 11v5M14 11v5`, stroke 2), as in `design/kit.js`
4. **The row on the settings screen.** Under the delay panel: the label 「フレーズ」 (heavy, 16) and a white row (`palette.card`, radius 24, height at least 64) with testID `phrase-sets-row`, role `button`, label 「フレーズ集」: the text 「フレーズ集」 (18) on the left, and on the right the number of sets in, 「N つ」 written 「2つ」, 「1つ」, 「0」→「なし」, in `type.soft`, and `Icon` `chevron` size 22 in `palette.textSoft`. Pressing it shows the phrase sets screen
5. **The phrase sets screen** (`src/PhraseSets.tsx`), in place of the settings screen:
   - A top row like that of the settings screen: 「戻る」 (`back-button`) on the left and 「フレーズ集」 as the header. 「戻る」 and the Android back key go back to the settings screen
   - The label 「入っているフレーズ集」, then for each set that is in, a card (testID `set-<id>`, radius 28, a white border 4 wide; `sticker4` for `default`, `sticker5` for `chunks-1`) with the name (heavy 18) and the size (`type.soft`, 14), and on the right a `Pressable` 44 × 44 with testID `remove-<id>`, role `button`, label 「<name>を外す」, holding `Icon` `trash` 22 in `palette.textSoft`. With no set in, the label is followed by 「ありません」 in `type.soft`
   - The label 「足せるフレーズ集」, shown only when a set is out, then for each set that is out a card (testID `set-<id>`, `palette.card`, a dashed border 2 wide of `palette.textSoft`, radius 28) with the name and the size and on the right a secondary `Button` 「足す」 with the `plus` icon (testID `add-<id>`, label 「<name>を足す」, height 44)
   - Under the sets, in `type.soft`: 「自分で足したフレーズは、フレーズ集には入らず一覧に残ります。」
6. **Taking a set out.** Pressing `remove-<id>` shows, over the screen, a dialog (testID `remove-dialog`; a shade of `palette.text` at 45 percent behind it): 「「<name>」を外しますか？」 (heavy 18), then in `type.soft` 「<n>のフレーズが一覧から消えます。言えた回数も消えます。あとで足し直せますが、回数は戻りません。」 where `<n>` is the number of phrases of that set now in the database, and two buttons in a row: secondary 「やめる」 (closes the dialog, nothing changes) and primary 「外す」 (calls `remove`; on success the dialog closes, the set moves to 「足せるフレーズ集」 and the home list no longer shows its phrases; on failure the dialog closes and 「外せませんでした」 shows in `type.soft` under the sets). A second press of 「外す」 before the first finishes does nothing. The Android back key closes the dialog
7. **Putting a set back.** Pressing `add-<id>` calls `add`; on success the set moves to 「入っているフレーズ集」 and the home list shows its phrases (with pale leaves); on failure 「足せませんでした」 shows under the sets. A second press before the first finishes does nothing
8. After a change, going back shows the settings row with the new count, and the home list is reloaded

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | `phraseSets.list()` on a new database gives both sets in, in the order of change 1, with the names and size texts; after `remove('default')` it gives `default` out and `chunks-1` in | a new `src/storage/phraseSetRepository.test.ts`: "list" |
| AC-2 | `remove('default')` deletes every phrase with `setId` `default` and their attempts, and no other phrase or attempt (a phrase added by the learner with an attempt, and a `chunks-1` phrase with an attempt, stay; a `default` phrase the learner corrected is deleted with the set); a failure in the middle leaves every row as it was | same file: "remove deletes the set and its attempts only" (also: a `default` phrase corrected with `phrases.update` goes out with the set); "remove is all or none" |
| AC-3 | `add('default')` after `remove('default')` brings back 30 phrases with `setId` `default` and no attempts; `add` of a set that is in adds nothing; `add('chunks-1')` gives the 40 phrases their `chunkId`s; an unknown id rejects for `add` and `remove` | same file: "add puts a set back once" |
| AC-4 | `Icon` draws `chevron` and `trash` with the paths and stroke widths of change 3 (`icon-chevron`, `icon-trash`) | `src/Icon.test.tsx`: "chevron and trash" |
| AC-5 | The settings screen shows the label 「フレーズ」 (heavy 16) and `phrase-sets-row` (role `button`, label 「フレーズ集」, `palette.card`, radius 24, `minHeight` 64) with 「フレーズ集」, 「2つ」 on a new database (「1つ」 after one set is out) in `type.soft`, and `icon-chevron` at 22 in `palette.textSoft`; pressing it shows the phrase sets screen; 「戻る」 and the Android back key bring the settings screen back | `src/App.test.tsx`: "the phrase sets row"; "back from the phrase sets" |
| AC-6 | With both sets in, the screen shows both cards under 「入っているフレーズ集」 with names, sizes, colours and `remove-<id>` (role, label, 44 × 44, `icon-trash`), no 「足せるフレーズ集」, and the hint. The hint also shows with one set out and with none in | `src/App.test.tsx`: "the sets in the app" |
| AC-7 | Pressing `remove-default` shows `remove-dialog` (a shade with `palette.text` at opacity 0.45 behind it; the question heavy 18; the text in `type.soft`; 「やめる」 secondary, 「外す」 primary) with the question and the text with 30; the Android back key closes it and nothing is deleted; 「やめる」 closes it and nothing is deleted; 「外す」 deletes the set, moves the card to 「足せるフレーズ集」 with `add-default`, and back on the list no `default` phrase shows. Two presses of 「外す」 within one `act` (as the record 2026-12-11-01 of `CLAUDE.md` says) call `phraseSets.remove` once (a spy counts the calls) | `src/App.test.tsx`: "taking a set out" |
| AC-8 | The card of a set that is out has `palette.card`, a dashed border 2 wide in `palette.textSoft` and radius 28, and `add-<id>` is a secondary button with `icon-plus`, label 「<name>を足す」 and height 44. Pressing `add-default` puts the set back: its card is under 「入っているフレーズ集」 again and the list shows its phrases with pale leaves. Two presses within one `act` leave 30 phrases with `setId` `default` | `src/App.test.tsx`: "putting a set back" |
| AC-9 | When `remove` or `add` fails, 「外せませんでした」 or 「足せませんでした」 shows in `type.soft`, `remove-dialog` is closed, and the sets are shown as they are in the database | `src/App.test.tsx`: "a failed change of sets" |
| AC-10 | With no set in (both removed), 「ありません」 shows under 「入っているフレーズ集」 and the row says 「なし」 | `src/App.test.tsx`: "no set in" |
| AC-11 | Every text uses the palette and the typeface (Check A of spec 013 prints nothing) | Check A |
| AC-12 | The tests of earlier specs still pass; existing tests are not changed | `npm run test` passes; `git diff --name-only origin/main...HEAD -- 'src/*.test.ts*' 'src/**/*.test.ts*'` prints only `src/App.test.tsx`, `src/Icon.test.tsx` and new test files |
| AC-13 | Nothing else changes | `git diff --stat origin/main...HEAD -- src/phraseSets src/storage/database.ts src/Practice.tsx src/leafState.ts src/theme.ts src/ui.tsx app.json package.json package-lock.json assets docs e2e` prints nothing |

## Notes

- **The mock.** `design/settings.html` (the settings row, the phrase sets screen and the confirmation). The mock's 「言えた 12」 in the size line and the third set 「旅行のひとこと」 are left out: there are two sets and the size line shows only the size. Where the mock and a criterion differ, the criterion wins
- A phrase of a set that the learner corrected (spec 015) still belongs to the set and goes out with it
- E2E flows start with no set (spec 033); on that database the screen shows both sets under 「足せるフレーズ集」
- E2E is outside the gate and not a criterion

## Decisions for a human

- **A set goes in and out as a whole;** single phrases are deleted from their edit screen as before
- **Taking a set out deletes the said counts of its phrases,** and putting it back does not restore them. The dialog says so
- **The names 「会議のひとこと」 and 「型で言う」** are proposals of the operator, not from the issue
- **The row sits on the settings screen** rather than on the home screen
