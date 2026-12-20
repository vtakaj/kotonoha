---
id: 062
title: Two tests of spec 058 check exactly what the spec says
status: approved             # draft / approved / done (only a human can set approved)
work_item: work-items/062-058-test-followups.md
irreversible: []
issues: [257]
human_check: []
---

## Purpose

The two follow-ups of spec 058 (#257) are closed: the tests named by its AC-4 and AC-8 check the whole criterion.

## Scope

- In scope: `src/App.test.tsx` (one test), `src/Practice.test.tsx` (one test)
- Out of scope: any code under `src/` that is not a test; any other test

## The changes

1. In `src/App.test.tsx` "a practice started before the stored delay is read uses 7000", the check at 7000 ms becomes `expect(screen.getAllByTestId('answer-word-fresh')).toHaveLength(1)` in place of `length > 0`.
2. In `src/Practice.test.tsx` "every showing starts on the card with nothing shown", a case is added for 「もう一度流す」: after the answer is whole, pressing 「もう一度」 shows every word hidden, at 6999 ms after the press still every word hidden, and at 7000 ms only the first word fresh. The cases already there stay as they are.

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | The AC-8 test of spec 058 asserts exactly one fresh word at 7000 ms | `grep -n "answer-word-fresh')).toHaveLength(1)" src/App.test.tsx` prints a line inside "a practice started before the stored delay is read uses 7000", and that test has no `toBeGreaterThan(0)` on `answer-word-fresh` |
| AC-2 | The named test of spec 058's AC-4 covers 「もう一度」 as change 2 says | `src/Practice.test.tsx`: "every showing starts on the card with nothing shown" presses 「もう一度」 and checks hidden at 0 and 6999 ms and one fresh word at 7000 ms |
| AC-3 | Only these two tests change, and nothing is removed from them except the replaced `toBeGreaterThan(0)` line | `git diff --numstat origin/main...HEAD -- src/App.test.tsx` shows 1 deleted line; `git diff --numstat origin/main...HEAD -- src/Practice.test.tsx` shows 0 deleted lines |
| AC-4 | Nothing else changes | `git diff --name-only origin/main...HEAD` prints only `src/App.test.tsx`, `src/Practice.test.tsx`, `specs/062-058-test-followups.md`, `work-items/062-058-test-followups.md`, and files under `.koba/evidence/062/` |
| AC-5 | The checks pass | `.koba/verify.sh` passes |

## Decisions for a human

- None
