---
id: 137
title: 替えて言う keeps the 型 — every swap keeps the fixed part of its pattern and changes one thing inside the 〜 part, labelled with what it changes
status: approved              # draft / approved / done (only a human can set approved)
work_item: work-items/137-swaps-keep-pattern.md
irreversible: []
issues: [557]
human_check: [the owner reads the 96 swaps in `src/phraseSets/chunkSwaps.ts` (the 60 new ones and the 13 relabelled ones are in the tables below) and checks that each English target is natural work English, keeps the words of its 型 chip, changes what its label says, and that the Japanese says the same; on the simulator with the chunk set on, the owner presses 練習する on a day whose pattern is 「The hard part is ~」 (or taps its notification) and checks that the three cards read 「替えて言う・目的語」「替えて言う・時」「替えて言う・〜の部分」 and that each answer starts with 「The hard part is」, with the words of the pattern coloured (the operator attaches screenshots of one swap card before and after 答えを見る in a comment on the pull request)]
---

## Purpose

#557: on a real device the owner saw the 型 chip 「The hard part is ~」 with the card 「替えて言う・主語」, the Japanese 「一番の問題は時間を見つけることです」 and the answer 「The main problem is finding the time.」. The answer does not follow the chip: changing the subject changed the fixed part of the pattern. 替えて言う is practice that keeps the 型 and changes one part (R-27), so a card that breaks the 型 confuses the learner.

The same mismatch was in 60 of the 96 swaps of spec 126: most patterns hold the subject or the tense in their fixed part (`I'm`, `It`, `Let's`, `'ll`, `couldn't`, `has changed`), so their subject and tense swaps changed it, and the test listed them as allowed (`BREAKS_FIXED_PART`). This spec follows the issue's recommendation: the data is rewritten so that every swap keeps the fixed part and changes one thing inside the 〜 part, and the exception list goes.

Refs #557.

## Before this spec

**Spec 134 is in main** (merged); the patch is made on main 2fcad21 (specs 123 to 133) with the change of spec 134 applied, which is the `src/` of main 3734ca1. Spec 135 (`e2e/`, `docs/`) and spec 136 (home in `src/App.tsx`) change other files; this spec is independent of both.

## Scope

- In scope: `src/phraseSets/chunkSwaps.ts`, `src/swapCards.ts`, `src/phraseSets/chunkSwaps.test.ts`, `src/swapCards.test.ts`, `src/Practice.test.tsx`
- Out of scope: every other file. `src/Practice.tsx` (it shows `SWAP_LABELS[kind]` and needs no change), `src/App.tsx` (home is being changed by spec 136), `CHUNK_SET` and its phrases, `CHUNK_EXAMPLES`, `SWAP_CARDS`, the order of the ladder, the storage, `docs/requirements*.md` and decision 011 stay as they are. The data is all in `src/`. No new dependency

## The change

The change is exactly what `work-items/137-swaps-keep-pattern.patch` makes: apply it with `git apply work-items/137-swaps-keep-pattern.patch` and change nothing else. Do not run `npm ci` or `npm install`. If the patch does not apply, stop and write a record instead of changing it. In words:

1. **The rule.** Every swap follows its pattern (`patternWords(pattern, target)` is not undefined): the words of the 型 chip stay, and one thing inside the 〜 part changes. The fixed part is the pattern's text without its `~` (`patternWords`, spec 034), so the check is mechanical and has no exceptions.
2. **The kinds, `src/phraseSets/chunkSwaps.ts` and `src/swapCards.ts`.** `SwapKind` names what changes inside the 〜 part, and `SWAP_LABELS` gives the card's label: `subject` 主語, `tense` 時制, `object` 目的語, `verb` 動詞, `time` 時, `place` 場所, `number` 数, `person` 相手, `part` 〜の部分 (the 〜 part said anew). `SWAP_KINDS` lists all nine. Each pattern still has three swaps, of three different kinds (the card ids `swap:<chunk>:<kind>` stay unique). A subject or tense swap is kept only where the subject or the tense is inside the 〜 part (`wondering-if` subject and tense, `turned-out-to-be` subject, `ideally` tense).
3. **The data.** The 60 swaps of `BREAKS_FIXED_PART` (30 subject, 30 tense) are replaced by swaps that keep the fixed part (table A). The 〜 part swap of spec 126 stays, with the same words, as the third swap of each pattern; in 13 patterns whose 〜 part is the object of the fixed part (`working on ~`, `depends on ~`, `make it to ~` and so on), it only swaps that noun, so its label becomes 目的語 (table B). The four swaps that already kept the fixed part stay (`ideally` tense moves to the second place). Order in a pattern: the two new swaps, then the spec 126 swap, so `SWAP_CARDS = 2` shows the two new ones.
4. **Tests**: see the lists below.

Table A: the 60 swaps replaced (型, old swap with its label, new swap with its label)

| 型 | Old | New |
|---|---|---|
| I'm about to ~ | 主語: We're about to make a call. / 私たちはちょうど電話するところです | 動詞: I'm about to take a call. / ちょうど電話に出るところです |
| | 時制: I was about to make a call. / ちょうど電話するところでした | 目的語: I'm about to join a call. / ちょうど通話に入るところです |
| I'm still working on ~ | 主語: She's still working on the slides. / 彼女はまだ資料を作っています | 時: I'm still working on tomorrow's slides. / 明日の資料をまだ作っています |
| | 時制: I was still working on the slides. / そのときはまだ資料を作っていました | 場所: I'm still working on the slides at home. / 家でまだ資料を作っています |
| I'm figuring out how to ~ | 主語: We're figuring out how to test it. / 私たちでテストのやり方を考えています | 目的語: I'm figuring out how to cut the risk. / リスクを減らす方法を考えています |
| | 時制: I figured out how to test it. / テストのやり方がわかりました | 時: I'm figuring out how to test it this week. / 今週どうテストするかを考えています |
| I'm planning to ~ | 主語: We're planning to release it next week. / 私たちは来週それを公開するつもりです | 時: I'm planning to release it next month. / 来月それを公開するつもりです |
| | 時制: I was planning to release it next week. / 来週それを公開するつもりでした | 目的語: I'm planning to release the app next week. / 来週アプリを公開するつもりです |
| It depends on ~ | 主語: The price depends on the budget. / 値段は予算次第です | 時: It depends on next year's budget. / 来年の予算次第です |
| | 時制: It depended on the budget. / 予算次第でした | 場所: It depends on the weather there. / 現地の天気次第です |
| The hard part is ~ | 主語: The main problem is finding the time. / 一番の問題は時間を見つけることです | 目的語: The hard part is finding the right people. / 難しいのは適任の人を見つけることです |
| | 時制: The hard part was finding the time. / 難しかったのは時間を見つけることでした | 時: The hard part is finding the time each week. / 難しいのは毎週時間を見つけることです |
| I couldn't make it to ~ | 主語: He couldn't make it to the stand-up. / 彼は朝会に出られませんでした | 時: I couldn't make it to this morning's meeting. / 今朝の会議に出られませんでした |
| | 時制: I can't make it to the stand-up. / 朝会に出られません | 〜の部分: I couldn't make it to the meeting on time. / 会議に間に合いませんでした |
| I'll walk you through ~ | 主語: She'll walk you through the steps. / 彼女が手順を順に説明します | 時: I'll walk you through this week's changes. / 今週の変更点を順に説明します |
| | 時制: I walked you through the steps. / 手順は順に説明しました | 数: I'll walk you through the three steps. / 3つの手順を順に説明します |
| I came across ~ | 主語: We came across a useful tool. / 私たちはたまたま便利なツールを見つけました | 時: I came across an old note from last year. / たまたま去年の古いメモを見つけました |
| | 時制: I've come across a useful tool. / たまたま便利なツールを見つけたところです | 場所: I came across a useful tool online. / ネットでたまたま便利なツールを見つけました |
| We're still looking for ~ | 主語: They're still looking for the cause. / 彼らは引き続き原因を探しています | 時: We're still looking for a venue for next month. / 引き続き来月の会場を探しています |
| | 時制: We were still looking for the cause. / そのときはまだ原因を探していました | 場所: We're still looking for a venue near the station. / 引き続き駅の近くで会場を探しています |
| I'll be out ~ | 主語: She'll be out all day on Friday. / 彼女は金曜日は一日いません | 時: I'll be out all day on Monday. / 月曜日は一日いません |
| | 時制: I was out all day on Friday. / 金曜日は一日いませんでした | 場所: I'll be out of the office all day on Friday. / 金曜日は一日会社にいません |
| I'll keep ~ | 主語: We'll keep an eye on it. / 私たちで引き続き様子を見ます | 時: I'll keep testing it tomorrow. / 明日も引き続きテストします |
| | 時制: I kept an eye on it. / ずっと様子を見ていました | 動詞: I'll keep checking it today. / 今日も引き続き確認します |
| Ideally, we'd ~ | 主語: Ideally, I'd finish it this month. / 理想を言えば、私は今月中に終わらせたいです | 時: Ideally, we'd finish it this week. / 理想を言えば、今週中に終わらせたいです |
| Nothing has changed on ~ | 主語: Not much has changed on the budget. / 予算の件はあまり変わっていません | 時: Nothing has changed on the budget since last week. / 予算の件は先週から変わりありません |
| | 時制: Nothing will change on the budget. / 予算の件は変わらないでしょう | 〜の部分: Nothing has changed on that issue as far as I know. / 私の知る限り、例の件は変わりありません |
| I haven't ~ yet | 主語: She hasn't read the document yet. / 彼女はまだその資料を読んでいません | 目的語: I haven't read the report yet. / まだその報告書を読んでいません |
| | 時制: I hadn't read the document yet. / そのときはまだその資料を読んでいませんでした | 動詞: I haven't signed the document yet. / まだその書類に署名していません |
| Once we know ~, I'll ~ | 主語: Once we know the cause, she'll fix it. / 原因がわかったら彼女が直します | 目的語: Once we know the details, I'll fix it. / 詳細がわかったら直します |
| | 時制: Once we knew the cause, I fixed it. / 原因がわかってから直しました | 動詞: Once we know the cause, I'll report it. / 原因がわかったら報告します |
| Looks like there's ~ | 主語: Looks like there are two problems with the connection. / 接続に問題が2つあるようです | 時: Looks like there's a conflict in next week's schedule. / 来週の予定が重なっているようです |
| | 時制: Looks like there was a problem with the connection. / 接続に問題があったようです | 場所: Looks like there's a problem in the test environment. / テスト環境に問題があるようです |
| ~ turned out to be ~ | 時制: The bug may turn out to be a setting mistake. / その不具合は結局、設定のミスかもしれません | 時: The bug from last week turned out to be a setting mistake. / 先週の不具合は結局、設定のミスでした |
| Let's wrap up ~ and move on to ~ | 主語: Let me wrap up the demo and move on to questions. / 私からデモを終えて、質問に移ります | 目的語: Let's wrap up the presentation and move on to questions. / プレゼンを終えて、質問に移りましょう |
| | 時制: We wrapped up the demo and moved on to questions. / デモを終えて、質問に移りました | 時: Let's wrap up today's demo and move on to questions. / 今日のデモを終えて、質問に移りましょう |
| I'm waiting for ~ | 主語: We're waiting for the review. / 私たちはレビューを待っています | 時: I'm waiting for this afternoon's review. / 今日の午後のレビューを待っています |
| | 時制: I was waiting for the review. / レビューを待っていました | 数: I'm waiting for two more reviews. / あと2件のレビューを待っています |
| Let me confirm ~ | 主語: Let him confirm the schedule. / 日程は彼に確認させてください | 数: Let me confirm two things. / 2点確認させてください |
| | 時制: I confirmed the schedule. / 日程を確認しました | 時: Let me confirm next week's schedule. / 来週の日程を確認させてください |
| What do you mean by ~ | 主語: What does he mean by that number? / 彼の言うその数字ってどういう意味ですか | 場所: What do you mean by the number on this slide? / このスライドの数字ってどういう意味ですか |
| | 時制: What did you mean by that number? / さっきのその数字ってどういう意味でしたか | 数: What do you mean by those two numbers? / その2つの数字ってどういう意味ですか |
| I'll check ~ and get back to you | 主語: She'll check the schedule and get back to you. / 彼女が日程を確認して折り返します | 時: I'll check tomorrow's schedule and get back to you. / 明日の日程を確認して折り返します |
| | 時制: I checked the schedule and got back to them. / 日程を確認して先方に折り返しました | 相手: I'll check with my manager and get back to you. / 上司に確認して折り返します |
| Could you say ~ again | 主語: Could she say the last part again? / 彼女に最後の部分をもう一度言ってもらえますか | 数: Could you say the last two words again? / 最後の2語をもう一度言ってもらえますか |
| | 時制: Can you say the last part again? / 最後の部分をもう一度言ってくれますか | 〜の部分: Could you say what you just said again? / 今言ったことをもう一度言ってもらえますか |
| Recently, I've been ~ | 主語: Recently, we've been making an English app. / 最近、私たちは英語のアプリを作っています | 目的語: Recently, I've been making a travel app. / 最近、旅行のアプリを作っています |
| | 時制: Recently, I made an English app. / 最近、英語のアプリを作りました | 動詞: Recently, I've been testing an English app. / 最近、英語のアプリを試しています |
| I'm looking forward to ~ | 主語: We're looking forward to the weekend. / 私たちは週末を楽しみにしています | 時: I'm looking forward to next weekend. / 来週末を楽しみにしています |
| | 時制: I was looking forward to the weekend. / 週末を楽しみにしていました | 場所: I'm looking forward to the ski trip to Hokkaido. / 北海道へのスキー旅行を楽しみにしています |
| I feel like ~ | 主語: He feels like having a beer. / 彼はビールが飲みたい気分です | 目的語: I feel like having a coffee. / コーヒーが飲みたい気分です |
| | 時制: I felt like having a beer. / ビールが飲みたい気分でした | 動詞: I feel like ordering a beer. / ビールを頼みたい気分です |
| It takes about ~ | 主語: The trip takes about 20 minutes by train. / その移動は電車で約20分かかります | 数: It takes about 30 minutes by train. / 電車で約30分かかります |
| | 時制: It took about 20 minutes by train. / 電車で約20分かかりました | 場所: It takes about 10 minutes to get to the office. / 会社まで約10分かかります |
| This is our first time ~ | 主語: This is my first time here. / 私はここに来るのは初めてです | 場所: This is our first time skiing in Japan. / 日本でスキーをするのは初めてです |
| | 時制: It was our first time here. / ここに来たのは初めてでした | 時: This is our first time here in winter. / 冬にここに来るのは初めてです |
| Do you have a recommendation for ~ | 主語: Does your team have a recommendation for lunch? / チームでランチのおすすめはありますか | 場所: Do you have a recommendation for lunch around here? / この辺りでランチのおすすめはありますか |
| | 時制: Did you have a recommendation for lunch? / ランチのおすすめはありましたか | 相手: Do you have a recommendation for a ski school for kids? / 子ども向けのスキースクールのおすすめはありますか |
| Please ~ more slowly | 主語: We should speak more slowly. / 私たちはもっとゆっくり話したほうがいいですね | 動詞: Please drive more slowly. / もっとゆっくり運転してください |
| | 時制: I'll speak more slowly. / もっとゆっくり話します | 目的語: Please say the number more slowly. / 数字をもっとゆっくり言ってください |

Table B: the 13 spec 126 〜 part swaps relabelled 〜の部分 → 目的語 (same words)

| 型 | Swap |
|---|---|
| I'm still working on ~ | I'm still working on the report. |
| It depends on ~ | It depends on the schedule. |
| I couldn't make it to ~ | I couldn't make it to the review. |
| I'll walk you through ~ | I'll walk you through the new design. |
| I came across ~ | I came across an interesting article. |
| We're still looking for ~ | We're still looking for a new member. |
| Nothing has changed on ~ | Nothing has changed on our side. |
| I'm waiting for ~ | I'm waiting for the test results. |
| Let me confirm ~ | Let me confirm the deadline. |
| What do you mean by ~ | What do you mean by "done"? |
| I'll check ~ and get back to you | I'll check the numbers and get back to you. |
| Could you say ~ again | Could you say the name again? |
| Do you have a recommendation for ~ | Do you have a recommendation for a hotel? |

New tests (5), in `src/phraseSets/chunkSwaps.test.ts`, in the new group "swaps keep the fixed part of their pattern (spec 137)":

- "every pattern of the chunk set has three swaps of three different kinds, each kind with a label (spec 137)"
- "every swap follows its pattern, with no exception: the fixed part of the 型 chip stays (spec 137)"
- "The hard part is ~ (#557): every swap says "The hard part is" and changes what follows (spec 137)"
- "a subject or tense swap is only where the subject or the tense is inside the 〜 part (spec 137)"
- "a number swap says a number that its base sentence does not (spec 137)"

Removed existing tests (3), in `src/phraseSets/chunkSwaps.test.ts`, with the list `BREAKS_FIXED_PART`:

| Test | Why |
|---|---|
| "every pattern of the chunk set has three swaps: subject, tense, the 〜 part, in that order (spec 126)" | the kinds are no longer subject, tense, 〜 part in every pattern; replaced by "every pattern of the chunk set has three swaps of three different kinds, each kind with a label (spec 137)" (the 32 patterns and their keys are still checked there) |
| "every swap of the 〜 part follows its pattern (spec 126)" | 13 patterns have no `part` swap now; covered by "every swap follows its pattern, with no exception: the fixed part of the 型 chip stays (spec 137)" |
| "a subject or tense swap follows its pattern unless it is listed as changing the fixed part (spec 126)" | the exception list `BREAKS_FIXED_PART` is gone; covered by the same spec 137 test |

Changed existing tests (3; same names, none renamed):

| File | Test | What changes |
|---|---|---|
| `src/swapCards.test.ts` | "SWAP_CARDS is 3; swapCardsOf gives the first swaps of a chunk as phrases never stored, and none for a pattern not in the chunk set (spec 128)" | the kinds of `about-to` are `verb`, `object`, `part` (were `subject`, `tense`, `part`), the first two `verb`, `object`; `SWAP_LABELS` has the nine labels |
| `src/Practice.test.tsx` | "the sentences of a pattern are followed by its three swaps, each labelled with what it changes, then the phrases (spec 128)" | the labels of `once-we-know` are 「替えて言う・目的語」「替えて言う・動詞」「替えて言う・〜の部分」 (were 主語, 時制, 〜の部分) |
| `src/Practice.test.tsx` | "a missed card of 替えて言う comes back at the end with the sentence it is built on, as long as it comes back; nothing is recorded (spec 131)" | the label of the missed first card is 「替えて言う・目的語」 (was 主語) |

The other tests that read `CHUNK_SWAPS` (spec 126 "every swap has a Japanese native and an English target, built on a phrase of its pattern" and "no swap repeats an example of the patterns or another swap", spec 130's example test, spec 131's hint test with its exception `turned-out-to-be:part`, and the tests of specs 128, 129, 131 and 133 in `src/App.test.tsx` and `src/Practice.test.tsx`) are unchanged and pass.

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/137-swaps-keep-pattern.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src \| git patch-id --stable` prints the same id as `git patch-id --stable < work-items/137-swaps-keep-pattern.patch` (`a3a9090b433757a681954b2a56cf90c6b1fd232c` when this spec was written) |
| AC-2 | The new tests pass | `npx jest -t "spec 137"` exits 0 with 5 tests passed; record its `Tests:` line in `.koba/evidence/137/ac2.txt` |
| AC-3 | The changed tests pass | `npx jest src/swapCards.test.ts src/Practice.test.tsx -t "SWAP_CARDS is 3\|each labelled with what it changes\|comes back at the end with the sentence it is built on"` exits 0 with 3 tests passed; record its `Tests:` line in `.koba/evidence/137/ac3.txt` |
| AC-4 | The new tests fail without the change | Save copies with `mkdir -p .bak/s137`, `command cp -f src/phraseSets/chunkSwaps.ts .bak/s137/chunkSwaps.ts.orig` and `command cp -f src/swapCards.ts .bak/s137/swapCards.ts.orig`, set `B="$(git merge-base origin/main HEAD)"` and run `git show "$B":src/phraseSets/chunkSwaps.ts > src/phraseSets/chunkSwaps.ts` and `git show "$B":src/swapCards.ts > src/swapCards.ts` (the tests stay), then `npx jest -t "spec 137"`; record the output in `.koba/evidence/137/ac4.txt`; it must show 3 tests failed and 2 passed ("every swap follows its pattern…", "The hard part is ~ (#557)…" and "a subject or tense swap is only where…" fail; "three swaps of three different kinds…" and "a number swap says a number…" pass, as the old data has three different kinds and no number swap). Then put the copies back with `command cp -f .bak/s137/chunkSwaps.ts.orig src/phraseSets/chunkSwaps.ts` and `command cp -f .bak/s137/swapCards.ts.orig src/swapCards.ts`; `git diff "$B" -- src \| git patch-id --stable` must print the id of AC-1 again; record that line in `ac4.txt` too. Last, remove the copies with `command rm .bak/s137/*.orig && rmdir .bak/s137 .bak`; `git status --short -- . ':!.koba'` must print nothing (nothing under `.bak/` is left or committed; the evidence under `.koba/evidence/137/` is left for the run to commit) |
| AC-5 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` prints only the files in Scope, `specs/137-swaps-keep-pattern.md`, `work-items/137-swaps-keep-pattern.md`, `work-items/137-swaps-keep-pattern.patch`, and files under `.koba/evidence/137/` |
| AC-6 | The checks pass | `.koba/verify.sh` passes, and its `Tests:` line counts 2 tests more than the same run on `origin/main` (821 against 819 on main 3734ca1 when this spec was written: 5 added, 3 removed, 3 changed, none renamed) |

(A prototype was made on main 2fcad21 with the change of spec 134 applied, the `src/` of main 3734ca1: lint, the type check and `npx jest` pass, 821 tests against 819; with `src/phraseSets/chunkSwaps.ts` and `src/swapCards.ts` put back, 3 of the 5 "(spec 137)" tests fail and 2 pass. The screen was not looked at on a simulator.)

## Decisions for a human

- **Keep the 型, change the label** (#557, the issue's recommendation). The other way in the issue, a 型 chip that follows the changed answer or no chip, was not taken: 替えて言う is practice that keeps the 型.
- **The labels are no longer 主語, 時制, 〜の部分 for every pattern.** Decision 011 item 4 says three cards a pattern (subject, tense, the 〜 part). In 29 of 32 patterns neither the subject nor the tense is inside the 〜 part (`ideally` has only the tense there, `turned-out-to-be` only the subject, `wondering-if` both), so a subject or tense card cannot keep the 型. This spec keeps three cards and names what each changes, with the slots of R-27 (主語, 目的語, 時制) and five more (動詞, 時, 場所, 数, 相手). Decision 011 and `docs/requirements*.md` are not changed; the owner may want decision 011 item 4 updated to match.
- **Additions count as a change of the 〜 part.** Some new swaps add a phrase to the 〜 part rather than replace a word (「at home」「online」「around here」「as far as I know」); the label says what the added phrase is (場所, 〜の部分). The 〜 part of these patterns is a single noun, so a swap that keeps the 型 and is not another noun swap needs such a phrase.
- **目的語 or 〜の部分.** A swap that only replaces the noun the fixed part takes (`working on the slides` → `the report`) is 目的語; one that says the 〜 part in another form (`finding the time` → `getting everyone together`, `that` → `what you just said`) is 〜の部分. The line is a judgement; only the labels of `number` (a number the base sentence does not say) and of `subject` / `tense` (only in the four patterns where they are inside the 〜 part) are checked by tests. The rest is the human check.
- **The 型 words are coloured on every swap now.** `Practice` colours the words of the pattern where the swap follows it (spec 128); before, 60 swaps had no colour, now all 96 do. No code changed for this.
- **The name of one spec 128 test is now loose.** "swapCards 2 shows the subject and the tense only, and a pattern with no swaps skips the step (spec 128)" checks only that the first two swaps are shown; with `SWAP_CARDS = 2` they are now the two new swaps (for `once-we-know`, 目的語 and 動詞). The test is left as it is to keep the changes small; renaming it would be one more changed test.
- **`SWAP_CARDS = 2` shows the two new swaps**, not the spec 126 〜 part swap, since that one is third in every pattern.
