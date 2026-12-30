---
id: 205
title: Tests and one comment — the verifier follow-ups of spec 204 — the test of the extension card and the test of the blocks of an extension each check one case written out, and the comment of chunkExtensions.ts says who reads it
status: done                          # draft / approved / done (only a human can set approved)
work_item: work-items/205-follow-ups-204.md
irreversible: []
issues: [823]
human_check: []
---

## Purpose

What the owner relies on in spec 204 stays checked. Its tests of the extension card and of the blocks of an extension build the expected values the way the app does, so a change both follow passes. Each now also checks one case written out. A comment that said nothing reads the extensions, which spec 204 made untrue, is corrected. Nothing the learner sees or does changes.

## Before this spec

The patch was made on `proto/205`, a branch on `origin/main` at `2cdda7e` (with specs 203 and 204 merged). Before applying it, check, from the root of the repository:

```sh
git fetch origin
git grep -il 'spec 205' -- src | wc -l
git apply --check work-items/205-follow-ups-204.patch
```

`git grep … | wc -l` must print `0` (not applied yet), and `git apply --check` must succeed. If `git apply --check` fails, do not change the patch by hand and do not apply it with `--3way` or `--reject`: stop, write a record that names the hunks that failed (the output of `git apply --check -v work-items/205-follow-ups-204.patch`), and leave the patch to be made again on the new `origin/main`. The id of AC-1, the counts of AC-2 to AC-5 and the list of changed tests are then written again from the new patch.

## Scope

- In scope: `src/extensionCard.test.ts` and `src/answerBlocks.test.ts` (one assertion each) and `src/phraseSets/chunkExtensions.ts` (the comment at its top)
- Out of scope: every other file. No production code and no data changes. No change to `e2e/`, `docs/`, `design/`, `store-listing/`, `app.json`, or to the evidence of merged specs. No new dependency

## The change

The change is exactly what `work-items/205-follow-ups-204.patch` makes: apply it with `git apply work-items/205-follow-ups-204.patch` and change nothing else.

The points, and what covers each:

| Point | Covered by |
|---|---|
| #823: the test of the extension card builds each expected card from `CHUNK_EXTENSIONS` with the same template as `extensionCardOf` | One assertion more: the card of `walk-you-through`, written out (id `extension:walk-you-through`, its Japanese and I'll walk you through the steps after lunch.) |
| #823: the test of the blocks of an extension counts the expected blocks with `splitWords`, as `answerBlocks` does | One assertion more: `answerBlocks` of I'll walk you through the steps after lunch. is `[6, 8]` (6 words of the core, 8 of the sentence) |
| The comment of `chunkExtensions.ts` says nothing reads the file yet | It says `extensionCard.ts` and `answerBlocks.ts` read it (spec 204) |

No test is added or renamed, so the number of tests does not change. The issue is closed by the implementation PR.

### Every visible change

None.

### Renamed and changed existing tests (0)

None.

### Changed existing tests, not renamed (2)

- `src/extensionCard.test.ts`: "every pattern of the chunk set has its extension as a phrase shown like one and never stored; any other pattern has none (spec 204)" (one assertion added)
- `src/answerBlocks.test.ts`: "the extension of every pattern is two blocks, its core and then the whole; a sentence that is not word for word an extension gets the word at a time (spec 204)" (one assertion added)

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/205-follow-ups-204.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src` piped to `git patch-id --stable` prints the same id as `git patch-id --stable < work-items/205-follow-ups-204.patch` (`406f52206e65f09775f64057256317b0de372641` when this spec was written, from `git diff HEAD~1 HEAD -- src` on `proto/205`) |
| AC-2 | The tests of the changed test files pass | The commands of "The tests (AC-2)": `ac2.txt` counts `4 passed` and no `failed` |
| AC-3 | Only the files in Scope change, the existing tests change only as listed, and the source file changes only in its comment | `git diff --name-only origin/main...HEAD` prints only the files of Scope, `specs/205-follow-ups-204.md`, `work-items/205-follow-ups-204.md`, `work-items/205-follow-ups-204.patch` and files under `.koba/evidence/205/`. `git diff origin/main...HEAD -- ':(glob)src/**/*.test.ts*' \| grep -cE '^[-+]\s*(test\|it\|describe)\('` prints `0`. `git diff origin/main...HEAD -- src \| grep -E '^-' \| grep -vc '^---'` prints `1`. `git diff origin/main...HEAD -- src/phraseSets/chunkExtensions.ts \| grep -E '^[-+]' \| grep -vE '^(---\|\+\+\+)' \| grep -vcE '^[-+]\s*//'` prints `0` |
| AC-4 | The written-out cases catch a change of the data that the tests of spec 204 pass | The steps of "Breaking the data (AC-4)" |
| AC-5 | The checks pass, and the number of tests is the same | `.koba/verify.sh` passes, and its `Tests:` line counts as many tests as the `Tests:` line of `.koba/evidence/205/baseline.txt`, the summary `koba-run` keeps of its run on the branch before the change (do not write that file by hand) (1087 and 1087 when this spec was written) |

## The tests (AC-2)

```sh
mkdir -p .koba/evidence/205
E=.koba/evidence/205
npx jest src/extensionCard.test.ts src/answerBlocks.test.ts > $E/ac2-full.txt 2>&1
grep -e '● ' -e 'Tests:' $E/ac2-full.txt | grep -v '● Console' > $E/ac2.txt
command rm $E/ac2-full.txt
```

## Breaking the data (AC-4)

Run the steps after the change is committed on the branch, in zsh on macOS (the `sed -i ''` lines are for its BSD sed, and `${=F}` splits the list in zsh), from the root of the repository. Each break changes one line of `src/phraseSets/chunkExtensions.ts` and is for the run only; each run is the whole suite. `run` is the helper of spec 199: it leaves out jest's `Summary of all failing tests` repeat and the `● Console` lines. Each break is run twice: with the tests of this spec, and with the two test files as they were before it.

1. Keep a copy of the files the steps change (temporary), and set the helpers:

```sh
mkdir -p .bak/s205/phraseSets .koba/evidence/205
: > .koba/evidence/205/ac4.txt
F="phraseSets/chunkExtensions.ts extensionCard.test.ts answerBlocks.test.ts"
for f in ${=F}; do command cp -f "src/$f" ".bak/s205/$f.orig"; done
put_back() { for f in ${=F}; do command cp -f ".bak/s205/$f.orig" "src/$f"; done; }
run() { echo "== $1" >> .koba/evidence/205/ac4.txt; npx jest 2>&1 | awk '/^Summary of all failing tests/{s=1} /^Tests:/{s=0} !s' | grep -e '^FAIL' -e '  ● ' -e 'Tests:' | grep -v '● Console' | tee -a .koba/evidence/205/ac4.txt; }
st() { git diff --no-index --numstat ".bak/s205/$1.orig" "src/$1" | cut -f1,2 | tee -a .koba/evidence/205/ac4.txt; }
old_tests() { for f in extensionCard.test.ts answerBlocks.test.ts; do git show "$(git merge-base origin/main HEAD):src/$f" > "src/$f"; done; }
P=phraseSets/chunkExtensions.ts
```

2. **Another chunk for `walk-you-through`** (after dinner in place of after lunch, in `chunk` and `target`):

```sh
sed -i '' "/^  'walk-you-through': /s/after lunch/after dinner/g" src/$P
st $P; run 2; put_back
sed -i '' "/^  'walk-you-through': /s/after lunch/after dinner/g" src/$P
old_tests; st $P; run '2, tests before this spec'; put_back
```

3. **Another Japanese for `walk-you-through`:**

```sh
sed -i '' "/^  'walk-you-through': /s/昼食のあとで/夕食のあとで/" src/$P
st $P; run 3; put_back
sed -i '' "/^  'walk-you-through': /s/昼食のあとで/夕食のあとで/" src/$P
old_tests; st $P; run '3, tests before this spec'; put_back
```

`st` must print 1 and 1 each time. Each run has 1087 tests. The runs must report:

- step 2, 2 failed and 1085 passed: the changed test of `src/extensionCard.test.ts` and the changed test of `src/answerBlocks.test.ts` (the sentence written out is no longer an extension);
- step 3, 1 failed and 1086 passed: the changed test of `src/extensionCard.test.ts`;
- both steps with the tests before this spec, 1087 passed.

4. Remove the copy and check that nothing is left changed:

```sh
git diff origin/main...HEAD -- src | git patch-id --stable | tee -a .koba/evidence/205/ac4.txt
command rm .bak/s205/*.orig .bak/s205/phraseSets/*.orig && rmdir .bak/s205/phraseSets .bak/s205 .bak
git status --short -- . ':!.koba'
```

The patch id must be the id of AC-1, and `git status` must print nothing. `.bak/` is never committed.

## Seen when this spec was written

On `proto/205`, on `origin/main` at `2cdda7e`: `npx tsc --noEmit`, `npm run -s lint` and `npx jest` passed, with 1087 tests in 77 test files, and the two changed test files alone passed with 4. The breaks of steps 2 and 3 gave the counts written above, with the new tests and with the tests of `origin/main`. `git apply --check` of the patch succeeded on a clean worktree of `origin/main` at `2cdda7e`. The app was not run (nothing visible changes).

## Decisions for a human

None.
