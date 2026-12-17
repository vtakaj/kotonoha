---
id: 045
title: Twelve more patterns in 型で言う — 32 patterns, also on devices that already have the set
status: approved           # draft / approved / done (only a human can set approved)
work_item: work-items/045-more-chunks.md
irreversible: [database schema version 6 adds the 24 phrases of the new patterns to a database that has the chunk set in; a database brought to version 6 is not opened by an older build]
issues: [176]
human_check: [the wording of the twelve new patterns and their 24 phrases in change 1 (pattern, gloss, Japanese, English), the points under Decisions for a human]
---

## Purpose

A learner practises twelve more first-word patterns (work, small talk, travel) in the set 型で言う, which grows from 20 to 32 patterns. A learner who already has the set in gets the new patterns too. This is the first step of #176.

## Scope

- In scope: `src/phraseSets/chunkSet.ts` (the twelve patterns); `src/storage` (schema version 6, adding the new patterns to an existing database); `docs/decisions/004-data-on-device.md` and its `.ja.md` (change 4); the unit tests of these
- Out of scope: a new phrase set; the tags of the sets; any screen (the size 「32の型・64フレーズ」 comes from the data); the default set; the E2E flows; a new dependency

## The changes

1. **The patterns.** `CHUNK_SET.chunks` gains, after the 20 patterns of spec 034 and in this order, twelve patterns of two phrases each (`id`, `pattern`, `gloss`, then the phrases as Japanese / English):

   | id | pattern | gloss | phrase 1 | phrase 2 |
   |---|---|---|---|---|
   | `waiting-for` | `I'm waiting for ~` | 〜を待っています | クライアントの返事を待っています / I'm waiting for the client's reply. | レビューを待っています / I'm waiting for the review. |
   | `let-me-confirm` | `Let me confirm ~` | 〜を確認させてください | 1点確認させてください / Let me confirm one thing. | 日程を確認させてください / Let me confirm the schedule. |
   | `what-do-you-mean-by` | `What do you mean by ~` | 〜ってどういう意味ですか | 「シフトレフト」ってどういう意味ですか / What do you mean by "shift left"? | その数字ってどういう意味ですか / What do you mean by that number? |
   | `check-and-get-back` | `I'll check ~ and get back to you` | 〜を確認して折り返します | 日程を確認して折り返します / I'll check the schedule and get back to you. | チームに確認して折り返します / I'll check with the team and get back to you. |
   | `say-again` | `Could you say ~ again` | 〜をもう一度言ってもらえますか | もう一度言ってもらえますか / Could you say that again? | 最後の部分をもう一度言ってもらえますか / Could you say the last part again? |
   | `recently-ive-been` | `Recently, I've been ~` | 最近〜しています | 最近、英語のアプリを作っています / Recently, I've been making an English app. | 最近、よく走っています / Recently, I've been running a lot. |
   | `looking-forward-to` | `I'm looking forward to ~` | 〜を楽しみにしています | スキー旅行を楽しみにしています / I'm looking forward to the ski trip. | 週末を楽しみにしています / I'm looking forward to the weekend. |
   | `feel-like` | `I feel like ~` | 〜したい気分です | ビールが飲みたい気分です / I feel like having a beer. | 今日は早く寝たい気分です / I feel like going to bed early today. |
   | `takes-about` | `It takes about ~` | 約〜かかります | 駅まで約10分かかります / It takes about 10 minutes to get to the station. | 電車で約20分かかります / It takes about 20 minutes by train. |
   | `first-time` | `This is our first time ~` | 〜は初めてです | スキーは初めてです / This is our first time skiing. | ここに来るのは初めてです / This is our first time here. |
   | `recommendation-for` | `Do you have a recommendation for ~` | 〜のおすすめはありますか | ランチのおすすめはありますか / Do you have a recommendation for lunch? | スキースクールのおすすめはありますか / Do you have a recommendation for a ski school? |
   | `more-slowly` | `Please ~ more slowly` | ゆっくり〜してください | もっとゆっくり話してください / Please speak more slowly. | もっとゆっくり言ってください / Please say it more slowly. |

   The strings are exactly as in the table (the English text inside the backticks for `pattern`). The rules of `src/phraseSets/chunkSet.test.ts` hold for every pattern ("every chunk of the set is well formed", "every phrase follows its pattern")
2. **Schema version 6.** `SCHEMA_VERSION` is 6 and `migrate` runs, after version 5, `PRAGMA user_version = 6;` (no table or column changes)
3. **Existing devices.** `src/storage/phraseSets.ts` exports `CHUNKS_ADDED_IN_V6`, the twelve ids of change 1 in that order. `prepareDatabase`, for a database that was at version 3, 4 or 5 before the call and has at least one phrase with `setId` `chunks-1`, adds with `addChunkSet` (all or none, one shared `createdAt`) the patterns of `CHUNK_SET` whose id is in `CHUNKS_ADDED_IN_V6`. A database at version 0 to 2 gets the whole set (32 patterns) as today; a database with the set out gets nothing now and the whole set when it is put back (`phraseSets.add`); a database at version 6 is not changed. The E2E option `skipDefaultSet` works as today
4. **Decision 004.** In `docs/decisions/004-data-on-device.md` and `docs/decisions/004-data-on-device.ja.md`, the rule of a step becomes "A step only adds columns, tables or rows; it never removes or changes an existing row, column or index", and the table of versions gains a row for version 6 (spec 045: the 24 phrases of 12 more patterns of the chunk set; existing devices: get them if the chunk set is in). The row for version 3 stays as it is. The line under Accepted that names specs 032 and 034 also names 045. In the `.ja.md`, the rule becomes 「上げるときは列、表、行を足すだけで、既存の行、列、索引は消さない・変えない」, the table gains the same row for 6, and the line under 受け入れたこと names 045 too. The titles follow the rule: "by adding columns only" becomes "by adding columns, tables or rows only" in the English title, and 「列を足すだけで」 becomes 「列、表、行を足すだけで」 in the Japanese one

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | `CHUNK_SET.chunks` is the 20 patterns of spec 034 followed by the twelve of change 1, exactly | `src/phraseSets/chunkSet.test.ts`: the test "the chunk set is the 20 patterns of spec 034" is renamed "the chunk set is the 32 patterns of specs 034 and 045" and its `EXPECTED` gains the twelve rows; "every chunk of the set is well formed", "the first ten chunks come from spec 015" and "every phrase follows its pattern" pass unchanged |
| AC-2 | A new database migrates to `user_version` 6 and holds 94 phrases (30 + 64); 「型で言う」 shows 「32の型・64フレーズ」 | `src/storage/database.test.ts`: assertions of version 5 become 6; `src/storage/phraseSetRepository.test.ts`: "list" |
| AC-3 | A database at version 5 with the chunk set in (40 phrases of `chunks-1`, some attempts, a phrase of the learner) migrates to 6, keeps every row, and gains exactly the 24 phrases of the new patterns with `setId` `chunks-1` and their `chunkId`; the same from version 3 and 4 | `src/storage/database.test.ts`: new tests "version 5 to 6 adds the new patterns", "version 4 to 6 adds the new patterns" and "version 3 to 6 adds the new patterns once" |
| AC-4 | A database at version 5 with the chunk set out migrates to 6 and gains no phrase; `phraseSets.add('chunks-1')` then adds 64 | `src/storage/database.test.ts`: new test "version 5 to 6 with the set out adds nothing" |
| AC-5 | A failure while adding the new patterns leaves no phrase of them (all or none); a second `prepareDatabase` on a database at 6 adds nothing | `src/storage/database.test.ts`: new tests "adding the new patterns is all or none" and "a second prepare at version 6 adds nothing" |
| AC-6 | `CHUNKS_ADDED_IN_V6` is the twelve ids of change 1 in order, and each is the id of a pattern of `CHUNK_SET` at places 20 to 31 | `src/storage/database.test.ts`: new test "the patterns added in version 6" |
| AC-7 | Practice picks the patterns as before: on a new database the first five patterns of the set come first | `src/practiceSelection.test.ts`: "the patterns of a practice" (only the count of entries changes) |
| AC-8 | The tests of earlier specs still pass. Existing tests change only in these numbers: the version 5 → 6; the phrases of the chunk set 40 → 64; all phrases of a new database 70 → 94; the counts that follow from these (42 → 66, 39 → 63, 69 → 93; an index such as `rest[39]` stays, as the new patterns come after it); the size 「20の型・40フレーズ」 → 「32の型・64フレーズ」. The tests that change are, in `src/storage/database.test.ts`: "a new database gets the default set", "a new database gets the chunk set and the default set", "an existing database keeps its phrases and gets the chunk set", "version 4 adds settings", "version 3 to 4 keeps rows and adds no set", "version 5 adds set tags", "version 4 to 5 keeps rows", "the set is added once", "the chunk set is added once", "the phrases of the chunk set by pattern", "the phrases of the set are ordinary phrases"; in `src/storage/phraseSetRepository.test.ts`: "list", "add puts a set back once"; in `src/App.test.tsx`: "the sets in the app", "taking a set out", "the tags on the cards"; in `src/practiceSelection.test.ts`: "the patterns of a practice"; and the test of AC-1. Only the test of AC-1 is renamed, and no test is removed | `npm run test` passes; `git diff -G "^[[:space:]]*(it|test)[.(]" --name-only origin/main...HEAD -- src/App.test.tsx src/practiceSelection.test.ts src/storage/phraseSetRepository.test.ts` prints nothing; `git diff --name-only origin/main...HEAD -- ':(glob)src/**/*.test.ts*'` prints only `src/App.test.tsx`, `src/phraseSets/chunkSet.test.ts`, `src/practiceSelection.test.ts`, `src/storage/database.test.ts`, `src/storage/phraseSetRepository.test.ts` |
| AC-9 | Decision 004 says change 4, and nothing else changes | `grep -c "adds columns, tables or rows" docs/decisions/004-data-on-device.md` prints 1; `grep -c "^| 6 | 045" docs/decisions/004-data-on-device.md` prints 1; `grep -c "上げるときは列、表、行を足すだけ" docs/decisions/004-data-on-device.ja.md` prints 1; `grep -c "^| 6 | 045" docs/decisions/004-data-on-device.ja.md` prints 1; `grep -c "032, 034 and 045" docs/decisions/004-data-on-device.md` prints 1; `grep -c "032、034、045" docs/decisions/004-data-on-device.ja.md` prints 1; the row for 3 is unchanged (`git diff origin/main...HEAD -- docs/decisions` shows no removed line starting with `-| 3 |`); `git diff --name-only origin/main...HEAD -- docs` prints only the two files of decision 004; `git diff --stat origin/main...HEAD -- src/App.tsx src/PhraseSets.tsx src/Practice.tsx src/Settings.tsx src/Icon.tsx src/theme.ts src/ui.tsx src/phraseSets/defaultSet.ts app.json package.json package-lock.json assets docs/requirements.md docs/requirements.ja.md e2e` prints nothing |

## Notes

- The candidates come from the owner's comment on #176. Five of the 17 overlap with the set and are left out. Four were fixed phrases; they become patterns with `~` (`I'll check ~ and get back to you`, `Could you say ~ again`, `Do you have a recommendation for ~`, `Please ~ more slowly`), and the second phrase of the last two was changed so that it follows the pattern (proposed by the operator)
- A pattern does not end with `?` or `.`, as `patternWords` reads such a piece as a fixed word
- The tags of 型で言う (ビジネス, 日常) stay
- In `src/storage/database.test.ts` and `src/phraseSets/chunkSet.test.ts`, which gain tests, the verifier reads the diff to see that no existing test is removed or renamed (other than the test of AC-1)
- The counts 94, 66 and 93 assume the 30 phrases of the default set (spec 032), which this spec does not change
- E2E flows start with no set in, so they do not see the new patterns. E2E is outside the gate and not a criterion

## Decisions for a human

- None. The owner chose: add to 型で言う, not a new set; give the new patterns to devices that have the set in; keep the tags
