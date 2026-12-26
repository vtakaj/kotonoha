---
id: 160
title: The follow-ups of spec 159 — a practice of 型をえらぶ that finishes today's amount gets its milestone and success tap under test, and the test of spec 159 waits for each mark to be saved and read back
status: done                      # draft / approved / done (only a human can set approved)
work_item: work-items/160-follow-ups-159.md
irreversible: []
issues: [673]
human_check: []
---

## Purpose

The verifier passed spec 159 and left two points that did not block the merge (#673). This spec takes both, in the tests only: a new test shows that a practice started from 型をえらぶ (`startPatternPractice`) that finishes today's amount also ends with the milestone `first` and one `doneTap`, and the test of spec 159 waits for each mark to be saved and read back instead of running three empty `act` calls, so it cannot quietly stop reproducing #668. Nothing the app does changes.

Refs #673.

## Before this spec

Spec 159 must be in main. The patch was made on 685cb29, the head of the branch `koba/159-today-amount-at-start` of PR #672, which was not merged when this spec was written. Before applying the patch, check, from the root of the repository:

```sh
git fetch origin
gh pr view 672 --json state -q .state
grep -c 'todayLeft={practiceLeft}' src/App.tsx
git apply --check work-items/160-follow-ups-159.patch
```

`gh pr view` must print `MERGED`, `grep -c` must print `1`, and `git apply --check` must succeed. If any of them does not, stop and write a record instead of changing anything.

## Scope

- In scope: `src/App.test.tsx`
- Out of scope: every other file, including `src/App.tsx`, `src/Practice.tsx` and every other file of the app, `e2e/` and `docs/`. No new dependency

## The change

The change is exactly what `work-items/160-follow-ups-159.patch` makes: apply it with `git apply work-items/160-follow-ups-159.patch` and change nothing else. The patch adds no dependency, so nothing is installed. If the patch does not apply, stop and write a record instead of changing it.

New tests (1):

- In the new group "the end of a practice of 型をえらぶ that finishes today's amount (spec 160)": "a practice started from 型をえらぶ that finishes today's amount ends with 今日の分は終わり, the mark and line of はじめて、今日の分が終わった, and one success tap (spec 160)". It runs the App on a database of a first launch with only the first three patterns kept (the other phrases removed), so today's amount is their six sentences and nothing has been said before; on WEDNESDAY it starts the practice of 型をえらぶ (すべて) and says 言えた to the end. After each 言えた it waits (`screen.findByText`) until the practice moves on (「残り N」, or the end screen after the last) and checks the number of marks in the database. At the end it checks 「今日の分は終わり」, `end-milestone-line` 「はじめて、今日の分が終わった」, `end-milestone-mark`, and that `doneTap` of `src/haptics.ts` (spied with `jest.spyOn`) was called once (#673 (1)).

Changed existing tests (1):

| File | Test | What changes | Issue |
|---|---|---|---|
| `src/App.test.tsx` | "a new install that finishes today's amount in its first 練習する ends with 今日の分は終わり, the mark and line of はじめて、今日の分が終わった, and one success tap (spec 159)" | After each 言えた, the three empty `act` calls are replaced by a wait (`findByText` within `today-count`) for 「今日 N / M」 showing the mark read back (`今日 min(i + 1, M) / M`; after the last mark, `screen.findByText` of the end screen) and a check that the database holds `i + 1` marks. `countNow`, which reads 「今日 N / M」, is a helper of the test now; the line that reads M uses it What it checks at the end does not change | #673 (2) |

Renamed existing tests: none. Removed existing tests: none.

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/160-follow-ups-159.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src` piped to `git patch-id --stable` prints the same id as `git patch-id --stable < work-items/160-follow-ups-159.patch` (`3ab571b419dd2141ff928dd23d644c3bb3b803b8` when this spec was written) |
| AC-2 | The new and the changed test pass | The commands of "The two tests (AC-2)" below: the run exits 0, and the `Tests:` line in `ac2.txt` counts `2 passed` and no `failed` |
| AC-3 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` prints only the files in Scope, `specs/160-follow-ups-159.md`, `work-items/160-follow-ups-159.md`, `work-items/160-follow-ups-159.patch`, and files under `.koba/evidence/160/` |
| AC-4 | The new test catches what no test caught, the changed test still reproduces #668, and it has no empty `act` left | The steps of "Breaking the app (AC-4)" below |
| AC-5 | The checks pass, and the tests are 1 more | `.koba/verify.sh` passes, and its `Tests:` line counts 1 test more than the `Tests:` line in `.koba/evidence/160/baseline.txt` (the same run on the branch before the change; 941 against 940 when this spec was written: 1 added, 1 changed, none renamed or removed) |

## The two tests (AC-2)

```sh
mkdir -p .koba/evidence/160
npx jest src/App.test.tsx -t "spec 159|spec 160" > .koba/evidence/160/ac2-full.txt 2>&1
grep -e '● ' -e 'Tests:' .koba/evidence/160/ac2-full.txt > .koba/evidence/160/ac2.txt
```

## Breaking the app (AC-4)

Run the steps after the change of `src` is committed on the branch, in one shell (zsh or bash) on macOS (the `sed -i ''` lines are for its BSD sed), from the root of the repository. Every run goes through `run`, which keeps the lines that count in `.koba/evidence/160/ac4.txt`.

1. Keep copies of the files the steps change (all temporary), and set the names of the runs:

```sh
mkdir -p .bak/s160 .koba/evidence/160
for f in App.tsx App.test.tsx; do command cp -f "src/$f" ".bak/s160/$f.orig"; done
B="$(git merge-base origin/main HEAD)"
put_back() { for f in App.tsx App.test.tsx; do command cp -f ".bak/s160/$f.orig" "src/$f"; done; }
run() { echo "== $*" >> .koba/evidence/160/ac4.txt; npx jest "$@" 2>&1 | grep -e '  ● ' -e 'Tests:' | tee -a .koba/evidence/160/ac4.txt; }
T='spec 159|spec 160'
```

2. **The practice of 型をえらぶ alone (#673 (1)).** Remove only the line of `startPatternPractice` that takes what is left of today's amount when it begins, and run the two tests with the new test file, then every test of the repository with the old App test file:

```sh
sed -i '' '/setPatterns(patternsOf(sceneId));/{n;/setPracticeLeft/d;}' src/App.tsx
git diff --stat -- src/App.tsx | tee -a .koba/evidence/160/ac4.txt
run src/App.test.tsx -t "$T"
git show "${B}:src/App.test.tsx" > src/App.test.tsx
run
put_back
```

`git diff --stat` must show 1 deletion in `src/App.tsx`. With the new test file the run must report 1 failed and 1 passed, the failed one named "the end of a practice of 型をえらぶ that finishes today's amount (spec 160) › a practice started from 型をえらぶ that finishes today's amount ends with 今日の分は終わり, the mark and line of はじめて、今日の分が終わった, and one success tap (spec 160)"; with the old App test file, every test of the repository passes and none fails (940 when this spec was written): no test before this spec catches it.

3. **#668 again (#673 (2)).** Put back the line that hands practice what is left of today's amount at each render, and run the two tests:

```sh
sed -i '' 's/todayLeft={practiceLeft}/todayLeft={amount.left.map((p) => p.id)}/' src/App.tsx
run src/App.test.tsx -t "$T"
put_back
```

It must report 2 failed and none passed, each named on a line of its own: "the end of the first practice of a new install (spec 159) › a new install that finishes today's amount in its first 練習する ends with 今日の分は終わり, the mark and line of はじめて、今日の分が終わった, and one success tap (spec 159)" and the test of step 2.

4. **No empty `act` is left in the changed test.** Count the empty `act` calls in the part of the test file for spec 159, from its heading to the heading of spec 160:

```sh
awk '/^\/\/ ---- Spec 159 /,/^\/\/ ---- Spec 160 /' src/App.test.tsx | grep -c 'await act(async () => {})' | tee -a .koba/evidence/160/ac4.txt
git show "${B}:src/App.test.tsx" | awk '/^\/\/ ---- Spec 159 /,/^\/\/ ---- Spec 160 /' | grep -c 'await act(async () => {})' | tee -a .koba/evidence/160/ac4.txt
```

The first count, of the new test file, must print `0`; the second, of the old one (whose part for spec 159 runs to its end), must print `1`, the loop of three empty `act` calls, so the count finds them where they were.

5. Remove the copies and check that nothing is left changed:

```sh
git diff "$B" -- src | git patch-id --stable | tee -a .koba/evidence/160/ac4.txt
command rm .bak/s160/*.orig && rmdir .bak/s160 .bak
git status --short -- . ':!.koba'
```

The patch id must be the id of AC-1, and `git status` must print nothing (after the change is committed). `.bak/` is never committed.

## Seen when this spec was written

On 685cb29 (the head of PR #672) with the patch applied: lint, the type check and `npx jest` pass, 941 tests (940 before). The run of AC-2 reported 2 passed, and three runs of it in a row each reported 2 passed. In step 2 the new test file reported 1 failed (the test of spec 160) and 1 passed, and with the old App test file every test passed (940); in step 3, 2 failed, each named as above; step 4 printed 0, then 1.

## Decisions for a human

- **The test of 型をえらぶ uses a database with only the first three patterns** (the phrases outside the patterns removed, as `onlyFirstChunks` keeps the first patterns in other tests). On a full first launch, today's amount takes sentences that the five patterns of 型をえらぶ do not practise, so no practice of 型をえらぶ can finish it there (assistant's choice).
- **The wait is a `findBy…` on the screen, then a check of the database**, as the tests of the repository already wait (there is no `waitFor` in them). A `waitFor` whose check is itself `async` (reading the database) was tried first: it ended before the next sentence was ready, and the answer of that sentence did not show in `reveal()`. A wait on the screen does not have that fault (assistant's choice).
- **What "read back" is waited on.** In 練習する, 「今日 N / M」 is counted from what the App read back, so it shows each mark read back, up to M; the sentences of today's amount come first, so what is left is empty once it shows M. The practice of 型をえらぶ shows nothing the App reads back, so its test waits for the practice to move on and counts the marks in the database; the App reads each mark back before that test goes on (seen in step 3 of AC-4, where the test fails when practice is handed what is left at each render).
- **The new test is in a group of its own named for spec 160**, not in the group of spec 159, so `-t "spec 160"` finds it alone (assistant's choice).
- **Docs**: none needed (`docs/` is not changed; the app does not change).
