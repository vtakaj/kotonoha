---
id: 034
title: The first chunk set — 20 patterns with two phrases each, stored as phrases linked to their pattern
status: done             # draft / approved / done (only a human can set approved)
work_item: work-items/034-chunk-set.md
irreversible: [the table phrases gets the column chunkId and the schema version becomes 3; every database brought to version 3 (new ones and existing ones, the owner's phone included) gets the 40 phrases of the chunk set]
issues: []
human_check: [the owner reads the 20 patterns with their glosses and the 40 pairs in src/phraseSets/chunkSet.ts and finds them natural and free of company or project names, the ten patterns taken from the owner's chunk notebook under Decisions for a human]
---

## Purpose

The app ships a first chunk set (R-23): 20 patterns, each with a gloss and two phrases that use it. The phrases are stored as ordinary phrases that know their pattern, so that pattern practice (R-22, spec 035) can find them, and patterns whose `~` is in the middle of the sentence can be used. No screen changes in this spec.

## Scope

- In scope: the data of the set in `src/phraseSets/chunkSet.ts`; a pure function that finds the pattern words of a sentence in `src/patternWords.ts`; schema version 3 in `src/storage/database.ts` (the column `chunkId`); adding the set in `prepareDatabase` (`src/storage/phraseSets.ts`); a function that lists the phrases of the set by pattern in `src/storage/chunkSets.ts`; unit tests in `src/phraseSets/chunkSet.test.ts`, `src/patternWords.test.ts` and `src/storage/database.test.ts`
- Out of scope: any screen change; the practice screen and spec 015's group, which keep using `src/chunks.ts` until spec 035; removing `src/chunks.ts`; a list of sets, adding or removing a set by hand; the `Phrase` type and `phraseRepository(db).list()` (they do not gain `chunkId` or `setId`); any new dependency

## The chunk set

`src/phraseSets/chunkSet.ts` exports `CHUNK_SET: { id: 'chunks-1'; chunks: { id: string; pattern: string; gloss: string; phrases: { native: string; target: string }[] }[] }` with exactly these 20 chunks in this order. Each chunk has exactly two phrases, in the order given (Japanese, then English). `~` in a pattern is the ASCII tilde; 「〜」 in a gloss is the wave dash U+301C.

Chunks 1 to 10 are the ten patterns of `src/chunks.ts`, with their glosses and the first two of their three examples:

1. `about-to` — `I'm about to ~` — ちょうど〜するところ
   - ちょうど電話するところです / I'm about to make a call.
   - ちょうど会議に入るところです / I'm about to join a meeting.
2. `still-working-on` — `I'm still working on ~` — まだ〜に取り組んでいる
   - まだ資料を作っています / I'm still working on the slides.
   - まだその不具合を直しています / I'm still working on that bug.
3. `figuring-out-how-to` — `I'm figuring out how to ~` — 〜する方法を考えている
   - テストのやり方を考えています / I'm figuring out how to test it.
   - 費用を減らす方法を考えています / I'm figuring out how to cut the cost.
4. `planning-to` — `I'm planning to ~` — 〜するつもり
   - 来週それを公開するつもりです / I'm planning to release it next week.
   - 金曜は休むつもりです / I'm planning to take Friday off.
5. `depends-on` — `It depends on ~` — 〜次第
   - 予算次第です / It depends on the budget.
   - 天気次第です / It depends on the weather.
6. `hard-part-is` — `The hard part is ~` — 難しいのは〜
   - 難しいのは時間を見つけることです / The hard part is finding the time.
   - 難しいのは最初の一歩です / The hard part is the first step.
7. `couldnt-make-it-to` — `I couldn't make it to ~` — 〜に出られなかった
   - 昨日の会議に出られませんでした / I couldn't make it to yesterday's meeting.
   - 朝会に出られませんでした / I couldn't make it to the stand-up.
8. `walk-you-through` — `I'll walk you through ~` — 〜を順に説明する
   - 手順を順に説明します / I'll walk you through the steps.
   - 変更点を順に説明します / I'll walk you through the changes.
9. `came-across` — `I came across ~` — 〜をたまたま見つけた
   - たまたま便利なツールを見つけました / I came across a useful tool.
   - たまたま古いメモを見つけました / I came across an old note.
10. `still-looking-for` — `We're still looking for ~` — 引き続き〜を探している
    - 引き続き原因を探しています / We're still looking for the cause.
    - 引き続き会場を探しています / We're still looking for a venue.

Chunks 11 to 20 are patterns from the owner's chunk notebook, with phrases written for this app:

11. `be-out` — `I'll be out ~` — 〜は不在です
    - 金曜日は一日いません / I'll be out all day on Friday.
    - 来週は休暇でいません / I'll be out on vacation next week.
12. `keep-doing` — `I'll keep ~` — 引き続き〜する
    - 今日も引き続きテストします / I'll keep testing it today.
    - 引き続き様子を見ます / I'll keep an eye on it.
13. `ideally` — `Ideally, we'd ~` — 理想を言えば〜したい
    - 理想を言えば、今月中に終わらせたいです / Ideally, we'd finish it this month.
    - 理想を言えば、チームにもう一人ほしいです / Ideally, we'd have one more person on the team.
14. `nothing-has-changed-on` — `Nothing has changed on ~` — 〜は変わりない
    - 例の件は変わりありません / Nothing has changed on that issue.
    - 予算の件は変わりありません / Nothing has changed on the budget.
15. `havent-yet` — `I haven't ~ yet` — まだ〜していない
    - まだ返事をしていません / I haven't replied yet.
    - まだその資料を読んでいません / I haven't read the document yet.
16. `once-we-know` — `Once we know ~, I'll ~` — 〜がわかったら〜する
    - 日程がわかったら知らせます / Once we know the date, I'll let you know.
    - 原因がわかったら直します / Once we know the cause, I'll fix it.
17. `wondering-if` — `I'm wondering if ~` — 〜かなと思っている
    - 締め切りに間に合うかなと思っています / I'm wondering if we can make the deadline.
    - 彼はこのことを知っているのかなと思っています / I'm wondering if he knows about this.
18. `looks-like-theres` — `Looks like there's ~` — 〜があるようです
    - 接続に問題があるようです / Looks like there's a problem with the connection.
    - 予定が重なっているようです / Looks like there's a conflict in the schedule.
19. `turned-out-to-be` — `~ turned out to be ~` — 〜は結局〜だった
    - その不具合は結局、設定のミスでした / The bug turned out to be a setting mistake.
    - その会議は結局、とても役に立ちました / The meeting turned out to be really useful.
20. `wrap-up-and-move-on` — `Let's wrap up ~ and move on to ~` — 〜を終えて〜に移りましょう
    - この話を終えて、次の議題に移りましょう / Let's wrap up this topic and move on to the next one.
    - デモを終えて、質問に移りましょう / Let's wrap up the demo and move on to questions.

## Rules

1. **Words.** The words of a sentence are what spec 014 calls words (split on spaces). Two words are the same when they are equal after lowering the case, replacing `’` with `'`, and removing the characters `.`, `,`, `?` and `!` at their end
2. **The fixed parts of a pattern.** Cut the pattern at each `~`. Each piece that holds at least one word after removing a `,` at either end is a fixed part, with its words. `Once we know ~, I'll ~` has the fixed parts `Once we know` and `I'll`; `~ turned out to be ~` has one, `turned out to be`
3. **Pattern words.** `patternWords(pattern, target)` in `src/patternWords.ts` returns the positions (0-based) of the words of `target` that stand for the fixed parts of `pattern`, or `undefined` when `target` does not follow `pattern`. `target` follows `pattern` when its words can be split, from left to right, into the fixed parts in order, each fixed part matched by the same number of consecutive words, with at least one word for every `~` and no word before the first fixed part unless the pattern starts with `~`, and no word after the last fixed part unless the pattern ends with `~`. When there is more than one way, each fixed part takes its leftmost place
4. **Schema version 3.** `SCHEMA_VERSION` becomes `3`. `migrate(db)` brings a database of version 0, 1 or 2 to version 3: the steps of versions 1 and 2 as today, then the step to version 3 adds the column `chunkId TEXT` (no default, existing rows hold NULL) to `phrases` and sets `PRAGMA user_version = 3`. A database of version 3 is not changed. No existing row, column or index is removed or changed. `migrate` keeps resolving `{ created: boolean }` as in spec 032
5. **Adding the chunk set.** `prepareDatabase(db)` reads `PRAGMA user_version` before calling `migrate`. After `migrate`, when the version read was below 3, it calls `addChunkSet(db, CHUNK_SET)`; then, when `migrate` resolved `{ created: true }`, it calls `addPhraseSet(db, DEFAULT_SET)` as today. So a new database gets the chunk set first and the default set after it, and the default set is listed on top
6. **`addChunkSet(db, set)`** in `src/storage/phraseSets.ts` inserts the 40 phrases in one transaction (all or none), each with `setId` equal to `set.id`, `chunkId` equal to the id of its chunk, languages `ja` and `en`, a new id, and one shared `createdAt`. They are inserted last-first (the last phrase of the last chunk first), each row by its own call of `runAsync`, so that `list()` shows the first phrase of the first chunk above the others of the set
7. **A stop between the steps.** If the app stops after `migrate` and before `addChunkSet` ends, the database is at version 3 without the chunk set and does not get it later. This is accepted, as in spec 032
8. **Listing by pattern.** `chunkPhrases(db)` in `src/storage/chunkSets.ts` returns `{ chunkId: string; phrase: Phrase }[]` for every phrase whose `chunkId` is not NULL, ordered by the place of the chunk in `CHUNK_SET`, then by the place of the phrase in its chunk as inserted (rule 6). `phrase` has the same keys as the objects of `list()`. A phrase that was removed is not returned; a phrase that was corrected is returned with its new sentences and the same `chunkId`. A `chunkId` that is not in `CHUNK_SET` is left out
9. **Afterwards** the phrases of the chunk set are ordinary phrases, as those of the default set are (spec 032 rule 6). Until spec 035, a phrase of the chunk set whose target `chunkFor` of `src/chunks.ts` recognises (chunks 1 to 10) gets spec 015's group in practice, as any such phrase does today

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | `CHUNK_SET.id` is `chunks-1` and `CHUNK_SET.chunks` equals the 20 chunks of "The chunk set", in that order, each with exactly the fields `id`, `pattern`, `gloss` and `phrases`, and each phrase with exactly `native` and `target` | `src/phraseSets/chunkSet.test.ts`: "the chunk set is the 20 patterns of spec 034" (compared with a literal written in the test) |
| AC-2 | Every chunk is well formed: its id is unique in the set; its pattern holds `~`; its gloss holds 「〜」 (U+301C); it has exactly two phrases; each native sentence holds a Japanese character and each target a Latin letter; no sentence holds a tab, a carriage return or a line feed or has spaces at either end; no two phrases of the set share a target; no target of the set equals a target of `DEFAULT_SET` | `src/phraseSets/chunkSet.test.ts`: "every chunk of the set is well formed" |
| AC-3 | Chunks 1 to 10 agree with `src/chunks.ts`: the same patterns and glosses in the same order, and their two phrases equal the first two examples of the same chunk there | `src/phraseSets/chunkSet.test.ts`: "the first ten chunks come from spec 015" |
| AC-4 | Every phrase of the set follows its own pattern: `patternWords(chunk.pattern, phrase.target)` is not `undefined` | `src/phraseSets/chunkSet.test.ts`: "every phrase follows its pattern" |
| AC-5 | `patternWords` follows rules 1 to 3: `I'm about to make a call.` gives `[0, 1, 2]` for `I'm about to ~`; `i’m  about to go` gives `[0, 1, 2]`; `Once we know the date, I'll let you know.` gives `[0, 1, 2, 5]` for `Once we know ~, I'll ~`; `The bug turned out to be a setting mistake.` gives `[2, 3, 4, 5]` for `~ turned out to be ~`; `I haven't read the document yet.` gives `[0, 1, 5]` for `I haven't ~ yet`; and `undefined` for `I'm about to` and `Hello` with `I'm about to ~`, for `I haven't yet.` and `I haven't read it.` with `I haven't ~ yet`, and for `turned out to be fine` with `~ turned out to be ~`. Where a fixed part fits in more than one place, it takes the leftmost one that leaves a valid split: `It turned out to be what turned out to be best.` gives `[1, 2, 3, 4]` for `~ turned out to be ~`, and `I haven't yet done it yet.` gives `[0, 1, 5]` for `I haven't ~ yet` | `src/patternWords.test.ts`: "the pattern words of a sentence" and "a sentence that does not follow the pattern" and "the leftmost place" |
| AC-6 | A new database: on an empty in-memory database, `prepareDatabase` leaves `PRAGMA user_version` at 3 and `phrases` with the 30 phrases of the default set and the 40 of the chunk set. `list()` returns the 30 pairs of the default set first, in the order of spec 032 rule 1, then the 40 phrases of the chunk set, the first phrase of chunk 1 first and the second phrase of chunk 20 last. Every row of the chunk set has `setId` `chunks-1` and the `chunkId` of its chunk; every row of the default set has `chunkId` NULL | `src/storage/database.test.ts`: "a new database gets the chunk set and the default set" |
| AC-7 | A database of version 2: an in-memory database built with the version 2 schema (written out in the test) holding two phrases (one with `setId` `default`) and one attempt is brought to version 3 by `prepareDatabase`; it then holds the same two phrases with `chunkId` NULL, the same attempt, and the 40 phrases of the chunk set, and no phrase of the default set besides the one it had. A database of version 1 with two phrases keeps them and gets the 40 phrases of the chunk set and nothing else; a database of version 1 with no phrase gets the 40 phrases of the chunk set and nothing else | `src/storage/database.test.ts`: "an existing database keeps its phrases and gets the chunk set" (this test takes the place of spec 032's "an existing database keeps its phrases and gets no set", see AC-12) |
| AC-8 | The set is added once: calling `prepareDatabase` twice on the same new database leaves 70 phrases; after removing the 40 phrases of the chunk set with the repository, `prepareDatabase` on the same database leaves 30. `migrate` resolves `{ created: true }` on an empty database and `{ created: false }` on a database of version 1, 2 or 3 | `src/storage/database.test.ts`: "the chunk set is added once" |
| AC-9 | `addChunkSet` is all or none: when the third call of `runAsync` that inserts into `phrases` throws (a test database wrapped for this, as in spec 032 AC-7), no row of the set is left in `phrases` | `src/storage/database.test.ts`: "adding the chunk set is all or none" |
| AC-10 | `chunkPhrases` follows rule 8: on a new database it returns 40 entries in the order of "The chunk set", each `chunkId` the id of its chunk and each `phrase` with exactly the keys of `list()`; after removing one phrase it returns 39 and not that phrase; after correcting one it returns the new sentences with the same `chunkId`; a row inserted in the test with the `chunkId` `unknown` is not returned | `src/storage/database.test.ts`: "the phrases of the chunk set by pattern" |
| AC-11 | The objects `list()` returns still have exactly the keys `id`, `native`, `target`, `nativeLang`, `targetLang` and `createdAt` | `src/storage/database.test.ts`: the existing test "the phrases of the set are ordinary phrases" passes, with only the counts changed that AC-12 allows |
| AC-12 | Spec 032's tests in `src/storage/database.test.ts` change on purpose, as follows, and no other existing test is removed, renamed or changed. (a) "a new database gets the default set" keeps its name; its schema version becomes 3, its counts take the 40 phrases of the chunk set into account, its checks of `setId`, the shared `createdAt` and the order apply to the rows of the default set only, named by the ids of the first 30 entries of `list()` (not found by filtering on `setId`), and those 30 entries equal `DEFAULT_SET.phrases` in order. (b) "the set is added once" keeps its name; only its count of the phrases after two calls changes (30 to 70). (c) "the phrases of the set are ordinary phrases" keeps its name; only its counts change (30 to 70, 29 to 69). (d) "an existing database keeps its phrases and gets no set" is removed and replaced by AC-7's test | `git diff -G "^[[:space:]]*it[.(]" --name-only origin/main...HEAD -- src`, `git diff -G "^[[:space:]]*test[.(]" --name-only origin/main...HEAD -- src` and `git diff -G "^[[:space:]]*describe[.(]" --name-only origin/main...HEAD -- src` list only new test files and `src/storage/database.test.ts`; `git diff --name-only --diff-filter=MDR origin/main...HEAD -- "src/**/*.test.ts" "src/**/*.test.tsx"` prints only `src/storage/database.test.ts`; the verifier reads the diff of `src/storage/database.test.ts` and finds, among existing tests, only the changes (a) to (d) |
| AC-13 | No screen file changes, `src/chunks.ts` does not change, and no dependency is added | `git diff --name-only origin/main...HEAD -- src/App.tsx src/Practice.tsx src/ui.tsx src/Leaf.tsx src/chunks.ts package.json package-lock.json app.json` prints nothing |
| AC-14 | The checks pass | `.koba/verify.sh` passes |

## Notes

- `src/storage/testDatabase.ts` keeps calling `migrate` only, so the unit tests start with no phrase as before: `migrate` does not add any set
- A new install lists 70 phrases. Practice picks ten (spec 010); which ones is not decided here, as in spec 032 rule 5
- No E2E flow on the base branch counts the phrases of a new install, so no flow is changed here (E2E is off the gate)
- Pattern practice, the pattern card and the look of pattern words in the answer are spec 035. `patternWords` is added here so that the data is checked against it

## Decisions for a human

- **The ten patterns from the chunk notebook.** The four patterns the notebook counts twice or more that are not already in the app (`I'll be out ~`, `I'll keep ~`, `Ideally, we'd ~`, `Nothing has changed on ~`), and six of those counted once, chosen by the assistant for everyday use and so that three have a `~` in the middle (`I haven't ~ yet`, `Once we know ~, I'll ~`, `~ turned out to be ~`, `Let's wrap up ~ and move on to ~`, `I'm wondering if ~`, `Looks like there's ~`). The notebook's own sentences name companies and projects, so every phrase here is new. `That's it from me.` (counted three times) has no `~` and is not a pattern
- **Existing databases get the chunk set.** Unlike the default set (spec 032), the chunk set is added to the owner's phone too when the app is updated, because pattern practice has no other source of patterns
- **A new install lists 70 phrases**, the 30 of the default set on top
