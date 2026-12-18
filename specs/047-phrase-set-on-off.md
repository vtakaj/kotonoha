---
id: 047
title: ON/OFF per phrase set — a switch on each set in place of taking it out and putting it back
status: approved           # draft / approved / done (only a human can set approved)
work_item: work-items/047-phrase-set-on-off.md
irreversible: [database schema version 7 adds a table `set_off`; a database brought to version 7 is not opened by an older build; a set taken out before this spec cannot be put back from the screen any more]
issues: [200]
human_check: [on the simulator, the phrase sets screen with both sets on, the same screen after 型で言う was turned off, and the home list with a masked leaf (the operator attaches screenshots in a comment on the pull request), the points under Decisions for a human]
---

## Purpose

A learner turns a phrase set off to rest it and on again, without losing its phrases or their counts. A set that is off is left out of practice, and its leaves wear a face mask. This replaces taking a set out (which deleted its phrases and counts) and putting it back (decision 008 in pull request #203, items 4, 6 and 7).

## Scope

- In scope: `src/storage` (schema version 7, the gateway of the sets); `src/PhraseSets.tsx` (the switch; the controls that go); `src/App.tsx` (practice without the sets that are off, the masked leaf in the home list, the state of the screen); `src/Leaf.tsx` (the masked leaf); `src/theme.ts` (one colour); `docs/decisions/004-data-on-device.md` and its `.ja.md` (the row of version 7); the unit tests of these
- Out of scope: `prepareDatabase` (unchanged: no set is added back); opening a set to see its phrases (spec 048); sets made by the learner (spec 049); the home dashboard and the names of the leaf states (spec 050); ON/OFF of single phrases; editing tags (the gateway's `setTags` stays, its sheet goes); the contents of the two sets (`src/phraseSets/*`); `src/Settings.tsx`; the E2E flows; a new dependency

## The changes

1. **Schema version 7.** After version 6, run `CREATE TABLE set_off (setId TEXT PRIMARY KEY NOT NULL);` then `PRAGMA user_version = 7;` (`SCHEMA_VERSION` is 7). A set is off when its id is in `set_off`, on otherwise. Nothing else changes in `migrate` or `prepareDatabase`
2. **The gateway.** In `phraseSets`:
   - `list()` gives only the known sets that have phrases (`count` above 0), in the order of spec 041, each `{ id, name, size, tags, on }`; the field `in` goes
   - new `setOn(id, on)`: `on` false inserts the id into `set_off` (a second time changes nothing), `on` true deletes it; an unknown id rejects
   - new `offPhraseIds()`: the ids of the phrases whose `setId` is in `set_off`
   - `count`, `setTags`, `add` and `remove` stay as they are (no screen calls `add` or `remove` any more)
3. **The masked leaf.** `palette` gains `leafOff` `#D6D6E0`. `Leaf` takes `masked?: boolean` (default false). When true the body (`leaf-body`) is filled with `palette.leafOff` and the face `G` (testID `leaf-face`) holds (the same drawing as `masked` in `design/kit.js` of pull request #203; `design/` is not edited here): closed eyes `M14 21q3 3 6 0M28 21q3 3 6 0` (the line style of the other faces); ear loops `M14 28L8 25M34 28L40 25M14 34L9 36M34 34L39 36` (stroke `palette.text` 1.6, round caps); the mask, a `Rect` with testID `leaf-mask`, x 14, y 25.5, width 20, height 11, rx 4, fill `palette.card`, stroke `palette.text` 2.2; two pleats `M17.5 29.5h13M17.5 32.5h13` (stroke `palette.text` 1.2, opacity 0.5). A leaf that is not decorative has testID `leaf-off` and the label 「OFF」 when masked. With `masked` false nothing changes
4. **The phrase sets screen.** Under the tag row of spec 044 the sets of `list()` are shown one card each, with no section titles. These go: 「入っているフレーズ集」, 「足せるフレーズ集」, the hint 「自分で足したフレーズは、フレーズ集には入らず一覧に残ります。」, the trash button `remove-<id>`, the 「足す」 button `add-<id>`, the tag button `tags-<id>`, the tag sheet and the remove dialog. When `list()` gives none, 「ありません」 shows in `type.soft`. Each card (testID `set-<id>`) holds, in a row:
   - a decorative `Leaf` 30: state `turning` when on, `masked` when off
   - the name, the size and the tag chips of spec 044 (unchanged)
   - a switch (testID `set-switch-<id>`): a `Pressable` with role `switch`, label 「<name>」, `accessibilityState` `{ checked: on }`, width and height at least 44, holding a track (testID `set-switch-track-<id>`) 48 × 28, radius 14, border 2 of `palette.line`, `palette.leafTurned` when on and `palette.leafOff` when off, and in it a knob (testID `set-switch-knob-<id>`) 20 × 20, radius 10, `palette.card`, border 1.5 of `palette.line`, `alignSelf` `flex-end` when on and `flex-start` when off
   A card that is on has its sticker colour of spec 041 and a solid border; a card that is off has `palette.card`, a dashed border 2 wide of `palette.textSoft`, and the name and the size in `palette.textSoft`
5. **Switching.** Pressing the switch shows the set the other way at once and saves with `setOn`; on success everything `reload` reads is read again; on failure the switch goes back and 「切り替えられませんでした」 shows in `type.soft` under the cards. A press while a save is running does nothing. The narrowing by a tag of spec 044 works as before on the cards shown
6. **Practice leaves out the sets that are off.** `reload` also reads `offPhraseIds()`. 「練習する」 selects, with `selectPractice` unchanged, from the phrases whose id is not in it, and is shown only when there is at least one such phrase. When `chunks-1` is off, 「型の練習」 is not shown
7. **The home list.** A phrase whose id is in `offPhraseIds()` keeps its card, its pencil and its count, and its leaf is drawn `masked`
8. **The settings row.** 「フレーズ集」 in settings shows the number of sets `list()` gives, 「なし」 for none (the prop `setCount` gets `sets.length` in place of the sets that were in)
9. **Decision 004.** The table of versions in both files gains a row for version 7 (spec 047: the table `set_off`; existing devices: every set is on; a set taken out before stays out)

## Existing tests this spec changes

- `src/storage/database.test.ts`: every assertion of `user_version` 6 or `SCHEMA_VERSION` 6 becomes 7, and the helper that builds an older database (`oldDatabase`) also drops `set_off`, so that migrating it again does not create the table twice
- `src/storage/phraseSetRepository.test.ts`: "list" (it may be renamed "list gives on", the name AC-2 uses) and "list on a database with no set" expect `on` in place of `in`, and only the sets that have phrases; "list gives the tags" expects only sets that have phrases; "add puts a set back once" reads `on` where it read `in`. "remove deletes the set and its attempts only" and "remove is all or none" stay unchanged
- `src/theme.test.ts`: "the all-season palette" gains `leafOff` (and its count of roles); "every palette has every role" is unchanged
- `src/App.test.tsx`, in the phrase sets block:
  - rewritten: "the phrase sets row" (the count of change 8, with no `remove-default`), "the sets in the app" (as AC-6), "no set in" (「ありません」 and no switch; it may be renamed "no set"), "the tag row" (without the section title 「入っているフレーズ集」), "narrowing by a tag" (as AC-10), "the tags on the cards" (without `tags-<id>`)
  - removed: "taking a set out", "putting a set back", "a failed change of sets", "tagging a set", "the sheet without saving", "one save", "a failed save of tags", "the tags look themed"
- `src/Leaf.test.tsx`: the mock of `react-native-svg` gains `Rect`, which the mask needs; no assertion changes
- No other existing test changes

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | A new database migrates to `user_version` 7 with an empty `set_off`; a database at version 6 migrates to 7, keeps its rows, and gets no phrase added | `src/storage/database.test.ts`: "version 7 adds set_off"; "version 6 to 7 keeps rows" |
| AC-2 | `list()` gives `{ id, name, size, tags, on }` with no `in`, and leaves out a set with no phrase; after `setOn('chunks-1', false)` it gives `on` false for `chunks-1` and true for `default`, and after `setOn('chunks-1', true)` true again; `setOn('chunks-1', false)` twice leaves one row in `set_off`; an unknown id rejects | `src/storage/phraseSetRepository.test.ts`: "list gives on"; "setOn turns a set off and on"; "setOn rejects an unknown id" |
| AC-3 | With `chunks-1` off, `offPhraseIds()` gives exactly the ids of the phrases whose `setId` is `chunks-1` (as many as `count('chunks-1')`), and no phrase added with `phrases.add`; with both on it gives none | same file: "offPhraseIds" |
| AC-4 | `Leaf` with `masked` has testID `leaf-off`, the label 「OFF」, `leaf-body` filled with `palette.leafOff`, `leaf-mask` with x 14, y 25.5, width 20, height 11, rx 4, fill `palette.card`, inside `leaf-face`, the eye path `M14 21q3 3 6 0M28 21q3 3 6 0`, the loop path and the pleat path of change 3; a decorative masked leaf keeps `leaf-mark` | `src/Leaf.test.tsx`: "the masked leaf"; the existing tests pass with no assertion changed |
| AC-5 | `palette.leafOff` is `#D6D6E0` | `src/theme.test.ts`: as rewritten |
| AC-6 | The phrase sets screen shows `set-default` and `set-chunks-1`, each with a `leaf-mark`, the name, the size, the tags and `set-switch-<id>` (role `switch`, label the name, checked, width and height 44 or more); the track is 48 × 28, radius 14, `palette.leafTurned`, the knob 20 × 20, `palette.card`, `alignSelf` `flex-end`; the card has its sticker colour; and none of 「入っているフレーズ集」, 「足せるフレーズ集」, `remove-<id>`, `add-<id>`, `tags-<id>` is shown | `src/App.test.tsx`: "the sets in the app" |
| AC-7 | Pressing `set-switch-chunks-1` makes it not checked at once and calls `setOn('chunks-1', false)` once (two presses within one `act` call it once); then the track is `palette.leafOff`, the knob `flex-start`, the card `palette.card` with a dashed border 2 of `palette.textSoft`, the name and the size in `palette.textSoft`, and its leaf masked; going back to the home list, a phrase of `chunks-1` shows `leaf-off`, its pencil 「直す」 and its count; pressing the switch again turns the set on | `src/App.test.tsx`: "turning a set off and on" |
| AC-8 | When `setOn` fails, the switch is checked again and 「切り替えられませんでした」 shows in `type.soft` | `src/App.test.tsx`: "a failed switch" |
| AC-9 | With `chunks-1` off, starting 「練習する」 shows no phrase of `chunks-1` in the practice, and 「型の練習」 is not shown; with both sets off and no phrase of one's own, 「練習する」 is not shown | `src/App.test.tsx`: "practice leaves out a set that is off" |
| AC-10 | Narrowing by 会議 shows only `set-default`, with its switch, whether it is on or off | `src/App.test.tsx`: "narrowing by a tag" |
| AC-11 | The settings row shows 「2つ」 with both sets, 「1つ」 when only `default` has phrases, whether the sets are on or off, and 「なし」 with none | `src/App.test.tsx`: "the phrase sets row" |
| AC-12 | Every text uses the palette and the typeface on the phrase sets screen with one set off | `src/App.test.tsx`: "the switches look themed" calls `expectEveryTextThemed()`; Check A of spec 013 prints nothing |
| AC-13 | The tests change only as "Existing tests this spec changes" says, and pass | `npm run test` passes; `git diff --name-only origin/main...HEAD -- ':(glob)src/**/*.test.ts*'` prints only `src/App.test.tsx`, `src/Leaf.test.tsx`, `src/theme.test.ts`, `src/storage/database.test.ts`, `src/storage/phraseSetRepository.test.ts` and new test files |
| AC-14 | Decision 004 has the row of version 7 in both languages, and nothing outside the scope changes | `grep -c "set_off" docs/decisions/004-data-on-device.md docs/decisions/004-data-on-device.ja.md` prints at least 1 for each; `git diff --stat origin/main...HEAD -- src/phraseSets src/Practice.tsx src/leafState.ts src/practiceSelection.ts src/Settings.tsx src/storage/phraseSets.ts app.json package.json package-lock.json assets docs/requirements.md docs/requirements.ja.md e2e` prints nothing |

## Notes

- **The mock.** `design/dashboard.html` in pull request #203, the screens 「フレーズ集」 and 「OFFにしたフレーズ集の中身」; the values of the masked leaf are written out in change 3, so the spec does not need the mock. The chevron on the cards belongs to spec 048 and is not made here. Where the mock and a criterion differ, the criterion wins
- **Why a set taken out is not added back.** A database that began at version 1 holds the default phrases with no `setId`, so "no phrase of `default`" cannot tell a set taken out from one that was never tagged; adding it back would show the same phrases twice
- E2E flows start with no set in; with this spec the screen shows 「ありません」. E2E is outside the gate and not a criterion

## Decisions for a human

- **A set taken out before stays out.** It cannot be put back from the screen any more. Adding it back automatically was not chosen: on a device that began at version 1 (likely the owner's), the default phrases would show twice
- **A set that is off stays on the home list** with a masked leaf, and its phrases can still be edited; only practice leaves it out. Spec 050 removes the list from home
- **The tag sheet goes now.** The app's sets keep the tags they have (decision 008, item 6); editing tags comes back for the learner's own sets in spec 049
