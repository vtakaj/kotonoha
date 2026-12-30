---
id: 207
title: Tests only — the verifier follow-up of spec 206 — the app-level test of 例を見る on the screen of 続きを言う also checks that the model comes before the first of the two sentences
status: done                          # draft / approved / done (only a human can set approved)
work_item: work-items/207-follow-ups-206.md
irreversible: []
issues: [828]
human_check: []
---

## Purpose

What the owner relies on in spec 206 stays checked through the whole app: after 例を見る on 続きを言う, the model (the extension of the pattern) is shown first. The test of `src/App.test.tsx` checked which sentence the model is, not where it stands. It now checks that too. Nothing the learner sees or does changes.

## Before this spec

The patch was made on `proto/207`, a branch on `origin/koba/206-continue-model` at `edc1329` (the implementation of spec 206, PR #827, not yet merged into `main`). Apply it after #827 is merged. Before applying it, check, from the root of the repository:

```sh
git fetch origin
git grep -l 'spec 206' -- src/App.test.tsx | wc -l
git grep -il 'spec 207' -- src | wc -l
git apply --check work-items/207-follow-ups-206.patch
```

The first `git grep … | wc -l` must print `1` (spec 206 is merged), the second `0` (not applied yet), and `git apply --check` must succeed. If `git apply --check` fails, do not change the patch by hand and do not apply it with `--3way` or `--reject`: stop, write a record that names the hunks that failed (the output of `git apply --check -v work-items/207-follow-ups-206.patch`), and leave the patch to be made again on the new `origin/main`. The id of AC-1, the counts of AC-2 to AC-5 and the list of changed tests are then written again from the new patch.

## Scope

- In scope: `src/App.test.tsx` (one assertion, and the import of the helper it uses)
- Out of scope: every other file. No production code and no data changes. No change to `e2e/`, `docs/`, `design/`, `store-listing/`, `app.json`, or to the evidence of merged specs. No new dependency

## The change

The change is exactly what `work-items/207-follow-ups-206.patch` makes: apply it with `git apply work-items/207-follow-ups-206.patch` and change nothing else.

The point of the issue, and what covers it:

| Point | Covered by |
|---|---|
| #828: the app-level test of 例を見る on the screen of 続きを言う does not check that `continue-model` comes before the first `continue-example` | One assertion more, in the way of the test of spec 206 in `src/Practice.test.tsx`: in the panel `continue-examples`, `placeIn` of `continue-model` is less than `placeIn` of the first `continue-example`. `placeIn` and `TreeNode` are imported from `lookHelpers.testutil` |

No test is added or renamed, so the number of tests does not change. The issue is closed by the implementation PR.

### Every visible change

None.

### Renamed and changed existing tests (0)

None.

### Changed existing tests, not renamed (1)

- `src/App.test.tsx`: "例を見る on the screen of 続きを言う shows the extension of the pattern of the opening first (spec 206)" (one assertion added)

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/207-follow-ups-206.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src` piped to `git patch-id --stable` prints the same id as `git patch-id --stable < work-items/207-follow-ups-206.patch` (`22ce950a23cfc674c86ab724ebfff8c39c43f103` when this spec was written, from `git diff HEAD~1 HEAD -- src` on `proto/207`) |
| AC-2 | The tests of the changed test file pass | The commands of "The tests (AC-2)": `ac2.txt` counts `389 passed` and no `failed` |
| AC-3 | Only the file in Scope changes, and the existing tests change only as listed | `git diff --name-only origin/main...HEAD` prints only the file of Scope, `specs/207-follow-ups-206.md`, `work-items/207-follow-ups-206.md`, `work-items/207-follow-ups-206.patch` and files under `.koba/evidence/207/`. `git diff origin/main...HEAD -- ':(glob)src/**/*.test.ts*' \| grep -cE '^[-+]\s*(test\|it\|describe)\('` prints `0`. `git diff origin/main...HEAD -- src \| grep -E '^-' \| grep -vc '^---'` prints `1` (the import line) |
| AC-4 | The test of the app catches a model shown after the two sentences, which it passed before this spec | The steps of "Breaking the app (AC-4)" |
| AC-5 | The checks pass, and the number of tests is the same | `.koba/verify.sh` passes, and its `Tests:` line counts as many tests as the `Tests:` line of `.koba/evidence/207/baseline.txt`, the summary `koba-run` keeps of its run on the branch before the change (do not write that file by hand) (1091 and 1091 when this spec was written) |

## The tests (AC-2)

```sh
mkdir -p .koba/evidence/207
E=.koba/evidence/207
npx jest src/App.test.tsx > $E/ac2-full.txt 2>&1
grep -e '● ' -e 'Tests:' $E/ac2-full.txt | grep -v '● Console' > $E/ac2.txt
command rm $E/ac2-full.txt
```

## Breaking the app (AC-4)

Run the steps after the change is committed on the branch, in zsh on macOS (`${=F}` splits the list in zsh), from the root of the repository. The break moves one block of `src/ContinueIt.tsx`, the model, below the two sentences, and is for the run only; each run is the whole suite. `run` is the helper of spec 199: it leaves out jest's `Summary of all failing tests` repeat and the `● Console` lines. The break is run twice: with the test of this spec, and with `src/App.test.tsx` as it was before it.

1. Keep a copy of the files the steps change (temporary), and set the helpers:

```sh
mkdir -p .bak/s207 .koba/evidence/207
: > .koba/evidence/207/ac4.txt
F="ContinueIt.tsx App.test.tsx"
for f in ${=F}; do command cp -f "src/$f" ".bak/s207/$f.orig"; done
put_back() { for f in ${=F}; do command cp -f ".bak/s207/$f.orig" "src/$f"; done; }
run() { echo "== $1" >> .koba/evidence/207/ac4.txt; npx jest 2>&1 | awk '/^Summary of all failing tests/{s=1} /^Tests:/{s=0} !s' | grep -e '^FAIL' -e '  ● ' -e 'Tests:' | grep -v '● Console' | tee -a .koba/evidence/207/ac4.txt; }
st() { git diff --no-index --numstat ".bak/s207/$1.orig" "src/$1" | cut -f1,2 | tee -a .koba/evidence/207/ac4.txt; }
old_tests() { git show "$(git merge-base origin/main HEAD):src/App.test.tsx" > src/App.test.tsx; }
P=ContinueIt.tsx
brk() { perl -0pi -e 's/^(            \{model \? \(\n.*?^            \) : null\}\n)(            \{examples\.map\(.*?^            \)\)\}\n)/$2$1/ms' src/$P; }
```

2. **The model after the two sentences:**

```sh
brk; st $P; run 2; put_back
brk; old_tests; st $P; run '2, tests before this spec'; put_back
```

`st` must print 5 and 5 each time. Each run has 1091 tests. The runs must report:

- with the test of this spec, 2 failed and 1089 passed: `FAIL src/ContinueIt.test.tsx` "例を見る shows the model first, … (spec 206)" and `FAIL src/App.test.tsx` "例を見る on the screen of 続きを言う shows the extension of the pattern of the opening first (spec 206)";
- with the test before this spec, 1 failed and 1090 passed: the test of `src/ContinueIt.test.tsx` only. The test of the app passes.

3. Remove the copy and check that nothing is left changed:

```sh
git diff origin/main...HEAD -- src | git patch-id --stable | tee -a .koba/evidence/207/ac4.txt
command rm .bak/s207/*.orig && rmdir .bak/s207 .bak
git status --short -- . ':!.koba'
```

The patch id must be the id of AC-1, and `git status` must print nothing. `.bak/` is never committed.

## Seen when this spec was written

On `proto/207`, on `origin/koba/206-continue-model` at `edc1329`: `npx tsc --noEmit`, `npm run -s lint` and `npx jest` passed, with 1091 tests in 77 test files, and `src/App.test.tsx` alone passed with 389. The break of step 2 gave the counts written above, with the new test and with the test of `edc1329`, which stood for the one of the merge base (the copies and the output were kept outside the repository for that run). `git apply --check` of the patch succeeded on a clean worktree of `origin/koba/206-continue-model` at `edc1329`. The app was not run (nothing visible changes).

## Decisions for a human

None.
