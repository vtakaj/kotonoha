---
id: 096
title: One more phrase set of the app, 体調が悪いとき (10 phrases), off until the learner turns it on, on new and existing devices; the screen tests of spec 094 take the real install path
status: approved            # draft / approved / done (only a human can set approved)
work_item: work-items/096-health-set.md
irreversible: [database schema version 10 adds the 10 phrases of 体調が悪いとき, its tag and an OFF row to every database, new and existing; the app has no screen that removes a set of the app, so once shipped the set stays on every device (off unless turned on), and correcting a phrase after release needs another version step]
issues: [407, 411]
human_check: [the owner reads the 10 phrases of change 1 (Japanese and English); on a 375 x 812 iPhone the owner checks that the card 体調が悪いとき, the eleventh of the list, can be reached by scrolling and looks right off (dashed) and on (its colour)]
---

## Purpose

The owner wants a set for the days the learner is not well (#407): 体調が悪いとき. A learner, on a new install or an existing one, finds it on フレーズ集, off, and turns it on if they want to practise it; 練習する does not change until they do. The same spec closes the two test-only follow-ups of spec 094 (#411): the screen tests of 094 start from the real install path, and one of them checks which cards are left after a filter, not only how many.

## Scope

- In scope: `src/phraseSets/healthSet.ts` (new: the set); `src/phraseSets/healthSet.test.ts` (new); `src/storage/phraseSets.ts` (adding the set); `src/storage/database.ts` (version 10); `src/storage/phraseSetRepository.ts` (the sets of the app); `src/PhraseSets.tsx` (the colour); `src/storage/database.test.ts`; `src/storage/phraseSetRepository.test.ts`; `src/App.test.tsx`; `docs/decisions/004-data-on-device.md` and `docs/decisions/004-data-on-device.ja.md` (the row of version 10)
- Out of scope: `src/phraseSets/moreSets.ts` and its test (the eight sets and their 71 phrases do not change; `MORE_SETS` stays eight); `src/phraseSets/defaultSet.ts`, `src/phraseSets/chunkSet.ts`, `src/chunks.ts`, `src/scenes.ts`; `src/App.tsx` (the list already scrolls); `src/theme.ts` (no new colour); `src/firstWords.ts`, `src/practiceSelection.ts`, `src/todayPattern.ts`; `docs/requirements*.md`; `design/`; `e2e/`; `app.json`, `package.json`, `package-lock.json` (no dependency)

## The changes

1. **The set.** `src/phraseSets/healthSet.ts` exports `HEALTH_SET: MoreSet` (the type of `src/phraseSets/moreSets.ts`), with exactly the keys `id`, `name`, `tags`, `phrases`, and each phrase exactly `native` and `target`. The strings are exactly as in the table (the English column is `target`, the Japanese `native`; straight apostrophes). Plain pairs like the eight of spec 094: no hint, chunk or example field exists for them, so none is filled

   **`feeling-unwell` 「体調が悪いとき」** (#407; tag 日常; `sticker2`; 10 phrases)

   | # | Japanese | English |
   |---|---|---|
   | 1 | 今日は体調がよくない | I'm not feeling well today. |
   | 2 | 風邪をひいたみたい | I think I caught a cold. |
   | 3 | 熱はない | I don't have a fever. |
   | 4 | 喉が痛い | I have a sore throat. |
   | 5 | 鼻水が出る | I have a runny nose. |
   | 6 | 頭が痛い | I have a headache. |
   | 7 | 少しめまいがする | I feel a little dizzy. |
   | 8 | 昨夜よく眠れなかった | I couldn't sleep well last night. |
   | 9 | 今夜は早く休む | I'm going to rest early tonight. |
   | 10 | 休む必要があるかもしれない | I might need to take the day off. |

   All ten candidates of #407 are kept: none equals, ignoring case, punctuation and the kind of apostrophe, an English phrase of 会議のひとこと, 型で言う, `src/chunks.ts` or the 71 of the eight sets (checked before writing; none dropped)
2. **Version 10.** `SCHEMA_VERSION` is 10 and `migrate` runs, after version 9, `PRAGMA user_version = 10;` (no table or column changes)
3. **Adding it.** `prepareDatabase` calls `addMoreSets(db, [HEALTH_SET])` when the database was below version 10 before the call, right after the call for `MORE_SETS` (below version 9) and before the default set. `addMoreSets` is not changed (all or none; phrases, tag at position 0, OFF row; its own `createdAt`). So a new database is built as before plus the set, the default set is still listed first, and a database at 9 gets the set and nothing else; a database at 10 is not changed; a set taken out (`phraseSets.remove`) is not added again by `prepareDatabase`. A new database with `skipDefaultSet` (E2E) gets none of it
4. **The sets of the app.** In `src/storage/phraseSetRepository.ts`, `KNOWN` takes the sets after 型で言う from `[...MORE_SETS, HEALTH_SET]` (the eight, then 体調が悪いとき, size 「10フレーズ」); `add` finds a set of that list. So `list`, `setOn`, `setTags`, `count`, `phraseIds`, `remove` and `add` take its id, and a set of one's own cannot take its name (`NameTakenError`), except that one made before keeps its name when `update` is called with that same name (the rule of spec 094)
5. **Colour.** `STICKER` of `src/PhraseSets.tsx` gives `feeling-unwell` `sticker2` (the next in the turn after `prepositions`, `sticker5`; 自分のフレーズ stays `sticker1`). A set that is off looks as today
6. **Decision 004.** `docs/decisions/004-data-on-device.md` gains the row `| 10 | 096 | the 10 phrases of one more set (体調が悪いとき), with its tag and off | get them too, off |` after the row of 9, and the line under Accepted names "specs 032, 034, 045, 094 and 096"; `.ja.md` gains `| 10 | 096 | もう1つのフレーズ集（体調が悪いとき）の10フレーズ。タグ付きで、OFF | 同じく入る（OFF） |` and 「仕様 032、034、045、094、096」
7. **Follow-ups of 094 (#411), tests only.** In `src/App.test.tsx`, describe "the sets of spec 094": (a) `newInstall` is `bothSetsDatabase()` (the existing helper: an empty database brought up by `prepareDatabase`), not `preparedDatabase()` followed by `addMoreSets`, so the screen tests run on the real install path; (b) in "the phrase sets show the eight sets after the two, off, with their sizes and tags", the 4 cards left after the 会議 filter are checked by id, in order: `set-default`, `set-run-meetings`, `set-ask-and-check`, `set-give-opinions`, besides their count

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | `HEALTH_SET` is exactly change 1: id, name, tags, 10 phrases in order, only the keys named | `src/phraseSets/healthSet.test.ts`, describe "the set of spec 096": "the set is the set of issue 407, with its ten phrases in order" |
| AC-2 | Every pair is well formed (kana or kanji in Japanese, a letter in English, trimmed, one line, no `...`, `…`, `~`, `〜`); id and name are not those of another set | same describe: "every pair is well formed, and the id and name are new" |
| AC-3 | The only tag is 日常, a tag the sets already have | same describe: "the tag is a tag the sets of the app already have" |
| AC-4 | No English phrase equals (ignoring case, punctuation, apostrophe) a phrase of 会議のひとこと, 型で言う, `src/chunks.ts` or the eight sets, and no Japanese phrase repeats one; the ten are distinct | same describe: "no phrase repeats a phrase of the app" |
| AC-5 | A new database is at version 10 and holds the 10 phrases (order of change 1, `ja` / `en`, no chunk), the tag 日常, an OFF row of its own after those of the eight, 175 phrases in all; the default set is listed first | `src/storage/database.test.ts`, describe "the sets of spec 096": "a new database gets 体調が悪いとき, off, with its tag" |
| AC-6 | A database at version 9 (both sets, the eight sets off, a phrase and a set of one's own with a tag, an attempt) goes to 10, keeps every row, OFF row, tag, set of one's own and attempt, and gains only the 10 phrases after them, the tag and the OFF row | same describe: "version 9 to 10 adds 体調が悪いとき, off, and keeps every row" |
| AC-7 | A second `prepareDatabase` at 10 changes nothing; the set taken out is not put back | same describe: "a second prepare at version 10 adds nothing, and the set taken out stays out" |
| AC-8 | A failure while adding it leaves no phrase, OFF row or tag of it | same describe: "adding 体調が悪いとき is all or none" |
| AC-9 | A new database with `skipDefaultSet` is at 10 and has no phrase, OFF row or tag of it | same describe: "a new database that skips the default set does not get it" |
| AC-10 | `list` ends with 体調が悪いとき (off, 「10フレーズ」, tag 日常) after the ten sets before it | `src/storage/phraseSetRepository.test.ts`, describe "the sets of spec 096": "list gives 体調が悪いとき last, off, with its name, size and tag" |
| AC-11 | Its 10 phrases are `offPhraseIds` until it is turned on (then 71 are left off); `setTags` works; the phrases are in the order of the set | same describe: "its phrases are off until the set is turned on" |
| AC-12 | `remove` and `add` put it back once, still off with its tag | same describe: "remove and add put it back once, keeping its OFF and tag" |
| AC-13 | A set of one's own cannot take its name; one made before with that name keeps it when its tags change | same describe: "a set of one's own cannot take its name, but one made before keeps it when its tags change" |
| AC-14 | On フレーズ集, on a new install and on a device upgraded from version 9, 体調が悪いとき is listed after 前置詞チャンク and before 自分のフレーズ, shows its name, 「10フレーズ」 and 日常, is off (dashed, masked leaf); the filter 日常 narrows to 型で言う, 雑談をつなぐ, 家族と話す, 旅行で困ったとき, 前置詞チャンク, 体調が悪いとき | `src/App.test.tsx`, describe "the sets of spec 096": "a new install shows 体調が悪いとき after the eight, off, with its size and tag" and "an existing device upgraded from version 9 shows 体調が悪いとき after the eight, off, with its size and tag". In the second test the device at version 9 is brought to 10 by `prepareDatabase`, not by adding the set directly |
| AC-15 | Turned on (with the two sets off), it takes `sticker2`, loses the mask, and home reads 「10問 練習する」 | same describe: "turned on, 体調が悪いとき takes its colour and its 10 phrases are practised" |
| AC-16 | Its contents list the 10 phrases in the order of change 1 | same describe: "the contents of 体調が悪いとき list its phrases in order" |
| AC-17 | The screen tests of 094 use the real install path: `newInstall` is `bothSetsDatabase`, and describe "the sets of spec 094" has no call of `addMoreSets` | `grep -n "const newInstall = bothSetsDatabase" src/App.test.tsx` prints 1 line; every line that `grep -n "addMoreSets" src/App.test.tsx` prints lies inside describe "the sets of spec 096" |
| AC-18 | The 会議 filter is checked by id | `src/App.test.tsx`, describe "the sets of spec 094": "the phrase sets show the eight sets after the two, off, with their sizes and tags" (it lists the four ids in order) |
| AC-19 | The existing tests listed below change only as described there; every other existing test passes unchanged | The verifier reads `git diff -U0 origin/main...HEAD -- ':(glob)src/**/*.test.ts*'` and checks that every changed hunk lies in a test named in the list below, in the lines named there outside a test, in a new describe at the end of `src/storage/database.test.ts`, `src/storage/phraseSetRepository.test.ts` or `src/App.test.tsx`, or in the new file `src/phraseSets/healthSet.test.ts` |
| AC-20 | The eight sets and the existing phrases do not change | `git diff --stat origin/main...HEAD -- src/phraseSets/moreSets.ts src/phraseSets/moreSets.test.ts src/phraseSets/defaultSet.ts src/phraseSets/chunkSet.ts src/chunks.ts src/scenes.ts src/theme.ts src/App.tsx` prints nothing |
| AC-21 | Decision 004 has the row of version 10 | `grep -c "^| 10 | 096" docs/decisions/004-data-on-device.md` and the same on `docs/decisions/004-data-on-device.ja.md` print 1; `grep -c "032, 034, 045, 094 and 096" docs/decisions/004-data-on-device.md` prints 1; `grep -c "032、034、045、094、096" docs/decisions/004-data-on-device.ja.md` prints 1 |
| AC-22 | Version 10 | `grep -n "SCHEMA_VERSION = 10" src/storage/database.ts` prints 1 line; `grep -c "PRAGMA user_version = 10" src/storage/database.ts` prints 1 |
| AC-23 | Nothing else changes | `git diff --name-only origin/main...HEAD` prints only the files in Scope, `specs/096-health-set.md`, `work-items/096-health-set.md`, and files under `.koba/evidence/096/` |
| AC-24 | The checks pass | `.koba/verify.sh` passes |

Existing tests that change (only the values below; nothing else they check changes):

- `src/storage/database.test.ts`, outside a test: the import of `HEALTH_SET`; `ALL_SETS` adds `HEALTH_SET.phrases.length` (175), with its comment; the helper `expectNewPatternsAdded`: version 9 → 10, 136 → 146 rows. In describe "database":
  - "a new database gets the default set": the version 9 → 10 (`SCHEMA_VERSION` too); 165 → 175 (rows and ids)
  - "a new database gets the chunk set and the default set": 9 → 10; 165 → 175 (twice); the chunk set is read from `listed.slice(111)` instead of `slice(101)`, with the comment updated (体調が悪いとき, 10 phrases, is listed before the eight)
  - "an existing database keeps its phrases and gets the chunk set": 9 → 10 (three times); 137 → 147 (twice); the empty database 135 → 145
  - "version 3 to 4 keeps rows and adds no set", "version 4 adds settings", "version 5 adds set tags", "version 4 to 5 keeps rows", "version 8 adds phrase_sets": 9 → 10
  - "the set is added once": 165 → 175
  - "the chunk set is added once": 9 → 10; 165 → 175; 101 → 111
  - "the phrases of the set are ordinary phrases": 165 → 175 (twice); 164 → 174
  - "version 3 to 6 adds the new patterns once": 136 → 146
  - "version 5 to 6 with the set out adds nothing": 9 → 10; 72 → 82; 136 → 146
  - "a second prepare at version 6 adds nothing": 9 → 10; 136 → 146
  - "version 7 adds set_off": 9 → 10; `set_off` holds the nine ids (the eight, then `feeling-unwell`), with the comment updated
  - "version 6 to 7 keeps rows", "version 7 to 8 keeps rows": 9 → 10; the phrases after the rows before are 81 instead of 71, with the comments updated ("nine more sets")
  - ("version 4 to 6 adds the new patterns" and "version 5 to 6 adds the new patterns" have no change of their own; they use the helper)
  - ("a new database can skip the default set" and "skipping does not touch an existing database" change only through `ALL_SETS`)
- `src/storage/database.test.ts`, describe "the sets of spec 094" (the names stay): a new const `APP_IDS` (the eight ids and `feeling-unwell`) with a comment; "a new database gets the eight sets, off, with their tags": version 9 → 10, the OFF rows are `APP_IDS`, 165 → 175; "version 8 to 9 adds the eight sets, off, and keeps every row": version 9 → 10 with a comment that the same step goes on to 体調が悪いとき, 71 → 71 + 10 new phrases, the ids and the OFF rows with `feeling-unwell`; "a second prepare at version 9 adds nothing, and a set taken out stays out": 165 - 9 → 175 - 9; "a new database that skips the default set gets none of them": 9 → 10
- `src/storage/phraseSetRepository.test.ts`, outside a test: the imports of `HEALTH_SET` and `addMoreSets`. In describe "the sets of spec 094": a new const `HEALTH_INFO`; "list gives the eight sets after the two, off, with their names, sizes and tags": the list ends with `HEALTH_INFO`, the sizes gain a last 「10フレーズ」; "their phrases are off until a set is turned on": the phrases of the eight and of 体調が悪いとき (71 → 81), 62 → 72 left off; "remove and add put one of them back once, keeping its OFF and tags": 71 → 81; "a set of one's own cannot take the name of one of them": the loop takes `HEALTH_SET` too
- `src/App.test.tsx`, describe "the sets of spec 094": `newInstall` is `bothSetsDatabase` (change 7a); "the phrase sets show the eight sets after the two, off, with their sizes and tags": the list of ids gains `feeling-unwell` before `mine` (eleven cards), and the 会議 filter is checked by id (change 7b)

`e2e/` (out of scope, not run by the gate): every flow launches with `skipDefaultSet` except `default-set` and `smoke`; with the set off, home and 練習する are as before, so no flow is expected to change (not run).

(A prototype was tried on origin/main before writing this spec: 621 tests pass (604 on origin/main; 17 new: 4 in `healthSet.test.ts`, 5 in `database.test.ts`, 4 in `phraseSetRepository.test.ts`, 4 in `App.test.tsx`; the existing tests listed above changed, none removed or renamed), and typecheck and lint pass.)

## Decisions for a human

- **Off everywhere**, as the eight of spec 094: a phrase never practised comes first in 練習する, so 10 phrases on would fill the next practice of an existing learner; off, 練習する, 今日のひとこと目 and the leaves panel do not change until the learner turns the set on
- **Existing devices get it** (as the eight did), through version 10
- **Plain phrase set, not patterns**: ten pairs, like 会議のひとこと; no hint, chunk or example is stored for a phrase, so nothing else is filled
- **No candidate is left out.** The ten candidates of #407 are used as written; none repeats a phrase of the app (checked by comparing the English text, ignoring case, punctuation and the kind of apostrophe, with the default set, the chunk set, `src/chunks.ts` and the 71 phrases of the eight sets). The Japanese is the owner's as in #407. 「I have a headache.」, 「I have a sore throat.」 and 「I have a runny nose.」 share a frame with each other only, not with an existing phrase
- **Tag 日常**: the tag of 雑談をつなぐ, 家族と話す and 旅行で困ったとき; no 体調 tag is added (the learner can add one with `setTags`)
- **Colour `sticker2`**, the next of the turn (the eight end with `sticker5`); no colour is added to the palette. 自分のフレーズ, the card after it, is `sticker1`
- **Id `feeling-unwell`** is new and fixed once shipped (it is the key of the phrases, the tag and the OFF row). The list's order is by `KNOWN`: it comes after 前置詞チャンク
- **A set of one's own made earlier called 体調が悪いとき** keeps its name, and both are listed (the rule of 094)
- **Follow-ups of 094 (#411)** are test-only and do not change what the app does; `bothSetsDatabase` serves the next open of the database only (`mockImplementationOnce`), which is enough because each of those tests renders `App` once
- **Accepted (decision 004):** if the app stops after the version step and before the set is in, it is not added later
