---
id: 019
title: Hear the answer in the system voice
status: approved          # draft / approved / done (only a human can set approved)
work_item: work-items/019-read-aloud.md
irreversible: [a new dependency expo-speech]         # hard-to-undo decisions (data shape, visibility, authentication, public API, dependencies)
issues: [56]             # numbers of the issues this spec resolves. The pull request closes them when it is merged
human_check: [the button 聞く under the answer in 019-listen.png, on a device or the simulator that pressing 聞く is heard and that the voice and its speed are acceptable, that speaking on a press and not by itself is what the owner wants, the new dependency expo-speech in package.json]
---

## Purpose

After the answer is shown, the user presses 「聞く」 and hears the sentence in the system voice.

## Scope

- In scope: one button in practice; a module `src/speech.ts` that is the only file to use `expo-speech`; the dependency
- Out of scope: speaking by itself, settings, reading the native sentence, the top screen, Android

Words are used as in specs 014 and 015: a showing and its phases (waiting, hinting, answered), the saying, compositions 1 to 4.

## Rules

1. **The module.** `src/speech.ts` exports `speak(text, targetLang)` and `stopSpeaking()`. `speak` first stops any speech, then asks `expo-speech` to speak `text` with the language `en-US` when `targetLang` is `en`, and with `targetLang` itself otherwise; it passes no voice, rate or pitch. Neither function throws or rejects: an error of the library is caught and nothing is shown. No other file under `src/` names `expo-speech`
2. **The button.** In the answered phase of a showing, an outline button with the label and accessibility label 「聞く」 is shown after `answer-card` and before the marks. It is not shown while waiting or hinting, not during the saying, and not on the end screen. It is there in a phrase shown alone and in each of compositions 1 to 4
3. **Pressing** 「聞く」 calls `speak` with the target sentence of the showing, as stored, and the phrase's `targetLang` (for an example sentence of a chunk: `en`). A second press speaks again from the start. Pressing changes nothing on the screen: the answer and the marks stay
4. **Stopping.** `stopSpeaking` is called when a mark is pressed, when 「もう一度」 or 「次へ」 is pressed after a failed save, when 「やめる」 is pressed, and when practice is closed from the end screen or unmounted
5. **Nothing by itself.** `speak` is called only by a press of 「聞く」
6. **The dependency** is added with `npx expo install expo-speech`, so that its version is the one of the Expo SDK in use. Nothing else is added

## Acceptance criteria

In the unit tests of the screen, `src/speech.ts` is replaced with `jest.mock('./speech')`.

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | `speak('Thank you.', 'en')` calls the library's `stop` and then its `speak` once with `'Thank you.'` and options equal to `{ language: 'en-US' }`; `speak('Merci.', 'fr')` passes `{ language: 'fr' }` | `src/speech.test.ts`: "speaks in the language of the phrase" (`expo-speech` is mocked; the order of the two calls is checked) |
| AC-2 | `stopSpeaking()` calls the library's `stop` once and its `speak` never | `src/speech.test.ts`: "stops" |
| AC-3 | Neither function throws or rejects when the library's `speak` or `stop` throws | `src/speech.test.ts`: "an error of the library is swallowed" |
| AC-4 | Only `src/speech.ts` and its test name the library | `src/speech.test.ts`: "only the speech module uses the library" (it reads every `.ts` and `.tsx` file under `src/`, as `src/storage/boundary.test.ts` does, and expects the files that contain `expo-speech` in quotation marks to be exactly `speech.ts` and `speech.test.ts`) |
| AC-5 | A phrase shown alone: 「聞く」 is not shown while waiting (0 ms) nor while hinting (5000 ms); it is shown, of the kind outline, once the marks are shown, by time and after 「答えを見る」. In the rendered tree it comes after `answer-card` and before 「言えなかった」 | `src/Practice.test.tsx`: "聞く comes with the whole answer" |
| AC-6 | Pressing 「聞く」 calls `speak` once with the target sentence and `'en'`; a second press makes it two calls with the same arguments; the answer card and both marks are still shown and `onMark` is not called | `src/Practice.test.tsx`: "聞く speaks the answer" |
| AC-7 | In chunk practice: no 「聞く」 during the saying; in each of compositions 1 to 4, no 「聞く」 while waiting nor while hinting (after `advance(5000)`); in each of compositions 1 to 4, after 「答えを見る」, pressing 「聞く」 calls `speak` with the target sentence of that composition and `'en'` (composition 1: `I'm about to head out.`; then the three examples of the chunk in order); no 「聞く」 on the end screen | `src/Practice.test.tsx`: "聞く in a group" |
| AC-8 | `speak` is never called without a press: through a whole practice of two phrases, one of them with a chunk, with every answer revealed and marked and 「聞く」 never pressed, `speak` has no call | `src/Practice.test.tsx`: "nothing is spoken by itself" |
| AC-9 | Stopping: `stopSpeaking` is called by a press of 「言えた」, of 「言えなかった」, of 「次へ」 and of 「もう一度」 after a failed save, of 「やめる」, and of 「一覧に戻る」; and when the component is unmounted | `src/Practice.test.tsx`: "speech stops when the showing changes" (each case asserts the number of calls before and after the press) |
| AC-10 | The look: with 「聞く」 shown, every `Text` has a colour of the palette and a typeface of `fonts`, and 「聞く」 passes `expectButton('聞く', 'outline')` | `src/Practice.test.tsx`: "the look of 聞く" |
| AC-11 | On the app: `e2e/listen.yaml` registers `Hello-ja` / `Hello-en`, starts practice, waits until 「言えた」 is visible (`extendedWaitUntil`, timeout 20000; it does not tap 「答えを見る」, which goes away by itself), asserts 「聞く」, takes the screenshot `019-listen`, taps 「聞く」, asserts that 「言えた」 and `Hello-en` are still visible, taps 「言えた」 and asserts 「一覧に戻る」 | `e2e/listen.yaml` passes; `019-listen.png` is in the evidence folder |
| AC-12 | The flows of earlier specs pass unchanged | `e2e/smoke.yaml`, `e2e/register.yaml`, `e2e/attempts.yaml`, `e2e/practice.yaml`, `e2e/paste.yaml`, `e2e/look.yaml`, `e2e/hint.yaml`, `e2e/chunk.yaml` and `e2e/edit.yaml` pass; `git diff --name-only origin/main...HEAD -- e2e` prints `e2e/listen.yaml` and nothing else |
| AC-13 | One dependency is added and nothing else in `package.json` changes: its `dependencies` hold `expo-speech`, and the file gained one line and lost none | `git diff --numstat origin/main...HEAD -- package.json` prints `1`, `0` and the file name; `git diff origin/main...HEAD -- package.json` shows the added line naming `expo-speech` |
| AC-14 | The storage, the top screen and `app.json` are untouched | `git diff --name-only origin/main...HEAD -- src/storage src/App.tsx src/chunks.ts app.json` prints nothing |

## Notes

- The E2E flow cannot hear. It checks that the button is there and that pressing it breaks nothing; whether a voice is heard is in `human_check`
- The flow does not tap 「答えを見る」: that button goes away by itself when the answer is whole (about 6 seconds for one word), so a tap on it depends on the moment (records 2026-12-09-04 and 2026-12-13-01). It waits for the marks instead. The answered phase stays until a mark, so what the flow asserts and captures after that is not timed
- Before writing `src/speech.ts`, read the documentation of `expo-speech` for the SDK version in `package.json`, and use the function and option names found there. If the library needs a change to `app.json` (a config plugin or a permission), stop and write a record of `kind: stopped`: this spec does not allow it
- `package-lock.json` changes with the dependency; AC-13 does not limit it
- The commands of AC-12 to AC-14 use no variable, pipe or redirect

## Decisions for a human

The owner reads the pull request of the work and decides there. These are proposals of the spec's author:

- **On a press, not by itself.** The alternative, speaking when the answer is whole, would speak over the user who is saying the sentence
- **Only when the whole answer is shown.** Hearing it earlier would give the answer away before it is said
- **The system's default voice and speed**, English (United States). No setting
- **The word 「聞く」**
- **`expo-speech`** as the library. On iPhone, whether the silent switch mutes the voice is not checked here
