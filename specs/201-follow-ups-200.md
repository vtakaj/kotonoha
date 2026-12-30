---
id: 201
title: Tests only — the verifier follow-ups of spec 200 — the test of the first sentence of 練習する counts the exact words of its first block, and the test of the split of every sentence of the chunk set checks that the fixed words of its pattern are found
status: done                          # draft / approved / done (only a human can set approved)
work_item: work-items/201-follow-ups-200.md
irreversible: []
issues: [813]
human_check: []
---

## Purpose

What the owner relies on in spec 200 stays checked: each point the verifier noted on it is covered by an assertion that fails when the behaviour is changed. Nothing the learner sees or does changes.

## Before this spec

The patch was made on `proto/201`, a branch on `origin/main` at `ca06309` (with spec 200 merged). Before applying it, check, from the root of the repository:

```sh
git fetch origin
git grep -il 'spec 201' -- src | wc -l
git apply --check work-items/201-follow-ups-200.patch
```

`git grep … | wc -l` must print `0` (not applied yet), and `git apply --check` must succeed. If `git apply --check` fails, do not change the patch by hand and do not apply it with `--3way` or `--reject`: stop, write a record that names the hunks that failed (the output of `git apply --check -v work-items/201-follow-ups-200.patch`), and leave the patch to be made again on the new `origin/main`. The id of AC-1, the counts of AC-2 to AC-5 and the list of changed tests are then written again from the new patch.

## Scope

- In scope: the tests in `src/App.test.tsx` and `src/phraseSets/chunkSet.test.ts`
- Out of scope: every other file. No production code changes: no test of this spec found a fault. No change to `e2e/`, `docs/`, `design/`, `store-listing/`, `app.json`, or to the evidence of merged specs. No new dependency

## The change

The change is exactly what `work-items/201-follow-ups-200.patch` makes: apply it with `git apply work-items/201-follow-ups-200.patch` and change nothing else.

The points of the issue, and what covers each:

| Point | Covered by |
|---|---|
| #813, 1: the spec 162 test of the first sentence of 練習する only asks for more than no word in the first block | The block is counted: 6 words, for 「I'll walk you through the steps.」, which has no core. The same test made the same check on the next sentence, 「I'll walk you through the changes.」, also 6 words with no core; it is counted too |
| #813, 2: "every sentence of the chunk set has a valid split" falls back to `[]` when the fixed words are not found, and then checks nothing | For each sentence with a core, the test asserts that `patternWords(c.pattern, p.target)` is defined, and only then that each of its words is in the core |

No test is added, so the number of tests does not change. The issue is closed by the implementation PR.

### Renamed and changed existing tests (0)

None.

### Changed existing tests, not renamed (2)

- `src/App.test.tsx`: "the first sentence of 練習する keeps its answer back under the two lines until 閉じる, and the next sentence waits 7 seconds as before (spec 162)" (two counts)
- `src/phraseSets/chunkSet.test.ts`: "every sentence of the chunk set has a valid split: a core is its first words, at least one and fewer than all, and holds every fixed word of its pattern (spec 200)" (the fixed words are found)

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/201-follow-ups-200.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src` piped to `git patch-id --stable` prints the same id as `git patch-id --stable < work-items/201-follow-ups-200.patch` (`0410975010a3024d52dff6b23d89cbf3937cd3b6` when this spec was written, from `git diff HEAD~1 HEAD -- src` on `proto/201`) |
| AC-2 | The tests of the changed files pass | The commands of "The tests (AC-2)": `ac2.txt` counts `395 passed` and no `failed` |
| AC-3 | Only the files in Scope change, and the existing tests change only as listed | `git diff --name-only origin/main...HEAD` prints only the files of Scope, `specs/201-follow-ups-200.md`, `work-items/201-follow-ups-200.md`, `work-items/201-follow-ups-200.patch` and files under `.koba/evidence/201/`. `git diff origin/main...HEAD -- ':(glob)src/**/*.test.ts*' \| grep -cE '^[-+]\s*(test\|it\|describe)\('` prints `0`. `git diff origin/main...HEAD -- src \| grep -E '^-' \| grep -vc '^---'` prints `6` |
| AC-4 | The tests catch a first block of one word where the sentence has no core, and a sentence with a core that does not follow its pattern | The steps of "Breaking the app (AC-4)" |
| AC-5 | The checks pass, and the number of tests is the same | `.koba/verify.sh` passes, and its `Tests:` line counts as many tests as the `Tests:` line of `.koba/evidence/201/baseline.txt`, the summary `koba-run` keeps of its run on the branch before the change (do not write that file by hand) (1075 and 1075 when this spec was written) |

## The tests (AC-2)

```sh
mkdir -p .koba/evidence/201
E=.koba/evidence/201
npx jest src/App.test.tsx src/phraseSets/chunkSet.test.ts > $E/ac2-full.txt 2>&1
grep -e '● ' -e 'Tests:' $E/ac2-full.txt | grep -v '● Console' > $E/ac2.txt
command rm $E/ac2-full.txt
```

## Breaking the app (AC-4)

Run the steps after the change is committed on the branch, in zsh on macOS (the `sed -i ''` lines are for its BSD sed, and `${=F}` splits the list in zsh), from the root of the repository. Each break changes one line of the app and is for the run only; each run is the whole suite. A line `● Console` is a message a test printed, not a failure; `run` leaves it out, and the repeat of jest's `Summary of all failing tests` with it.

1. Keep a copy of the files the steps change (temporary), and set the helpers:

```sh
mkdir -p .bak/s201/phraseSets .koba/evidence/201
: > .koba/evidence/201/ac4.txt
F="answerBlocks.ts phraseSets/chunkSet.ts"
for f in ${=F}; do command cp -f "src/$f" ".bak/s201/$f.orig"; done
put_back() { for f in ${=F}; do command cp -f ".bak/s201/$f.orig" "src/$f"; done; }
run() { echo "== $1" >> .koba/evidence/201/ac4.txt; npx jest 2>&1 | awk '/^Summary of all failing tests/{s=1} /^Tests:/{s=0} !s' | grep -e '^FAIL' -e '  ● ' -e 'Tests:' | grep -v '● Console' | tee -a .koba/evidence/201/ac4.txt; }
st() { git diff --no-index --numstat ".bak/s201/$1.orig" "src/$1" | cut -f1,2 | tee -a .koba/evidence/201/ac4.txt; }
```

2. **A sentence with no core shows its first word alone first:**

```sh
sed -i '' 's/? \[c, n\] : \[n\];$/? [c, n] : [1, n];/' src/answerBlocks.ts
st answerBlocks.ts; run 2; put_back
```

3. **A pattern that its sentence with a core does not follow:**

```sh
sed -i '' "s/\"I'm planning to ~\"/\"I am planning to ~\"/" src/phraseSets/chunkSet.ts
st phraseSets/chunkSet.ts; run 3; put_back
```

`st` must print 1 and 1 in every step. Each run has 1075 tests. The runs must report:

- step 2, 5 failed and 1070 passed: 1 in `src/answerBlocks.test.ts`, 3 in `src/Practice.test.tsx` and 1 in `src/App.test.tsx`, "the first sentence of 練習する keeps its answer back … (spec 162)";
- step 3, 8 failed and 1067 passed: 4 in `src/phraseSets/chunkSet.test.ts`, among them "every sentence of the chunk set has a valid split … (spec 200)", 2 in `src/phraseSets/chunkSwaps.test.ts`, 1 in `src/swapCards.test.ts` and 1 in `src/phraseSets/chunkExamples.test.ts`.

4. Remove the copy and check that nothing is left changed:

```sh
git diff origin/main...HEAD -- src | git patch-id --stable | tee -a .koba/evidence/201/ac4.txt
command rm .bak/s201/*.orig .bak/s201/phraseSets/*.orig && rmdir .bak/s201/phraseSets .bak/s201 .bak
git status --short -- . ':!.koba'
```

The patch id must be the id of AC-1, and `git status` must print nothing. `.bak/` is never committed.

## Seen when this spec was written

On `proto/201`, on `origin/main` at `ca06309`: `npx tsc --noEmit`, `npm run -s lint` and `npx jest` passed, with 1075 tests in 75 test files, and the two changed files alone passed with 395. The breaks of steps 2 and 3 gave the counts written under step 3. With the two test files of `origin/main`, step 2 failed 4 and step 3 failed 7: the two tests this spec changes passed both breaks.

## Decisions for a human

None.
