---
id: 003
title: Practice records whether the phrase could be said, and the list shows the counts
status: approved         # draft / approved / done (only a human can set approved)
work_item: work-items/003-record-attempts.md
irreversible:
  - The data shape of an attempt
  - The IndexedDB version number (1 to 2) and the new store name
---

## Purpose

Let the user record, for each practised phrase, whether they could say it before the answer appeared, and see the totals per phrase in the list.

## Scope

- In scope: the two mark buttons in the practice view, saving an attempt, the upgrade of the database from version 1 to 2, the counts in the list
- Out of scope: choosing or ordering phrases by their record, deleting or editing attempts, charts, dates in the list, changes to the registration form, changes to the timing of spec 002

## Data shape

An attempt:

| Field | Type | Content |
|---|---|---|
| `id` | string | UUID (`crypto.randomUUID()`) |
| `phraseId` | string | The `id` of the phrase |
| `result` | string | `ok` (could say it) or `ng` (could not) |
| `at` | string | Date and time of the mark (ISO 8601, UTC) |

IndexedDB: database `kotonoha` goes from version 1 to version 2. Version 2 adds the store `attempts` (the key is `id`) with an index `phraseId` on `phraseId`. The store `phrases` and its contents are not changed.

## Behaviour

- When the answer is shown, the practice view shows 「言えた」 and 「言えなかった」 above 「次へ」 (or 「終わる」)
- Pressing either saves one attempt for the phrase on screen, hides both buttons, and shows 「記録しました」. One phrase gets at most one attempt per showing
- 「次へ」 and 「終わる」 work as in spec 002, whether or not a mark was made. Without a mark, nothing is saved
- In the list, each phrase with one or more attempts shows 「練習 N 回・言えた M 回」 under its two sentences. A phrase with no attempts shows nothing extra

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | While the answer is hidden, 「言えた」 and 「言えなかった」 are not shown. When it is shown, both are | E2E `e2e/attempts.spec.ts` "mark buttons appear with the answer" |
| AC-2 | Pressing 「言えた」 hides both buttons and shows 「記録しました」; 「次へ」 then moves on as before | E2E `e2e/attempts.spec.ts` "marking a phrase as said" |
| AC-3 | After practising one phrase and pressing 「言えた」, returning to the list shows 「練習 1 回・言えた 1 回」 for that phrase, and it is still shown after a reload | E2E `e2e/attempts.spec.ts` "the count appears in the list and survives a reload" |
| AC-4 | After 「言えなかった」, the list shows 「練習 1 回・言えた 0 回」 for that phrase | E2E `e2e/attempts.spec.ts` "a phrase that could not be said" |
| AC-5 | Moving on with 「次へ」 or 「終わる」 without a mark saves nothing: the list shows no count for that phrase | E2E `e2e/attempts.spec.ts` "no mark, no record" |
| AC-6 | Saving an attempt through the gateway and reading the attempts back gives all four fields as saved; `result` other than `ok` or `ng` is refused | Unit `src/storage/attemptRepository.test.ts` "a saved attempt can be read back" and "an unknown result is refused" |
| AC-7 | A database created at version 1 with one phrase in it still has that phrase, unchanged, after the gateway opens it at version 2, and the store `attempts` exists | Unit `src/storage/migration.test.ts` "phrases survive the upgrade to version 2" (builds the version 1 database with raw IndexedDB, then reads through the gateway) |
| AC-8 | All tests of specs 001 and 002 still pass without being changed | `git diff` of `e2e/register.spec.ts`, `e2e/practice.spec.ts`, `src/storage/phraseRepository.test.ts`, `src/storage/boundary.test.ts`, `src/Practice.test.tsx` is empty, and they pass in `koba-verify` |
| AC-9 | Screenshots are kept as evidence: the mark buttons (`003-mark.png`) and the list with a count (`003-count.png`) | Calls `evidence(page, '003-mark')` and `evidence(page, '003-count')` inside `e2e/attempts.spec.ts` |

## Decisions for a human

- Is the data shape of an attempt acceptable? (Recommended: yes. `result` is a string so that more values can be added later)
- Are the screen words acceptable: 「言えた」「言えなかった」「記録しました」「練習 N 回・言えた M 回」?
- Is it acceptable that moving on without a mark records nothing? (Recommended: yes)
