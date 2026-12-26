---
id: 157
title: Questions in 型で言う — a card 疑問形 in 替えて言う for 20 patterns (Do you...? / Did you...? / Can you...?), and five patterns that ask (What / Why / When / Where / How), also on devices that already have the set
status: approved              # draft / approved / done (only a human can set approved)
work_item: work-items/157-question-forms.md
irreversible: [database schema version 13 adds the 10 phrases of the five new patterns to every database that has the chunk set in (on or off); the app has no screen that removes a pattern, so once shipped they stay on those devices, and correcting a phrase after release needs another version step]
issues: [657]
human_check: [the owner reads the 20 疑問形 swaps of table A and the five patterns of table B with their phrases, swaps and examples (Japanese and English); on the iOS simulator or a phone, with the chunk set on, (1) in 練習する of a pattern of table A, sees the second card of 替えて言う labelled 「替えて言う・疑問形」 with the 型 chip, the Japanese question, and an answer that asks; (2) on 型をえらぶ, sees 会議で 10, 雑談で 5 and 旅行で 5, and with 旅行で practises 「Where is ~」 last; (3) on フレーズ集, sees 型で言う as 「37の型・74フレーズ」; (4) says whether what Decisions for a human leaves to the owner is acceptable (a 疑問形 card in place of the second swap, the 型 left by a question, the 20 patterns, the five patterns and their scenes, no question of 質問に答える for them, today's pattern moving on the day of the update)]
---

## Purpose

The owner wants to practise asking (#657): saying a sentence of a pattern as a question (Do you...? / Did you...? / Can you...?), and opening with a question word (What / Why / When / Where / How). This spec follows the recommendation in the comment on #657: a small part in both places. 替えて言う gets a new kind of card, 疑問形, in the patterns where the question is natural, and 型で言う gets five patterns that ask, for the scenes 会議で, 雑談で and 旅行で. 質問に答える does not change. A learner who already has the chunk set gets the five patterns too.

Refs #657.

## Before this spec

Nothing. The patch is made on main 57fe7b6 (specs up to 156 merged).

## Scope

- In scope: `src/phraseSets/chunkSet.ts` (the five patterns); `src/phraseSets/chunkSwaps.ts` (the kind `question`, the 20 疑問形 swaps, the swaps of the five patterns); `src/phraseSets/chunkExamples.ts` (their examples); `src/swapCards.ts` (the label); `src/scenes.ts`; `src/storage/database.ts` (version 13); `src/storage/phraseSets.ts` (adding the patterns); `src/storage/testDatabase.ts` (the chunk set before version 13, a database left at version 12); the tests `src/phraseSets/chunkSet.test.ts`, `src/phraseSets/chunkSwaps.test.ts`, `src/swapCards.test.ts`, `src/scenes.test.ts`, `src/practiceSelection.test.ts`, `src/noticePlan.test.ts`, `src/storage/database.test.ts`, `src/storage/phraseSetRepository.test.ts`, `src/App.test.tsx`
- Out of scope: every other file. `src/Practice.tsx` (it shows `SWAP_LABELS[kind]` and needs no change), `src/App.tsx`, `src/sceneQuestions.ts` (質問に答える), `src/talkSteps.ts`, `src/todayPattern.ts`, `src/practiceSelection.ts`, `SWAP_CARDS`, the order of the ladder, the other phrase sets; `docs/` (decisions, requirements, store listing); `e2e/`; `design/`. No new dependency

## The change

The change is exactly what `work-items/157-question-forms.patch` makes: apply it with `git apply work-items/157-question-forms.patch` and change nothing else. Do not run `npm install`. If the patch does not apply, stop and write a record instead of changing it. In words:

1. **The kind 疑問形.** `SwapKind` gains `question`, last in `SWAP_KINDS`; `SWAP_LABELS.question` is 「疑問形」, so the card reads 「替えて言う・疑問形」. A 疑問形 swap says the sentence it is built on (`base`) as a question, with nothing else changed but what the question needs (`I` to `you`, `you` to `me`, `Nothing` to `anything`).
2. **Where it goes.** In each of the 20 patterns of table A, the 疑問形 swap takes the place of the second swap (one of the two new swaps of spec 137); the first swap and the third (the 〜 part swap of spec 126) stay. Every pattern keeps three swaps of three kinds, so `SWAP_CARDS` stays 3, the ladder keeps its steps and its length, and `SWAP_CARDS = 2` would still show the 疑問形 card. A 疑問形 swap changes the fixed part of the pattern (the word order), so it is the one kind that may leave the pattern: the rule of spec 137 holds for every other swap.
3. **The five patterns.** `CHUNK_SET.chunks` gains, after the 32 patterns of specs 034 and 045 and in this order, the five patterns of table B, each with two phrases, three swaps of three kinds that follow the pattern, and one example (`CHUNK_EXAMPLES`) that is none of them, as every other pattern. None ends with `?` (spec 045). `SCENES`: the first three go last in 会議で, `where-is` last in 旅行で, `how-was` last in 雑談で. `SCENE_QUESTIONS` (質問に答える) does not change and lists none of the five, so in a ladder of one of them the step of 場面で言う is skipped (`sceneStepOf` gives none), as the code already does for a pattern with no question.
4. **Version 13.** `SCHEMA_VERSION` is 13 and `migrate` runs, after version 12, `PRAGMA user_version = 13;` (no table or column changes). `src/storage/phraseSets.ts` exports `CHUNKS_ADDED_IN_V13`, the five ids of table B in order. `prepareDatabase`, for a database that was at version 3 to 12 before the call and has at least one phrase with `setId` `chunks-1` (on or off), adds with `addChunkSet` (all or none, one shared `createdAt`) the patterns of `CHUNKS_ADDED_IN_V13`, after the sets of spec 145 and before the default set. A database at version 0 to 2 gets the whole set (37 patterns), a new one included; a database with the set out gets nothing now and the whole set when it is put back (`phraseSets.add`); a database at 13 is not changed; `skipDefaultSet` works as today. The step of version 6 (spec 045) is not changed.
5. **Tests.** `src/storage/testDatabase.ts` exports `CHUNK_SET_BEFORE_V13` (the 32 patterns) and `versionTwelveDatabase`; `versionNineDatabase` and `versionElevenDatabase` add `CHUNK_SET_BEFORE_V13`, as those devices had it. See the lists below.

Table A: the 20 疑問形 swaps (the pattern, the sentence it is built on, the swap it replaces, the 疑問形 swap)

| Pattern | Built on | Replaces | 疑問形 |
|---|---|---|---|
| I'm still working on ~ | I'm still working on the slides. | 場所: I'm still working on the slides at home. | Are you still working on the slides? / まだ資料を作っていますか |
| I'm planning to ~ | I'm planning to take Friday off. | 目的語: I'm planning to release the app next week. | Are you planning to take Friday off? / 金曜は休むつもりですか |
| It depends on ~ | It depends on the weather. | 場所: It depends on the weather there. | Does it depend on the weather? / 天気次第ですか |
| I couldn't make it to ~ | I couldn't make it to yesterday's meeting. | 〜の部分: I couldn't make it to the meeting on time. | Did you make it to yesterday's meeting? / 昨日の会議に出られましたか |
| I'll walk you through ~ | I'll walk you through the steps. | 数: I'll walk you through the three steps. | Can you walk me through the steps? / 手順を順に説明してもらえますか |
| We're still looking for ~ | We're still looking for a venue. | 場所: We're still looking for a venue near the station. | Are you still looking for a venue? / まだ会場を探していますか |
| I'll be out ~ | I'll be out all day on Friday. | 場所: I'll be out of the office all day on Friday. | Will you be out all day on Friday? / 金曜日は一日不在ですか |
| I'll keep ~ | I'll keep an eye on it. | 動詞: I'll keep checking it today. | Can you keep an eye on it? / 引き続き様子を見てもらえますか |
| Nothing has changed on ~ | Nothing has changed on the budget. | 〜の部分: Nothing has changed on that issue as far as I know. | Has anything changed on the budget? / 予算の件は何か変わりましたか |
| I haven't ~ yet | I haven't replied yet. | 動詞: I haven't signed the document yet. | Have you replied yet? / もう返事をしましたか |
| Let's wrap up ~ and move on to ~ | Let's wrap up the demo and move on to questions. | 時: Let's wrap up today's demo and move on to questions. | Shall we wrap up the demo and move on to questions? / デモを終えて、質問に移りましょうか |
| I'm waiting for ~ | I'm waiting for the review. | 数: I'm waiting for two more reviews. | Are you waiting for the review? / レビューを待っていますか |
| Let me confirm ~ | Let me confirm the schedule. | 時: Let me confirm next week's schedule. | Can you confirm the schedule? / 日程を確認してもらえますか |
| I'll check ~ and get back to you | I'll check the schedule and get back to you. | 相手: I'll check with my manager and get back to you. | Can you check the schedule and get back to me? / 日程を確認して折り返してもらえますか |
| Recently, I've been ~ | Recently, I've been running a lot. | 動詞: Recently, I've been testing an English app. | Have you been running a lot recently? / 最近、よく走っていますか |
| I'm looking forward to ~ | I'm looking forward to the weekend. | 場所: I'm looking forward to the ski trip to Hokkaido. | Are you looking forward to the weekend? / 週末を楽しみにしていますか |
| I feel like ~ | I feel like having a beer. | 動詞: I feel like ordering a beer. | Do you feel like having a beer? / ビールが飲みたい気分ですか |
| It takes about ~ | It takes about 20 minutes by train. | 場所: It takes about 10 minutes to get to the office. | Does it take about 20 minutes by train? / 電車で約20分かかりますか |
| This is our first time ~ | This is our first time here. | 時: This is our first time here in winter. | Is this your first time here? / ここに来るのは初めてですか |
| Please ~ more slowly | Please speak more slowly. | 目的語: Please say the number more slowly. | Can you speak more slowly? / もっとゆっくり話してもらえますか |

Table B: the five patterns (id, pattern, gloss, scene; the phrases, the swaps with their labels, the example; English / Japanese)

| id | Pattern | Gloss | Scene |
|---|---|---|---|
| `what-do-you-think-about` | What do you think about ~ | 〜をどう思いますか | 会議で |
| `why-dont-we` | Why don't we ~ | 〜しませんか | 会議で |
| `when-can-you` | When can you ~ | いつ〜できますか | 会議で |
| `where-is` | Where is ~ | 〜はどこですか | 旅行で |
| `how-was` | How was ~ | 〜はどうでしたか | 雑談で |

| id | Phrases | Swaps | Example |
|---|---|---|---|
| `what-do-you-think-about` | What do you think about the new plan? / 新しい案をどう思いますか; What do you think about this design? / このデザインをどう思いますか | 目的語: What do you think about the new name? / 新しい名前をどう思いますか; 時: What do you think about next year's plan? / 来年の計画をどう思いますか; 〜の部分: What do you think about moving it to next month? / 来月に延ばすのをどう思いますか | What do you think about the idea? / その考えをどう思いますか |
| `why-dont-we` | Why don't we take a short break? / 少し休憩しませんか; Why don't we talk again next week? / 来週また話しませんか | 時: Why don't we talk again tomorrow? / 明日また話しませんか; 数: Why don't we take a 10-minute break? / 10分休憩しませんか; 〜の部分: Why don't we have lunch first? / 先にランチにしませんか | Why don't we try it together? / 一緒にやってみませんか |
| `when-can-you` | When can you send me the slides? / いつ資料を送ってもらえますか; When can you take a look? / いつ見てもらえますか | 目的語: When can you send me the report? / いつ報告書を送ってもらえますか; 相手: When can you send the slides to the team? / いつチームに資料を送ってもらえますか; 動詞: When can you start? / いつ始められますか | When can you come? / いつ来られますか |
| `where-is` | Where is the ticket office? / チケット売り場はどこですか; Where is the nearest restroom? / 一番近いトイレはどこですか | 目的語: Where is the bus stop? / バス停はどこですか; 場所: Where is the restroom on this floor? / この階のトイレはどこですか; 数: Where is Gate 5? / 5番ゲートはどこですか | Where is the exit? / 出口はどこですか |
| `how-was` | How was your vacation? / 休暇はどうでしたか; How was your business trip? / 出張はどうでしたか | 時: How was your summer vacation? / 夏休みはどうでしたか; 場所: How was your business trip to Osaka? / 大阪への出張はどうでしたか; 〜の部分: How was your first day? / 初日はどうでしたか | How was the meeting? / 会議はどうでしたか |

The strings are exactly as in the tables, with straight apostrophes.

New tests (14), every name ending in "(spec 157)":

- `src/phraseSets/chunkSet.test.ts`, group "the question patterns of spec 157":
  - "the five patterns of spec 157 ask with What, Why, When, Where and How, and come after the 32 (spec 157)"
- `src/phraseSets/chunkSwaps.test.ts`, group "疑問形 and the question patterns (spec 157)":
  - "the 疑問形 swaps are the 20 of spec 157, each the second swap of its pattern and a question on its base sentence (spec 157)"
  - "only a 疑問形 swap leaves its pattern; the patterns that already ask and the five of spec 157 have none (spec 157)"
  - "the five patterns of spec 157 have three swaps of three kinds each, as the others, and an example (spec 157)"
- `src/swapCards.test.ts`:
  - "a 疑問形 card is labelled 疑問形 and comes second of the three; SWAP_CARDS stays 3, so SWAP_CARDS 2 still shows it (spec 157)"
- `src/scenes.test.ts`:
  - "the five patterns of spec 157 are in 会議で, 雑談で and 旅行で; no question of 質問に答える lists them, so their ladder skips 場面で言う (spec 157)"
- `src/storage/database.test.ts`, group "the patterns of spec 157":
  - "CHUNKS_ADDED_IN_V13 is the five ids of spec 157, at places 32 to 36 of the chunk set (spec 157)"
  - "a new database gets the 37 patterns once, the five of spec 157 last (spec 157)"
  - "version 12 to 13 adds the five patterns to a device with the chunk set in, on or off, and keeps every row (spec 157)"
  - "version 3 to 13 adds the patterns of versions 6 and 13, each once (spec 157)"
  - "version 12 to 13 with the chunk set out adds nothing; putting it back adds the 37 (spec 157)"
  - "adding the five patterns is all or none, and a second prepare at version 13 adds nothing (spec 157)"
- `src/App.test.tsx`, group "疑問形 and the question patterns (spec 157)":
  - "練習する shows the 疑問形 card of today's pattern second among its swaps, labelled 替えて言う・疑問形 with the 型 chip, and saves nothing (spec 157)"
  - "型をえらぶ with 旅行で practises Where is ~ after the four patterns of the scene (spec 157)"

Renamed existing tests (2):

- `src/phraseSets/chunkSet.test.ts`, "chunk set": "the chunk set is the 32 patterns of specs 034 and 045" becomes "the chunk set is the 37 patterns of specs 034, 045 and 157" (its `EXPECTED` gains the five rows of table B)
- `src/phraseSets/chunkSwaps.test.ts`, "swaps keep the fixed part of their pattern (spec 137)": "every swap follows its pattern, with no exception: the fixed part of the 型 chip stays (spec 137)" becomes "every swap but a 疑問形 swap follows its pattern: the fixed part of the 型 chip stays (spec 137)" (the check leaves out the kind `question`)

Changed existing tests (72; names kept). Only the values that follow from the change move: the version 12 to 13; the chunk set 32 to 37 patterns and 64 to 74 phrases, and the counts that follow (all phrases of a new database 245 to 255, 244 to 254, 217 to 227, 216 to 226, 215 to 225, 94 to 104, 63 to 73, the size 「32の型・64フレーズ」 to 「37の型・74フレーズ」, the 96 swaps to 111); the 10 phrases of version 13 after the rows of a device below 13 that has the chunk set; the scenes (会議で 7 to 10, 雑談で and 旅行で 4 to 5); the 疑問形 label; and today's pattern of 2026-07-01, which is now `looking-forward-to` (「I'm looking forward to...」, its example, the question 「Any plans for the weekend?」) instead of `feel-like`:

- `src/storage/database.test.ts` (35): in "database", "a new database gets the default set", "a new database gets the chunk set and the default set", "an existing database keeps its phrases and gets the chunk set", "version 4 adds settings", "version 3 to 4 keeps rows and adds no set", "version 5 adds set tags", "version 4 to 5 keeps rows", "the set is added once", "the chunk set is added once", "the phrases of the chunk set by pattern", "the phrases of the set are ordinary phrases", "version 5 to 6 adds the new patterns" and "version 4 to 6 adds the new patterns" (through the helper `expectNewPatternsAdded`), "version 3 to 6 adds the new patterns once", "version 5 to 6 with the set out adds nothing", "adding the new patterns is all or none" (through `NEW_CHUNKS`, now the 12 patterns of version 6 only), "a second prepare at version 6 adds nothing", "version 7 adds set_off", "version 6 to 7 keeps rows", "version 8 adds phrase_sets", "version 7 to 8 keeps rows"; in "the sets of spec 094", "a new database gets the eight sets, off, with their tags", "version 8 to 9 adds the eight sets, off, and keeps every row", "a second prepare at version 9 adds nothing, and a set taken out stays out", "a new database that skips the default set gets none of them"; in "the sets of spec 096", "a new database gets 体調が悪いとき, off, with its tag", "version 9 to 10 adds 体調が悪いとき, off, and keeps every row", "a second prepare at version 10 adds nothing, and the set taken out stays out", "a new database that skips the default set does not get it"; in "the time of a card (R-31)", "a new database has the column durationMs on attempts, which may be NULL", "version 10 to 11 adds durationMs, and every attempt saved before keeps its row with no time", "version 11 can run again on a database that already has the column"; in "the sets of spec 145", "a new database gets the seven sets, off, with their tags (spec 145)", "version 11 to 12 adds the seven sets, off, and keeps every row (spec 145)", "a new database that skips the default set gets none of the seven (spec 145)"
- `src/storage/phraseSetRepository.test.ts` (6): "list gives on", "add puts a set back once", "the phrases of a set of one's own", "delete"; in "the sets of spec 094", "list gives the eight sets after the two, off, with their names, sizes and tags"; in "the sets of spec 145", "a set of one's own cannot take its name, but one made before keeps it when its tags change" (through `versionElevenDatabase`)
- `src/phraseSets/chunkSwaps.test.ts` (2): "no swap repeats an example of the patterns or another swap (spec 126)", "every pattern of the chunk set has three swaps of three different kinds, each kind with a label (spec 137)"
- `src/swapCards.test.ts` (1): "SWAP_CARDS is 3; swapCardsOf gives the first swaps of a chunk as phrases never stored, and none for a pattern not in the chunk set (spec 128)" (the labels gain 疑問形)
- `src/scenes.test.ts` (1): "every pattern has one scene"
- `src/practiceSelection.test.ts` (2): "the patterns of a practice", "pattern practice of a scene"
- `src/noticePlan.test.ts` (1): "a week of notices at the chosen time, each the English chunk of 今日のひとこと目 of that day"
- `src/App.test.tsx` (24): in "the phrase sets screen", "the sets in the app" (through the list `SETS`), "the tags on the cards", "turning a set off and on", "practice" › "nothing to practise with every set off", "the contents of a set that is off"; "home opens with today's first words", "the card practises today's pattern", "the look of today's card", "型をえらぶ has the scenes", "a scene practises its patterns", "only scenes with phrases on"; in "the sets of spec 096", "an existing device upgraded from version 9 shows 体調が悪いとき after the eight, off, with its size and tag" (through `versionNineDatabase`); in "the daily notification (R-35, #294)", "turned on and allowed: it is on, stored, and the next 7 days are scheduled with the English chunk at 8:00"; in "今日 N / M and もう少し練習する (spec 125)", "練習する shows 今日 N / M at the top; M counts the sentences of today's pattern and N moves once a sentence is marked (spec 125)" and "もう少し練習する climbs the next pattern, then today's share goes on (spec 125)" (through the helper `missedYesterday`, which leaves out today's pattern); "練習する shows the opening of 続きを言う and the question of 場面で言う of today's pattern after its swaps; they are not saved, do not move 今日 N / M, and are not among the ten (spec 129)"; "もう少し練習する shows the swaps of the next pattern after its two sentences (spec 132)"; "the card of 今日のひとこと目 shows the first words, the meaning, an example with the pattern words in the colour of the pattern, and 練習する with no count (spec 130)", "聞く reads the example in English and starts no practice (spec 130)"; "a scene on 型をえらぶ narrows the patterns to its own, and 練習する practises those only, as a scene chip of home did (spec 143)"; "on 型をえらぶ, every chip is read 「<scene>、<n>個の型」, also a scene whose name ends in a verb, and keeps its selected state (spec 144)", "on 型をえらぶ, the note 次のNつの型を練習します stops at MAX_FONT_SCALE, as the title does (spec 144)"; "once today's amount is done, the same card says 「できた！」 at its top, keeps today's first words, meaning and example with 聞く, and drops 「10問・約3分」 (spec 146)", "once done, the way to more practice on the card is the quiet outline 「もう少し練習する」, and it climbs today's pattern as 練習する does (spec 146)"

Removed existing tests: none.

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/157-question-forms.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src` piped to `git patch-id --stable` prints the same id as `git patch-id --stable < work-items/157-question-forms.patch` (`3a076f9c21bb1b8cdf16744c48e78bbfd7be0afc` when this spec was written) |
| AC-2 | The new tests pass | `mkdir -p .koba/evidence/157`, then `npx jest -t "spec 157" > .koba/evidence/157/ac2-full.txt 2>&1` exits 0, then `grep -e '● .*›' -e '^  ● ' -e 'Tests:' .koba/evidence/157/ac2-full.txt > .koba/evidence/157/ac2.txt`; its `Tests:` line shows 14 passed and no `●` line |
| AC-3 | The new tests of the version step, the label and the scenes fail without the change of those three files, and the evidence names them | Save copies with `mkdir -p .bak/s157` and `command cp -f src/storage/database.ts .bak/s157/database.ts.orig`, `command cp -f src/scenes.ts .bak/s157/scenes.ts.orig`, `command cp -f src/swapCards.ts .bak/s157/swapCards.ts.orig`; set `B="$(git merge-base origin/main HEAD)"` and, for each of the three files, run `git show "$B":<the file> > <the file>`. The data (`src/phraseSets/`) and `src/storage/phraseSets.ts` stay, so that the test files still load. Then `npx jest -t "spec 157" > .koba/evidence/157/ac3-full.txt 2>&1` and `grep -e '● .*›' -e '^  ● ' -e 'Tests:' .koba/evidence/157/ac3-full.txt > .koba/evidence/157/ac3.txt`. It must show 10 failed and 4 passed, and name on lines of their own the 5 tests of `src/storage/database.test.ts` other than "CHUNKS_ADDED_IN_V13 is the five ids of spec 157, at places 32 to 36 of the chunk set (spec 157)", the 2 of `src/App.test.tsx`, the one of `src/swapCards.test.ts`, the one of `src/scenes.test.ts`, and "the 疑問形 swaps are the 20 of spec 157, each the second swap of its pattern and a question on its base sentence (spec 157)"; the 4 that pass test the data alone. Put the three copies back with `command cp -f`; `git diff "$B" -- src` piped to `git patch-id --stable` must print the id of AC-1 again; append that line to `ac3.txt`. Then `command rm .bak/s157/database.ts.orig .bak/s157/scenes.ts.orig .bak/s157/swapCards.ts.orig && rmdir .bak/s157 .bak`; `git status --short -- . ':!.koba'` must print nothing (after the evidence is committed); `.bak/` is never committed |
| AC-4 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` prints only the files in Scope, `specs/157-question-forms.md`, `work-items/157-question-forms.md`, `work-items/157-question-forms.patch`, and files under `.koba/evidence/157/`; in particular `git diff --stat origin/main...HEAD -- src/Practice.tsx src/App.tsx src/sceneQuestions.ts src/talkSteps.ts src/todayPattern.ts docs e2e package.json package-lock.json` prints nothing |
| AC-5 | The checks pass | `.koba/verify.sh` passes, and its `Tests:` line counts 14 tests more than the same run on `origin/main` (937 against 923 on main 57fe7b6 when this spec was written: 14 added, 72 changed and 2 renamed as listed above, none removed) |

(A prototype was made on main 57fe7b6: lint, the type check and `npx jest` pass, 937 tests against 923; with the three files of AC-3 put back to main, 10 of the 14 "spec 157" tests fail and 4 pass. It was not built or looked at on the simulator.)

## Decisions for a human

- **疑問形 takes the place of the second swap** (assistant's choice, the smallest change). In the 20 patterns of table A, the second swap of spec 137 (table A, "Replaces") is replaced; the data keeps three swaps a pattern, `SWAP_CARDS` stays 3, and a ladder is as long as before. The other way, a fourth card for these patterns, would make 20 ladders one card longer (the length the owner already found long, #520) and needs a fourth card in `SWAP_CARDS` or a rule for which three to show. The 20 replaced swaps go out of the app; they can come back as a fourth card later.
- **A 疑問形 card leaves the 型.** A question changes the word order, so the fixed part of the chip is not said as it is (「I'm still working on ~」 against 「Are you still working on the slides?」). #557 removed swaps that did this under the labels 主語 and 時制; here the label 「疑問形」 says the form changes, and the chip stays to show which pattern the question comes from. As for any sentence that does not follow its pattern, the pattern words of the answer are not coloured (no code change). When a missed 疑問形 card comes back, 「もとの文」 (spec 131) shows the sentence it is built on, which is the statement of the same words: a stronger hint than for the other kinds, but not the first words of the answer.
- **Which 20 patterns** (assistant's choice): those where a question to the other person is a natural thing to say. Left out: the three that already ask (`what-do-you-mean-by`, `say-again`, `recommendation-for`); eight whose question sounds unnatural or changes the meaning (`figuring-out-how-to`, `hard-part-is`, `came-across`, `ideally`, `once-we-know`, `wondering-if`, `looks-like-theres`, `turned-out-to-be`); and `about-to` (「Are you about to join a meeting?」 would be natural, but the swaps of `about-to` are named in a spec 128 test; it can be added later). 15 questions ask with Do / Does / Did / Are / Is / Have / Has / Will / Shall, 5 with Can you (a request).
- **Five patterns, one for each question word** (the candidates of the comment on #657), each as the other patterns: two phrases, three swaps, one example. They go last in `CHUNK_SET`, so the first five patterns of a new install stay the same. Scenes: `what-do-you-think-about`, `why-dont-we`, `when-can-you` in 会議で (it grows from 7 to 10 patterns), `where-is` in 旅行で, `how-was` in 雑談で (each 4 to 5). Some phrases differ from the first wording: 「How was your weekend?」 and 「週末はどうでしたか」 are a phrase of an existing set, and 「Where is the station?」 is used by existing tests as a learner's own phrase, so the phrases are 「How was your vacation?」, 「How was your business trip?」 and 「Where is the ticket office?」.
- **質問に答える does not change** (as #657 asks): no question of `SCENE_QUESTIONS` lists the five, so a ladder of one of them has 続きを言う (「What do you think about...」 and so on) and no step of 場面で言う, and 質問に答える opened from home does not ask them. Questions for them can be added in a later spec.
- **Existing devices get the five patterns**, through version 13, as spec 045 did: a device with the chunk set in (on or off) gets them; one that took it out gets all 37 when it puts the set back. No table or column changes.
- **Today's pattern moves on the day of the update.** 今日のひとこと目 and the daily notification take the pattern of the day from the patterns on the device, by the day number (`todayPattern`); with 37 patterns instead of 32, the pattern of each day changes on every device that gets the five (for example 2026-07-01, 「I feel like ~」 before, 「I'm looking forward to ~」 after). Keeping the old pick would need a change of `src/todayPattern.ts` that ignores the new patterns; this spec does not.
- **The size of 型で言う** is 「37の型・74フレーズ」 on フレーズ集 (it comes from the data).
- **Japanese** follows the existing sets: a question ends with か (〜ていますか, 〜ですか), a request with 〜てもらえますか, a suggestion with 〜しませんか / 〜ましょうか.
- **Documents are not changed** (for the owner's docs pull request): `docs/decisions/004-data-on-device.md` and `.ja.md`, a row for version 13 (spec 157: the 10 phrases of five more patterns of the chunk set; existing devices get them if the chunk set is in); `docs/decisions/011-redesign-practice-first.md` and `.ja.md`, item 4 (37 patterns, and the kind 疑問形 among the kinds of spec 137); `docs/requirements.md` and `docs/requirements.ja.md`, R-27 (疑問形 as one of the parts that change). The store listing names no number of patterns.
- **Accepted (decision 004):** if the app stops after the version step and before the patterns are in, they are not added later.
