---
id: 016
title: Chunk practice — tests for two decisions and two weak tests
status: done              # draft / approved / done (only a human can set approved)
work_item: work-items/016-chunk-practice-tests.md
irreversible: []         # hard-to-undo decisions (data shape, visibility, authentication, public API, dependencies)
issues: []               # numbers of the issues this spec resolves. The pull request closes them when it is merged
human_check: []          # what a human has to look at before the merge (the look of a screen, wording). Empty: the machine checks are enough
---

## Purpose

Two decisions of spec 015 that no test covers, and two of its criteria that are tested in part, get tests, so that a later change cannot break them unseen. A user sees nothing new.

## Scope

- In scope: tests in `src/Practice.test.tsx`. `src/Practice.tsx` changes only if one of the new tests fails against it, and then only to follow spec 015
- Out of scope: any change to what a screen shows, to `src/chunks.ts`, to the E2E flows, and to spec 015

Words are used as in spec 015: the saying, a group, compositions 1 to 4, "the example phrase" (「ちょうど出かけるところです」 / `I'm about to head out.`). The three examples of `I'm about to ~` are, in order, 「ちょうど電話するところです」, 「ちょうど会議に入るところです」 and 「ちょうどそれを送るところです」. `advance(ms)` means moving Jest's fake timers forward. The phases of a showing (waiting, hinting, answered) are those of spec 014.

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | Two phrases with the same pattern in one practice each get the group. Practice with the example phrase and a second phrase (「ちょうど帰るところです」 / `I'm about to leave.`), every mark 「言えた」: the saying; composition 1 of the example phrase; the three examples in order; then the saying again (`pattern-card` is shown, 「残り 1」); after 9000 ms composition 1 with 「ちょうど帰るところです」; the same three examples in the same order; then the end of practice. `onMark` is called twice in all: first with the id of the example phrase and `'ok'`, then with the id of the second phrase and `'ok'` | `src/Practice.test.tsx`: "two phrases with one pattern each get the group" |
| AC-2 | A phrase whose leaf is 色づいた still gets the group. Practice with the example phrase and attempts that make its leaf 色づいた before practice: it starts with the saying; after 9000 ms composition 1 shows `leaf-turned`; after its mark the three examples follow in order | `src/Practice.test.tsx`: "a turned phrase still gets the group" (the test builds the attempts so that `leafState` of them is `turned`, and asserts that before rendering) |
| AC-3 | Spec 015 AC-8 holds in every composition. In each of compositions 1, 2, 3 and 4, and in each of its phases (waiting, hinting, answered): `pattern-chip` holds 「型」 and `I'm about to ~`. In compositions 2, 3 and 4, in each phase: 「「〜」を替えて」 is shown and no element with a testID starting with `leaf-` is. In composition 1, in each phase: 「「〜」を替えて」 is not shown and `leaf-pale` is | `src/Practice.test.tsx`: "the pattern stays in view" (the test goes through the four compositions; in each it checks at the start, after `advance(5000)`, and after 「答えを見る」) |
| AC-4 | Spec 015 AC-9, 「答えを見る」 in composition 2: with 「ちょうど電話するところです」 on the screen and the showing still waiting, pressing 「答えを見る」 shows all six words as shown, shows the marks, and removes 「答えを見る」 | `src/Practice.test.tsx`: "the whole answer at once in composition 2" (the test asserts that 「ちょうど電話するところです」 is on the screen and that no word is shown, immediately before the press). In "a composition shows its answer like any phrase" the lines up to the marks at 9800 ms stay as they are, and every line after `expect(marksShown()).toBe(true)` at 9800 ms, and only those, is removed (the comment, the press of 「言えた」, and the 「答えを見る」 check that runs in composition 3) |
| AC-5 | No test is lost: every test name in `src/Practice.test.tsx` on the base branch is still in the file, and the file has at least three tests more | `npm run test` passes; `git show $(git merge-base origin/main HEAD):src/Practice.test.tsx \| grep -o "^test('[^']*'" \| sort > $TMPDIR/before; grep -o "^test('[^']*'" src/Practice.test.tsx \| sort > $TMPDIR/after; comm -23 $TMPDIR/before $TMPDIR/after` prints nothing, and `comm -13 $TMPDIR/before $TMPDIR/after` prints at least three lines |
| AC-6 | Nothing else changes: outside `.koba/`, `specs/` and `work-items/`, the diff from the base branch names no file other than `src/Practice.test.tsx` and `src/Practice.tsx` | `git diff --name-only $(git merge-base origin/main HEAD) -- . ':!src/Practice.test.tsx' ':!src/Practice.tsx' ':!.koba/**' ':!specs/**' ':!work-items/**'` prints nothing |
| AC-7 | `src/Practice.tsx` changes only with a record that shows why: either `git diff --name-only $(git merge-base origin/main HEAD) -- src/Practice.tsx` prints nothing, or a new record of `kind: note` in `.koba/log/` names the new test that failed and the rule of spec 015 that was broken, and holds the failure output of that test run against `src/Practice.tsx` of the base branch | The command; when it prints the file, the record is read: it names a test of AC-1 to AC-4 and a rule of spec 015 by its number, and holds Jest's failure output for the test |

## Notes

- If a new test fails against `src/Practice.tsx`, the app is at fault, not the test: fix `src/Practice.tsx` to follow spec 015 and write the record of AC-7, which also names the rule of spec 015 that was broken. Keep the failure output before fixing. With no change to `src/Practice.tsx`, no record is written
- No screenshot is taken: no screen changes

## Decisions for a human

- `human_check` is empty: the change is tests only. If the run changes `src/Practice.tsx` (see Notes), the pull request shows that file and the record, and a human should read both before merging
