# Evidence: spec 049 phrase sets of one's own

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: required (risk in result.json: rule `src/storage/**` matches `src/storage/database.test.ts`, `src/storage/database.ts`, `src/storage/index.ts`, `src/storage/phraseRepository.test.ts`, `src/storage/phraseRepository.ts`, `src/storage/phraseSetRepository.test.ts`, `src/storage/phraseSetRepository.ts`; schema version 8 cannot be undone)
- koba version: v0.11.0
- Date and time: 2026-12-18T09:25:54Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | Schema version 8 with `phrase_sets`; 7 to 8 keeps rows | `database.test.ts` "version 8 adds phrase_sets" (columns of `phrase_sets`, empty, `user_version` 8) and "version 7 to 8 keeps rows" (a real v7 database, rows compared before and after, `set_off`, attempts and tags) | met | Re-run passed; verify.log shows 395/395 at HEAD bdaab16 |
| AC-2 | `create` and `own()`; empty or used names rejected | "create" checks the trimmed name, the cleaned tags `['日常']`, the exact `own()` objects and their order. "create rejects an empty or used name" checks an empty name gives a plain `Error`, not a `NameTakenError`; 会議のひとこと, 型で言う, 自分のフレーズ, 旅行で使う and ` 旅行で使う ` give a `NameTakenError`; rows and tags unchanged afterwards | met | Re-run passed |
| AC-3 | `update` rules, all or none | "update" covers the new name and tags, keeping its own name, `NameTakenError` for 型で言う and others, and rejections for default, mine, chunks-1 and nope. "update is all or none" makes the second insert fail and checks `own()` is unchanged | met | Re-run passed |
| AC-4 | Adding phrases into a set | `phraseRepository.test.ts` "add into a set" checks the `setId` of each row by value (null without a set) and the order from `phraseIds`. "the phrases of a set of one's own" checks `count` = 3 and `size` 「3フレーズ」 | met | Re-run passed |
| AC-5 | `delete`, all or none; `add`/`remove` reject own sets | "delete" checks attempts, phrases, tags, `set_off` and the row are gone, and the other set, default and chunks-1 are untouched. "delete is all or none" makes the last DELETE fail and compares all five tables. A separate test, "delete rejects a set that is not one of one's own", covers default and mine. "add and remove reject a set of one's own" compares the full tables | met | Re-run passed |
| AC-6 | Making a set through the sheet | "making a set" checks `set-create` with and without a tag filter, every style value of the sheet and the shade, the input's props, chips all off, 「つくる」 disabled, adding a new tag (on, input cleared, no duplicate), 「やめる」 making no call, the failure and name-taken messages, `pressTwice` giving one `create` call with `['旅行で使う',['日常']]`, and the contents with header, chip, empty text, `set-add-phrase` and `set-edit` | met | Re-run passed |
| AC-7 | Own sets on the sets screen; turning off | "a set of one's own on the sets screen" uses five seeded sets: card order between chunks-1 and mine, colours sticker2/3/4/5/2, switch, chevron, narrowing by 日常. "turning a set of one's own off" checks `setOn` is called with `[id,false]`, the off look, and that practice leaves the set out. The gateway's "offPhraseIds with a set of one's own" also passes | met | Re-run passed |
| AC-8 | Adding into a set of one's own | "adding into a set of one's own" adds one phrase plus 「まとめて足す」 with two. It checks the three phrases' `setId` in the database, that 自分のフレーズ has 0 phrases, and that after 直す the phrase stays in the set | met | Re-run passed |
| AC-9 | Editing a set | "editing a set" and "a failed edit of a set" cover: sheet contents, empty name disabled, used name, `pressTwice` giving one `update` with `[id,'旅行',['日常','会話']]`, header and chips, `set-edit` again showing 会話 on, the filter row containing 会話, narrowing to 1 set, and 保存できませんでした | met | Re-run passed |
| AC-10 | Deleting a set | "deleting a set" checks the dialog style, both texts, 「やめる」 going back to the sheet, `pressTwice` giving one `delete` with `[id]`, and the card being gone. "a failed delete of a set" checks 消せませんでした. The style of `set-delete` is asserted in "editing a set" | met | Re-run passed |
| AC-11 | Android back key | "back from the sheet" presses back three times (dialog, then sheet, then contents) and also checks the sheet that makes a set | met | Re-run passed |
| AC-12 | No pencil on app sets; settings count | "no pencil on the sets of the app" covers default, chunks-1 and mine. "the settings row counts the sets of the app" has two sets of one's own and shows 「2つ」 | met | Re-run passed |
| AC-13 | Themed text | "the sheet looks themed" calls `expectEveryTextThemed()` with the making sheet (with an error), the editing sheet, and the dialog (with and without the failure). Check A of spec 013 re-run printed nothing | met | Re-run passed |
| AC-14 | Tests change only as stated | The pathspec printed exactly the four allowed files. In `database.test.ts` the only changes are 7→8 and the `DROP TABLE phrase_sets` in `oldDatabase`, plus new tests. `App.test.tsx` has no removed lines: the mock wraps create/update/delete and a new `afterEach` was added. In the two storage tests the only removed line is an import widened to add `NameTakenError` | met | `git diff origin/main...HEAD` |
| AC-15 | Decision 004 row; nothing out of scope | `grep -c` printed 1 for each file. The list of out-of-scope paths gave an empty diff. `docs` contains only the two 004 files, each with a row for version 8 | met | Commands re-run |

## Files touched

- Changed: `docs/decisions/004-data-on-device.ja.md`, `docs/decisions/004-data-on-device.md`, `src/App.test.tsx`, `src/App.tsx`, `src/PhraseSets.tsx`, `src/SetContents.tsx`, `src/storage/database.test.ts`, `src/storage/database.ts`, `src/storage/index.ts`, `src/storage/phraseRepository.test.ts`, `src/storage/phraseRepository.ts`, `src/storage/phraseSetRepository.test.ts`, `src/storage/phraseSetRepository.ts`
- Changes not in the spec: yes
  - `src/storage/phraseSetRepository.ts`: the existing `setTags` and `remove` were rewritten to use new helpers (`requireKnown`, `inTransaction`, `writeTags`, `cleanTags`). Behaviour unchanged; existing tests pass. The file is in scope
  - `src/PhraseSets.tsx`: the dialog's shade has an extra testID, `set-delete-shade` (harmless)
  - Added tests the spec did not name: "create is all or none" and "delete rejects a set that is not one of one's own" (additions only)
- Changes to tests or verification settings: tests only as the spec's "Existing tests this spec changes" says; `.koba/verify.sh`, `.koba/config.json`, lint settings, tsconfig and package.json unchanged. No test skipped, made conditional, removed or loosened

## Screenshots

None (E2E is off the gate; the spec asks for no screenshot).

## Verifier's findings

- Weak tests:
  - AC-6 and AC-9, `src/App.test.tsx`, helper `expectChoice`: for an unchecked chip it accepts a background of `undefined` as well as `'transparent'`. Looser than the spec's "transparent", though it looks the same on screen
  - AC-9, "editing a set": the pencil's hit area is checked as `>= 44`, while the spec says exactly 44 × 44. The implementation does use 44 × 44
  - AC-7: the colour order is checked with sets seeded through the real gateway, not made through the sheet. The ids still come from `create`, so this is acceptable
- Points that could not be checked from the evidence: on-device layout (listed in `human_check`)
- Conditional instructions in the spec: none
- Conflicts with the project's testing rules: none (no E2E asked; double presses use `pressTwice` inside one `act`; the time-dependent test uses fake timers)

## Things for a human to check

- `human_check`: on the simulator, screenshots attached to the pull request of the sheet that makes a set, the phrase sets screen with a set of one's own, the contents with the pencil, the sheet that edits a set, and the delete dialog and its wording
- The points under "Decisions for a human": names must be unique; deleting a set also deletes its phrases and counts, with no undo; a new set opens at once; phrases are not moved between sets; the settings row counts only the sets of the app; the sticker colours are reused in turn
- Database version 8 cannot be undone: an older build will not open a database brought to version 8
- The Maestro flows were not run (off the gate). The new `set-create` button under the cards on the sets screen may affect a flow that scrolls or taps there; `npm run e2e:ios` would show whether any flow breaks
- `origin/main` has moved past this branch's base (d2bae76, the spec for 050). That commit is a spec only, but the branch should be brought up to date before the merge

## Follow-ups

- `src/App.test.tsx`, `expectChoice`: assert `backgroundColor: 'transparent'` for an unchecked `tag-choice-*` chip, as AC-6 says, instead of also accepting `undefined`.
- `src/App.test.tsx`, "editing a set" (AC-9): assert that `set-edit` is exactly 44 × 44, not `>= 44`.
