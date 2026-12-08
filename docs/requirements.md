English | [日本語](requirements.ja.md)

# Requirements

What the owner asked for, and where each part stands. Work items and specs are cut from this document; they do not add to it.

## The owner's statement

Stated by the owner at the start of the project, in Japanese. This is the source; the table below only splits it.

> フレーズ帳アプリ作ろうかと思ってる。
> 自分の覚えたいフレーズを登録して、母国語が表示されて、何秒か後に、学習してる言語を表示する。そのまえに言えればOK。
> 記録を保存する。
> フレーズ集を共有する。
> 他人のフレーズ集を見てフレーズ単位でいいねができる。
> ホットなフレーズが表示される。
> 定番フレーズが表示される。
> いいねしたフレーズから自分のフレーズ集を作れる
> chatGPTのライブチャットが終わった後に今日のフレーズ集をアプリに登録しておいてみたいな使い方ができる

The owner's example of "today's phrases" after a ChatGPT live chat is a two-column table: Japanese, natural English (for example 「聞き取れなかった」 and "I didn't catch that.").

## Requirements

| ID | Requirement (from the statement) | Stage | Status |
|---|---|---|---|
| R-1 | I register the phrases I want to remember | 1 | Thinnest form done: one pair at a time ([spec 001](../specs/001-register-and-list.md)) |
| R-2 | The native language is shown, and after some seconds the language being learned is shown. If I can say it before that, it is OK | 1 | Done ([spec 002](../specs/002-practice-timed-reveal.md)) |
| R-3 | The record is saved | 1 | Thinnest form done: could say it or not, per practice ([spec 003](../specs/003-record-attempts.md)) |
| R-4 | I share a phrase collection | 2 | Not started |
| R-5 | After a ChatGPT live chat, I register today's phrase collection in the app | 2 | Not started |
| R-6 | I look at other people's phrase collections and like single phrases | 3 | Not started |
| R-7 | Hot phrases are shown | 3 | Not started |
| R-8 | Standard phrases are shown | 3 | Not started |
| R-9 | I make my own phrase collection from the phrases I liked | 3 (proposed) | Not started. Was in no stage until this document |

## What is not the owner's

These were added while planning and building. They are the assistant's proposals, in use, and none of them was stated by the owner as a requirement.

- **The three stages.** Stage 1: registration, practice, records, with data on the device only. Stage 2: sharing and registration from outside. Stage 3: likes, hot, standards. The split and the order are a proposal. Merging the pull request that adds this document approves them
- **"An API for registering from ChatGPT"** (in `CLAUDE.md`). The statement says what the owner wants to do (R-5), not how. An API is one way; pasting the table into the app is another
- **The order of work items 001 to 003**, and what each one left out
- **Details fixed in specs**: 5 seconds until the answer appears; the language pair fixed to Japanese and English; newest first in the list

## Gaps between the statement and the app today

- **There is no phrase collection.** The statement speaks of collections (R-4, R-5, R-6, R-9). The app has one flat list of phrases. Nothing decides yet what a collection is
- **Registering many phrases at once** is not possible. R-5 needs it in some form
- **Left out of specs 001 to 003, and in no requirement**: editing and deleting a phrase, choosing the language pair, choosing which phrases to practise, changing the number of seconds. Whether these are wanted is the owner's call
- **A failed save of a practice result shows nothing on screen** (found by the verifier during spec 003)

## How this document changes

Only through a pull request that the owner merges. A new requirement gets the next ID; IDs are not reused. A work item names the requirement it serves.
