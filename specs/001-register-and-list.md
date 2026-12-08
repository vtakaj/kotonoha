---
id: 001
title: Registering one phrase shows it in the list, and it remains after a reload
status: approved         # draft / approved / done (only a human can set approved)
work_item: work-items/001-register-and-list.md
irreversible:
  - The data shape of a phrase (carried over when moving to a server in stage 2)
  - The IndexedDB database name, store name, and version number
---

## Purpose

Let the user register one pair of native language and the language being learned, and see it in the list when they open the app later.

## Scope

- In scope: the registration form, the list, saving on the device, the storage gateway (`src/storage/`)
- Out of scope: bulk registration by pasting a table, the practice screen, editing, deleting, sorting, language selection

## Data shape

| Field | Type | Content |
|---|---|---|
| `id` | string | UUID (`crypto.randomUUID()`) |
| `native` | string | The native-language sentence. Leading and trailing whitespace is removed |
| `target` | string | The sentence in the language being learned. Leading and trailing whitespace is removed |
| `nativeLang` | string | Language code. Fixed to `ja` in this item |
| `targetLang` | string | Language code. Fixed to `en` in this item |
| `createdAt` | string | Date and time of registration (ISO 8601, UTC) |

IndexedDB uses database name `kotonoha`, version 1, store name `phrases` (the key is `id`).

## Acceptance criteria

| ID | Criterion | How to check (test name / scenario) |
|---|---|---|
| AC-1 | Entering the native language and the language being learned and pressing 「登録」 shows that one entry in the list with both sentences | E2E `e2e/register.spec.ts` "a registered phrase appears in the list" |
| AC-2 | Reloading the page after registering still shows the same one entry in the list | E2E `e2e/register.spec.ts` "it remains after a reload" |
| AC-3 | Registering empties the two input fields | Checked inside E2E `e2e/register.spec.ts` "a registered phrase appears in the list" |
| AC-4 | When either field is empty or whitespace only, nothing is registered, the number of entries in the list does not change, and 「両方の欄を入力してください」 is shown | E2E `e2e/register.spec.ts` "nothing is registered when a field is empty" |
| AC-5 | When two entries are registered, the newly registered one appears at the top of the list | E2E `e2e/register.spec.ts` "newer phrases appear at the top" |
| AC-6 | When there are no entries, 「まだフレーズがありません」 is shown in place of the list | E2E `e2e/register.spec.ts` "shows the empty-list message at first" |
| AC-7 | Saving one entry through the storage gateway and reading it back gives all six fields in the table above exactly as saved. `native` and `target` have leading and trailing whitespace removed | Unit `src/storage/phraseRepository.test.ts` "a saved phrase can be read back" |
| AC-8 | Screen components do not use IndexedDB directly; they use only the gateway in `src/storage/` | Unit `src/storage/boundary.test.ts` "the screen does not use IndexedDB directly" (checks that there are no references to `indexedDB` or `idb` outside `src/storage/`) |
| AC-9 | A screenshot of the screen with one entry registered is kept as evidence under the name `001-list.png` | Calls `evidence(page, '001-list')` inside E2E `e2e/register.spec.ts` "a registered phrase appears in the list" |

## Decisions for a human

- Is the data shape in the table above acceptable? (Recommended: keep as is. `nativeLang` and `targetLang` are held from now on for when this is extended to other language pairs)
- Is newest-first acceptable as the list order? (Recommended: yes)
