---
id: 168
title: The test of spec 167 counts the dots of the fireworks exactly — 32 for the first completion, not "more than none"
status: done                      # draft / approved / done (only a human can set approved)
work_item: work-items/168-exact-dot-count.md
irreversible: []
issues: [704]
human_check: []                   # tests only; the machine checks are enough
---

## Purpose

The test of spec 167 in `src/App.test.tsx` ("a 練習する that finishes today's amount ends with the 🎉 and its fireworks, …") only checked that some dot of the fireworks was drawn while they play (`toBeGreaterThan(0)`). A praise with too few dots, or with one burst instead of two, passed it (#704). This spec makes the test check the exact number. It is a change of a test only: the app does not change.

The number is 32. The test is on a new install, so the practice it finishes is the first completion, which is a milestone of spec 149 (the test checks its line, 「はじめて、今日の分が終わった」, and the 🎉 of 72). `CELEBRATIONS.milestone` in `src/celebrationSizes.ts` is 16 dots in each of 2 bursts. The 12 dots of `today` are for a practice that finishes today's amount with no milestone; this test does not reach that case, and `src/Practice.test.tsx` checks it (spec 167).

Refs #704.

## Before this spec

The patch was made on dbbf69c. Before applying it, check, from the root of the repository:

```sh
git fetch origin
grep -c "const celebrationOf" src/celebrationSizes.ts
git apply --check work-items/168-exact-dot-count.patch
```

`grep -c` must print `1` (spec 167 is merged) and `git apply --check` must succeed. If `grep -c` does not print `1`, stop and wait for spec 167. If `git apply --check` fails, do not change the patch by hand and do not apply it with `--3way` or `--reject`: stop, write a record that names the hunks that failed (the output of `git apply --check -v work-items/168-exact-dot-count.patch`), and leave the patch to be made again on the new `origin/main`. The id of AC-1 is then written again from the new patch.

## Scope

- In scope: `src/App.test.tsx`, one assertion of one test of spec 167, and a comment line over it
- Out of scope: every other file, including the app (`src/Celebration.tsx`, `src/celebrationSizes.ts` and the rest), the other tests, `e2e/`, `.koba/verify.sh`, `package.json` and `docs/`. No test is added, removed or renamed; no new dependency

## The change

The change is exactly what `work-items/168-exact-dot-count.patch` makes: apply it with `git apply work-items/168-exact-dot-count.patch` and change nothing else.

In the test named above, `expect(screen.queryAllByTestId('end-celebration-spark', hidden).length).toBeGreaterThan(0)` becomes `expect(screen.queryAllByTestId('end-celebration-spark', hidden)).toHaveLength(32)`, with the comment "A milestone: two bursts of 16 dots." over it. The number is written as it is, not computed from `CELEBRATIONS`, so that a change of the sizes is seen by the test.

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/168-exact-dot-count.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src` piped to `git patch-id --stable` prints the same id as `git patch-id --stable < work-items/168-exact-dot-count.patch` (`95af93e38e184c05c59bfa85691595574c8b8b16` when this spec was written) |
| AC-2 | The test of spec 167 passes with the exact count | The commands of "The test (AC-2)": `ac2.txt` counts `1 passed` and no `failed`, and `grep -c` prints `1` |
| AC-3 | Only the test file changes outside the files of the spec | `git diff --name-only origin/main...HEAD` prints only `src/App.test.tsx`, `specs/168-exact-dot-count.md`, `work-items/168-exact-dot-count.md`, `work-items/168-exact-dot-count.patch` and files under `.koba/evidence/168/`; and `git diff origin/main...HEAD --numstat -- src` prints `2	1	src/App.test.tsx` |
| AC-4 | A change of the number of dots makes the test fail, which it did not before | The steps of "Breaking the sizes (AC-4)" |
| AC-5 | The checks pass, and the tests are as many as before | `.koba/verify.sh` passes, and its `Tests:` line counts as many tests as the `Tests:` line of `.koba/evidence/168/baseline.txt`, the summary `koba-run` keeps of its run on the branch before the change (do not write that file by hand) (965 and 965 when this spec was written) |

## The test (AC-2)

```sh
mkdir -p .koba/evidence/168
E=.koba/evidence/168
T="a 練習する that finishes today's amount ends with"
npx jest src/App.test.tsx -t "$T" > $E/ac2-full.txt 2>&1
grep -e '● ' -e 'Tests:' $E/ac2-full.txt > $E/ac2.txt
command rm $E/ac2-full.txt
grep -c "toHaveLength(32);" src/App.test.tsx
```

## Breaking the sizes (AC-4)

Each break changes the number of dots of a milestone in `src/celebrationSizes.ts`, for the run only. Run the steps after the change is committed on the branch, in one shell (zsh or bash) on macOS (the `sed -i ''` lines are for its BSD sed), from the root of the repository.

1. Keep copies of the two files the steps change (both temporary), and set the helpers:

```sh
mkdir -p .bak/s168 .koba/evidence/168
: > .koba/evidence/168/ac4.txt
for f in celebrationSizes.ts App.test.tsx; do command cp -f "src/$f" ".bak/s168/$f.orig"; done
put_back() { for f in celebrationSizes.ts App.test.tsx; do command cp -f ".bak/s168/$f.orig" "src/$f"; done; }
T="a 練習する that finishes today's amount ends with"
run() { echo "== $1" >> .koba/evidence/168/ac4.txt; npx jest src/App.test.tsx -t "$T" 2>&1 | grep -e '  ● ' -e 'Expected length' -e 'Received length' -e 'Tests:' | tee -a .koba/evidence/168/ac4.txt; }
```

2. **One dot fewer in each burst**, with the new assertion and then with the test as it was:

```sh
sed -i '' 's/icon: 72, sparks: 16,/icon: 72, sparks: 15,/' src/celebrationSizes.ts
git diff --numstat -- src/celebrationSizes.ts | tee -a .koba/evidence/168/ac4.txt
run "15 dots, new test"
git apply -R work-items/168-exact-dot-count.patch
run "15 dots, old test"
put_back
```

`git diff --numstat` must show 1 and 1. The first run must report 1 failed, with `Expected length: 32` and `Received length: 30`; the second 1 passed.

3. **One burst instead of two:**

```sh
sed -i '' 's/waves: 2, reach: 110/waves: 1, reach: 110/' src/celebrationSizes.ts
git diff --numstat -- src/celebrationSizes.ts | tee -a .koba/evidence/168/ac4.txt
run "one burst, new test"
git apply -R work-items/168-exact-dot-count.patch
run "one burst, old test"
put_back
```

1 and 1. The first run must report 1 failed, with `Received length: 16`; the second 1 passed.

4. Remove the copies and check that nothing is left changed:

```sh
git diff origin/main...HEAD -- src | git patch-id --stable | tee -a .koba/evidence/168/ac4.txt
command rm .bak/s168/*.orig && rmdir .bak/s168 .bak
git status --short -- . ':!.koba'
```

The patch id must be the id of AC-1, and `git status` must print nothing. `.bak/` is never committed.

## Seen when this spec was written

On dbbf69c: `.koba/verify.sh` passes with 965 tests before the change and 965 with the patch applied (not committed). The run of the one test reported 1 passed. The breaks of AC-4, run on the uncommitted change: with 15 dots the new test reported 1 failed (`Expected length: 32`, `Received length: 30`) and the old test 1 passed; with one burst the new test reported 1 failed (`Received length: 16`) and the old test 1 passed.

## Decisions for a human

- **32, not 12.** The scene of the test is the first completion, a milestone, so #704's number is the right one (see Purpose).
- **The literal number.** `toHaveLength(32)` rather than `CELEBRATIONS.milestone.sparks * CELEBRATIONS.milestone.waves`: computed from the same table, the test would follow any change of it (assistant's choice).
- **What already catches this.** `src/Practice.test.tsx` of spec 167 checks the exact counts (0, 0, 12, 32), so the gap is in the test #704 names, not in the tests as a whole.
- **The other loose assertions of spec 167 stay.** The Reduce Motion test checks `listeners.length` with `toBeGreaterThan(0)`: it only guards that the call of the listeners that follows is not empty, and what follows is checked exactly; fixing the number of listeners would tie the test to how the hook is used. The comparisons of `src/celebrationSizes.test.ts` say which size is larger, and the exact values are checked in `src/Practice.test.tsx` (assistant's choice).
