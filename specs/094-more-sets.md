---
id: 094
title: Eight more phrase sets of the app (71 phrases), off until the learner turns one on, on new and existing devices; the phrase sets scroll
status: approved             # draft / approved / done (only a human can set approved)
work_item: work-items/094-more-sets.md
irreversible: [database schema version 9 adds the 71 phrases of the eight sets, their tags and an OFF row for each set to every database, new and existing; the app has no screen that removes a set of the app, so once shipped they stay on every device (off unless turned on), and correcting a phrase after release needs another version step]
issues: [397, 398, 399, 400, 401, 402, 403, 404]
human_check: [the owner reads the 71 phrases of change 1 (Japanese and English), in particular the slots filled with an example and the three wordings asked about under Decisions; on a 375 x 812 iPhone the owner checks that the phrase sets now scroll, that every card down to 自分のフレーズ and フレーズ集をつくる can be reached above the footer, and that the eight cards look right off (dashed) and on (their colour)]
---

## Purpose

The owner finds the phrase sets too few (#397 to #404) and wants all eight candidate sets added: 会議を回す, 質問する・確認する, 進捗と遅れを伝える, 意見を言う, 雑談をつなぐ, 家族と話す, 旅行で困ったとき, 前置詞チャンク. A learner, on a new install or an existing one, finds the eight sets on フレーズ集, off, and turns on the ones they want to practise; 練習する does not change until they do.

## Scope

- In scope: `src/phraseSets/moreSets.ts` (new: the eight sets); `src/phraseSets/moreSets.test.ts` (new); `src/storage/phraseSets.ts` (adding the sets); `src/storage/database.ts` (version 9); `src/storage/phraseSetRepository.ts` (the sets of the app); `src/PhraseSets.tsx` (the colours); `src/App.tsx` (the list scrolls); `src/storage/database.test.ts`; `src/storage/phraseSetRepository.test.ts`; `src/App.test.tsx`; `docs/decisions/004-data-on-device.md` and `docs/decisions/004-data-on-device.ja.md` (the row of version 9)
- Out of scope: `src/phraseSets/defaultSet.ts`, `src/phraseSets/chunkSet.ts`, `src/chunks.ts` (no existing phrase changes); `src/scenes.ts` and the scene chips of home (see Decisions); `src/firstWords.ts`, `src/practiceSelection.ts`, `src/todayPattern.ts`; `src/theme.ts` (no new colour); `src/SetContents.tsx`; `docs/requirements*.md`; `design/`; `e2e/`; `app.json`, `package.json`, `package-lock.json` (no dependency)

## The changes

1. **The eight sets.** `src/phraseSets/moreSets.ts` exports `type MoreSet = { id: string; name: string; tags: string[]; phrases: { native: string; target: string }[] }` and `MORE_SETS: MoreSet[]`, the eight sets below in this order, each with exactly these keys and each phrase with exactly `native` and `target`. The strings are exactly as in the tables (the English column is `target`, the Japanese `native`; straight apostrophes and straight double quotes; the phrases of 前置詞チャンク start with a small letter and end with no full stop). 71 phrases in all

   **1. `run-meetings` 「会議を回す」** (#397; tags ビジネス, 会議; `sticker2`; 9 phrases)

   | # | Japanese | English |
   |---|---|---|
   | 1 | 始めましょう | Let's get started. |
   | 2 | 参加ありがとうございます | Thanks everyone for joining. |
   | 3 | 誰からいきますか | Who wants to go first? |
   | 4 | 次の話題に移りましょう | Let's move on to the next topic. |
   | 5 | あと10分くらいです | We have about ten minutes left. |
   | 6 | その話は後でもいいですか | Could we come back to that later? |
   | 7 | 今日決めましょう | Let's decide this today. |
   | 8 | 追加はありますか | Does anyone have anything to add? |
   | 9 | 決まったことをまとめます | Let me summarize what we decided. |

   **2. `ask-and-check` 「質問する・確認する」** (#398; tags ビジネス, 会議; `sticker3`; 7 phrases)

   | # | Japanese | English |
   |---|---|---|
   | 1 | 例を挙げてもらえますか | Could you give me an example? |
   | 2 | 「すぐ」というのは、今週ということですか | When you say "soon", do you mean this week? |
   | 3 | 理解できているか確認させてください | Let me make sure I understand. |
   | 4 | 画面を共有してもいいですか | Is it okay if I share my screen? |
   | 5 | 締め切りに間に合わなかったらどうなりますか | What happens if we miss the deadline? |
   | 6 | 新しい計画についてもっと教えてもらえますか | Could you tell me more about the new plan? |
   | 7 | 合っていますか | Did I get that right? |

   **3. `progress-and-delays` 「進捗と遅れを伝える」** (#399; tags ビジネス; `sticker4`; 10 phrases)

   | # | Japanese | English |
   |---|---|---|
   | 1 | テスト計画に取り組んでいます | I'm working on the test plan. |
   | 2 | 最初の下書きが終わりました | I've finished the first draft. |
   | 3 | まだレビューが終わっていません | I haven't finished the review yet. |
   | 4 | まだテスト結果を待っています | I'm still waiting for the test results. |
   | 5 | もう少し時間がかかるかもしれません | It might take a little longer. |
   | 6 | 少し遅れています | I'm a bit behind schedule. |
   | 7 | もう少し時間が必要です | I need a little more time. |
   | 8 | 明日、進捗を共有します | I'll share an update tomorrow. |
   | 9 | 今のところ順調です | We're on track so far. |
   | 10 | 金曜日に変更してもらいました | I got it rescheduled to Friday. |

   **4. `give-opinions` 「意見を言う」** (#400; tags ビジネス, 会議; `sticker5`; 9 phrases)

   | # | Japanese | English |
   |---|---|---|
   | 1 | 先にテストすべきだと思います | I think we should test it first. |
   | 2 | 私の意見では、最初の案のほうがいいです | In my opinion, the first plan is better. |
   | 3 | なるほど、でも費用がかかりすぎるかもしれません | That makes sense, but it might cost too much. |
   | 4 | 月曜日はどうですか | How about Monday? |
   | 5 | それはどうかなと思います | I'm not sure about that. |
   | 6 | 問題は締め切りです | The problem is the deadline. |
   | 7 | 作業を分けたらどうでしょう | What if we split the work? |
   | 8 | その点は同意します | I agree with you on that. |
   | 9 | ユーザーの立場で考えましょう | Let's think about it from the user's perspective. |

   **5. `small-talk` 「雑談をつなぐ」** (#401; tags 日常; `sticker2`; 8 phrases)

   | # | Japanese | English |
   |---|---|---|
   | 1 | ところで、旅行はどうでしたか | By the way, how was your trip? |
   | 2 | そういえば、聞きたいことがありました | That reminds me, I wanted to ask you something. |
   | 3 | 週末はどうでしたか | How was your weekend? |
   | 4 | 何か楽しいことしましたか | Did you do anything fun? |
   | 5 | 昨日は練習できませんでした | I didn't get to practice yesterday. |
   | 6 | 今日はゆっくりできました | I got to relax today. |
   | 7 | スキーといえば、今年はどこに行きますか | Speaking of skiing, where are you going this year? |
   | 8 | そろそろ行きますね | Anyway, I should get going. |

   **6. `family` 「家族と話す」** (#402; tags 日常; `sticker3`; 9 phrases)

   | # | Japanese | English |
   |---|---|---|
   | 1 | あと5分ね | Five more minutes. |
   | 2 | 帰ろう | Let's go home. |
   | 3 | 今、帰っているところ | I'm on my way home. |
   | 4 | 夕ごはんの時間だよ | It's time for dinner. |
   | 5 | かばんを忘れないで | Don't forget your bag. |
   | 6 | 気をつけて行ってね | Be careful on your way. |
   | 7 | 一緒にやろう | Let's do it together. |
   | 8 | すごいね、誇らしいよ | I'm proud of you. |
   | 9 | よく頑張ったね | You did a great job. |

   **7. `travel-trouble` 「旅行で困ったとき」** (#403; tags 日常; `sticker4`; 9 phrases)

   | # | Japanese | English |
   |---|---|---|
   | 1 | 手伝ってもらえますか | Could you help me? |
   | 2 | スマホをここに忘れたと思います | I think I left my phone here. |
   | 3 | 空港までどのくらいかかりますか | How long does it take to get to the airport? |
   | 4 | 荷物を預かってもらえますか | Could you hold our luggage? |
   | 5 | 朝食は含まれていますか | Is breakfast included? |
   | 6 | 子ども向けレッスンはありますか | Do you have lessons for kids? |
   | 7 | スキー板をレンタルしたいです | I'd like to rent skis. |
   | 8 | チケットはどこで買えますか | Where can I buy tickets? |
   | 9 | 私の名前で予約しています | We have a reservation under my name. |

   **8. `prepositions` 「前置詞チャンク」** (#404; tags ビジネス, 日常; `sticker5`; 10 phrases)

   | # | Japanese | English |
   |---|---|---|
   | 1 | 帰る途中で | on my way home |
   | 2 | 朝に | in the morning |
   | 3 | 結局のところ／一日の終わりに | at the end of the day |
   | 4 | 今週中に | by the end of this week |
   | 5 | 駅の前で | in front of the station |
   | 6 | ドアの隣に | next to the door |
   | 7 | 銀行と郵便局の間に | between the bank and the post office |
   | 8 | 月曜日から金曜日まで | from Monday to Friday |
   | 9 | 2階に | on the second floor |
   | 10 | 約10分後に | in about ten minutes |
2. **Version 9.** `SCHEMA_VERSION` is 9 and `migrate` runs, after version 8, `PRAGMA user_version = 9;` (no table or column changes)
3. **Adding them.** `src/storage/phraseSets.ts` exports `addMoreSets(db, sets)`: in one transaction (all or none), for each set in order, its phrases as `addPhraseSet` puts them (one shared `createdAt` for all eight sets, last-first, `setId` the set's id, `chunkId` NULL, `ja` / `en`), its tags into `set_tags` (position from 0, in the order of `tags`), and its id into `set_off`. `addPhraseSet` and `addMoreSets` share the insert of the phrases. `prepareDatabase` calls `addMoreSets(db, MORE_SETS)` when the database was below version 9 before the call, after the chunk set and before the default set (so the default set is still listed first on a new database). A new database with `skipDefaultSet` (E2E) gets none of them, as it gets no other set. A database at 9 is not changed; a set taken out (`phraseSets.remove`) is not added again by `prepareDatabase`
4. **The sets of the app.** In `src/storage/phraseSetRepository.ts`, `KNOWN` gains, after 型で言う and in the order of `MORE_SETS`, `{ id, name, size }` for each, the size 「{number of phrases}フレーズ」 (「9フレーズ」). So `list` gives them (when they have phrases), `setOn`, `setTags`, `count`, `phraseIds`, `remove` take their ids, `add` puts one back with `addPhraseSet` (its OFF and tags stay as they are), and a set of one's own cannot take their names (`NameTakenError`). `checkName` lets a set of one's own keep its current name when `update` is called with that same name, even if the name is now one of the eight (so a learner who already made a set called, for example, 家族と話す can still change its tags); a new name, or a rename to one of the eight, is still refused with `NameTakenError`.
5. **Colours.** `STICKER` of `src/PhraseSets.tsx` gives the eight sets, in order, `sticker2`, `sticker3`, `sticker4`, `sticker5`, `sticker2`, `sticker3`, `sticker4`, `sticker5` (the turn the sets of one's own take; `sticker1` stays for 自分のフレーズ). A set that is off looks as today (card colour, dashed, masked leaf)
6. **The list scrolls.** Ten sets do not fit on one screen, so `sets-list` in `src/App.tsx` becomes a `ScrollView` with style `{ flex: 1 }` and content style `{ gap: 16 }` (it was a `View` with `{ flex: 1, gap: 16 }`); everything in it (title, tag row, cards, フレーズ集をつくる, the message) scrolls, and the footer stays below it
7. **Decision 004.** `docs/decisions/004-data-on-device.md` gains the row `| 9 | 094 | the 71 phrases of eight more sets, each with its tags and off | get them too, off |` after the row of 8, and the line under Accepted names "specs 032, 034, 045 and 094"; `.ja.md` gains `| 9 | 094 | 8つのフレーズ集の71フレーズ。それぞれタグ付きで、OFF | 同じく入る（OFF） |` and 「仕様 032、034、045、094」

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | `MORE_SETS` is exactly change 1: ids, names, tags, phrases and order; 9, 7, 10, 9, 8, 9, 9, 10 phrases, 71 in all | `src/phraseSets/moreSets.test.ts`, describe "the sets of spec 094": "the eight sets are the sets of issues 397 to 404, in order" |
| AC-2 | Every pair is well formed (Japanese with kana or kanji, English with a letter, trimmed, one line), with no `...`, `…`, `~` or `〜`; the ids are new and unique, the names unique | same describe: "every pair of the eight sets is well formed, with its slot filled" |
| AC-3 | Every tag is ビジネス, 会議 or 日常, once per set | same describe: "the tags are tags the sets of the app already have" |
| AC-4 | No English phrase equals, ignoring case, punctuation and the kind of apostrophe, a phrase of 会議のひとこと, 型で言う or `src/chunks.ts`, or another of the 71; no Japanese phrase repeats one; none starts with a candidate left out (Decisions) | same describe: "no phrase of the eight sets repeats a phrase of the app" |
| AC-5 | A new database is at version 9 and holds the eight sets, each in the order of change 1, off, with its tags; the default set and the chunk set are on with their tags; the default set is listed first | `src/storage/database.test.ts`, describe "the sets of spec 094": "a new database gets the eight sets, off, with their tags" |
| AC-6 | A database at version 8 (both sets, the chunk set off, a phrase and a set of one's own, an attempt) goes to 9, keeps every row, OFF, tag, set of one's own and attempt, and gains the 71 phrases after them, the eight OFF rows and the tags | same describe: "version 8 to 9 adds the eight sets, off, and keeps every row" |
| AC-7 | A second `prepareDatabase` at 9 changes nothing; a set taken out is not put back by it | same describe: "a second prepare at version 9 adds nothing, and a set taken out stays out" |
| AC-8 | A failure while adding them leaves no phrase, OFF row or tag of them | same describe: "adding the eight sets is all or none" |
| AC-9 | A new database with `skipDefaultSet` has no phrase, OFF row or tag of them | same describe: "a new database that skips the default set gets none of them" |
| AC-10 | `list` gives the two sets on, then the eight off with names, sizes 「Nフレーズ」 and tags; their 71 phrases are `offPhraseIds` until one is turned on; `setTags` works on them; `remove` and `add` put one back once, still off with its tags; a set of one's own cannot take their names, but a set of one's own that already has one of the names (made before this version) keeps it when `update` is called with its tags changed and its name unchanged | `src/storage/phraseSetRepository.test.ts`, describe "the sets of spec 094": "list gives the eight sets after the two, off, with their names, sizes and tags"; "their phrases are off until a set is turned on"; "remove and add put one of them back once, keeping its OFF and tags"; "a set of one's own cannot take the name of one of them"; and "a set of one's own made before with one of the names keeps it when its tags change" |
| AC-11 | On フレーズ集 of a new install: the cards are 会議のひとこと, 型で言う, the eight, 自分のフレーズ, then フレーズ集をつくる, all inside `sets-list`, a scroll view without the footer; each of the eight shows its name, size, tags, is off (dashed, masked leaf); the tag row is still すべて, ビジネス, 会議, 日常; 「会議」 narrows to 4 sets | `src/App.test.tsx`, describe "the sets of spec 094": "the phrase sets show the eight sets after the two, off, with their sizes and tags" |
| AC-12 | With the two sets off and the eight off there is no 練習する; each of the eight, turned on, takes its colour of change 5 and loses the mask; with only 家族と話す on, home reads 「9問」 | same describe: "turned on, a set takes its colour and its phrases are practised" |
| AC-13 | The contents of 前置詞チャンク list its 10 phrases in the order of change 1 | same describe: "the contents of one of them list its phrases in order" |
| AC-14 | The existing tests listed below change only as described there; every other existing test passes unchanged | The verifier reads `git diff -U0 origin/main...HEAD -- ':(glob)src/**/*.test.ts*'` and checks that every changed hunk lies in a test named in the list below, in the lines named there outside a test, in a new describe at the end of `src/storage/database.test.ts`, `src/storage/phraseSetRepository.test.ts` or `src/App.test.tsx`, or in the new file `src/phraseSets/moreSets.test.ts` |
| AC-15 | No existing phrase, pattern or scene changes | `git diff --stat origin/main...HEAD -- src/phraseSets/defaultSet.ts src/phraseSets/chunkSet.ts src/chunks.ts src/scenes.ts src/theme.ts` prints nothing |
| AC-16 | Decision 004 has the row of version 9 | `grep -c "^| 9 | 094" docs/decisions/004-data-on-device.md` and the same on `docs/decisions/004-data-on-device.ja.md` print 1; `grep -c "032, 034, 045 and 094" docs/decisions/004-data-on-device.md` prints 1; `grep -c "032、034、045、094" docs/decisions/004-data-on-device.ja.md` prints 1 |
| AC-17 | Nothing else changes | `git diff --name-only origin/main...HEAD` prints only the files in Scope, `specs/094-more-sets.md`, `work-items/094-more-sets.md`, and files under `.koba/evidence/094/` |
| AC-18 | The checks pass | `.koba/verify.sh` passes |

Existing tests that change (only the values below; nothing else they check changes):

- `src/storage/database.test.ts`, outside a test: the import of `MORE_SETS`; `BOTH_SETS` becomes `ALL_SETS`, the phrases of the three sets of a new database (165), with its comment; the helper `expectNewPatternsAdded`: version 8 → 9, 65 → 136 rows, the new patterns read from `after.slice(41, 65)` (the 71 come after them). In describe "database":
  - "a new database gets the default set": the version 8 → 9 (`SCHEMA_VERSION` too); 94 → 165 (rows and ids)
  - "a new database gets the chunk set and the default set": 8 → 9; 94 → 165 (twice); the chunk set is read from `listed.slice(101)` instead of `slice(30)`, with a comment
  - "an existing database keeps its phrases and gets the chunk set": 8 → 9 (three times); 66 → 137 (twice) and the chunk rows from `slice(2, 66)` (twice); the empty database 64 → 135, the chunk rows its first 64
  - "version 3 to 4 keeps rows and adds no set": 8 → 9; the check of the ids looks at the rows with no set, `default` or `chunks-1`, with a comment
  - "version 4 adds settings", "version 5 adds set tags", "version 4 to 5 keeps rows", "version 8 adds phrase_sets": 8 → 9
  - "a new database can skip the default set", "skipping does not touch an existing database": `BOTH_SETS` → `ALL_SETS`
  - "the set is added once": 94 → 165
  - "the chunk set is added once": 8 → 9; 94 → 165; 30 → 101
  - "the phrases of the set are ordinary phrases": 94 → 165 (twice); 93 → 164
  - "version 5 to 6 adds the new patterns": the tags compared are those of `default` and `chunks-1`
  - "version 3 to 6 adds the new patterns once": 65 → 136
  - "version 5 to 6 with the set out adds nothing": 8 → 9; the ids checked are those of the rows with no set or `chunks-1`; 1 → 72; 65 → 136
  - "a second prepare at version 6 adds nothing": 8 → 9; 65 → 136
  - "version 7 adds set_off": 8 → 9; `set_off` holds the eight ids in order instead of nothing, with a comment
  - "version 6 to 7 keeps rows", "version 7 to 8 keeps rows": 8 → 9; the rows before are the first rows after, with 71 more; `set_off` and the tags are compared for `default` and `chunks-1` only, with a comment
  - ("version 4 to 6 adds the new patterns" has no change of its own; it uses the helper)
- `src/storage/phraseSetRepository.test.ts`, outside a test: the imports of `MORE_SETS` and `prepareDatabase`. No existing test changes
- `src/App.test.tsx`: "the footer and the calendar" › "the footer on the phrase sets" › "the phrase sets show the footer at their foot, with フレーズ集 shown, and no back arrow": the check `styleOf(sets-list)` `{ flex: 1, gap: 16 }` becomes: `sets-list` is an `RCTScrollView` with style `{ flex: 1 }` and content style `{ gap: 16 }`

`e2e/` (out of scope, not run by the gate): every flow launches with `skipDefaultSet` except `default-set` and `smoke`; with the eight sets off, home and 練習する are as before, so no flow is expected to change (not run).

(A prototype was tried on origin/main before writing this spec: all 599 tests pass (583 there; 16 new: 4 in `moreSets.test.ts`, 5 in `database.test.ts`, 4 in `phraseSetRepository.test.ts`, 3 in `App.test.tsx`; 21 existing tests changed as listed, none removed or renamed), and typecheck and lint pass. With `src/App.tsx` and `src/PhraseSets.tsx` of origin/main, 3 fail: the two new App tests of AC-11 and AC-12 and the changed footer test.)

## Decisions for a human

- **Off everywhere.** The eight sets arrive off on new and on existing installs. A phrase never practised comes first in 練習する (`selectPractice`), so 71 phrases on would fill about seven practices of an existing learner with them; off, 練習する, 今日のひとこと目 and the leaves panel do not change until the learner turns a set on. Earlier additions came in on: the chunk set (spec 034, before there was OFF) and its twelve patterns (spec 045, into a set already in use). Making them on for new installs only is one condition in `addMoreSets`, but would change what a first practice asks
- **Existing devices get them** (like the chunk set, spec 034; unlike the default set, spec 032, which only a new database gets), as the owner asked for more sets on the owner's phone
- **Plain phrase sets, not patterns.** Each set is a list of pairs like 会議のひとこと. Pattern practice, `chunkId` and the scenes all read `CHUNK_SET` only, so new patterns would mean growing 型で言う instead of new sets
- **Slots are filled with one example**, as 会議のひとこと does (「確認ですが、来週からということですね」 for "Just to confirm, ..."); the owner's Japanese frame is kept and the slot filled. The examples are the assistant's: "When you say "soon", do you mean this week?", "Is it okay if I share my screen?", "What happens if we miss the deadline?", "Could you tell me more about the new plan?", "I'm working on the test plan.", "I've finished the first draft.", "I haven't finished the review yet.", "I'm still waiting for the test results.", "I got it rescheduled to Friday.", "I think we should test it first.", "In my opinion, the first plan is better.", "That makes sense, but it might cost too much.", "How about Monday?", "The problem is the deadline.", "What if we split the work?", "By the way, how was your trip?", "That reminds me, I wanted to ask you something.", "I didn't get to practice yesterday.", "I got to relax today.", "Speaking of skiing, where are you going this year?", "I think I left my phone here.", "How long does it take to get to the airport?", "I'd like to rent skis.", "between the bank and the post office", "from Monday to Friday"
- **Left out as repeats (9 of 80).** A candidate is a repeat when, ignoring case and punctuation, it is an existing phrase, its words are an existing phrase cut short, or its frame (the words around the slot) is already a pattern of 型で言う or a phrase of 会議のひとこと: 「Let's wrap up here.」 (会議のひとこと 「Let's wrap up here for today.」); 「Could you say that again?」 (型で言う, `say-again`); 「What do you mean by ...?」 (`what-do-you-mean-by` and 「What do you mean by that?」); 「Just to confirm, ...」 (「Just to confirm, you mean starting next week?」); 「It depends on ...」 (`depends-on`, 「It depends on my mood.」); 「Recently, I've been ...」 (`recently-ive-been`); 「I'm looking forward to ...」 (`looking-forward-to`); 「I'm about to ...」 (`about-to`, 「I'm about to leave for work.」); 「This is our first time skiing.」 (`first-time`, the same phrase)
- **Kept though close** (a word more or less than an existing frame): 「I'm working on ...」 (`still-working-on`), 「I haven't finished ... yet.」 (`havent-yet`), 「I'm still waiting for ...」 (`waiting-for`), 「That makes sense, but ...」 (「I see. That makes sense.」), 「Let's move on to the next topic.」 (`wrap-up-and-move-on`), 「How was your weekend?」 (「What did you do over the weekend?」), and 「I'm on my way home.」 of 家族と話す with 「on my way home」 of 前置詞チャンク. Dropping any of them is one line each
- **Wording adjusted from the issues**: 「それは後で戻れますか」 → 「その話は後でもいいですか」 (the original reads oddly); 「今週末までに」 → 「今週中に」 ("by the end of this week" is 「今週中に」; 「今週末」 reads as the weekend); "Could you keep our luggage?" → "Could you hold our luggage?" (the more usual verb). The owner can change them back in the spec PR
- **Tags** come from the tags the sets already have: ビジネス and 会議 for 会議を回す, 質問する・確認する and 意見を言う; ビジネス for 進捗と遅れを伝える; 日常 for 雑談をつなぐ, 家族と話す and 旅行で困ったとき; ビジネス and 日常 for 前置詞チャンク (as 型で言う). No 旅行 or 家族 tag is added; the learner can add tags to a set of the app later (`setTags`)
- **Tags and OFF go in with the phrases** (`prepareDatabase`, one transaction), not in the SQL of version 9 as the tags of version 5 did: a set is then all there or not at all, and the test databases made by `migrate` alone keep no tag or OFF of a set that has no phrase
- **Colours** take the turn of the sets of one's own (sticker2 to sticker5); no colour is added to the palette. In the full list two cards next to each other never share a colour (narrowed to ビジネス, 意見を言う and 前置詞チャンク are both `sticker5`)
- **The scene chips of home do not change**: a scene is a group of patterns of 型で言う (`src/scenes.ts`), and the new sets have none
- **The list scrolls** (change 6): with ten sets the cards no longer fit on a 375 x 812 screen (spec 091 kept the list unscrolled because everything fitted)
- **A set of one's own made earlier with one of the eight names** keeps its name, and both are listed; no new set of one's own can take them
- **Accepted (decision 004):** if the app stops after the version step and before the eight sets are in, they are not added later
