---
id: 124
title: 練習する starts with today's pattern (its card and its sentences), then today's share, 10 sentences in all; the notice starts at its first sentence with no pattern card
status: approved                # draft / approved / done (only a human can set approved)
work_item: work-items/124-press-starts-from-pattern.md
irreversible: []
issues: []
human_check: [on the simulator with the chunk set on, the owner presses 練習する on home and checks that the card 「この型を1回、声に出そう」 shows the pattern of 今日のひとこと目, then its two sentences with the 型 chip, then sentences of today's share with no chip, and that 残り starts at 10; with only 自分のフレーズ on, 練習する starts at the first sentence with no card; a tapped daily notification opens practice at the first sentence of its chunk, with the 型 chip and no card (the operator attaches screenshots of the three starts in a comment on the pull request)]
---

## Purpose

Decision 011 (ladder), the second step of its order: one press of 「練習する」 climbs today's pattern first, then goes on to today's share (items 1 and 2), and practice opened from the notice skips the pattern card, because saying the notice aloud is the first output (item 5). This spec builds the start of the ladder only: the card of today's pattern and its two sentences lead, and today's share follows in the same press. The line 「今日 N / M」, the end screen's 「もう少し練習する」 going to the next pattern, and the shape of home are later specs (decision 011, Order).

## Before this spec

**Spec 123 must be done (merged into main) first.** The patch is made on main with the patch of spec 123 applied, and two of the tests it changes are changed by spec 123 as well; on a main without spec 123 it does not apply.

## Scope

- In scope: `src/App.tsx`, `src/Practice.tsx`, `src/App.test.tsx`, `src/Practice.test.tsx`
- Out of scope: every other file (`src/todayPattern.ts` and `src/practiceSelection.ts` are used as they are)

## The change

The change is exactly what `work-items/124-press-starts-from-pattern.patch` makes: apply it with `git apply work-items/124-press-starts-from-pattern.patch` and change nothing else. Do not run `npm ci` or `npm install`. If the patch does not apply, stop and write a record instead of changing it. In words:

1. **`src/Practice.tsx`, patterns and phrases together**: given both `patterns` and `phrases`, the queue is the sentences of the patterns, each pattern after its pattern card, then the phrases (before, `phrases` was not used when `patterns` was given). Given one of them only, nothing changes.
2. **`src/Practice.tsx`, `noCard`**: a new prop `noCard` (default false). With it, no pattern card comes before the first sentence of a pattern; the sentences keep the 型 chip and the pattern words.
3. **`src/App.tsx`, 練習する**: with today's pattern (`todayPattern`, the one on the card of 今日のひとこと目), 練習する gives practice that pattern (its sentences that are on) with its card, then the round of spec 083 (`selectPractice`, today's amount not yet tried first) over the other phrases, cut so that the two together are `PRACTICE_SIZE` (10) sentences. With no today's pattern (no chunk on), it is the round of spec 083 as before, with no card.
4. **`src/App.tsx`, the notice**: a tapped notification (R-35) starts the same practice with the notice's chunk in place of today's pattern and `noCard`: its first sentence comes at once, then its second, then today's share, 10 sentences in all. When it does nothing (busy, or the chunk not on) is unchanged.
5. **`src/App.tsx`, no sentences left over**: the practice of today's pattern alone (▶ of 今日のひとこと目), pattern practice and the practice of a scene start with no phrases of an earlier 練習する, and the end of a practice clears them and `noCard`.
6. **Tests**: see the lists below.

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/124-press-starts-from-pattern.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src \| git patch-id --stable` prints the same id as `git patch-id --stable < work-items/124-press-starts-from-pattern.patch` |
| AC-2 | 練習する shows the card of today's pattern, its two sentences with the chip, then 8 sentences of today's share with no chip, 10 different sentences in all; the pattern is the one on the card of 今日のひとこと目 | `npx jest src/App.test.tsx -t "PRACTICE_SIZE sentences in all"` exits 0 with 1 test passed, and `npx jest src/App.test.tsx -t "the pattern of 練習する is the one on the card"` exits 0 with 1 test passed; record both `Tests:` lines in `.koba/evidence/124/ac2.txt` |
| AC-3 | With no chunk on, 練習する starts at the first sentence with no card and no chip | `npx jest src/App.test.tsx -t "with no chunk on, 練習する starts at the first sentence"` exits 0 with 1 test passed |
| AC-4 | A tapped notification starts at the first sentence of its chunk, with the chip and no card, and 残り is 10 | `npx jest src/App.test.tsx -t "the daily notification"` exits 0 with every test passed; record its `Tests:` line in `.koba/evidence/124/ac4.txt` |
| AC-5 | `Practice` puts the patterns before the phrases, and `noCard` drops the card | `npx jest src/Practice.test.tsx -t "spec 124"` exits 0 with 2 tests passed; record its `Tests:` line in `.koba/evidence/124/ac5.txt` |
| AC-6 | The sentences of 練習する do not stay for a later practice of today's pattern | `npx jest src/App.test.tsx -t "do not stay for the practice of today's pattern"` exits 0 with 1 test passed |
| AC-7 | The new tests fail without the change | Save copies with `command cp -f src/App.tsx "$TMPDIR/App.tsx"` and `command cp -f src/Practice.tsx "$TMPDIR/Practice.tsx"`, run `git show "$(git merge-base origin/main HEAD)":src/App.tsx > src/App.tsx` and `git show "$(git merge-base origin/main HEAD)":src/Practice.tsx > src/Practice.tsx`, then `npx jest -t "spec 124"` (the seven tests whose names end in "(spec 124)"); record the output in `.koba/evidence/124/ac7.txt`; it must show 6 tests failed and 1 passed (the test of AC-3, which guards what must not change). Then put the copies back with `command cp -f "$TMPDIR/App.tsx" src/App.tsx` and `command cp -f "$TMPDIR/Practice.tsx" src/Practice.tsx`; `git diff "$(git merge-base origin/main HEAD)" -- src \| git patch-id --stable` must print the id of AC-1 again |
| AC-8 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` prints only the files in Scope, `specs/124-press-starts-from-pattern.md`, `work-items/124-press-starts-from-pattern.md`, `work-items/124-press-starts-from-pattern.patch`, and files under `.koba/evidence/124/` |
| AC-9 | The checks pass, and no test is removed | `.koba/verify.sh` passes, and its `Tests:` line counts 6 tests more than the same run on `origin/main` (763 on main with spec 123 when this draft was written: 6 added, none removed) |

Tests in `src/Practice.test.tsx`, **new (2)**: "patterns and phrases together: the pattern card, its sentences, then the phrases (spec 124)"; "noCard: no pattern card, the first sentence at once with its chip (spec 124)".

Tests in `src/App.test.tsx`:

- **New (4)**, in the group "練習する starts with today's pattern (spec 124)": "練習する shows the card of today's pattern, its sentences, then today's share: PRACTICE_SIZE sentences in all (spec 124)"; "the pattern of 練習する is the one on the card of 今日のひとこと目 (spec 124)"; "with no chunk on, 練習する starts at the first sentence with no pattern card (spec 124)"; "the sentences of 練習する do not stay for the practice of today's pattern after it (spec 124)".
- **Renamed and rewritten to the new rule (1)**: "a tapped notification starts practice of its chunk, as the ▶ of the card does" → "a tapped notification starts practice of its chunk at its first sentence, with no pattern card; today's share follows (spec 124)": it checks the first sentence of the chunk, no card, the chip and 残り 10, instead of the card and 残り 2.
- **Changed in place, same name (5)**: "a tapped notification closes the contents of a set and the フレーズ集, then starts the practice; home is where it ends" and "a tap that opened the app starts the practice once the phrases are read" check the first sentence of the chunk instead of the pattern card; "no ？ and no criteria on the calendar, in practice or in the 3-second challenge either", "practice and the 3-second challenge: 言えた and 言えなかった have one shape and differ only in colour" and "a mark in practice saves the time from the card being shown to the mark, and home counts it" wait for the pattern card after 練習する and pass it (3 s) before what they checked. No other assertion is dropped; the time saved stays 11500 ms, as it starts when the first sentence is shown.

(A prototype was made on main 0daa3cb with the patch of spec 123 applied: lint, the type check and `npx jest` pass, 769 tests against 763; without the change, 6 of the 7 "(spec 124)" tests fail.)

## Decisions for a human

- **The notice is followed by today's share.** Decision 011 says practice from the notice skips the pattern card; it does not say whether today's share follows. This spec makes it the same press as 練習する, the notice's chunk in place of today's pattern. The other way is the chunk's two sentences alone, as before.
- **The ▶ of 今日のひとこと目 stays** as practice of the pattern alone (spec 059), next to 練習する that now starts with the same pattern. Home is reshaped in the fourth step (decision 011, Order).
- **A sentence of the pattern can also be in today's share**: it is shown once, in the pattern, and the share gives one more sentence in its place.
