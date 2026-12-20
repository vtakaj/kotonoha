English | [日本語](010-app-name-hitokotome.ja.md)

# ADR: Rename the app from KOTONOHA to Hitokotome

- Date: 2026-12-17
- Status: decided
- Related: #160 (rename the app), #176 (focus on first-words chunks and keep adding phrases)

## Context

Several language apps already had the same or a similar name as KOTONOHA:

- ことのは Kotonoha (JLPT Japanese words)
- Kotonoha 言の葉 (JLPT study and a reading app)
- cotonoha (advice on worries)
- kotonoha - 縦書き短歌 (a tanka social app)
- ことのは便り (English name Kotonoha, a quotes app)

The app would be buried in store searches, so the name was changed before the closed-test call, the store listing and the icon were made.

Talking it over also put the core of the app into words:

- get useful chunks
- say the first word or chunk quickly (the main reason one cannot speak)
- share one's phrases, and add shared phrases to one's own list

So the app is not about learning English in general but about how fast the first words come out. The name should say that.

The criteria for the name:

- easy to say in English too
- cheering and praising, not pushy
- no app or service with the same or a similar name

## Candidates and why they were dropped

Everyone thinks alike: almost every direct candidate was taken.

| Candidate | Result | Reason |
|---|---|---|
| detekuru | dropped | the creator-matching service DETEKURU exists |
| イエル | dropped | the name of a shadowing service of ニコハチ英語 |
| ハナセル | dropped | an English conversation app in development, and a speech-rehabilitation service of the same name |
| パットデル | dropped | the coaching service PATDEL (instant composition × pronunciation) exists, in a close direction |
| ゆーてみ | dropped | youtemi / Yutemi, read almost the same, exist; it also felt pushy (「言ってみ！」, "say it!") |
| ComesOut | dropped | no app of the same name, but a little hard to say in English (s + out) |
| ComeOut | dropped | the LGBTQ community app ComeOut exists, and the meaning leans that way |
| Ieta (言えた, "I said it") | dropped | the instant-composition app IETA exists, in a close direction |
| Well Said / SaidIt / NailedIt / Dekita | dropped | each has an app or service already |
| Kickoff | dropped | many of the same name in sports and social apps |
| FirstChunk / ChunkStart | kept | no app of the same name found; carries the core, but a little stiff |
| シャベレル | kept | no app of the same name found; clear to Japanese speakers, a little long in English |
| ヒトコトメ (Hitokotome) | chosen | no app of the same name found; it is 「一言目」, "the first words", itself |

## Decision

The new name of the app is **Hitokotome (ヒトコトメ)**.

- It is 「一言目」 itself, so it says the core: getting the first words out quickly
- It is not pushy like 「言ってみ！」 and can be cheering
- For English speakers a subtitle helps, for example "Hitokotome — Say your first phrase fast"
- The leaf (🍀) count of phrases said stays for now, as a trace of 言の葉

## Consequences and next steps

- Change the display name in Play Console and App Store Connect (the package name and the bundle ID stay)
- Change the display name and the icon in the app
- Replace the name in the call for testers
- The GitHub repository name can wait (it redirects)
- Keep adding first-words chunks (#176), and make them easy to find with scene lists and tags (#178)

## Note

The name check was done with web searches; it does not guarantee store registration or trademarks. Check again when registering.
