---
id: 062
title: Two tests of spec 058 check exactly what the spec says
status: done                 # draft / approved / done (only a human can set approved)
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
2. In `src/Practice.test.tsx` "every showing starts on the card with nothing shown", a case is added for the replay (「もう一度流す」 is only spec 058's name for it): after the answer is whole, pressing the replay button (`getByRole('button', { name: REPLAY })`, not the button that retries a failed save) shows every word hidden, at 6999 ms after the press still every word hidden, and at 7000 ms the first word fresh and the rest hidden. The cases already there stay as they are.

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | The AC-8 test of spec 058 asserts exactly one fresh word at 7000 ms | `grep -n "answer-word-fresh')).toHaveLength(1)" src/App.test.tsx` prints a line inside "a practice started before the stored delay is read uses 7000", and that test has no `toBeGreaterThan(0)` on `answer-word-fresh` |
| AC-2 | The named test of spec 058's AC-4 covers the replay as change 2 says | `src/Practice.test.tsx`: "every showing starts on the card with nothing shown" presses the replay button and checks every word hidden at 0 and 6999 ms, and at 7000 ms the looks `['fresh', ...hidden for the rest]` |
| AC-3 | Only these two tests change, and nothing is removed from them except the replaced `toBeGreaterThan(0)` line | `git diff --numstat origin/main...HEAD -- src/App.test.tsx` shows 1 deleted line; `git diff --numstat origin/main...HEAD -- src/Practice.test.tsx` shows 0 deleted lines; every hunk of `git diff -U0 origin/main...HEAD -- src/Practice.test.tsx src/App.test.tsx` falls inside the two named tests |
| AC-4 | Nothing else changes | `git diff --name-only origin/main...HEAD` prints only `src/App.test.tsx`, `src/Practice.test.tsx`, `specs/062-058-test-followups.md`, `work-items/062-058-test-followups.md`, and files under `.koba/evidence/062/` |
| AC-5 | The checks pass | `.koba/verify.sh` passes |

## Decisions for a human

- None
