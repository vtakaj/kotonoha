---
id: 132
title: Tests only — the test follow-ups of specs 124, 125, 127, 128, 129, 130 and 131
status: done                  # draft / approved / done (only a human can set approved)
work_item: work-items/132-test-hardening.md
irreversible: []
issues: [531, 533, 535, 538, 540, 542, 544]
human_check: []
---

## Purpose

The verifier left test points on specs 124, 125, 127, 128, 129, 130 and 131 (#531, #533, #535, #538, #540, #542, #544). This spec adds or tightens the tests for them. Nothing the app does changes.

Refs #531, #533, #535, #538, #540, #542, #544. The points left out (below) are not closed by this spec.

## Before this spec

**Specs 123 to 131 must be done (merged into main) first.** The patch changes tests that those specs added.

## Scope

- In scope: `src/App.test.tsx`, `src/Practice.test.tsx`, `src/Icon.test.tsx`, `src/radiusAndLines.test.ts`
- Out of scope: every other file, including all app code, `src/lookHelpers.testutil.ts`, `e2e/`, `docs/`. No new dependency

## The change

The change is exactly what `work-items/132-test-hardening.patch` makes: apply it with `git apply work-items/132-test-hardening.patch` and change nothing else. Do not run `npm ci` or `npm install`. If the patch does not apply, stop and write a record instead of changing it.

New tests (4):

- `src/App.test.tsx`, in the new group "after a practice ends by itself (spec 132)":
  - "pattern practice and scene practice after the practice of a notice has ended start with their card and nothing of the round before (spec 132)" (#531)
  - "a notice practice after 練習する has ended starts at its own first sentence with no pattern card, and is ten sentences (spec 132)" (#531)
  - "もう少し練習する shows the swaps of the next pattern after its two sentences (spec 132)" (#538)
- `src/radiusAndLines.test.ts`: "the search for corners reads the folders under src too (spec 132)" (#535)

Changed existing tests (11; no test is renamed or removed):

| File | Test | What changes | Issue |
|---|---|---|---|
| `src/App.test.tsx` | "練習する shows the card of today's pattern, its sentences, then today's share: PRACTICE_SIZE sentences in all (spec 124)" | also: no `remaining-pill` | #533 |
| `src/App.test.tsx` | "練習する shows 今日 N / M at the top; M counts the sentences of today's pattern and N moves once a sentence is marked (spec 125)" | 3 phrases missed yesterday are saved first; M is exactly 10 (was 2 to 25) | #533 |
| `src/App.test.tsx` | "もう少し練習する climbs the next pattern, then today's share goes on (spec 125)" | 20 phrases missed yesterday are saved first; the second round is played to its end: the two sentences of the pattern, then eight of today's amount not tried in the first round, ten in all | #533 |
| `src/App.test.tsx` | "a tapped notification shows the swaps of its chunk after its two sentences, with no pattern card (spec 128)" | all three swaps, and nothing more is saved | #538 |
| `src/App.test.tsx` | "練習する shows the opening of 続きを言う and the question of 場面で言う of today's pattern after its swaps; they are not saved, do not move 今日 N / M, and are not among the ten (spec 129)" | the expected opening and question are literal strings (were taken from `continueStepOf` / `sceneStepOf`, whose import goes away) | #540 |
| `src/App.test.tsx` | "the card has stairs of five steps beside its title, a picture with no names that nothing reads (spec 130)" | also the five colours of the steps | #542 |
| `src/Icon.test.tsx` | "the clock of the tile 3秒で言える？ is a circle with its hands, in the colour given (spec 130)" | also the `d` of the hands | #542 |
| `src/Practice.test.tsx` | "a card of 替えて言う is not recorded, not in the end list, and a missed one comes back once more at the end (spec 128)" | the swap is missed at every showing and is shown 3 times in all | #538 |
| `src/Practice.test.tsx` | "the swaps of a pattern are followed by its opening of 続きを言う, then its question of 場面で言う, then the phrases (spec 129)" | also the examples of 場面で言う after 例を見る | #540 |
| `src/Practice.test.tsx` | "a missed card of 替えて言う comes back at the end with the sentence it is built on, as long as it comes back; nothing is recorded (spec 131)" | also the flat background of the box, 「もとの文」 soft 14 and the sentence heavy 18 | #544 |
| `src/radiusAndLines.test.ts` | "every corner in the source is RADIUS or PILL, the key of the calendar aside (spec 127)" | its body is unchanged; the files it reads now include those in the folders under `src/` | #535 |

One helper is added to `src/App.test.tsx` (`missedYesterday`).

## Left out

| Point | Why |
|---|---|
| #535, second: the patch-id line in `.koba/evidence/127/ac5.txt` | the evidence procedure, not a test |
| #540, first: the empty file `.koba/evidence/129/.txt` | an evidence file, not a test |
| #542, third: list every changed test by name | a rule for writing specs; this spec follows it |

## What the tests of #531 can and cannot see

Every start of a practice sets its sentences and its pattern itself, so removing only `setSelection([])` or `setPatterns(null)` from `closePractice` changes nothing on the screen, and no test can fail on it. What a finished practice could leave behind and be seen is `noCard` (no pattern card in the next pattern or scene practice) and `ladder` (「今日 N / M」 in it); the new tests fail on each.

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/132-test-hardening.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src \| git patch-id --stable` prints the same id as `git patch-id --stable < work-items/132-test-hardening.patch` (`08f73ec65b552b7fb90fc36fc7e0e718d0846162` when this spec was written) |
| AC-2 | The new tests pass | `npx jest -t "spec 132"` exits 0 with 4 tests passed; record its `Tests:` line in `.koba/evidence/132/ac2.txt` |
| AC-3 | The changed tests pass | `npx jest src/App.test.tsx src/Practice.test.tsx src/Icon.test.tsx src/radiusAndLines.test.ts` exits 0; record its `Tests:` line in `.koba/evidence/132/ac3.txt` |
| AC-4 | The changed tests catch what the old ones let through | Break the app in four places: `sed -i '' '/^    setNoCard(false);$/d' src/App.tsx`; `sed -i '' 's/^      amount\.left\.map((p) => p\.id),$/      [],/' src/App.tsx`; `sed -i '' 's/M12 9v4l2\.5 2M9 2h6/M12 9v4M9 2h6/' src/Icon.tsx`; `sed -i '' 's/swapHint: { backgroundColor: palette\.flat/swapHint: { backgroundColor: palette.card/' src/Practice.tsx`. Run `npx jest`; it must fail. Then set `B="$(git merge-base origin/main HEAD)"`, put the four test files of Scope back with `git show "$B":src/NAME > src/NAME`, and run `npx jest` again with the app still broken; it must pass. Record both `Tests:` lines and the names of the failed tests in `.koba/evidence/132/ac4.txt`. Then restore with `git checkout HEAD -- src/App.tsx src/Icon.tsx src/Practice.tsx src/App.test.tsx src/Practice.test.tsx src/Icon.test.tsx src/radiusAndLines.test.ts`; `git diff "$B" -- src \| git patch-id --stable` must print the id of AC-1 again, and record that line in `ac4.txt` too |
| AC-5 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` prints only the files in Scope, `specs/132-test-hardening.md`, `work-items/132-test-hardening.md`, `work-items/132-test-hardening.patch`, and files under `.koba/evidence/132/` |
| AC-6 | The checks pass, and no test is removed | `.koba/verify.sh` passes, and its `Tests:` line counts 4 tests more than the same run on `origin/main` |

## Decisions for a human

None
