---
id: 046
title: Listen on iPhone does not pick a novelty voice
status: done             # draft / approved / done (only a human can set approved)
work_item: work-items/046-ios-english-voice.md
irreversible: []
issues: []
human_check: [none before the merge, which approves the code only; after it, the owner hears a natural English voice from 「聞く」 on their iPhone in the TestFlight build of the build-number pull request and says so there]
---

## Purpose

On the owner's iPhone, 「聞く」 reads the English phrase in an ordinary English voice, not in one of the iOS novelty voices (Bubbles, Whisper, Zarvox and so on) or the old Eloquence voices.

## Scope

- In scope: `src/speech.ts` and its tests in `src/speech.test.ts`; `docs/decisions/005-read-aloud.md` and its `.ja.md` (change 3)
- Out of scope: the silent switch (the owner decided on 2026-12-18 that 「聞く」 stays silent when the iPhone is on silent; no audio session setting); a voice setting or picker; other languages than English; the voice choice on Android beyond what follows from change 1; the E2E flows; a new dependency

## The changes

1. **Voices that are left out.** When `speak` chooses an English voice, a voice whose `identifier` contains `com.apple.speech.synthesis.voice.` (the iOS novelty voices) or `com.apple.eloquence.` (the Eloquence voices) is not a candidate. The rest of the choice stays as in spec 036: an `en-US` voice, `Enhanced` first; else another English voice; else no `voice` key
2. **Only left-out voices.** When every English voice on the device is left out, `speak` passes `language: 'en-US'` and no `voice` key, and nothing is kept, as for an empty list
3. **Decision 005.** Item 4 of the decision gains one sentence: novelty and Eloquence voices are never chosen (spec 046). Under "Not confirmed", the line on the silent switch is removed, and the decision gains item 5: on iPhone the silent switch mutes 「聞く」, and the app keeps it that way (owner, 2026-12-18). The line on Android build 3 is removed, as the owner heard English on Android with build 4. The Status line also names spec 046 and the owner's decision of 2026-12-18. The Japanese file gets the same changes

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | A novelty voice listed before an ordinary `en-US` voice is not chosen; the ordinary one is | A new test in `src/speech.test.ts`, "a novelty voice is not chosen", mocks the list `com.apple.speech.synthesis.voice.Bubbles` (en-US, Default), then `com.apple.voice.compact.en-US.Samantha` (en-US, Default), and asserts `Speech.speak` gets `voice: 'com.apple.voice.compact.en-US.Samantha'` |
| AC-2 | An Eloquence voice listed before an ordinary `en-US` voice is not chosen; the ordinary one is | A new test, "an Eloquence voice is not chosen", mocks `com.apple.eloquence.en-US.Eddy` (en-US, Default) before `com.apple.voice.compact.en-US.Samantha` (en-US, Default) and asserts `Speech.speak` gets `voice: 'com.apple.voice.compact.en-US.Samantha'` |
| AC-3 | A left-out voice is not chosen even when it is `Enhanced` and the ordinary voice is `Default` | A new test, "a left-out voice is not chosen even when Enhanced", mocks `com.apple.speech.synthesis.voice.Whisper` (en-US, Enhanced) and `com.apple.voice.compact.en-US.Samantha` (en-US, Default) and asserts `Speech.speak` gets `voice: 'com.apple.voice.compact.en-US.Samantha'` |
| AC-3b | When every `en-US` voice is left out, the fallback to another English voice also leaves voices out | A new test, "the fallback to another English voice leaves voices out", mocks `com.apple.speech.synthesis.voice.Bubbles` (en-US), `com.apple.eloquence.en-GB.Reed` (en-GB), then `com.apple.voice.compact.en-GB.Daniel` (en-GB), and asserts `Speech.speak` gets `voice: 'com.apple.voice.compact.en-GB.Daniel'` |
| AC-4 | When the only English voices are left-out ones, `Speech.speak` gets `{ language: 'en-US' }` with no `voice` key, and the next `speak` asks for the list again | A new test, "only left-out English voices are like no English voice", mocks the list `ja-JP` (an ordinary identifier), `com.apple.speech.synthesis.voice.Zarvox` (en-US), `com.apple.eloquence.en-US.Eddy` (en-US) and `com.apple.eloquence.en-GB.Reed` (en-GB), calls `speak` twice and asserts both calls have no `voice` key and `getAvailableVoicesAsync` was called twice |
| AC-5 | The existing tests keep passing unchanged: no existing test in `src/speech.test.ts` is removed, renamed or changed | `npm run test` passes; `git diff origin/main...HEAD -- src/speech.test.ts` has no line starting with `-` other than the `---` header |
| AC-6 | `expo-speech` is still used only in `src/speech.ts` | The existing test "only the speech module uses the library" passes |
| AC-7 | Decision 005 says change 3, in both languages: the sentence of spec 046 is in item 4, item 5 is about the silent switch, and "Not confirmed" no longer names the silent switch or build 3 | The verifier reads `git diff origin/main...HEAD -- docs/decisions` and finds these; and `grep -c "^4\. .*spec 046" docs/decisions/005-read-aloud.md` prints 1; `grep -c "^5\. .*silent switch" docs/decisions/005-read-aloud.md` prints 1; `grep -c "silent switch" docs/decisions/005-read-aloud.md` prints 1; `grep -c "build 3" docs/decisions/005-read-aloud.md` prints 0; `grep -c "^4\. .*仕様 046" docs/decisions/005-read-aloud.ja.md` prints 1; `grep -c "^5\. .*消音スイッチ" docs/decisions/005-read-aloud.ja.md` prints 1; `grep -c "消音スイッチ" docs/decisions/005-read-aloud.ja.md` prints 1; `grep -c "ビルド3" docs/decisions/005-read-aloud.ja.md` prints 0 |
| AC-8 | Nothing else changes | `git diff --name-only origin/main...HEAD -- src docs app.json package.json package-lock.json e2e` prints only `docs/decisions/005-read-aloud.ja.md`, `docs/decisions/005-read-aloud.md`, `src/speech.test.ts`, `src/speech.ts` |
| AC-9 | The checks pass | `.koba/verify.sh` passes |

## After the merge

- The owner check needs a TestFlight build with a new build number. Raising the build numbers is a separate pull request, as for #195; this spec does not touch `app.json`

## Decisions for a human

- None (2026-12-18: the owner said the iPhone voice sounds strange and decided that 「聞く」 stays silent on silent mode)
