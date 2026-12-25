---
id: 138
title: Tests only — the test follow-ups of specs 132, 133, 134 and 137
status: approved              # draft / approved / done (only a human can set approved)
work_item: work-items/138-test-hardening-2.md
irreversible: []
issues: [548, 555, 559, 569]
human_check: []
---

## Purpose

The verifier left test points on specs 132, 133, 134 and 137 (#548, #555, #559, #569): tests that can pass without checking anything, or that do not check what their name says. This spec fixes them. Nothing the app does changes.

Refs #548, #555, #559, #569.

## Before this spec

**Spec 136 must be done (merged into main) first.** The patch was made on top of it. Specs 132, 133, 134 and 137 are already in main.

## Scope

- In scope: `src/App.test.tsx`, `src/phraseSets/chunkSwaps.test.ts`
- Out of scope: every other file, including all app code and data, `e2e/`, `docs/`. No new dependency

## The change

The change is exactly what `work-items/138-test-hardening-2.patch` makes: apply it with `git apply work-items/138-test-hardening-2.patch` and change nothing else. Do not run `npm ci` or `npm install`. If the patch does not apply, stop and write a record instead of changing it.

No test is added, renamed or removed. Changed existing tests (5):

| File | Test | What changes | Issue |
|---|---|---|---|
| `src/App.test.tsx` | "a notice practice after 練習する has ended starts at its own first sentence with no pattern card, and is ten sentences (spec 132)" | a comment names the app break it is meant to catch, and says that it does not guard `closePractice`; also checks `end-today` after 練習する, the condition under which that break shows | #548 |
| `src/App.test.tsx` | "練習する: 言えなかった on every step of the ladder goes on to the next step at once; the sentences are saved as missed, and no step shows 言い直した (spec 133)" | the `while` over `talk-label` becomes exactly two steps, 続きを言う then 場面で言う, each checked by its label; then no `talk-label` | #555 |
| `src/App.test.tsx` | "on home, each figure of この7日間 is one element read with its unit (spec 134)" | the three tries get a time of 50 seconds each; the shown study time (2分) and the label `この7日間、勉強時間 2分` are literal strings (the label was built from the shown text, which was 記録なし, with no unit) | #559 |
| `src/phraseSets/chunkSwaps.test.ts` | "a number swap says a number that its base sentence does not (spec 137)" | also: at least one `number` swap exists | #569 |
| `src/phraseSets/chunkSwaps.test.ts` | "The hard part is ~ (#557): every swap says \"The hard part is\" and changes what follows (spec 137)" | also: there are three swaps, each base sentence starts with the fixed part, and what follows it differs from the base sentence (case and punctuation aside) | #569 |

The helper `openHomeSaid` in `src/App.test.tsx` takes an optional time of a try (`tookMs`). Its other callers pass nothing and see what they saw before.

## What the test of #548 can and cannot see

Every start of a practice sets its sentences, its patterns, the card and the ladder itself, so what `closePractice` clears cannot reach a notice practice, and no single break of `closePractice` alone is what this test is for. What does carry over from a finished 練習する is today's tries: today's amount is done. The break named in the test (the share of a notice practice cut to what is left of today's amount) fails this test and no other. The test before this spec also fails on it, so this item adds no new detection; it records what the test guards, as #548 allows.

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/138-test-hardening-2.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src \| git patch-id --stable` prints the same id as `git patch-id --stable < work-items/138-test-hardening-2.patch` (`78112eb69aeb78c7df20c86f21172088ecbac7e7` when this spec was written) |
| AC-2 | The changed tests pass | `npx jest src/App.test.tsx src/phraseSets/chunkSwaps.test.ts` exits 0; record its `Tests:` line in `.koba/evidence/138/ac2.txt` |
| AC-3 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` prints only the files in Scope, `specs/138-test-hardening-2.md`, `work-items/138-test-hardening-2.md`, `work-items/138-test-hardening-2.patch`, and files under `.koba/evidence/138/` |
| AC-4 | The changed tests catch a broken app | The steps of "Breaking the app (AC-4)" below |
| AC-5 | The checks pass, and no test is added or removed | `.koba/verify.sh` passes, and its `Tests:` line counts the same number of tests as the same run on `origin/main` (826 when this spec was written) |

## Breaking the app (AC-4)

1. Break the app in five places (all temporary):

```sh
sed -i '' 's/^    )\.slice(0, PRACTICE_SIZE - leadIds\.size);$/    ).slice(0, card ? PRACTICE_SIZE - leadIds.size : amount.left.length);/' src/App.tsx
sed -i '' 's/talkSteps={ladder}$/talkSteps={false}/' src/App.tsx
sed -i '' -e "/testID=\"week-time\"/s/studyTimeText(week)/studyTimeText(week).replace('分', '')/" -e "/dash\.weekNumber}>{studyTimeText(week)}/s/studyTimeText(week)/studyTimeText(week).replace('分', '')/" src/App.tsx
sed -i '' "s/kind: 'number', base/kind: 'part', base/" src/phraseSets/chunkSwaps.ts
sed -i '' "s/target: 'The hard part is finding the right people\.'/target: 'The hard part is finding the time!'/" src/phraseSets/chunkSwaps.ts
```

2. Run `npx jest src/App.test.tsx src/phraseSets/chunkSwaps.test.ts -t 'a notice practice after|on every step of the ladder|each figure of この7日間|The hard part is ~|a number swap says'`. It must report 5 failed.
3. Set `B="$(git merge-base origin/main HEAD)"`, put the old tests back with `git show "$B":src/App.test.tsx > src/App.test.tsx` and `git show "$B":src/phraseSets/chunkSwaps.test.ts > src/phraseSets/chunkSwaps.test.ts`, and run the same command with the app still broken. It must report 1 failed (the notice test, see above) and 4 passed.
4. Record both `Tests:` lines and the names of the failed tests in `.koba/evidence/138/ac4.txt`.
5. Restore with `git checkout HEAD -- src/App.tsx src/phraseSets/chunkSwaps.ts src/App.test.tsx src/phraseSets/chunkSwaps.test.ts`. `git diff "$B" -- src | git patch-id --stable` must print the id of AC-1 again (record that line in `ac4.txt` too), and `git status --short -- . ':!.koba'` must print nothing.

## Seen when this spec was written

The whole `npx jest` (826 tests) with one break at a time, with the old and the new two test files:

| Break | Old tests | New tests |
|---|---|---|
| A: share of a notice practice cut to today's amount left (#548) | the spec 132 notice test fails, nothing else | the same |
| B: `talkSteps={false}` (#555) | the spec 133 test passes; two spec 129 tests fail | the spec 133 test fails too |
| C: the unit 分 dropped from この7日間 (#559) | the spec 134 test passes; four study time tests fail | the spec 134 test fails too |
| D: no swap has the kind `number` (#569) | the number swap test passes; the three-kinds test fails | the number swap test fails too |
| E: a swap of The hard part is ~ repeats its base sentence with `!` (#569) | all 826 pass | the spec 137 hard part test fails |

With all five at once, the command of step 2 reported 5 failed with the new tests, and 1 failed, 4 passed with the old ones.

## Decisions for a human

None
