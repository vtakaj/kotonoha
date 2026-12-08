English | [日本語](requirements.ja.md)

# Requirements

What the owner asked for, and where each part stands. Work items and specs are cut from this document; they do not add to it.

## Purpose

In the owner's words:

1. **The first purpose is thorough practice of output** (saying it yourself). A feature that takes time away from output does not belong, even if it is useful for learning. The owner withdrew the explanations of example sentences for this reason (R-13)
2. **More study companions, for motivation.**

When a work item or a spec has to choose, it chooses by these two, in this order.

## The owner's statement

Stated by the owner in Japanese, in three parts. These are the source; the table below only splits them.

At the start of the project:

> フレーズ帳アプリ作ろうかと思ってる。
> 自分の覚えたいフレーズを登録して、母国語が表示されて、何秒か後に、学習してる言語を表示する。そのまえに言えればOK。
> 記録を保存する。
> フレーズ集を共有する。
> 他人のフレーズ集を見てフレーズ単位でいいねができる。
> ホットなフレーズが表示される。
> 定番フレーズが表示される。
> いいねしたフレーズから自分のフレーズ集を作れる
> chatGPTのライブチャットが終わった後に今日のフレーズ集をアプリに登録しておいてみたいな使い方ができる

Added in the review of the pull request for this document (2026-12-09):

> - ユーザー登録が必要
> - Android / iPhone ネイティブアプリ
> - PWAはだめ
> - AI機能、例文の解説を聞ける
> - tts, stt 機能が必要（OSの機能で良い）
> - AIにこういうときなんて言う？を聞いて、それをそのままフレーズ集に登録できる

Added in a second round of the same review (the words in brackets say which line each comment was on):

> - 一番の目的は、アウトプットの徹底的な練習
> - （例文の解説について）解説を聞くと、文法を調べ始めたりすると、本来の目的のアウトプットする時間がなくなるので、いらない。
> - （音声認識について）音声認識は、やっぱりいらない。
> - あと、学習仲間を増やしてやる気UP！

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
| R-10 | Users register (user accounts) | Not decided | Not started |
| R-11 | The app is a native app for Android and iPhone | All stages | Not met. The app today is a web app. How: [decision 001](decisions/001-native-app-with-expo.md) |
| R-12 | A PWA is not acceptable | All stages | Not met. `CLAUDE.md` planned a PWA |
| R-13 | ~~AI features: explanations of example sentences~~ | — | Withdrawn by the owner: reading explanations leads to looking up grammar, and the time for output is gone |
| R-14 | Text-to-speech. The operating system's own feature is enough | Not decided | Not started. Speech-to-text was part of this and was withdrawn by the owner |
| R-15 | I ask the AI "what do you say in a situation like this?" and register the answer in a phrase collection as it is | Not decided | Not started |

## What is not the owner's

These were added while planning and building. They are the assistant's proposals, in use, and none of them was stated by the owner as a requirement.

- **The three stages.** Stage 1: registration, practice, records, with data on the device only. Stage 2: sharing and registration from outside. Stage 3: likes, hot, standards. The split and the order are a proposal, made before R-10 to R-15 existed. Merging the pull request that adds this document approves them for R-1 to R-9 only; R-10, R-14, and R-15 have no stage yet
- **A web app (PWA) built with Vite and React.** Chosen while planning. The owner has since ruled it out (R-11, R-12)
- **"An API for registering from ChatGPT"** (in `CLAUDE.md`). The statement says what the owner wants to do (R-5), not how. An API is one way; pasting the table into the app is another
- **The order of work items 001 to 003**, and what each one left out
- **Details fixed in specs**: 5 seconds until the answer appears; the language pair fixed to Japanese and English; newest first in the list

## Gaps between the statement and the app today

- **The app is a web app; the owner wants native apps and no PWA (R-11, R-12).** Everything built in specs 001 to 003 runs in a browser: the screens (React), saving (IndexedDB), and the end-to-end checks (Playwright). The native apps are built with Expo (React Native): see [decision 001](decisions/001-native-app-with-expo.md), which also says what carries over. The verification in `.koba/verify.sh` and in CI assumes a browser and will have to change with it
- **There are no users (R-10).** Data stays on one device and belongs to nobody. Sharing and likes (R-4, R-6, R-9) need users, and users need the cloud ([decision 002](decisions/002-cloud-and-costs.md)). So does the second purpose: nothing in the app today involves another person
- **No requirement says how study companions are found or seen.** The second purpose is stated; R-4 and R-6 to R-9 (sharing, likes, hot, standards) are the requirements closest to it. Whether they are enough is the owner's call
- **There is no AI and no text-to-speech (R-14, R-15).** Which AI service and what is sent to it are not decided. When money is spent, and on what, is in [decision 002](decisions/002-cloud-and-costs.md)

- **There is no phrase collection.** The statement speaks of collections (R-4, R-5, R-6, R-9). The app has one flat list of phrases. Nothing decides yet what a collection is
- **Registering many phrases at once** is not possible. R-5 needs it in some form
- **Left out of specs 001 to 003, and in no requirement**: editing and deleting a phrase, choosing the language pair, choosing which phrases to practise, changing the number of seconds. Whether these are wanted is the owner's call
- **A failed save of a practice result shows nothing on screen** (found by the verifier during spec 003)

## How this document changes

Only through a pull request that the owner merges. A new requirement gets the next ID; IDs are not reused, and a withdrawn requirement stays in the table with its reason. A work item names the requirement it serves.
