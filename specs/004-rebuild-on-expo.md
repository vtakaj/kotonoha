---
id: 004
title: Registering, practising, and records work again on the Expo app
status: done             # draft / approved / done (only a human can set approved)
work_item: work-items/004-rebuild-on-expo.md
irreversible:
  - The SQLite database file name, the table names, and the schema version number
  - New dependencies in package.json (for example expo-sqlite)
---

## Purpose

Bring back, on the native app, what specs 001 to 003 delivered on the web app: register a phrase, practise with the answer revealed after 5 seconds, record whether it could be said, and see the counts in the list.

## Scope

- In scope: the registration form and the list, the practice view, the mark buttons and the counts, saving on the device through the gateway in `src/storage/`
- Out of scope: Android, text-to-speech, bulk registration, editing and deleting, accounts, anything in the cloud, carrying over data saved by the web app, changes to `.koba/` and `.github/`

## Data shape

Unchanged from specs 001 and 003.

A phrase: `id` (UUID), `native`, `target` (both with leading and trailing whitespace removed), `nativeLang` (fixed to `ja`), `targetLang` (fixed to `en`), `createdAt` (ISO 8601, UTC).

An attempt: `id` (UUID), `phraseId`, `result` (`ok` or `ng`), `at` (ISO 8601, UTC).

Storage: SQLite on the device, database file `kotonoha.db`, tables `phrases` and `attempts` (key `id` in both; `attempts` has an index on `phraseId`). The schema version is 1, kept in `PRAGMA user_version`.

## Behaviour

As in specs 001 to 003, with the same screen words. In short:

- The top screen has two input fields (母国語, 学習中の言語) and 「登録」. Below them is the list, newest first; with no phrases it shows 「まだフレーズがありません」. With an empty or whitespace-only field, nothing is registered and 「両方の欄を入力してください」 is shown
- With one or more phrases, 「練習する」 is shown. Practice goes through the list in order. Each phrase starts with only the native sentence and 「答えを見る」; the answer appears after 5 seconds, or at once when 「答えを見る」 is pressed
- With the answer shown: 「言えた」 and 「言えなかった」, and below them 「次へ」 (on the last phrase 「終わる」). A mark saves one attempt, hides both mark buttons, and shows 「記録しました」. Moving on without a mark saves nothing
- After the last phrase: 「おつかれさまでした」 and 「一覧に戻る」
- In the list, a phrase with attempts shows 「練習 N 回・言えた M 回」

## Acceptance criteria

E2E means a Maestro flow under `e2e/`, run on the iOS simulator. Unit means Jest.

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | With no phrases, 「まだフレーズがありません」 is shown and 「練習する」 is not | E2E `e2e/register.yaml` |
| AC-2 | Entering both sentences and pressing 「登録」 shows the entry in the list with both sentences, and empties the two fields | E2E `e2e/register.yaml` |
| AC-3 | After the app is stopped and started again (without clearing its data), the registered phrase is still in the list | E2E `e2e/register.yaml` (`stopApp`, then `launchApp` without `clearState`) |
| AC-4 | With an empty or whitespace-only field, nothing is registered and 「両方の欄を入力してください」 is shown | Unit `src/App.test.tsx` "nothing is registered when a field is empty" |
| AC-5 | With two phrases registered, the newer one is above the older one | Unit `src/App.test.tsx` "newer phrases appear at the top" |
| AC-6 | Practice starts with the native sentence of the first phrase, and the answer is not on the screen | E2E `e2e/practice.yaml` |
| AC-7 | The answer is hidden 4.9 seconds after the phrase appears and shown at 5 seconds; the same holds for the next phrase, counted from 「次へ」 | Unit `src/Practice.test.tsx` "the answer appears after 5 seconds" and "the next phrase starts hidden with a fresh timer" (fake timers) |
| AC-8 | Without pressing anything, the answer appears on the device by itself | E2E `e2e/practice.yaml` (waits for the answer with a timeout of 10 seconds; does not assert the exact moment) |
| AC-9 | Pressing 「答えを見る」 shows the answer at once | Unit `src/Practice.test.tsx` "the answer can be revealed early" |
| AC-10 | Leaving the practice view before the 5 seconds have passed leaves no timer running | Unit `src/Practice.test.tsx` "the timer is cleared when the view is closed" |
| AC-11 | After the last phrase, 「終わる」 shows 「おつかれさまでした」, and 「一覧に戻る」 shows the list and the form again | E2E `e2e/practice.yaml` |
| AC-12 | The mark buttons are shown only while the answer is shown. 「言えた」 hides both and shows 「記録しました」 | Unit `src/Practice.test.tsx` "mark buttons appear with the answer" and "marking a phrase as said" |
| AC-13 | After practising one phrase and pressing 「言えた」, the list shows 「練習 1 回・言えた 1 回」 for it, and still does after the app is stopped and started again | E2E `e2e/attempts.yaml` |
| AC-14 | After 「言えなかった」 the list shows 「練習 1 回・言えた 0 回」; after moving on without a mark it shows no count | Unit `src/App.test.tsx` "a phrase that could not be said" and "no mark, no record" |
| AC-15 | The gateway returns a saved phrase with all six fields as saved and the whitespace removed, and a saved attempt with all four fields; a `result` other than `ok` or `ng` is refused | Unit `src/storage/phraseRepository.test.ts` "a saved phrase can be read back", `src/storage/attemptRepository.test.ts` "a saved attempt can be read back" and "an unknown result is refused" |
| AC-16 | Nothing outside `src/storage/` uses the database directly | Unit `src/storage/boundary.test.ts` "the screen does not use the database directly" (no import of `expo-sqlite` outside `src/storage/`) |
| AC-17 | Screenshots are kept as evidence: the list with one entry (`004-list`), the answer hidden (`004-hidden`), the answer shown with the mark buttons (`004-revealed`), the list with a count (`004-count`) | `takeScreenshot` in the flows |
| AC-18 | The existing flow `e2e/smoke.yaml` and the tagline on the top screen still pass | E2E `e2e/smoke.yaml`, unchanged |

## Notes

- Maestro cannot advance time. That is why the 5-second boundary (AC-7) is a unit test and the E2E only waits (AC-8)
- The unit tests of the gateway (AC-15) run in Node, where the native SQLite module is not available. How the gateway is exercised there is the implementer's choice, as long as the SQL that ships is what the E2E runs (AC-3, AC-13)
- If Maestro cannot type Japanese text into a field on the simulator, use ASCII test data in the flows and write a record

## Decisions for a human

- Is it acceptable not to carry over data saved by the web app? (Recommended: yes. Only the owner used it, on a development machine)
- Are the database file name `kotonoha.db` and the table names acceptable? (Recommended: yes)
- Is it acceptable that this item is verified on iOS only? (Recommended: yes, until the Android tools are installed)
