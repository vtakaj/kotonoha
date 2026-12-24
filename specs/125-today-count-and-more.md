---
id: 125
title: In 練習する the top shows 「今日 N / M」 (today's pattern counted inside today's amount), and the end screen's 「もう少し練習する」 climbs the next pattern, then today's share goes on
status: approved                # draft / approved / done (only a human can set approved)
work_item: work-items/125-today-count-and-more.md
irreversible: []
issues: []
human_check: [on the simulator with the chunk set on, the owner presses 練習する and checks that the top shows 「今日 0 / M」 in place of 残り and that N grows by one after each 言えた or 言えなかった on a new sentence of today's amount; at the end, 「もう少し練習する」 (filled) stands above 「ホームに戻る」 (outlined), and pressing it shows the card of another pattern, then its sentences; the ▶ of 今日のひとこと目 still shows 残り and ends with 「ホームに戻る」 only (the operator attaches screenshots of the top, the end screen and the second ladder in a comment on the pull request)]
---

## Purpose

Decision 011 (ladder), the rest of the second step of its order: during the press the top line shows 「今日 N / M」, where today's share M stays within the 25 of R-33 with the two sentences of today's pattern counted inside it (item 3), and 「もう少し練習する」 on the end screen starts the next pattern's ladder, then today's share goes on, outside it once it is done (item 2, R-33). Spec 124 made the press start with today's pattern; this spec adds the count and the way on.

## Before this spec

**Specs 123 and 124 must be done (merged into main) first.** The patch is made on main with the patches of specs 123 and 124 applied; on a main without them it does not apply.

## Scope

- In scope: `src/App.tsx`, `src/Practice.tsx`, `src/practiceSelection.ts`, `src/App.test.tsx`, `src/Practice.test.tsx`, `src/practiceSelection.test.ts`
- Out of scope: every other file (`src/todayPattern.ts` is used as it is)

## The change

The change is exactly what `work-items/125-today-count-and-more.patch` makes: apply it with `git apply work-items/125-today-count-and-more.patch` and change nothing else. Do not run `npm ci` or `npm install`. If the patch does not apply, stop and write a record instead of changing it. In words:

1. **`src/practiceSelection.ts`, `todayAmount`**: a fourth argument `lead` (ids, default none). The phrases among them come first; the new phrases (at most 5) and the due phrases (at most 20) are taken from the others as before; the whole is cut to 25. A lead id not among the phrases is left out. Without `lead`, nothing changes.
2. **`src/App.tsx`, today's amount**: it is worked out with the sentences of today's pattern (`todayPattern`, the card of 今日のひとこと目) as `lead`, so M counts them inside the 25; home's 「練習する」 / 「もう少し練習する」 and the end screen's 「今日の分は終わり」 follow the same amount.
3. **`src/Practice.tsx`, `todayCount`**: a new prop `{ done, total }`. Given with a total above 0, the top shows 「今日 N / M」 (testID `today-count`) in place of 残り, with N never above M. It is read at each render, so N moves as the marks are saved. App gives it in a ladder (練習する, the notice, もう少し練習する) as N = the sentences of today's amount tried today and M = all of it; other practices keep 残り.
4. **`src/Practice.tsx`, `onMore`**: a new prop. Given, the end screen shows 「もう少し練習する」 (primary) above 「ホームに戻る」 (outline, was primary); pressing it calls `onMore`. Without it, the end screen is as before.
5. **`src/App.tsx`, もう少し練習する**: it starts a new ladder (a new `Practice`, mounted by a key) with the first pattern in the order of pattern practice (`selectPatterns`) not yet climbed since 練習する or the notice, and its card; then the round of spec 083 over the other phrases (today's amount not yet tried first; once it is done, what comes after it), 10 sentences in all. With no pattern left, it is the round alone. The end of a practice clears the ladder.
6. **Tests**: see the lists below.

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/125-today-count-and-more.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src \| git patch-id --stable` prints the same id as `git patch-id --stable < work-items/125-today-count-and-more.patch` |
| AC-2 | The sentences of today's pattern come first in today's amount and are counted inside the 25 | `npx jest src/practiceSelection.test.ts -t "spec 125"` exits 0 with 1 test passed; record its `Tests:` line in `.koba/evidence/125/ac2.txt` |
| AC-3 | 練習する shows 「今日 N / M」 in place of 残り; N moves once a sentence of today's amount is marked; `Practice` reads it at each render and caps N at M | `npx jest src/App.test.tsx -t "練習する shows 今日 N / M at the top"` exits 0 with 1 test passed, and `npx jest src/Practice.test.tsx -t "todayCount"` exits 0 with 1 test passed; record both `Tests:` lines in `.koba/evidence/125/ac3.txt` |
| AC-4 | The end of a ladder has もう少し練習する (primary) above ホームに戻る (outline), and it climbs another pattern | `npx jest src/App.test.tsx -t "もう少し練習する climbs the next pattern"` exits 0 with 1 test passed, and `npx jest src/Practice.test.tsx -t "onMore: the end screen"` exits 0 with 1 test passed; record both `Tests:` lines in `.koba/evidence/125/ac4.txt` |
| AC-5 | Other practices keep 残り and end with ホームに戻る only | `npx jest src/App.test.tsx -t "keeps 残り and ends with ホームに戻る only"` exits 0 with 1 test passed, and `npx jest src/Practice.test.tsx -t "without onMore"` exits 0 with 1 test passed |
| AC-6 | The new tests fail without the change | Save copies with `command cp -f src/App.tsx "$TMPDIR/App.tsx"`, `command cp -f src/Practice.tsx "$TMPDIR/Practice.tsx"` and `command cp -f src/practiceSelection.ts "$TMPDIR/practiceSelection.ts"`, set `B="$(git merge-base origin/main HEAD)"` and run `git show "$B":src/App.tsx > src/App.tsx`, `git show "$B":src/Practice.tsx > src/Practice.tsx` and `git show "$B":src/practiceSelection.ts > src/practiceSelection.ts`, then `npx jest -t "spec 125"` (the seven tests whose names end in "(spec 125)"); record the output in `.koba/evidence/125/ac6.txt`; it must show 5 tests failed and 2 passed (the tests of AC-5, which guard what must not change). Then put the copies back with `command cp -f` from `$TMPDIR`; `git diff "$(git merge-base origin/main HEAD)" -- src \| git patch-id --stable` must print the id of AC-1 again |
| AC-7 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` prints only the files in Scope, `specs/125-today-count-and-more.md`, `work-items/125-today-count-and-more.md`, `work-items/125-today-count-and-more.patch`, and files under `.koba/evidence/125/` |
| AC-8 | The checks pass, and no test is removed | `.koba/verify.sh` passes, and its `Tests:` line counts 7 tests more than the same run on `origin/main` (769 on main with specs 123 and 124 when this draft was written: 7 added, none removed) |

New tests (7):

- `src/practiceSelection.test.ts`: "the sentences of today's pattern come first and are counted inside the 25 (spec 125)".
- `src/Practice.test.tsx`: "todayCount: the top shows 今日 N / M in place of 残り, read at each render (spec 125)"; "onMore: the end screen has もう少し練習する (primary) above ホームに戻る (outline) (spec 125)"; "without onMore the end screen has ホームに戻る only (spec 125)".
- `src/App.test.tsx`, in the group "今日 N / M and もう少し練習する (spec 125)": "練習する shows 今日 N / M at the top; M counts the sentences of today's pattern and N moves once a sentence is marked (spec 125)"; "もう少し練習する climbs the next pattern, then today's share goes on (spec 125)"; "the practice of today's pattern alone keeps 残り and ends with ホームに戻る only (spec 125)".

Changed in place, same name, in `src/App.test.tsx` (4): "practice starts with ten phrases, the oldest new one first" checks 「今日 0 / 5」 instead of 残り 10 (the ten sentences of a press are checked by the test of spec 124 "…PRACTICE_SIZE sentences in all"); "練習する puts a turned phrase not due yet after one that is due" checks 「今日 0 / 1」 instead of 残り 2; "a tapped notification starts practice of its chunk at its first sentence, with no pattern card; today's share follows (spec 124)" and "練習する shows the card of today's pattern, its sentences, then today's share: PRACTICE_SIZE sentences in all (spec 124)" check 「今日 N / M」 and no 残り instead of 残り 10. No other assertion is dropped.

(A prototype was made on main 0daa3cb with the patches of specs 123 and 124 applied: lint, the type check and `npx jest` pass, 776 tests against 769; without the change, 5 of the 7 "(spec 125)" tests fail.)

## Decisions for a human

- **残り goes in a ladder.** The mock's top line has 「今日 N / M」 and no 残り; the count left in the press is no longer shown there. Other practices keep 残り.
- **Within 25, not 27.** Decision 011 counts the two sentences of the pattern inside the 25, so on a day with 5 new and 20 due phrases, the last due phrase drops out of today's amount (it comes back the next day).
- **The next pattern** is the first of pattern practice's order (the least practised) not climbed since 練習する; the mock does not say which.
- **Today's pattern can change in the day**: it is worked out from all the tries (spec 059), so if its sentences all turn today, the card and M change with it. Today's amount itself stays fixed through the day as R-33 has it.
