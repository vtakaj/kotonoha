English | [日本語](requirements.ja.md)

# Requirements

What the owner asked for, and where each part stands. Work items and specs are cut from this document; they do not add to it.

## Purpose

In the owner's words:

1. **The first purpose is thorough practice of output** (saying it yourself). A feature that takes time away from output does not belong, even if it is useful for learning. The owner withdrew the explanations of example sentences for this reason (R-13)
2. **More study companions, for motivation.**

When a work item or a spec has to choose, it chooses by these two, in this order.

Principles of practice (2026-12-20, issue #355). When a feature is added, it is also judged by these:

- Does it take time away from output? Is it practice of saying chunks aloud?
- Writing sentences from scratch is not the main practice. It is used only a little, to repair what could not be said
- 言えた (said) is not graduation; it means "I can say it now"
- The opening is not a preamble or a filler but the core of subject and verb (an SV chunk). Step 1 is about saying a short core aloud (2026-12-30, #806)
- Practice that makes a sentence longer does not ask the learner to add on by themselves. It practises, between steps, the finished sentence of a short core with one chunk added after it. The delayed display (#43) splits into two blocks by default: the core (SVO) and the chunk added after it (2026-12-30, #806). **Superseded in part on 2026-12-30** (#836): the last sentence, the two blocks, no longer holds; the delayed display splits by the chunks of each sentence. Current source: the next two points. The rest is kept as the record
- A chunk is the unit in which English is said and recalled aloud, not a split for showing the answer. The first chunk is an opening the learner can say, and a short sentence is split too when practising its opening matters. Chunks follow English units of meaning: they are not cut mechanically at grammatical boundaries, nor in the Japanese word order (2026-12-30, #836)
- The delayed display (#43) shows the answer chunk by chunk and ends as the whole sentence. There is no hint button, and the marks stay 言えた／言えなかった (2026-12-30, #836)

## The owner's statement

Stated by the owner in Japanese. These are the source; the table below only splits them.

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

**Superseded in part on 2026-12-30** ([#837](https://github.com/vtakaj/kotonoha/issues/837)): registering the phrases I want to remember (the start of the second line) and registering today's phrases after a ChatGPT live chat (the last line) no longer hold; the learner does not make or edit phrases of their own, and the phrase sets of the app stay. Current source: [chunks as the unit of saying, and own phrases retired](#chunks-as-the-unit-of-saying-and-own-phrases-retired-2026-12-30) below. The rest is kept as the record.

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

Since then the owner has asked for more, each time on an issue or in a review. Only the first is kept word for word; the others are summaries of what the owner said, with the place where it is recorded.

On how the answer is shown (issue #43):

> 回答の表示の仕方ですが、文節ごとに時間をずらして表示することもできるようにしたい。
> 単語ごとがいいのか、それとも、区切りで出すのはどっちがいいか、検討が必要だけど。例えば
> I / can't / tell / how ... と少しずつ表示する　か、
> I can't tell / how old he is. と2回で表示する。
> ヒントを与えていくような感じ

- **Practising a pattern (issue #45).** For a phrase built on a pattern such as `I'm about to ~`: say the pattern about three times, compose the original sentence, then compose three sentences with the 「〜」 changed. Saying the pattern moves on by time, and the three changed sentences are prepared and ship with the app
- **The look (work item 013).** Of the first look the owner said "つまらな過ぎる", then chose among design entries: rounded cards and pill buttons, a leaf with a face, the typeface Zen Maru Gothic, one all-season palette (seasonal palettes later). 「葉を足す」 was hard to understand and became 「フレーズを足す」
- **Version 1.0 (issue #54).** Version 1.0 is the version for one person: registration, practice and records, with the data on the device only. Users, a backend, sharing, likes and the AI are not in 1.0. **Superseded in part on 2026-12-27** ([#54](https://github.com/vtakaj/kotonoha/issues/54#issuecomment-8105522238)): "with the data on the device only" and "a backend is not in 1.0" no longer hold; 1.0 includes the cloud. Current source: [the cloud in 1.0](#the-cloud-in-10-2026-12-27) below. The rest is kept as the record. **Superseded in part on 2026-12-30** ([#837](https://github.com/vtakaj/kotonoha/issues/837)): "registration", registering one's own phrases, no longer holds. Current source: [chunks as the unit of saying, and own phrases retired](#chunks-as-the-unit-of-saying-and-own-phrases-retired-2026-12-30) below

On phrase sets that ship with the app (2026-12-16, in the conversation with the assistant):

> デフォルトのフレーズ集を用意しておきたい。それに加えて追加のフレーズセットを用意しておいて、任意に追加できるといいな。後々有料も出したい

On chunk (pattern) practice and chunk sets (2026-12-16, in the conversation with the assistant):

> チャンクもチャンクセットを用意したいですね。自分で登録するのは面倒ですよね。
> 練習のやり方は、まず、型を見せて、そのあとに、その型を使ったフレーズを2つ練習するってのはどう？

(In short: the owner wants chunk sets too, since registering patterns oneself is tedious, and proposes this practice: first show the pattern, then practise two phrases that use it.) In the same conversation the owner chose three of the assistant's recommendations: on the pattern card the pattern is said once and the card moves on after 3 seconds; the first chunk set has 20 patterns; the flow of spec 015, where pattern practice starts in the middle of phrase practice, is dropped in favour of a separate "pattern practice". Registering patterns oneself is left for later.

On the cloud and user accounts (issue #202, 2026-12-18):

> ユーザーの学習状況もクラウドに持ちたい。なので、サインイン、サインアップが必要。
> フレーズ集の共有、販売もいたい。そうなるとフレーズのコンプライアンスチェックが必要。

(In short: the owner wants each user's learning progress in the cloud, which needs sign-in and sign-up; the owner also wants to share and sell phrase collections, which needs a compliance check of the phrases.) In the same issue the owner answered the assistant's questions: only the operator sells phrase collections, users do not sell to each other; the order is the one the assistant recommended: first accounts and syncing learning progress, then free sharing, then selling. The owner named Cloudflare as the place to serve phrase collections from.

On the research and the discussion of 2026-12-20 (issues #345, #349, #350, #351, #355). The owner looked into how Japanese speakers automate English and what writing sentences does (summary in [docs/research](research/2026-12-20-speaking-automatization.md)) and set this direction: a phrase said comes again at longer intervals and goes back to もうちょい when it is missed (#345); practice that changes one slot of a chunk at a time (subject, object, tense and so on) becomes part of the main practice (#350); the Japanese prompt fades out, with practice that answers a conversation or describes a situation in English only, to move from passive to active English (#349); the research summary is kept as a reference the requirements can point to (#351).

On the decisions of 2026-12-22 (issues #385, #389, #390, #391, #294). The owner decided that the states 「言えた／もうちょい／まだ」 are not shown any more: if the owner cannot tell what they mean, a user cannot either. The record that sets the intervals stays, out of sight. Home shows the study time and the number of phrases practised in the last 7 days; the statistics are the calendar's. Study time is the time from showing a card to the answer, summed card by card and cut at 60 seconds a card. The leaf loses its colours and stays only as the logo. The entry 「復習する」 goes; 「練習する」 does that work (#385). The owner also decided on: saying the answer once more right after a miss (#389); a daily amount, with a clear end (#391); adding a phrase from the share menu of other apps (#390); and a daily notification that is the English chunk itself (#294). **Superseded in part on 2026-12-30** ([#837](https://github.com/vtakaj/kotonoha/issues/837)): adding a phrase from the share menu (#390) no longer holds. Current source: [chunks as the unit of saying, and own phrases retired](#chunks-as-the-unit-of-saying-and-own-phrases-retired-2026-12-30) below. The rest is kept as the record. **Superseded in part on 2026-12-30** (#847): the leaf as the logo no longer holds; the leaf motif is retired. Current source: [the design system v2](design/design-system.md). The rest is kept as the record.

On home for adults (issue #730, 2026-12-28). The owner found practice of random questions likely to grow dull, with today's ten in sight but no way ahead, and the look too cute for adults who want English for work. The owner set the direction: the practice becomes a path of scenes × steps (基本のひとこと → 表現を広げる → 会話で使う → 実践 in each scene); every step can be chosen from the start, progress is recorded and no step is locked; a scene is recommended and can also be chosen freely, and the chosen scene is kept and followed by 今日の練習; the operator designs the scenes, steps and phrases (no AI). Home opens with a quiet line of the day that follows yesterday (encouragement after a day of misses, small praise during a run, おかえり with no reproach after a break), not a self-help push; 今日の練習 stays the lead of home, with a large 「練習を始める」 and no microphone, which would suggest speech recognition; the leaf character stays and celebrates only at the end of practice. On 2026-12-28 the owner added that home need not fit on one screen and may scroll. Starting with two scenes, 仕事 and 日常生活, is allowed. The other points of #730 are left to later specs. **Superseded in part on 2026-12-30** (#847): the leaf character no longer holds; there is no character, and the end of practice is a check mark and a short message. Current source: [the design system v2](design/design-system.md). The rest is kept as the record.

On the design system (issue #769, 2026-12-28):

> オーナー指示（2026-12-28）：デザインシステムを刷新する。これはrequirementであり、既存のrequirementを上書きするもの。これをリポジトリに入れて、またこれに従って、UIのデザインをやり直すこと。

(In short: the design system is renewed; it is a requirement that overrides the existing ones; it goes into the repository and the UI design is redone to follow it.) The content is "Hitokotome Design System v1.0", which the owner shared from ChatGPT; it is kept in [docs/design](design/design-system.md). The selections at the end of the shared page (1-A, 2-A, 3-B) did not match its recommendations; in a comment on #769 (2026-12-28) the owner decided to follow the recommendations A, C, C: A, warm and friendly; C, photos large on home and restrained on practice screens; C, a deliverable that goes down to implementation code that can be brought into Expo. In two more comments on 2026-12-28 (12:43 and 12:46) the owner decided: Noto Sans JP and Inter as in the issue, with a new dependency allowed; AI-generated images (仕事, 日常, 雑談, 旅行; photo-like, natural light, low saturation) in `assets/` instead of licensed photos; a bottom bar with text labels (the current tab bar); and the line of the day as the heading of home. In a further comment (12:50) the owner decided the colour of Secondary Text: `#7D887F` on background `#F8F7F2`, as in the issue; its contrast is about 3.4:1, below the 4.5:1 of WCAG AA for body text, and the owner accepted it after seeing a sample. **Superseded on 2026-12-30** (#847): the design system v2 overrides v1.0, and the owner set aside the exception for Secondary Text. Current source: the next paragraph. The rest is kept as the record.

On the design system v2 (issue #847, 2026-12-30). The owner reviewed v1.0 and asked: no longer bound to the leaf, a white background, colours for business, no character, dark mode, no pale green and no off-white. After the owner's review the direction is Calm Professional: simple, clean and intelligent, with the trust of a tool for work and a mood in which the learner feels safe to speak; encouragement comes from words and interaction, not from colour or characters. The colour tokens for light and dark, the theme setting (system, light, dark; the system by default), the retirement of the leaf motif, the speech mark as the first candidate for the mark, small scene photos and the contrast rules (4.5:1 for normal text, 3:1 for large text and UI parts; no state told by colour alone) are in [the design system v2](design/design-system.md). The fonts, the button corners of 16 pt, the bottom bar with text labels and the line of the day as the heading of home are kept. This overrides #769 (v1.0): R-18, R-30, R-33 and R-37 change, and R-38 is added.

The owner decided the open points of #847 in a comment on #849 (2026-12-30):

- The speech mark is candidate A: a white speech mark with three dots on a blue ground (`#1D4ED8`), so that it is easy to find on the home screen
- The green of Success stays, only for small marks such as a check mark, never as a fill
- The 4 generated scene photos (仕事, 日常, 雑談, 旅行) are adopted, placed small, with one tone and brightness
- The store listing and the screenshots (#501) do not change now; they are replaced together once the screens of v2 are made

### The cloud in 1.0 (2026-12-27)

On the cloud in 1.0 (issues #54, #202, #392, 2026-12-27), in a [comment on #54](https://github.com/vtakaj/kotonoha/issues/54#issuecomment-8105522238):

> オーナー判断（2026-12-27）：1.0の前提を変える。データは端末の中だけではなく、クラウド（フレーズ集の配信と利用者データの同期、#202／#392）を含める。

(In short: the premise of 1.0 changes; the data is not only on the device, and 1.0 includes the cloud: serving phrase sets and syncing the user's data.) The same day the owner decided in a [comment on #202](https://github.com/vtakaj/kotonoha/issues/202#issuecomment-8105520154) that the cloud holds both, A, serving phrase sets, and B, syncing the user's data, and that the method (static JSON, Supabase or another), the shape of accounts, privacy, deletion and costs are decided on #202; and in a [comment on #392](https://github.com/vtakaj/kotonoha/issues/392#issuecomment-8105518190) that the backup is the cloud, not a file written out: one's own phrases, the practice records and the settings are synced, and registering an account, the changes to the privacy policy and the store declarations, deleting an account and the costs are looked at together with #202.

Not decided yet (the owner left the first five to #202 and #392; the last is open in the store listing; nothing here decides them):

- The method: static JSON, Supabase or another service ([decision 002](decisions/002-cloud-and-costs.md) was written before this)
- Accounts: whether one is needed for syncing, and its shape (R-10)
- Privacy: the changes to the [privacy policy](privacy-policy.md) and the [store declarations](store-privacy.md), which say today that nothing leaves the device
- Deletion: deleting an account and its data
- Costs: what is paid for, and the limits
- Free or paid: the price of the app (open in the [store listing](store-listing.md#not-decided-yet)) and of the sets (R-21)

### The opening and the longer sentence (2026-12-30)

On the opening and the longer sentence (issue #806, 2026-12-30). After a review, the owner decided this change. It is not a new feature but a written design rule: no new R number is added, and two points are added to the principles of practice above:

- The opening is not a preamble or a filler but the core of subject and verb (an SV chunk). Step 1 is about saying a short core aloud
- Practice that makes a sentence longer is not adding on by oneself, but the finished sentence of a short core with one chunk added after it, practised between steps
- The delayed display (#43) splits into two blocks by default: the core SVO and the chunk added after it. **Superseded on 2026-12-30** (#836): the delayed display splits by the chunks of each sentence. Current source: [chunks as the unit of saying, and own phrases retired](#chunks-as-the-unit-of-saying-and-own-phrases-retired-2026-12-30)

Making content takes more work: each core needs its matching extension.

### Chunks as the unit of saying, and own phrases retired (2026-12-30)

On chunks and on one's own phrases (issues [#836](https://github.com/vtakaj/kotonoha/issues/836) and [#837](https://github.com/vtakaj/kotonoha/issues/837), 2026-12-30). The owner filed both issues and decided these changes.

Chunks (#836). A chunk is defined again: not a split for showing the answer, but the unit in which English is said and recalled aloud. Two points are added to the principles of practice above, and the last sentence of the second point of #806 (the two blocks) is superseded in part; the other rules of #806, the opening as a short SV core and the longer sentence as a finished sentence between steps, still hold. R-16 is changed.

- Every sentence of the patterns (`CHUNK_SET`, 74 sentences) has its chunks, `chunks: string[]`, next to `native` and `target`
- The first chunk is an opening the learner can say. A short sentence is split too when practising its opening matters
- Chunks are not cut mechanically at grammatical boundaries; they follow the units of meaning of spoken English, not the Japanese word order
- The chunks joined are the same as `target`, and a test keeps it so
- The answer shows chunk by chunk and ends as the whole sentence, which reads as one. There is no hint button. The marks stay 言えた／言えなかった, not あってた／まちがってた
- No modes by a hint button or a time limit are made for now
- The relation to the core and chunk of the extensions ([spec 202](../specs/202-extensions.md)) is to be sorted out; this decision does not say how

Today 14 of the 74 sentences have a `core` ([spec 200](../specs/200-two-blocks.md)) and the other 60 show whole in one block, so a sentence such as How was your business trip?, whose opening How was your is worth practising, shows all at once.

One's own phrases (#837). The feature that lets the learner make and edit phrases of their own is removed. The phrase sets the operator provides stay, with choosing them, turning them on and off and practising them, and so do the practice records, the calendar and the spaced repetition (R-26). The reasons given: typing Japanese and English by hand is a burden and is likely to be little used; one's own phrases have no chunks and do not fit the practice of #836; the core of the app has become the content of scenes × steps that the operator designs. R-1, R-5 and R-34 are withdrawn and R-20 is changed (the sets of one's own of spec 049 go). Correcting and removing a phrase (spec 018) and the paste screen, under [what is not the owner's](#what-is-not-the-owners), go with them. What is built stays in the app until a spec removes it. R-9 and R-15 (2.0, not started) also speak of a learner putting phrases into a collection; #837 does not speak of them, and they are left as they are.

Not decided yet (open in the issues; nothing here decides them):

- The interval between chunks in the display (#836)
- How the chunks are set apart, by colour or by spacing (#836)
- How a sentence without chunks is shown, such as one's own phrase (#836)
- What happens to the phrases of one's own already on a device when the change ships (#837). The comment on #392 names one's own phrases among what the cloud syncs ([the cloud in 1.0](#the-cloud-in-10-2026-12-27))
- Whether a one-tap save of a sentence being practised is looked at later, as a feature of its own (#837)

## Requirements

"Version" says where a requirement belongs: 1.0 by the owner's decision (issue #54); 2.0 is the assistant's proposal for everything that needs users or a backend. On 2026-12-27 the owner put the cloud into 1.0 ([the cloud in 1.0](#the-cloud-in-10-2026-12-27)): R-24 moves to 1.0, and whether R-10 is needed for it is open. The decision does not speak of the other requirements of 2.0.

| ID | Requirement (from the statement) | Version | Status |
|---|---|---|---|
| R-1 | ~~I register the phrases I want to remember~~ | — | Withdrawn by the owner on 2026-12-30 (#837): the learner does not make or edit phrases of their own; the phrase sets of the app stay ([own phrases retired](#chunks-as-the-unit-of-saying-and-own-phrases-retired-2026-12-30)). It was done: one pair at a time ([spec 001](../specs/001-register-and-list.md), [009](../specs/009-home-and-register.md)), many at once ([012](../specs/012-paste-in-any-shape.md)); it stays in the app until a spec removes it |
| R-2 | The native language is shown, and after some seconds the language being learned is shown. If I can say it before that, it is OK | 1.0 | Done ([spec 002](../specs/002-practice-timed-reveal.md), [006](../specs/006-practice-flow.md), [010](../specs/010-practice-ten.md)) |
| R-3 | The record is saved | 1.0 | Done: could say it or not, per practice ([spec 003](../specs/003-record-attempts.md), [005](../specs/005-save-result-feedback.md)), with the time of each card ([107](../specs/107-study-time.md)). The record orders the practice (R-26) and is shown as the study time and the phrases practised, and in the calendar (R-31). The leaf that turned with it ([007](../specs/007-leaf-states.md)) is no longer shown (R-30) |
| R-4 | I share a phrase collection | 2.0 | Not started |
| R-5 | ~~After a ChatGPT live chat, I register today's phrase collection in the app~~ | — | Withdrawn by the owner on 2026-12-30 (#837), with one's own phrases ([own phrases retired](#chunks-as-the-unit-of-saying-and-own-phrases-retired-2026-12-30)). It was done by pasting the text of the chat ([spec 012](../specs/012-paste-in-any-shape.md)). The phrases go into 自分のフレーズ, or into a phrase set of one's own when they are added from it ([spec 049](../specs/049-own-phrase-sets.md)); it stays in the app until a spec removes it |
| R-6 | I look at other people's phrase collections and like single phrases | 2.0 | Not started |
| R-7 | Hot phrases are shown | 2.0 | Not started |
| R-8 | Standard phrases are shown | 2.0 | Not started |
| R-9 | I make my own phrase collection from the phrases I liked | 2.0 | Not started |
| R-10 | Users register (user accounts: sign-in and sign-up) | 2.0; open since 2026-12-27 (#202) | Not started. Whether syncing in 1.0 needs an account, and its shape, is decided on #202 |
| R-11 | The app is a native app for Android and iPhone | 1.0 | Partly met. The app is built with Expo ([decision 001](decisions/001-native-app-with-expo.md), [spec 004](../specs/004-rebuild-on-expo.md)). The release workflow uploads each build to TestFlight and to the internal testing track of Google Play ([spec 053](../specs/053-release-from-ci.md), [release-ios](release-ios.md), [release-android](release-android.md)). The owner uses it on an iPhone ([spec 046](../specs/046-ios-english-voice.md)) and installed it from Google Play on an Android phone (#63, 2026-12-16). Not yet released in the App Store or on Google Play (see [Version 1.0](#version-10)) |
| R-12 | A PWA is not acceptable | 1.0 | Met: there is no web app any more ([spec 004](../specs/004-rebuild-on-expo.md)) |
| R-13 | ~~AI features: explanations of example sentences~~ | — | Withdrawn by the owner: reading explanations leads to looking up grammar, and the time for output is gone |
| R-14 | Text-to-speech. The operating system's own feature is enough | 1.0 | Done: 「聞く」 reads the answer aloud when pressed ([spec 019](../specs/019-read-aloud.md)), in an English voice, also on the owner's iPhone ([036](../specs/036-english-voice.md), [046](../specs/046-ios-english-voice.md), [decision 005](decisions/005-read-aloud.md)). Speech-to-text was part of this and was withdrawn by the owner |
| R-15 | I ask the AI "what do you say in a situation like this?" and register the answer in a phrase collection as it is | 2.0 | Not started |
| R-16 | The answer can appear a piece at a time, each piece a little later, as hints. The pieces are the chunks of the sentence, and the answer ends as the whole sentence (#836) | 1.0 | Changed on 2026-12-30 (#836): the pieces are chunks. Done a word at a time ([spec 014](../specs/014-answer-word-by-word.md)); for the chunk set, in two blocks, core and chunk, for 14 of its 74 sentences and in one block for the other 60 ([spec 200](../specs/200-two-blocks.md)). By sense group was not built and the owner left open which is better; #836 decides on chunks, which are not built |
| R-17 | ~~I practise the pattern a phrase is built on: say it about three times, compose the original sentence, compose three more with the 「〜」 changed~~ | — | The owner changed how a pattern is practised; replaced by R-22 (2026-12-16). It was built for ten patterns that ship with the app ([spec 015](../specs/015-chunk-practice.md)) |
| R-18 | The look follows the [Hitokotome Design System v2 (Calm Professional)](design/design-system.md) (#847), which overrides v1.0 (#769, [decision 012](decisions/012-design-system.md)): a white ground and business blue, colour tokens for light and dark, the typefaces Noto Sans JP and Inter, its components, and its rules for photos and contrast. Components take colours from the tokens and write no colour codes. The leaf motif is retired (the icon, the launch screen, the celebration, the decoration of home); a speech mark is the first candidate for the mark | 1.0 | In progress (#847). Changed on 2026-12-30 (#847). Changed on 2026-12-28 (#769, decision 012). Still holds from v1.0: the structure of the tokens of colour, spacing and radius, and type ([spec 188](../specs/188-colour-tokens.md), [189](../specs/189-spacing-and-radius-tokens.md), [190](../specs/190-typography-tokens.md)) and the components Button, Progress and Phrase Card ([192](../specs/192-button.md), [194](../specs/194-progress-bar.md), [195](../specs/195-phrase-card.md)); their colours are to be redone for v2. The Secondary Text of [spec 191](../specs/191-secondary-text.md) (`#7D887F`) is set aside by v2. Not yet: the colours of v2 in light and dark, dark mode (R-38), the new mark, icon and launch screen, the end of practice, the Scene Card, home and the other screens; until then the rest of what can be pressed keeps the black border (spec 192). Before: a warm off-white ground with a deep green accent and the black 2 pt border on primary buttons, a restrained gold as a mark, the system typeface (2026-12-23, [decision 011](decisions/011-redesign-practice-first.md); colours 2026-12-26, #608, [spec 148](../specs/148-warm-colours.md)). The first look (rounded shapes, stickers) was [spec 013](../specs/013-new-look.md) |
| R-19 | A default phrase collection is ready in the app | 1.0 (proposal) | Done: a new install has the default set of 30 phrases ([spec 032](../specs/032-default-phrases.md)) |
| R-20 | Extra phrase sets are ready, and I add any of them when I like | After 1.0 (proposal) | Done: the sets of the app are on the phrase sets screen ([spec 041](../specs/041-phrase-sets-screen.md); more in [094](../specs/094-more-sets.md), [096](../specs/096-health-set.md), [145](../specs/145-seven-more-sets.md)), and each is turned on and off there ([047](../specs/047-phrase-set-on-off.md)); a learner also makes sets of their own ([049](../specs/049-own-phrase-sets.md)). The sets are data inside the app; serving them from the cloud is in 1.0 since 2026-12-27 (#202) and is not built. Changed on 2026-12-30 (#837): the sets a learner makes (spec 049) taken out; they stay in the app until a spec removes them |
| R-21 | Some phrase sets are paid; only the operator sells them (#202) | Later (proposal) | Not started |
| R-22 | Pattern practice: first the pattern is shown, then I practise two phrases that use it | 1.0 (proposal) | Done ([spec 035](../specs/035-pattern-practice.md)). Today it opens the ladder of today's pattern: the pattern card, then its two sentences ([124](../specs/124-press-starts-from-pattern.md), [decision 011](decisions/011-redesign-practice-first.md)), and 基本のひとこと of a scene (R-37) |
| R-23 | Chunk sets ship with the app, so I practise patterns without registering them myself | 1.0 (proposal) | Done: the chunk set 型で言う, 37 patterns with two phrases each ([spec 034](../specs/034-chunk-set.md), [045](../specs/045-more-chunks.md), [157](../specs/157-question-forms.md)) |
| R-24 | My learning progress is kept in the cloud | 1.0 (the owner, 2026-12-27, #54, #392) | Not started. How is undecided (#202) |
| R-25 | Phrases that are shared or sold go through a compliance check | 2.0 (proposal) | Not started |
| R-26 | A phrase said comes again at longer intervals (3 → 7 → 14 → 30 days), and a phrase missed comes again sooner. This record only orders the practice and is not shown as a state (#345, #385) | 1.0 (proposal) | Done ([spec 083](../specs/083-spaced-said.md), PR #353) |
| R-27 | Slot substitution: say a chunk with one slot changed at a time (subject, object, tense, 疑問形 (a question) and so on), as part of the main practice (#350, #657) | After 1.0 (proposal) | Done in part: 替えて言う, three swaps a pattern (subject, tense, the 〜 part; in 20 patterns one is 疑問形), is a step of the ladder and of 表現を広げる ([spec 126](../specs/126-swap-data.md), [128](../specs/128-swap-step.md), [137](../specs/137-swaps-keep-pattern.md), [157](../specs/157-question-forms.md)). The object is not a slot of its own. Changed on 2026-12-27 (#657, [spec 157](../specs/157-question-forms.md)) |
| R-28 | The Japanese prompt fades out: practice answering a conversation and describing a situation in English only (#349) | After 1.0 (proposal) | Done in part: 続きを言う (an English opening, [spec 099](../specs/099-continue-it.md)) and 質問に答える (an English question, [101](../specs/101-scene-say.md), [164](../specs/164-answer-scene-in-japanese.md)) are practice in English only. The Japanese prompt of the usual practice does not fade out |
| R-29 | Keep the research summary as a reference the requirements can point to (#351) | — | Done: [docs/research](research/2026-12-20-speaking-automatization.md) (PR #352) |
| R-30 | The states 「言えた／もうちょい／まだ」 and the colours of the leaf are not shown, and the leaf is not the logo any more: the leaf motif is retired (#847). 「言えた／言えなかった」 during practice stays, as the judgement of the moment. There is no 「復習する」 entry (#385) | 1.0 | Changed on 2026-12-30 (#847): the leaf no longer stays as the logo; the logo without the leaf is not yet made (R-18). Done ([spec 104](../specs/104-no-leaf-states.md), [112](../specs/112-calendar-no-said.md), [130](../specs/130-home-shape.md)) |
| R-31 | The sheet and the records show the study time and the number of phrases practised (each counted once) in the last 7 days. The calendar sums by day, month and year. Study time is the time from showing a card to the answer, summed card by card and cut at 60 seconds a card; the calendar makes clear that earlier practice has no time. On home, この7日間の成長 also shows a circle for each of the last 7 days, filled for a day practised and today ringed, over the totals that stay, and 「今週○日」 beside its title: the days practised from Monday, not shown at 0. 続けて ○日 on the calendar stays (#385, #608, #730) | 1.0 | Done ([spec 107](../specs/107-study-time.md), [113](../specs/113-fewer-words.md), [147](../specs/147-week-grows.md), [183](../specs/183-week-circles.md)). Changed on 2026-12-28 (#730, [spec 183](../specs/183-week-circles.md)): the bars of spec 147 became the circles |
| R-32 | After 「言えなかった」, practice does not stay on the phrase: it goes on to the next one at once, with no screen to say it once more. A missed phrase comes back at the end of the round (at most 3 showings; a swap comes back with 「もとの文」). In first-words mode the whole answer shows for 1.5 s first, as after 「言えた」. 「聞く」 reads only when pressed. Right after 「言えなかった」, one short line of encouragement, chosen at random and never the same twice in a row, shows on the next card (or the end screen) until the next mark; it adds no tap and no wait, and there is no red cross, sound or score (#549, #389, #337, #610, [decision 005](decisions/005-read-aloud.md)). In practice, pressing 「言えた」 gives a light haptic tap; 「言えなかった」 and 「答えを見る」 give none (#608) | 1.0 | Done ([spec 133](../specs/133-missed-goes-on.md), [149](../specs/149-haptics-and-milestones.md), [150](../specs/150-encouragement-after-missed.md); before them [103](../specs/103-say-again.md), [131](../specs/131-missed-step-return.md)). Changed on 2026-12-26 (#608, [spec 149](../specs/149-haptics-and-milestones.md)) |
| R-33 | A daily amount (phrases that are due, up to 20, and up to 5 new phrases); the end screen shows when it is done; the top of the practice shows which of its sentences is in front (「N / 10」), not today's amount (#669); and 「もう少し練習する」 goes on after it (#391). A practice that finishes today's amount gives the success haptic as the end screen comes. Only the milestones (the first time today's amount is done, counted on the first day of practice only; 100 phrases in all; 5 days this week) add a short mark and one line to the end screen. The 100 phrases and the 5 days show even when today's amount is not done, with the same success haptic. The end of practice is restrained, about a check mark and a short message, with no character (#847). The praise mark on the card of home when today's amount is done (the leaf of [spec 169](../specs/169-draw-the-praise-mark.md), #698, #709) goes with the leaf motif; what takes its place is decided in implementation specs. There is no sound effect. The app has no switch for haptics; the OS setting decides (#608) | 1.0 | Changed on 2026-12-30 (#847): the leaf character at the end ([spec 171](../specs/171-leaf-character-at-the-end.md), #717) and the leaf of the praise mark are retired; the check mark and short message are not yet built. Done ([spec 108](../specs/108-today-amount.md), [125](../specs/125-today-count-and-more.md), [149](../specs/149-haptics-and-milestones.md), [159](../specs/159-today-amount-at-start.md), [161](../specs/161-practice-count-of-ten.md), [167](../specs/167-celebrate-the-end.md), [169](../specs/169-draw-the-praise-mark.md), [171](../specs/171-leaf-character-at-the-end.md)). Changed on 2026-12-26 (#608, [spec 149](../specs/149-haptics-and-milestones.md)). Changed on 2026-12-27 (#669, [spec 161](../specs/161-practice-count-of-ten.md)). Changed on 2026-12-27 (#698, [spec 167](../specs/167-celebrate-the-end.md)). Changed on 2026-12-27 (#709, [spec 169](../specs/169-draw-the-praise-mark.md)). Changed on 2026-12-27 (#717, [spec 171](../specs/171-leaf-character-at-the-end.md)) |
| R-34 | ~~An English sentence is added to 「自分のフレーズ」 with one tap from the share menu of another app. The Japanese is left empty and both can be edited later. The same sentence is not added twice (#390)~~ | — | Withdrawn by the owner on 2026-12-30 (#837), with one's own phrases ([own phrases retired](#chunks-as-the-unit-of-saying-and-own-phrases-retired-2026-12-30)). It was done ([spec 110](../specs/110-share-phrase.md), [115](../specs/115-share-message-timing.md), [121](../specs/121-no-close-button.md)); it stays in the app until a spec removes it |
| R-35 | Once a day, a notification that is the English chunk itself. The time is chosen in settings, 8 a.m. by default; no notification on a day already practised; tapping it starts practice of that chunk (#294) | 1.0 | Done ([spec 105](../specs/105-daily-notice.md), [109](../specs/109-notice-tests.md), [124](../specs/124-press-starts-from-pattern.md), [142](../specs/142-settings-large-text.md)) |
| R-36 | A first use is told by practising, with no screen that only explains and no tour. A new install gets two lines over the first question of its first practice, one bubble over 「言えた／言えなかった」 once the answer shows, and one line at the first press of each of the four buttons on the screen of a scene that were tiles on home before (型をえらぶ, 質問に答える, 続きを言う, 3秒で言える？; #730). Each can be closed and comes once. Someone who already has practice records gets none (#631). While the two lines over the first question or the line of 3秒で言える？ show, the timer of the answer and the 3 seconds are held, and start when the note is closed (in practice 「答えを見る」 also shows the answer at once); no other note holds anything (#667) | 1.0 | Done ([spec 153](../specs/153-first-run-onboarding.md), [162](../specs/162-first-note-holds-timer.md), [186](../specs/186-tiles-leave-home.md)). Changed on 2026-12-27 (#667, [spec 162](../specs/162-first-note-holds-timer.md)). Changed on 2026-12-28 (#730, [spec 186](../specs/186-tiles-leave-home.md)) |
| R-37 | Home and practice follow scenes × steps (#730). Home is, from the top: a quiet line of the day that follows yesterday (おかえりなさい after a break, encouragement after a day with at least half of the tries missed, small praise with the days of a run; no greeting of the hour, no exclamation mark); the card of 今日の練習 with 今日のN問, the minutes, 今週は N日, the chosen scene and today's step, an example and a full-width 「練習を始める」 with no microphone; the row of the last sentence said (今日言えた, 昨日言えた and so on), when there is one; 練習する場面, a card for each scene; and この7日間. Home may be longer than one screen and scrolls (the owner, #730). Each scene (仕事 and 日常生活 for now) has the four steps 基本のひとこと (型をえらぶ), 表現を広げる (替えて言う), 会話で使う (続きを言う, 質問に答える) and 実践 (3秒で言える？), all open from the start; their progress is recorded and never locks a step. Until the learner chooses, the scene with the most patterns not yet said is the chosen one; a press on a scene card chooses the scene, which is kept, and opens its screen with the four steps and their progress; a step starts its practice over the patterns of the scene. 今日の練習 follows the chosen scene: today's pattern (on the card, in 「練習を始める」 and in the notification of R-35) is one of the scene's while any of them is on, and the practice counts for the first of 基本のひとこと, 表現を広げる and 会話で使う not yet practised in the scene. The four practices that were tiles on home are reached only from the screen of a scene. The look of home (scene cards with small photos, which are AI-generated images; no leaf decoration; the heading stays the line of the day) follows the design system v2 of R-18 (#847); #847 does not speak of the hero photo | 1.0 (proposal) | Changed on 2026-12-30 (#847): the look follows v2; not yet built. Changed on 2026-12-28 (#769): "drawn with no photo" taken out. Done for the two scenes ([spec 173](../specs/173-line-of-the-day.md), [175](../specs/175-scene-step-data.md), [176](../specs/176-chosen-scene-kept.md), [177](../specs/177-step-progress-recorded.md), [178](../specs/178-today-follows-the-scene.md), [179](../specs/179-today-practice-card.md), [180](../specs/180-home-scene-cards.md), [181](../specs/181-scene-screen.md), [185](../specs/185-follow-ups-178-180.md), [186](../specs/186-tiles-leave-home.md)) |
| R-38 | Dark mode and the theme setting (#847). Settings offer システム設定に合わせる (follow the system), ライトモード (light) and ダークモード (dark); the system is the default (`useColorScheme`). The status bar, the safe area, modals, bottom sheets, toasts, forms and the background while the keyboard shows follow the theme. The colours come from the light and dark tokens of the [design system v2](design/design-system.md) (R-18) | 1.0 (proposal) | Not started. Added on 2026-12-30 (#847) |

## Version 1.0

The owner's decision is in the statement above. Issue #54 and the milestone "1.0" track it. Each point below is taken from the repository, the specs and the closed issues.

Done:

- The app icon and the launch screen (#57; [spec 023](../specs/023-icon-and-launch.md), redrawn in [031](../specs/031-light-icon-and-launch.md) and [156](../specs/156-icon-and-launch-deep-green.md)). **Superseded in part on 2026-12-30** (#847): the icon and the launch screen are made again with the new mark (R-18)
- Android: built and run, and what differed fixed (#59, [spec 025](../specs/025-android-back.md)); signed for Google Play ([spec 028](../specs/028-android-release-signing.md))
- The Dependabot alerts (#60, [spec 022](../specs/022-dependency-alerts.md)); later advisories have their own specs (for example [193](../specs/193-domutils-advisories.md))
- Each build goes to TestFlight and to the internal testing track of Google Play from the release workflow ([spec 053](../specs/053-release-from-ci.md), [054](../specs/054-release-runner.md), [055](../specs/055-release-followups.md); [release-ios](release-ios.md), [release-android](release-android.md)). The uploads show that the Apple Developer Program and the Google Play developer account, which only the owner could open, are in place
- The privacy policy, the support page and the answers for the store declarations ([privacy policy](privacy-policy.md), [support](support.md), [store declarations](store-privacy.md)); the text of the store listing as a draft ([store listing](store-listing.md), [spec 120](../specs/120-store-listing.md))
- The small points the verifier left on tests (#91, [spec 021](../specs/021-test-follow-ups.md))
- The default phrase collection (R-19), the new flow of pattern practice and the first chunk set (R-22, R-23)

Left before 1.0:

- The design system v2 (R-18, R-38, #847), in progress. It overrides v1.0 (#769)
- The store listing: the screenshots and the feature graphic (#501), and the store name and the price, which are open in [the store listing](store-listing.md#not-decided-yet). The listing and the screenshots are replaced together once the screens of the design system v2 are made (the owner, #849)
- On Google Play, the closed test that comes before production (the comment of 2026-12-16 on #63)
- The review and the release in both stores. Nothing in the repository shows that either has started (unconfirmed)
- The cloud of 2026-12-27: serving phrase sets and syncing the user's data (R-24). Its open questions are listed under [the cloud in 1.0](#the-cloud-in-10-2026-12-27)

## What is not the owner's

These were added while planning and building. They are the assistant's proposals, in use, and none of them was stated by the owner as a requirement. The owner approved each by merging its spec.

- **What goes into 2.0.** The owner decided what 1.0 is. Putting R-4, R-6 to R-10 and R-15 into a "2.0", together with seasonal palettes and choosing the language pair, is a proposal (the number of seconds became a setting in 1.0, [spec 040](../specs/040-settings-answer-delay.md)). It replaces the three stages this document used before. On 2026-12-27 the owner moved the cloud into 1.0 (R-24; R-10 open), see [the cloud in 1.0](#the-cloud-in-10-2026-12-27)
- **Correcting and removing a phrase** ([spec 018](../specs/018-edit-and-delete.md)). Removing a phrase removes its results. **Superseded on 2026-12-30** ([#837](https://github.com/vtakaj/kotonoha/issues/837)): it goes with one's own phrases (R-1). Current source: [chunks as the unit of saying, and own phrases retired](#chunks-as-the-unit-of-saying-and-own-phrases-retired-2026-12-30). The rest is kept as the record
- **Writing all phrases out as text** ([spec 020](../specs/020-export-phrases.md)), so that a lost phone does not lose everything. The paste screen reads the text back (**superseded in part on 2026-12-30**, [#837](https://github.com/vtakaj/kotonoha/issues/837): the paste screen goes with R-1 and R-5; current source: [own phrases retired](#chunks-as-the-unit-of-saying-and-own-phrases-retired-2026-12-30)). The results are not written out. 「書き出す」 left the app in [spec 051](../specs/051-home-dashboard.md) (#200, [decision 008](decisions/008-home-dashboard-and-phrase-sets.md)); `exportText.ts` stays, unused
- **A practice is ten phrases**, the ones that need it most ([spec 010](../specs/010-practice-ten.md)); a phrase that could not be said comes back in the same practice ([spec 006](../specs/006-practice-flow.md))
- **The leaf.** A phrase was shown as a leaf with three states that follow the saved results ([spec 007](../specs/007-leaf-states.md)). On 2026-12-22 the owner decided to stop showing it this way (R-30); the leaf stays only as the logo. **Superseded in part on 2026-12-30** (#847): the leaf no longer stays as the logo; the leaf motif is retired (R-18)
- **Phrase sets (R-19 to R-21).** The owner asked for the sets; the versions are proposals: the default collection in 1.0 so that a new user does not start from an empty list; extra sets after 1.0; paid sets later, because they need in-app purchases and the owner's agreements with Apple and Google. Proposed shape: each set is data inside the app (no server, the premise of 1.0 then; since 2026-12-27 the sets are to be served from the cloud, how is undecided, #202), adding a set copies its phrases into my phrases and marks where they came from, so that a set can be removed again and is not added twice; a paid set is unlocked by a one-time purchase with "restore purchases" (not built; free or paid is undecided). The phrases in the sets are written for this app, not copied from books or sites
- **Chunk sets (R-22, R-23).** The owner asked for the practice and the sets; the versions are proposals. Proposed shape: like phrase sets (R-19 to R-21), the sets are data inside the app. A pattern has the pattern, a gloss, and two phrases that use it (a Japanese and an English sentence each). Adding a set copies its phrases into the user's phrases and records which pattern each came from; the copied phrases also come up in ordinary phrase practice. Because a pattern is no longer found from the first words of a phrase, patterns whose 「〜」 is in the middle can be included. Records stay per phrase; the leaves are no longer shown (R-30), and the progress of each step of a scene is recorded on its own ([spec 177](../specs/177-step-progress-recorded.md)). In the answer the words of the pattern stand out. Pattern practice starts from 基本のひとこと on the screen of a scene, opened from its card on home (R-37). The first set had today's ten patterns (two of the three examples of each) and the ten patterns used most often in the owner's English chunk notebook ([spec 034](../specs/034-chunk-set.md)); it has grown to 37 patterns ([045](../specs/045-more-chunks.md), [157](../specs/157-question-forms.md)). Its example sentences name companies and projects, so the phrases of the set are written for this app as general sentences
- **Accounts, sync, sharing and selling (R-10, R-24, R-4, R-21, R-25).** The owner chose the order (#202): first R-10 and R-24, then free sharing (R-4), then selling (R-21). The rest is the assistant's proposal. Because store review requires it, an account can be deleted inside the app, and if Google sign-in is offered, Sign in with Apple is offered too ([App Store Review Guidelines](https://developer.apple.com/app-store/review/guidelines/) 5.1.1(v), 4.8). Sharing comes with a way to keep objectionable posts out, reporting, blocking and published contact details (1.2). The check has three layers: an automatic check before publishing (a word list and AI), a person looks at every collection before it is sold, and reports and takedowns after publishing. When sharing, the user agrees that the phrases are their own. Paid sets are sold through in-app purchase (3.1.1). Where the data lives (Cloudflare or Supabase) is compared and decided in #202, and [decision 002](decisions/002-cloud-and-costs.md) is changed then. Since 2026-12-27 syncing (R-24) and serving the sets are in 1.0 ([the cloud in 1.0](#the-cloud-in-10-2026-12-27)). The same rules on Google Play are not checked yet
- **Details fixed in specs**: 7 seconds by default (3, 5, 7 or 9) until the answer starts to appear; 0.24 seconds between its words; the language pair fixed to Japanese and English; newest first in the list; the ten patterns and their sentences (R-17)
- **"An API for registering from ChatGPT"** was once planned in `CLAUDE.md`. The statement says what the owner wants to do (R-5), not how; pasting was built. **Superseded on 2026-12-30** ([#837](https://github.com/vtakaj/kotonoha/issues/837)): R-5 is withdrawn. Current source: [chunks as the unit of saying, and own phrases retired](#chunks-as-the-unit-of-saying-and-own-phrases-retired-2026-12-30)

## Gaps between the statement and the app today

- **Nothing in the app involves another person.** The second purpose (study companions) and R-4, R-6 to R-10 need users, and users need the cloud ([decision 002](decisions/002-cloud-and-costs.md)). All of it was outside 1.0 by the owner's decision. The decision of 2026-12-27 puts the cloud (serving phrase sets and syncing the user's data) into 1.0 and does not speak of sharing, likes or study companions
- **No requirement says how study companions are found or seen.** R-4 and R-6 to R-9 (sharing, likes, hot, standards) are the requirements closest to the second purpose. Whether they are enough is the owner's call
- **A phrase collection is only inside the app.** The statement speaks of collections (R-4, R-5, R-6, R-9). The app has phrase sets: the app's own and those a learner makes ([spec 041](../specs/041-phrase-sets-screen.md), [049](../specs/049-own-phrase-sets.md), [decision 008](decisions/008-home-dashboard-and-phrase-sets.md)). Nothing decides yet what a collection shared with other people is (R-4). **Superseded in part on 2026-12-30** ([#837](https://github.com/vtakaj/kotonoha/issues/837)): the sets a learner makes no longer hold. Current source: [chunks as the unit of saying, and own phrases retired](#chunks-as-the-unit-of-saying-and-own-phrases-retired-2026-12-30)
- **R-8 (standard phrases) and R-19 may overlap.** R-8 comes from the part of the statement about other people's collections; R-19 is a collection that ships with the app. Whether the default collection meets R-8 is the owner's call
- **There is no AI (R-15).** Which AI service and what is sent to it are not decided. When money is spent, and on what, is in [decision 002](decisions/002-cloud-and-costs.md)
- **The data is on one device only.** The copy as text (spec 020) left the app in spec 051. Keeping learning progress in the cloud is R-24, in 1.0 since 2026-12-27
- **In no requirement, and not built**: choosing the language pair, registering patterns oneself (the owner left it for later). Whether these are wanted is the owner's call. Built without a requirement of their own: changing the number of seconds ([spec 040](../specs/040-settings-answer-delay.md)), and choosing what to practise by turning sets on and off ([047](../specs/047-phrase-set-on-off.md)), by a pattern of 型をえらぶ ([163](../specs/163-pick-a-pattern.md)) and by a scene (R-37)
- **The end-to-end flows do not run by themselves.** They are off the gate since pull request #82 and run by hand (`npm run e2e:ios`); the points to look at when they run again are in #86

## How this document changes

Only through a pull request that the owner merges. A new requirement gets the next ID; IDs are not reused, and a withdrawn requirement stays in the table with its reason. A work item names the requirement it serves. A statement, a requirement or a decision that no longer holds is not deleted: a note **Superseded on (date)** or **Superseded in part on (date)**, with its source, says what no longer holds and gives the current source, and the rest is kept as the record.
