---
id: 209
title: Tests only — the verifier follow-up of spec 208 — the test from the wait to the whole answer also checks that the styles of the card and of the pair are the same before and after the answer shows
status: done                          # draft / approved / done (only a human can set approved)
work_item: work-items/209-follow-ups-208.md
irreversible: []
issues: [835]
human_check: []
---

## Purpose

What the owner relies on in spec 208 stays checked: the card keeps its height when the answer shows. The test of `src/Practice.test.tsx` checked this only by what the card holds and in what order, so a style of the card or of the pair that depends on the wait passed it. It now also checks that the styles of the two are the same before and after the answer shows. Nothing the learner sees or does changes.

## Before this spec

The patch was made on `proto/209`, a branch on `origin/main` at `3cb23e6` (with spec 208 merged). Before applying it, check, from the root of the repository:

```sh
git fetch origin
git grep -l 'spec 208' -- src/Practice.test.tsx | wc -l
git grep -il 'spec 209' -- src | wc -l
git apply --check work-items/209-follow-ups-208.patch
```

The first `git grep … | wc -l` must print `1` (spec 208 is merged), the second `0` (not applied yet), and `git apply --check` must succeed. If `git apply --check` fails, do not change the patch by hand and do not apply it with `--3way` or `--reject`: stop, write a record that names the hunks that failed (the output of `git apply --check -v work-items/209-follow-ups-208.patch`), and leave the patch to be made again on the new `origin/main`. The id of AC-1, the counts of AC-2 to AC-5 and the list of changed tests are then written again from the new patch.

## Scope

- In scope: `src/Practice.test.tsx` (the assertions of one test)
- Out of scope: every other file. No production code and no data changes. No change to `e2e/`, `docs/`, `design/`, `store-listing/`, `app.json`, or to the evidence of merged specs. No new dependency

## The change

The change is exactly what `work-items/209-follow-ups-208.patch` makes: apply it with `git apply work-items/209-follow-ups-208.patch` and change nothing else.

The point of the issue, and what covers it:

| Point | Covered by |
|---|---|
| #835: the check that the card keeps its height is only structural, so a height or padding that depends on `waiting` is not caught | The flattened styles (`styleOf`) of `answer-card` and `answer-pair` are kept while the first sentence waits, and compared with them after the delay, after the second block, after the last word, and on the next sentence after 答えを見る |

No test is added or renamed, so the number of tests does not change. The issue is closed by the implementation PR.

### Every visible change

None.

### Renamed and changed existing tests (0)

None.

### Changed existing tests, not renamed (1)

- `src/Practice.test.tsx`: "from the wait to the whole answer, through the two blocks and 答えを見る, the Japanese keeps its place and the answer its words; the bar and the note keep their place, unseen (spec 208)" (assertions added)

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/209-follow-ups-208.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src` piped to `git patch-id --stable` prints the same id as `git patch-id --stable < work-items/209-follow-ups-208.patch` (`eeaa619ee60a089114d03982b5abe54e66c75c61` when this spec was written, from `git diff HEAD~1 HEAD -- src` on `proto/209`) |
| AC-2 | The tests of the changed test file pass | The commands of "The tests (AC-2)": `ac2.txt` counts `183 passed` and no `failed` |
| AC-3 | Only the file in Scope changes, and the existing tests change only as listed | `git diff --name-only origin/main...HEAD` prints only the file of Scope, `specs/209-follow-ups-208.md`, `work-items/209-follow-ups-208.md`, `work-items/209-follow-ups-208.patch` and files under `.koba/evidence/209/`. `git diff origin/main...HEAD -- ':(glob)src/**/*.test.ts*' \| grep -cE '^[-+]\s*(test\|it\|describe)\('` prints `0`. `git diff origin/main...HEAD -- src \| grep -E '^-' \| grep -vc '^---'` prints `0` (lines are only added) |
| AC-4 | The test catches a card or a pair whose style changes when the answer shows, which it passed before this spec | The steps of "Breaking the app (AC-4)" |
| AC-5 | The checks pass, and the number of tests is the same | `.koba/verify.sh` passes, and its `Tests:` line counts as many tests as the `Tests:` line of `.koba/evidence/209/baseline.txt`, the summary `koba-run` keeps of its run on the branch before the change (do not write that file by hand) (1095 and 1095 when this spec was written) |

## The tests (AC-2)

```sh
mkdir -p .koba/evidence/209
E=.koba/evidence/209
npx jest src/Practice.test.tsx > $E/ac2-full.txt 2>&1
grep -e '● ' -e 'Tests:' $E/ac2-full.txt | grep -v '● Console' > $E/ac2.txt
command rm $E/ac2-full.txt
```

## Breaking the app (AC-4)

Run the steps after the change is committed on the branch, in zsh on macOS (the `sed -i ''` lines are for its BSD sed), from the root of the repository. Each break changes one line of `src/Practice.tsx`, a style that depends on the wait, and is for the run only; each run is the whole suite. `run` is the helper of spec 199: it leaves out jest's `Summary of all failing tests` repeat and the `● Console` lines. Each break is run twice: with the test of this spec, and with `src/Practice.test.tsx` as it was before it.

1. Keep a copy of the files the steps change (temporary), and set the helpers:

```sh
mkdir -p .bak/s209 .koba/evidence/209
: > .koba/evidence/209/ac4.txt
P=Practice.tsx
T=Practice.test.tsx
command cp -f "src/$P" ".bak/s209/$P.orig"
command cp -f "src/$T" ".bak/s209/$T.orig"
put_back() { command cp -f ".bak/s209/$P.orig" "src/$P"; command cp -f ".bak/s209/$T.orig" "src/$T"; }
run() { echo "== $1" >> .koba/evidence/209/ac4.txt; npx jest 2>&1 | awk '/^Summary of all failing tests/{s=1} /^Tests:/{s=0} !s' | grep -e '^FAIL' -e '  ● ' -e 'Tests:' | grep -v '● Console' | tee -a .koba/evidence/209/ac4.txt; }
st() { git diff --no-index --numstat ".bak/s209/$P.orig" "src/$P" | cut -f1,2 | tee -a .koba/evidence/209/ac4.txt; }
old_tests() { git show "$(git merge-base origin/main HEAD):src/$T" > "src/$T"; }
brk_card() { sed -i '' 's/^\(        <View testID="answer-card" accessible={false} style=\){styles\.answerCard}>$/\1{[styles.answerCard, !waiting \&\& { paddingVertical: 8 }]}>/' src/$P; }
brk_pair() { sed -i '' 's/^\(          <View testID="answer-pair" style=\){styles\.answerPair}>$/\1{[styles.answerPair, !waiting \&\& { gap: 0 }]}>/' src/$P; }
```

2. **The padding of the card shrinks when the answer shows:**

```sh
brk_card; st; run 2; put_back
brk_card; old_tests; st; run '2, tests before this spec'; put_back
```

3. **The gap of the pair closes when the answer shows:**

```sh
brk_pair; st; run 3; put_back
brk_pair; old_tests; st; run '3, tests before this spec'; put_back
```

`st` must print 1 and 1 each time. Each run has 1095 tests. In steps 2 and 3 the runs must report:

- with the test of this spec, 1 failed and 1094 passed: `FAIL src/Practice.test.tsx` "from the wait to the whole answer, through the two blocks and 答えを見る, … (spec 208)";
- with the test before this spec, 1095 passed.

4. Remove the copy and check that nothing is left changed:

```sh
git diff origin/main...HEAD -- src | git patch-id --stable | tee -a .koba/evidence/209/ac4.txt
command rm .bak/s209/*.orig && rmdir .bak/s209 .bak
git status --short -- . ':!.koba'
```

The patch id must be the id of AC-1, and `git status` must print nothing. `.bak/` is never committed.

## Seen when this spec was written

On `proto/209`, on `origin/main` at `3cb23e6`: `npx tsc --noEmit`, `npm run -s lint` and `npx jest` passed, with 1095 tests in 77 test files, and `src/Practice.test.tsx` alone passed with 183. The breaks of steps 2 and 3 gave the counts written above, with the new test and with the test of `3cb23e6` (the copies and the output were kept outside the repository for that run). `git apply --check` of the patch succeeded on a clean worktree of `origin/main` at `3cb23e6`. The app was not run (nothing visible changes).

## Decisions for a human

None.
