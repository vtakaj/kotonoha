---
id: 072
title: Home lets the learner review only the phrases at 「もうちょい」 — a 「復習する」 button under that count
status: approved             # draft / approved / done (only a human can set approved)
work_item: work-items/072-almost-review.md
irreversible: []
issues: [295]
human_check: [the owner looks at home on a build after the merge and checks that 「復習する」 under the もうちょい count reads as a button and is easy to find]
---

## Purpose

A learner with little time can practise only the phrases that are almost there: home has a 「復習する」 button under the 「もうちょい」 count, and a tap practises those phrases alone (#295).

## Scope

- In scope: `src/practiceSelection.ts` (a selection of the もうちょい phrases) and `src/practiceSelection.test.ts`; `src/App.tsx` (the button on home and starting practice); `src/App.test.tsx` (new tests and the one line named below)
- Out of scope: `src/leafState.ts` (what 「もうちょい」 means does not change); `src/dashboard.ts`; `src/Practice.tsx`; `src/storage/**`; pattern practice, the challenge and the scenes

## The changes

1. **The selection.** `selectAlmost(phrases, attempts)` in `src/practiceSelection.ts` returns the phrases whose leaf is `turning` (`leafState` of their attempts, the same state home counts as 「もうちょい」), the one whose last attempt is oldest first, the id breaking ties, at most `PRACTICE_SIZE` (10). It reads no clock and does not depend on the order of its inputs. It reuses the ranking of `selectPractice` (a `turning` phrase is group 2 there).
2. **The button.** When `selectAlmost(onPhrases, attempts)` is not empty, the 「もうちょい」 column of `dash-leaves` shows, under its count (`dash-almost`), a button `testID="almost-review"`, `accessibilityRole="button"`, `accessibilityLabel="もうちょいを復習する"`: the text 「復習する」 (heavy, 14, `palette.textSoft`) followed by the chevron icon (16, `palette.textSoft`), in a row, at least 44 high, aligned to the start of the column. With no もうちょい phrase there is no button. The other columns and the bar do not change.
3. **A tap.** Pressing it starts phrase practice (the same screen as 練習する) with exactly `selectAlmost(onPhrases, attempts)`, decided once at the tap like 練習する. Closing practice brings home back, with the counts as they now are.

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | `selectAlmost` returns only `turning` phrases: with phrases that are new, missed last (`ng`), turning (one `ok` day) and turned (`ok` on two days), it returns only the turning ones, the oldest last attempt first and the id breaking a tie; the same result for the inputs in reverse order; at most 10 of 12 turning phrases (the 10 with the oldest last attempts); an empty list when none is turning | `src/practiceSelection.test.ts`: "the もうちょい phrases" |
| AC-2 | Home with one もうちょい phrase shows `almost-review` inside `dash-leaves`, after `dash-almost` and before 「まだ」 in the tree order; with none (all new, or all turned) there is no `almost-review`; when the only もうちょい phrase is in a set that is off, there is no `almost-review` either | `src/App.test.tsx`: "home has 復習する under もうちょい" |
| AC-3 | Pressing it starts practice with only the もうちょい phrases: with two turning phrases and other phrases new, missed and turned, the practice shows exactly the two turning phrases, the one practised longest ago first, and then ends; when both are marked 言えなかった, closing brings home back with `dash-almost` at 0 and no `almost-review` | `src/App.test.tsx`: "復習する practises the もうちょい phrases" |
| AC-4 | The look: role button, label 「もうちょいを復習する」, height at least 44; the text 「復習する」 heavy at 14 in `palette.textSoft`; one chevron icon of 16 inside it, with the stroke `palette.textSoft`; every text of `dash-leaves` keeps a palette colour and the typeface | `src/App.test.tsx`: "the look of 復習する" |
| AC-5 | Existing tests are not changed, except the one line named below | `git diff --numstat origin/main...HEAD -- src/practiceSelection.test.ts` shows 0 deleted lines; `git diff --numstat origin/main...HEAD -- src/App.test.tsx` shows 1 deleted line, the one named below |
| AC-6 | Nothing else changes | `git diff --name-only origin/main...HEAD` prints only `src/practiceSelection.ts`, `src/practiceSelection.test.ts`, `src/App.tsx`, `src/App.test.tsx`, `specs/072-almost-review.md`, `work-items/072-almost-review.md`, and files under `.koba/evidence/072/` |
| AC-7 | The checks pass | `.koba/verify.sh` passes |

## Existing tests this spec changes

- "the dashboard" (`src/App.test.tsx`): the line `expect(textsIn('dash-leaves')).toEqual(['言えた', '2', '今週 +1', 'もうちょい', '1', 'まだ', '2']);` becomes the same list with `'復習する'` after `'1'` (that test has one もうちょい phrase, so the button shows).

Nothing else of that test changes. (A prototype of changes 1–3 on main was run before writing this spec: this was the only existing test that failed, 456 of 457 passed, and the type check was clean.)

## Decisions for a human

- None open. The owner asked (2026-12-20) to work through the issues without stopping for questions. The place of the entry (under the もうちょい count, rather than a new row) is in the work item and can be changed on the pull request.
