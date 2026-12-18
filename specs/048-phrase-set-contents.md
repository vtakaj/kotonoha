---
id: 048
title: Open a phrase set — its phrases on a screen of their own, and 「自分のフレーズ」 for the phrases of one's own
status: approved           # draft / approved / done (only a human can set approved)
work_item: work-items/048-phrase-set-contents.md
irreversible: []
issues: [200]
human_check: [with VoiceOver on the simulator, that a card's open button and its switch are reached one by one; on the simulator, the phrase sets screen with 「自分のフレーズ」, the contents of 会議のひとこと, and the contents of 自分のフレーズ with 「＋ フレーズを足す」 (the operator attaches screenshots in a comment on the pull request), the points under Decisions for a human]
---

## Purpose

A learner presses a phrase set to see its phrases, and finds the phrases they added themselves in one more set, 「自分のフレーズ」, where they also add new ones (decision 008, items 4 and 6). This is the second of four specs (047 ON/OFF, 048, 049 sets of one's own, 050 the home dashboard).

## Scope

- In scope: `src/PhraseSets.tsx` (the cards open; the card of 「自分のフレーズ」); a new screen for the contents of a set (a new file, for example `src/SetContents.tsx`); `src/App.tsx` (the state of the screen, the Android back key, adding from the contents); `src/storage` (the gateway of the sets: the phrases of a set, 「自分のフレーズ」 and its ON/OFF); the unit tests of these
- Out of scope: the schema (no table or column: 「自分のフレーズ」 is the phrases with no `setId`, and its ON/OFF is a row `mine` in `set_off` of spec 047); sets made by the learner, the pencil on the contents screen and the sheet (spec 049); the home screen, its list, its ＋ and 「書き出す」 (unchanged until spec 050); the settings screen; practice (`src/Practice.tsx`, `src/practiceSelection.ts`); the contents of the two sets (`src/phraseSets/*`); the E2E flows; a new dependency

## The changes

1. **The gateway.** In `phraseSets`:
   - new `mine()`: `{ count, on }`, the number of phrases with no `setId`, and `on` false when `mine` is in `set_off`
   - `setOn` also takes `mine` (the same rows of `set_off` as for a set of the app)
   - `offPhraseIds()` also gives the phrases with no `setId` when `mine` is in `set_off`
   - new `phraseIds(id)`: for `default` or `chunks-1`, the ids of the phrases with that `setId`; for `mine`, those with no `setId`; ordered as `phrases.list()` (`createdAt` descending, then `rowid` descending); an unknown id rejects
   - `list()`, `count`, `setTags`, `add` and `remove` are unchanged
2. **The card of 「自分のフレーズ」.** On the phrase sets screen, after the cards of `list()`, a card `set-mine` is always shown when no tag is chosen (it has no tag, so narrowing by a tag hides it): the name 「自分のフレーズ」, the size 「N フレーズ」 written 「24フレーズ」 (N from `mine()`, 「0フレーズ」 when none), no tag chips, its switch `set-switch-mine` (as the switches of spec 047, label 「自分のフレーズ」), `palette.sticker1` when on and the look of spec 047 when off. 「ありません」 goes, since this card is always there
3. **Every card opens.** Each card (`set-default`, `set-chunks-1`, `set-mine`) stays a `View` and holds, in a row: a `Pressable` `set-open-<id>` with role `button` and label 「<name>を開く」, around the leaf and the names (flex 1); the switch of spec 047, beside it and not inside it, so that a screen reader reaches both; and last `Icon` `chevron` 22 in `palette.textSoft`, in a `Pressable` hidden from accessibility that does the same as `set-open-<id>`. Pressing `set-open-<id>` or the chevron opens the contents; pressing the switch only switches (spec 047)
4. **The contents screen** (testID `set-contents`):
   - a top row like the phrase sets screen: 「戻る」 (back to the phrase sets screen), the name as the header (heavy 20)
   - under it, centred, the tag chips of the set as on its card (none for 「自分のフレーズ」)
   - the phrases of `phraseIds(id)`, in that order, each a card like a card of the home list: testID `phrase-card`, background `stickerAt(i)` for the i-th card, `Leaf` with its state (and `masked` when the set is off), the native text (testID `phrase-native`), the target text, and `said-count` as on home. There is no switch and no 「書き出す」 on this screen
   - for 「自分のフレーズ」: each card has the pencil 「直す」 of the home list, opening the same edit screen; at the bottom a secondary button 「フレーズを足す」 with the `plus` icon (testID `set-add-phrase`), opening the same screen as the ＋ of home (a phrase saved there has no `setId`, so it lands in 「自分のフレーズ」); with no phrase, 「最初の1枚から。」 shows in `type.soft`
   - for `default` and `chunks-1`: no pencil, no 「フレーズを足す」, and at the bottom, in `type.soft`, 「アプリに入っているフレーズ集は、直したりフレーズを足したりできません。」
5. **Coming back.** The add screen, 「まとめて足す」 reached from it, and the edit screen return, when closed by their own buttons, by saving, by deleting or by the Android back key, to where they were opened from: to the contents when opened from the contents (read again, so a phrase added, changed or deleted shows), and to the home list as today when opened from home. The Android back key on the contents screen does what 「戻る」 does. The ON/OFF of a set is changed only on the phrase sets screen
6. **Practice and home.** Practice leaves out the phrases of 「自分のフレーズ」 when it is off, as for the sets of spec 047, and their leaves on the home list are masked; nothing else changes on home

## Existing tests this spec changes

- `src/App.test.tsx`: "no set" is rewritten (with no set of the app, the screen shows only `set-mine`, with no 「ありません」); "the sets in the app" also expects `set-mine` after the two cards, and `set-open-<id>` and the chevron on each card. No other existing test in this file changes: tests are only added (the back-key tests of home, such as "back on フレーズを足す shows the list", keep their bodies and still pass)
- No other existing test changes; tests that press a switch keep pressing `set-switch-<id>`

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | `mine()` gives the number of phrases with no `setId` and `on` true; after `setOn('mine', false)` `on` is false and `offPhraseIds()` gives those phrases and no phrase of a set that is on; `setOn('mine', true)` brings it back | `src/storage/phraseSetRepository.test.ts`: "mine"; "mine off and on" |
| AC-2 | `phraseIds('default')` gives exactly the ids of the phrases with `setId` `default`, `phraseIds('mine')` those with none, both in the order of `phrases.list()`; `phraseIds('nope')` rejects | same file: "phraseIds" |
| AC-3 | The phrase sets screen shows `set-default`, `set-chunks-1` and then `set-mine` (「自分のフレーズ」, 「Nフレーズ」 with N the phrases of one's own, `palette.sticker1`, `set-switch-mine`); each card holds `set-open-<id>` (role `button`, label 「<name>を開く」) with the switch outside it, and `icon-chevron` drawn in `palette.textSoft`; `set-switch-mine` has the label 「自分のフレーズ」; `set-mine` has no `remove-mine`, `tags-mine` or 「直す」; narrowing by 会議 hides `set-mine`; with `set-switch-mine` pressed, `set-mine` has `palette.card`, the dashed border 2 of `palette.textSoft` and a masked leaf | `src/App.test.tsx`: "the sets in the app"; "自分のフレーズ on the sets screen" |
| AC-4 | With no set of the app and no phrase of one's own, the screen shows `set-mine` with 「0フレーズ」 and no 「ありません」 | `src/App.test.tsx`: "no set" |
| AC-5 | Pressing `set-open-default` shows `set-contents` with the header 「会議のひとこと」, its tag chips, as many `phrase-card` as `count('default')` in the order of `phraseIds`, the i-th with `stickerAt(i)`, its `phrase-native` and target text, and `said-count` for a phrase said once; no 「直す」, no `set-add-phrase`, no 「書き出す」, no switch, and 「アプリに入っているフレーズ集は、直したりフレーズを足したりできません。」; pressing `set-switch-default` does not open it, and pressing the chevron does | `src/App.test.tsx`: "the contents of a set of the app" |
| AC-6 | Pressing `set-open-mine` shows the phrases of one's own with 「直す」 and `set-add-phrase`; pressing `set-add-phrase`, saving 「駅はどこですか」 / 「Where is the station?」 and closing shows `set-contents` again with that phrase on top; 「直す」 on it, changing the target to 「Where's the station?」 and saving shows `set-contents` with the new text; 「直す」 again and deleting it shows `set-contents` without it; from `set-add-phrase`, 「まとめて足す」 with two pairs saved shows `set-contents` with both; the contents of 「自分のフレーズ」 have no button at the top right besides the header | `src/App.test.tsx`: "the contents of 自分のフレーズ"; "adding, editing and deleting from 自分のフレーズ"; "adding several from 自分のフレーズ" |
| AC-7 | With no phrase of one's own, the contents of 「自分のフレーズ」 show 「最初の1枚から。」 and `set-add-phrase` | `src/App.test.tsx`: "an empty 自分のフレーズ" |
| AC-8 | With `chunks-1` off, its contents show every leaf masked (`leaf-off`); with 「自分のフレーズ」 off, so do its contents | `src/App.test.tsx`: "the contents of a set that is off" |
| AC-9 | 「戻る」 and the Android back key on `set-contents` show the phrase sets screen; the Android back key on the add screen, on 「まとめて足す」 and on the edit screen, each opened from the contents of 「自分のフレーズ」, shows `set-contents` | `src/App.test.tsx`: "back from the contents"; "back to the contents" |
| AC-10 | With 「自分のフレーズ」 off (`set-switch-mine`), 「練習する」 practises no phrase of one's own and their leaves on home are masked; with every set off and 「自分のフレーズ」 off, 「練習する」 is not shown | `src/App.test.tsx`: "自分のフレーズ off" |
| AC-11 | Every text uses the palette and the typeface on `set-contents` of `default` and of 「自分のフレーズ」 | `src/App.test.tsx`: "the contents look themed" calls `expectEveryTextThemed()` on both; Check A of spec 013 prints nothing |
| AC-12 | The tests change only as "Existing tests this spec changes" says, and pass | `npm run test` passes; `git diff --name-only origin/main...HEAD -- ':(glob)src/**/*.test.ts*'` prints only `src/App.test.tsx`, `src/storage/phraseSetRepository.test.ts` and new test files; the verifier reads the diff of those two files and finds, besides added tests, changes only in "no set" and "the sets in the app" |
| AC-13 | Nothing outside the scope changes | `git diff --stat origin/main...HEAD -- src/storage/database.ts src/storage/phraseSets.ts src/phraseSets src/Practice.tsx src/practiceSelection.ts src/leafState.ts src/Settings.tsx src/theme.ts app.json package.json package-lock.json assets docs e2e` prints nothing |

## Notes

- **The mock.** `design/dashboard.html`, the screens 「フレーズ集」, 「アプリのフレーズ集の中身」 and 「自分のフレーズ集の中身」. The pencil at the top right and 「＋ フレーズ集をつくる」 belong to spec 049. Where the mock and a criterion differ, the criterion wins
- 「自分のフレーズ」 needs no migration: it is the phrases with no `setId`, which is how a phrase added with ＋ is stored today (spec 032). On a device that began at version 1, the phrases of the default set that came in then have no `setId` either, so they show in 「自分のフレーズ」 (spec 047, Notes)
- E2E is outside the gate and not a criterion

## Decisions for a human

- **「自分のフレーズ」 is always on the screen,** even with no phrase, so that there is always a place to add one (the assistant's proposal in decision 008)
- **Inside a set of the app there is no pencil,** following decision 008, item 6; until spec 050 the home list still has its pencils on every phrase
- **「自分のフレーズ」 cannot be renamed or deleted;** sets of one's own that can be come in spec 049
- **The settings row still counts only the sets of the app** (「2つ」 while the screen shows three cards). The row goes in spec 050 (decision 008), so it is not changed here
