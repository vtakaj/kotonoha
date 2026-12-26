---
id: 145
title: Seven more phrase sets of the app (70 phrases), off until the learner turns them on, on new and existing devices
status: approved              # draft / approved / done (only a human can set approved)
work_item: work-items/145-seven-more-sets.md
irreversible: [database schema version 12 adds the 70 phrases of seven phrase sets, their tags and OFF rows to every database, new and existing; the app has no screen that removes a set of the app, so once shipped the sets stay on every device (off unless turned on), and correcting a phrase after release needs another version step]
issues: [609]
human_check: [the owner reads the 70 phrases of change 1 (Japanese and English); on the iOS simulator or a phone (390 x 844, for example iPhone 14), on フレーズ集, (1) scrolls to the end and sees the seven new cards after 体調が悪いとき and before 自分のフレーズ, off (dashed), and can reach 自分のフレーズ and the button that makes a set; (2) turns one of the seven on and sees it take its colour; (3) says whether what Decisions for a human leaves to the owner is acceptable (the 18 sets in one list, the tags, the near-duplicate of item 8 of 予定を決める・変える)]
---

## Purpose

The owner wants more phrase sets (#609): seven sets of ten phrases for making plans, asking and thanking, reporting bugs, mornings and nights with the family, ordering at a restaurant, getting around, and talking about hobbies. A learner, on a new install or an existing one, finds them on フレーズ集, off, and turns on the ones they want; 練習する does not change until they do.

Refs #609.

## Before this spec

Nothing. The patch is made on main 6ebfe9b (specs up to 144 merged).

## Scope

- In scope: `src/phraseSets/dailySets.ts` (new: the sets); `src/phraseSets/dailySets.test.ts` (new); `src/storage/database.ts` (version 12); `src/storage/phraseSets.ts` (adding the sets); `src/storage/phraseSetRepository.ts` (the sets of the app); `src/storage/testDatabase.ts` (a database left at version 11); `src/PhraseSets.tsx` (the colours); `src/storage/database.test.ts`; `src/storage/phraseSetRepository.test.ts`; `src/App.test.tsx`
- Out of scope: every other file. `src/phraseSets/defaultSet.ts`, `moreSets.ts`, `healthSet.ts`, `chunkSet.ts`, `src/chunks.ts`, `src/scenes.ts` and their tests (no existing phrase changes); `docs/` (decisions, requirements, store listing); `e2e/`; `design/`. No new dependency

## The change

The change is exactly what `work-items/145-seven-more-sets.patch` makes: apply it with `git apply work-items/145-seven-more-sets.patch` and change nothing else. Do not run `npm ci` or `npm install`. If the patch does not apply, stop and write a record instead of changing it. In words:

1. **The sets.** `src/phraseSets/dailySets.ts` exports `DAILY_SETS: MoreSet[]`, the seven sets in the order of #609, each with exactly the keys `id`, `name`, `tags`, `phrases`, and each phrase exactly `native` (the Japanese) and `target` (the English, straight apostrophes). The strings are exactly as below, as written in #609.

**`make-plans` 「予定を決める・変える」** (tags ビジネス, 日常; `sticker3`)

| # | Japanese | English |
|---|---|---|
| 1 | 明日の午後は空いていますか | Are you free tomorrow afternoon? |
| 2 | 3時でどうですか | How does three o'clock sound? |
| 3 | その時間は都合が悪いです | That time doesn't work for me. |
| 4 | 30分ずらせますか | Could we move it by thirty minutes? |
| 5 | 金曜日に変更できますか | Can we move it to Friday? |
| 6 | 予定が入ってしまいました | Something came up. |
| 7 | 少し遅れるかもしれません | I might be a little late. |
| 8 | 先に始めておいてください | Please start without me. |
| 9 | 終わるのは何時ごろですか | What time will it finish? |
| 10 | また改めて決めましょう | Let's decide again later. |

**`requests-and-thanks` 「依頼とお礼をやわらかく」** (tags ビジネス; `sticker4`)

| # | Japanese | English |
|---|---|---|
| 1 | ちょっと手伝ってもらえますか | Could you give me a hand? |
| 2 | これを見てもらえますか | Could you take a look at this? |
| 3 | 急ぎではないので、時間のあるときで大丈夫です | No rush. Whenever you have time. |
| 4 | 助かりました、ありがとうございます | That really helps. Thank you. |
| 5 | おかげで間に合いました | Thanks to you, we made it in time. |
| 6 | 私がやりましょうか | Shall I do it? |
| 7 | 代わりに私がやります | I'll take care of it instead. |
| 8 | 遠慮なく言ってください | Please don't hesitate to ask. |
| 9 | ご迷惑をおかけしてすみません | Sorry for the trouble. |
| 10 | また何かあれば声をかけてください | Let me know if you need anything else. |

**`bugs-and-trouble` 「不具合とトラブルを伝える」** (tags ビジネス; `sticker5`)

| # | Japanese | English |
|---|---|---|
| 1 | ボタンを押しても何も起きません | Nothing happens when I tap the button. |
| 2 | 画面が真っ白になります | The screen goes blank. |
| 3 | 毎回再現します | It happens every time. |
| 4 | たまにしか起きません | It only happens sometimes. |
| 5 | 昨日までは動いていました | It was working yesterday. |
| 6 | エラーメッセージが出ます | I'm getting an error message. |
| 7 | 原因はまだ分かっていません | We don't know the cause yet. |
| 8 | 一時的な回避策があります | There's a workaround for now. |
| 9 | 修正版を明日出します | We'll release a fix tomorrow. |
| 10 | 直ったら連絡します | I'll let you know when it's fixed. |

**`family-mornings-and-nights` 「朝と夜の家族」** (tags 日常; `sticker2`)

| # | Japanese | English |
|---|---|---|
| 1 | もう起きる時間だよ | It's time to get up. |
| 2 | 顔を洗ってきて | Go wash your face. |
| 3 | 歯を磨いた？ | Did you brush your teeth? |
| 4 | 忘れ物はない？ | Do you have everything? |
| 5 | 行ってらっしゃい、気をつけてね | Have a good day. Be safe. |
| 6 | お風呂に入ろう | Let's take a bath. |
| 7 | 髪を乾かしてね | Dry your hair, please. |
| 8 | 絵本を1冊読もう | Let's read one book. |
| 9 | もう寝る時間だよ | It's bedtime now. |
| 10 | おやすみ、いい夢を | Good night. Sweet dreams. |

**`restaurant` 「レストランで注文する」** (tags 日常; `sticker3`)

| # | Japanese | English |
|---|---|---|
| 1 | 2人です、席はありますか | A table for two, please. |
| 2 | メニューを見せてください | Could we see the menu? |
| 3 | おすすめは何ですか | What do you recommend? |
| 4 | これをください | I'll have this one. |
| 5 | 辛くしないでください | Not spicy, please. |
| 6 | 子ども用の椅子はありますか | Do you have a chair for kids? |
| 7 | お水をもらえますか | Could we have some water? |
| 8 | 持ち帰りできますか | Can we take this to go? |
| 9 | お会計をお願いします | Could we have the bill? |
| 10 | とてもおいしかったです | Everything was delicious. |

**`getting-around` 「移動と道を聞く」** (tags 日常; `sticker4`)

| # | Japanese | English |
|---|---|---|
| 1 | 駅はどちらですか | Which way is the station? |
| 2 | この電車は空港に行きますか | Does this train go to the airport? |
| 3 | どこで乗り換えればいいですか | Where should I change trains? |
| 4 | 次のバスは何時ですか | When is the next bus? |
| 5 | ここで降ります | I get off here. |
| 6 | 歩いて行けますか | Can I walk there? |
| 7 | 近くにコンビニはありますか | Is there a convenience store nearby? |
| 8 | 地図で見せてもらえますか | Could you show me on the map? |
| 9 | まっすぐ行って右に曲がってください | Go straight and turn right. |
| 10 | 思ったより近かったです | It was closer than I thought. |

**`hobbies` 「趣味を話す」** (tags 日常; `sticker5`)

| # | Japanese | English |
|---|---|---|
| 1 | 週に3回走っています | I run three times a week. |
| 2 | 土曜日は子どもとプールに行きます | I go to the pool with my kids on Saturdays. |
| 3 | 週末は私が料理をします | I cook on weekends. |
| 4 | 小説を読むのが好きです | I like reading novels. |
| 5 | 最近、新しいアプリを作っています | I've been building a new app lately. |
| 6 | まだ下手ですが、楽しいです | I'm not good at it yet, but it's fun. |
| 7 | 3年くらい続けています | I've been doing it for about three years. |
| 8 | 目標は来年のマラソンです | My goal is next year's marathon. |
| 9 | 疲れるけど、気持ちいいです | It's tiring, but it feels great. |
| 10 | 一緒にやってみませんか | Would you like to try it with me? |

2. **Version 12.** `SCHEMA_VERSION` is 12 and `migrate` runs, after version 11, `PRAGMA user_version = 12;` (no table or column changes).
3. **Adding them.** `prepareDatabase` calls `addMoreSets(db, DAILY_SETS)` when the database was below version 12 before the call, after the calls for the eight sets and 体調が悪いとき and before the default set. `addMoreSets` is not changed (all or none; phrases, tags, OFF row). A database at 11 gets the seven sets and nothing else; a database at 12 is not changed; a set taken out is not added again; a new database with `skipDefaultSet` gets none of them.
4. **The sets of the app.** `KNOWN` of `src/storage/phraseSetRepository.ts` takes the sets after 型で言う from `[...MORE_SETS, HEALTH_SET, ...DAILY_SETS]`, so the seven are listed after 体調が悪いとき, and `list`, `setOn`, `setTags`, `count`, `phraseIds`, `remove`, `add` and the name check take them.
5. **Colours.** `STICKER` of `src/PhraseSets.tsx` gives the seven the colours named above, the turn of `sticker2` to `sticker5` going on from 体調が悪いとき.
6. **Tests.** `versionElevenDatabase` in `src/storage/testDatabase.ts` builds a database as a device at version 11 has it. See the lists below.

New tests (14), every name ending in "(spec 145)", each in a group "the sets of spec 145":

- `src/phraseSets/dailySets.test.ts`:
  - "the seven sets are the sets of issue 609, in order (spec 145)"
  - "every pair is well formed (spec 145)"
  - "the ids and names are new, and the tags are tags the sets of the app already have (spec 145)"
  - "no phrase repeats a phrase of the app (spec 145)"
- `src/storage/database.test.ts`:
  - "a new database gets the seven sets, off, with their tags (spec 145)"
  - "version 11 to 12 adds the seven sets, off, and keeps every row (spec 145)"
  - "a second prepare at version 12 adds nothing, and a set taken out stays out (spec 145)"
  - "adding the seven sets is all or none (spec 145)"
  - "a new database that skips the default set gets none of the seven (spec 145)"
- `src/storage/phraseSetRepository.test.ts`:
  - "list gives the seven sets after 体調が悪いとき, in the order of the issue, off, with their sizes and tags (spec 145)"
  - "remove and add put one of the seven back once, still off; its name cannot be taken (spec 145)"
- `src/App.test.tsx`:
  - "the phrase sets show the seven sets after 体調が悪いとき and before 自分のフレーズ, off, with their sizes and tags (spec 145)"
  - "turned on, each of the seven sets takes its colour (spec 145)"
  - "the contents of 趣味を話す list its phrases in order (spec 145)"

Changed existing tests (40; names kept). Only the values that follow from version 12 and the 70 new phrases change (version 11 → 12, the row counts, the ids of the OFF rows and tags, the sizes and length of the list):

- `src/storage/database.test.ts`, "database" (21):
  - "a new database gets the default set"
  - "a new database gets the chunk set and the default set"
  - "an existing database keeps its phrases and gets the chunk set"
  - "version 3 to 4 keeps rows and adds no set"
  - "version 4 adds settings"
  - "version 5 adds set tags"
  - "version 4 to 5 keeps rows"
  - "a new database can skip the default set" (through `ALL_SETS`)
  - "skipping does not touch an existing database" (through `ALL_SETS`)
  - "the set is added once"
  - "the chunk set is added once"
  - "the phrases of the set are ordinary phrases"
  - "version 5 to 6 adds the new patterns" (through the helper `expectNewPatternsAdded`)
  - "version 4 to 6 adds the new patterns" (through the helper)
  - "version 3 to 6 adds the new patterns once"
  - "version 5 to 6 with the set out adds nothing"
  - "a second prepare at version 6 adds nothing"
  - "version 7 adds set_off"
  - "version 6 to 7 keeps rows"
  - "version 8 adds phrase_sets"
  - "version 7 to 8 keeps rows"
- `src/storage/database.test.ts`, "the sets of spec 094" (4):
  - "a new database gets the eight sets, off, with their tags"
  - "version 8 to 9 adds the eight sets, off, and keeps every row"
  - "a second prepare at version 9 adds nothing, and a set taken out stays out"
  - "a new database that skips the default set gets none of them"
- `src/storage/database.test.ts`, "the sets of spec 096" (4):
  - "a new database gets 体調が悪いとき, off, with its tag"
  - "version 9 to 10 adds 体調が悪いとき, off, and keeps every row" (the same prepare now also adds the 70 after the 10)
  - "a second prepare at version 10 adds nothing, and the set taken out stays out"
  - "a new database that skips the default set does not get it"
- `src/storage/database.test.ts`, "the time of a card (R-31)" (3):
  - "a new database has the column durationMs on attempts, which may be NULL"
  - "version 10 to 11 adds durationMs, and every attempt saved before keeps its row with no time" (the phrases of version 12 are left out of the comparison of rows)
  - "version 11 can run again on a database that already has the column"
- `src/storage/phraseSetRepository.test.ts`, "the sets of spec 094" (3):
  - "list gives the eight sets after the two, off, with their names, sizes and tags"
  - "their phrases are off until a set is turned on"
  - "remove and add put one of them back once, keeping its OFF and tags"
- `src/storage/phraseSetRepository.test.ts`, "the sets of spec 096" (3):
  - "list gives 体調が悪いとき last, off, with its name, size and tag" (the list has 18 sets; 体調が悪いとき is still the eleventh, no longer the last: the name is kept)
  - "its phrases are off until the set is turned on"
  - "remove and add put it back once, keeping its OFF and tag"
- `src/App.test.tsx`, "the sets of spec 096" (2, both through the helper `expectListedOff`: the filter 日常 now also leaves five of the new cards):
  - "a new install shows 体調が悪いとき after the eight, off, with its size and tag"
  - "an existing device upgraded from version 9 shows 体調が悪いとき after the eight, off, with its size and tag"

Renamed existing tests: none. Removed existing tests: none.

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/145-seven-more-sets.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src` piped to `git patch-id --stable` prints the same id as `git patch-id --stable < work-items/145-seven-more-sets.patch` (`f04049e638fe60b29e10881e3bca56541fd610e6` when this spec was written) |
| AC-2 | The new tests pass | `npx jest -t "spec 145" > .koba/evidence/145/ac2-full.txt 2>&1` exits 0, then `grep -e '● .*›' -e 'Tests:' .koba/evidence/145/ac2-full.txt > .koba/evidence/145/ac2.txt`; its `Tests:` line shows 14 passed and no `●` line |
| AC-3 | The new tests of adding and listing fail without the change, and the evidence names them | Save copies with `mkdir -p .bak/s145` and `command cp -f src/storage/database.ts src/storage/phraseSets.ts src/storage/phraseSetRepository.ts src/PhraseSets.tsx .bak/s145/`, renaming each copy to end in `.orig`; set `B="$(git merge-base origin/main HEAD)"` and, for each of the four files, run `git show "$B":<the file> > <the file>`. Then run `npx jest -t "spec 145" > .koba/evidence/145/ac3-full.txt 2>&1` and `grep -e '● .*›' -e 'Tests:' .koba/evidence/145/ac3-full.txt > .koba/evidence/145/ac3.txt`. It must show 9 failed and 5 passed, and name on lines of their own the 3 new tests of `src/App.test.tsx`, the 2 of `phraseSetRepository.test.ts`, and 4 of the 5 of `database.test.ts` (all but "adding the seven sets is all or none", which tests `addMoreSets` alone and passes, as do the 4 of `dailySets.test.ts`, whose data stays). Put the four copies back with `command cp -f`; `git diff "$B" -- src` piped to `git patch-id --stable` must print the id of AC-1 again; append that line to `ac3.txt`. Then `command rm .bak/s145/*.orig && rmdir .bak/s145 .bak`; `git status --short -- . ':!.koba'` must print nothing (after the evidence is committed); `.bak/` is never committed |
| AC-4 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` prints only the files in Scope, `specs/145-seven-more-sets.md`, `work-items/145-seven-more-sets.md`, `work-items/145-seven-more-sets.patch`, and files under `.koba/evidence/145/` |
| AC-5 | The checks pass | `.koba/verify.sh` passes, and its `Tests:` line counts 14 tests more than the same run on `origin/main` (871 against 857 on main 6ebfe9b when this spec was written: 14 added, 40 changed as listed above, none renamed or removed) |

(A prototype was made on main 6ebfe9b: lint, the type check and `npx jest` pass, 871 tests against 857; with the four files of AC-3 put back to main, 9 of the 14 "spec 145" tests fail. It was not built or looked at on the simulator.)

## Decisions for a human

- **Item 8 of 予定を決める・変える is near an existing phrase** and is included as written (the owner's decision): 「先に始めておいてください / Please start without me.」 beside 「先に始めていてください / Please go ahead and start without me.」 of 会議のひとこと, which is not changed. A learner with both sets on practises both.
- **Off everywhere**, as the sets of specs 094 and 096: 練習する, 今日のひとこと目 and the figures of home do not change until the learner turns a set on.
- **Existing devices get them**, through version 12.
- **Tags** (assistant's choice, from the 対象場面 of #609, using only tags the app has): 予定を決める・変える ビジネス and 日常; 依頼とお礼をやわらかく and 不具合とトラブルを伝える ビジネス; the other four 日常. No tag 旅行, 家族 or 雑談 is added. 会議 is not given to any.
- **Ids** (assistant's choice) are fixed once shipped: they are the keys of the phrases, tags and OFF rows.
- **Colours** (assistant's choice): the turn of spec 096 goes on; no colour is added.
- **One list of 18 sets** (and 自分のフレーズ): the screen scrolls; no grouping or search is added.
- **A set of one's own made earlier with one of the seven names** keeps its name, and both are listed (the rule of spec 094).
- **Documents are not changed.** `docs/decisions/004-data-on-device.md` and `.ja.md` list the versions up to 10 (spec 096 added its row there); a row for 12 can be added later. The store listing names no number of sets.
- **Accepted (decision 004):** if the app stops after the version step and before the sets are in, they are not added later.
