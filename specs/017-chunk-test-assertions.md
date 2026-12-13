---
id: 017
title: Chunk practice — two assertions the verifier asked for
status: done              # draft / approved / done (only a human can set approved)
work_item: work-items/017-chunk-test-assertions.md
irreversible: []         # hard-to-undo decisions (data shape, visibility, authentication, public API, dependencies)
issues: [73]             # numbers of the issues this spec resolves. The pull request closes them when it is merged
human_check: []          # what a human has to look at before the merge (the look of a screen, wording). Empty: the machine checks are enough
---

## Purpose

Two tests of chunk practice assert what their names say, so that a later change cannot pass them by accident. A user sees nothing new.

## Scope

- In scope: lines added to two tests in `src/Practice.test.tsx`
- Out of scope: any other file of the app, new tests, and the E2E flows

Words are used as in specs 014 and 015: the phases of a showing (waiting, hinting, answered), compositions 1 to 4, "the example phrase" (「ちょうど出かけるところです」 / `I'm about to head out.`).

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | "the pattern stays in view" shows that the phase it checks after `advance(5000)` is hinting. In each of compositions 1, 2, 3 and 4, after `advance(5000)` and before 「答えを見る」 is pressed, the test asserts all three: 「言えた」 is not shown; 「言えなかった」 is not shown; 「答えを見る」 is shown | `src/Practice.test.tsx`: "the pattern stays in view" (the three assertions stand between the `advance(5000)` and the press of 「答えを見る」 of the code that runs for every composition) |
| AC-2 | "a turned phrase still gets the group" checks composition 1 by its sentence. After the 9000 ms of the saying and before any mark, the test asserts that 「ちょうど出かけるところです」 is shown, next to the existing assertion of `leaf-turned` | `src/Practice.test.tsx`: "a turned phrase still gets the group" |
| AC-3 | Only lines are added, and only in that file. No line of `src/Practice.test.tsx` is removed or changed, and outside `.koba/`, `specs/` and `work-items/` no other file is in the diff from the base branch | `git diff --numstat origin/main...HEAD -- src/Practice.test.tsx` prints one line whose second number is `0`; `git diff --name-only origin/main...HEAD -- . ':!src/Practice.test.tsx' ':!.koba/**' ':!specs/**' ':!work-items/**'` prints nothing |
| AC-4 | The tests pass, and their number is unchanged: 159 | `npm run test` passes and its summary line reads `Tests:       159 passed, 159 total` |

## Notes

- The commands of AC-3 use no variable, pipe or redirect, so that they run as written inside the sandbox (in spec 016 the commands of AC-5 were refused there). `origin/main...HEAD` compares with the commit the branch started from
- If one of the new assertions fails against `src/Practice.tsx`, stop and write a record of `kind: stopped`: this spec does not allow a change to the app
- No screenshot is taken: no screen changes

## Decisions for a human

- `human_check` is empty: lines are added to two tests, and nothing a user sees changes
- `issues: [73]`: both points of issue #73 are done here, so merging the pull request of the work closes it
