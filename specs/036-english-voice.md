---
id: 036
title: Listen uses an English voice
status: approved         # draft / approved / done (only a human can set approved)
work_item: work-items/036-english-voice.md
irreversible: []
issues: [140]
human_check: ["The owner taps 「聞く」 on their iPhone in a TestFlight build with this change and hears the English phrase in an English voice (stated in a comment on the pull request)"]
---

## Purpose

When the owner taps 「聞く」, the English phrase is read by an English voice, not by the device's Japanese voice.

## Scope

- In scope: `src/speech.ts` and its tests in `src/speech.test.ts`
- Out of scope: a voice setting or picker, other languages than English, the speed or pitch of the voice, Android-only changes, the E2E flows

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | For an English phrase, `speak` passes to `Speech.speak` both `language: 'en-US'` and `voice` set to the identifier of an installed voice whose language is `en-US`, choosing an `Enhanced` one over a `Default` one when both exist | A unit test in `src/speech.test.ts` mocks `getAvailableVoicesAsync` with Japanese, `en-GB`, `en-US` Default and `en-US` Enhanced voices and asserts the call uses the `en-US` Enhanced identifier |
| AC-2 | When no `en-US` voice is installed but another English voice is (for example `en-GB`), that voice's identifier is passed | A unit test with only Japanese and `en-GB` voices |
| AC-3 | When no English voice is installed, or `getAvailableVoicesAsync` fails, `speak` still calls `Speech.speak` with `language: 'en-US'` and no `voice` key; `speak` does not throw and leaves no unhandled rejection | A unit test for each of the two cases, in the way of the existing test `an error of the library is swallowed` |
| AC-4 | Once an English voice has been found, the list of voices is not asked for again; later calls reuse it. An empty list, a list with no English voice, or a failure is not kept: the next `speak` asks again | A unit test calls `speak` three times with English voices installed and asserts `getAvailableVoicesAsync` was called once; another test returns an empty list first and English voices second, and asserts the second `speak` uses the English voice |
| AC-4b | A `stopSpeaking()`, or a newer `speak()`, made while the list of voices is still pending cancels the pending speech: `Speech.speak` is not called for it | Unit tests hold the `getAvailableVoicesAsync` promise unresolved, call `stopSpeaking()` (and, in a second test, `speak` with another phrase), then resolve it, and assert `Speech.speak` was not called for the first phrase |
| AC-4c | For a phrase whose language is not English, `speak` passes only `language` (no `voice` key), as today | The existing assertion for `speak('Merci.', 'fr')` in `speaks in the language of the phrase` stays `{ language: 'fr' }` |
| AC-5 | `stopSpeaking` is called before each new speech, as today, and a failure of the library is still swallowed | The existing tests `stops` and `an error of the library is swallowed` keep passing; `speaks in the language of the phrase` keeps its name, with its expected options changed to include the voice |
| AC-6 | `expo-speech` is still used only in `src/speech.ts` | `git grep -l "expo-speech" -- src` lists only `src/speech.ts` and `src/speech.test.ts` |
| AC-7 | No existing test is removed or renamed | `git diff -G "^[[:space:]]*it[.(]" --name-only origin/main...HEAD -- src`, `git diff -G "^[[:space:]]*test[.(]" --name-only origin/main...HEAD -- src` and `git diff -G "^[[:space:]]*describe[.(]" --name-only origin/main...HEAD -- src` list only `src/speech.test.ts`; the verifier reads its diff and finds no removed or renamed test |
| AC-8 | The checks pass | `.koba/verify.sh` passes |

## Decisions for a human

- None (2026-12-16: the owner asked for a native English voice in #140)
