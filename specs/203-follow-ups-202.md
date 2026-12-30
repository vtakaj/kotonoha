---
id: 203
title: Tests and one extension — the verifier follow-up of spec 202 — the test of the new cores also checks that a new core is none of the split cores of the pattern's phrases, and the extension of I'll be out ~ gets a core that passes it (I'll be out of the office next Monday.)
status: approved                  # draft / approved / done (only a human can set approved)
work_item: work-items/203-follow-ups-202.md
irreversible: []
issues: [818]
human_check:
  - "The changed extension of I'll be out ~ (a proposal, like the other extensions of spec 202): I'll be out of the office next Monday. (core I'll be out of the office, chunk next Monday, 来週の月曜は会社にいません), in place of I'll be out tomorrow morning. — that it is natural, that the Japanese says the same, and that I'll be out of the office is a core the owner counts as new (\"Decisions for a human\")"
---

## Purpose

What the owner relies on in spec 202 stays checked, and what it says is true: an extension with no `from` has a new core. The test took a core for new when it was no whole phrase of its pattern, so `I'll be out`, the core both phrases of `I'll be out ~` are split at (spec 200), passed as new. The test now catches that, and the one extension it catches gets a new core. Nothing the learner sees or does changes: nothing reads the extensions yet.

## Before this spec

The patch was made on `proto/203`, a branch on `origin/main` at `2affd2c` (with spec 202 merged). Before applying it, check, from the root of the repository:

```sh
git fetch origin
git grep -il 'spec 203' -- src | wc -l
git apply --check work-items/203-follow-ups-202.patch
```

`git grep … | wc -l` must print `0` (not applied yet), and `git apply --check` must succeed. If `git apply --check` fails, do not change the patch by hand and do not apply it with `--3way` or `--reject`: stop, write a record that names the hunks that failed (the output of `git apply --check -v work-items/203-follow-ups-202.patch`), and leave the patch to be made again on the new `origin/main`. The id of AC-1, the counts of AC-2 to AC-5 and the list of changed tests are then written again from the new patch.

## Scope

- In scope: `src/phraseSets/chunkExtensions.test.ts` (one assertion) and `src/phraseSets/chunkExtensions.ts` (the extension of `be-out`, and the comment on `from`)
- Out of scope: every other file. No change to `CHUNK_SET` and the cores of spec 200, to the swaps (spec 126), the examples (spec 130), to `specs/202-extensions.md`, `e2e/`, `docs/`, `design/`, `store-listing/`, `app.json`, or to the evidence of merged specs. No new dependency

## The change

The change is exactly what `work-items/203-follow-ups-202.patch` makes: apply it with `git apply work-items/203-follow-ups-202.patch` and change nothing else.

The point of the issue, and what covers it:

| Point | Covered by |
|---|---|
| #818: without `from`, the test does not check that the core differs from the spec-200 `core` of the pattern's phrases, so `be-out` passes as "new" | One assertion more: an extension with no `from` has a core that is not the `core` of any phrase of its pattern (compared as the whole phrases are: trimmed, in lower case). `be-out` fails it, so its extension is changed (below) |

The other 3 new cores pass the assertion, and are not changed: `Ideally, we'd meet` (the phrases are split at `Ideally, we'd finish it` and `Ideally, we'd have one more person`), `Looks like there's a typo` (`… a problem`, `… a conflict`) and `It takes about an hour` (`… 10 minutes`, `… 20 minutes`).

The changed extension:

| | Core | Chunk after it | Target | Japanese |
|---|---|---|---|---|
| spec 202 | I'll be out | tomorrow morning | I'll be out tomorrow morning. | 明日の午前はいません |
| this spec | I'll be out of the office | next Monday | I'll be out of the office next Monday. | 来週の月曜は会社にいません |

It follows the rules of spec 202: the core is a short sentence of the pattern, the chunk is one chunk of two words, the end mark is the pattern's, and neither the English nor the Japanese is a phrase, swap or example of the pattern. The count of spec 202 does not change: 33 extensions build on a sentence in one block and 4 have a new core. The table of spec 202 stays as it was written; this spec is the record of the change.

No test is added or renamed, so the number of tests does not change. The issue is closed by the implementation PR.

### Every visible change

None. Nothing in the app reads `chunkExtensions.ts`.

### Renamed and changed existing tests (0)

None.

### Changed existing tests, not renamed (1)

- `src/phraseSets/chunkExtensions.test.ts`: "33 extensions build on a sentence in one block of their pattern (the same core, one chunk more); the 4 others have a new core (spec 202)" (one assertion added)

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/203-follow-ups-202.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src` piped to `git patch-id --stable` prints the same id as `git patch-id --stable < work-items/203-follow-ups-202.patch` (`df1e72cb7b71804279fc53b80a8a96cfd70182d3` when this spec was written, from `git diff HEAD~1 HEAD -- src` on `proto/203`) |
| AC-2 | The tests of the changed file pass | The commands of "The tests (AC-2)": `ac2.txt` counts `5 passed` and no `failed` |
| AC-3 | Only the files in Scope change, and the existing tests change only as listed | `git diff --name-only origin/main...HEAD` prints only the files of Scope, `specs/203-follow-ups-202.md`, `work-items/203-follow-ups-202.md`, `work-items/203-follow-ups-202.patch` and files under `.koba/evidence/203/`. `git diff origin/main...HEAD -- ':(glob)src/**/*.test.ts*' \| grep -cE '^[-+]\s*(test\|it\|describe)\('` prints `0`. `git diff origin/main...HEAD -- src \| grep -E '^-' \| grep -vc '^---'` prints `2` |
| AC-4 | The tests catch a new core that is a split core of the pattern's phrases, for `be-out` as spec 202 had it and for another pattern | The steps of "Breaking the data (AC-4)" |
| AC-5 | The checks pass, and the number of tests is the same | `.koba/verify.sh` passes, and its `Tests:` line counts as many tests as the `Tests:` line of `.koba/evidence/203/baseline.txt`, the summary `koba-run` keeps of its run on the branch before the change (do not write that file by hand) (1080 and 1080 when this spec was written) |

## The tests (AC-2)

```sh
mkdir -p .koba/evidence/203
E=.koba/evidence/203
npx jest src/phraseSets/chunkExtensions.test.ts > $E/ac2-full.txt 2>&1
grep -e '● ' -e 'Tests:' $E/ac2-full.txt | grep -v '● Console' > $E/ac2.txt
command rm $E/ac2-full.txt
```

## Breaking the data (AC-4)

Run the steps after the change is committed on the branch, in zsh on macOS (the `sed -i ''` lines are for its BSD sed, and `${=F}` splits the list in zsh), from the root of the repository. Each break changes one line of `src/phraseSets/chunkExtensions.ts` and is for the run only; each run is the whole suite. `run` is the helper of spec 199: it leaves out jest's `Summary of all failing tests` repeat and the `● Console` lines.

1. Keep a copy of the file the steps change (temporary), and set the helpers:

```sh
mkdir -p .bak/s203/phraseSets .koba/evidence/203
: > .koba/evidence/203/ac4.txt
F="phraseSets/chunkExtensions.ts"
for f in ${=F}; do command cp -f "src/$f" ".bak/s203/$f.orig"; done
put_back() { for f in ${=F}; do command cp -f ".bak/s203/$f.orig" "src/$f"; done; }
run() { echo "== $1" >> .koba/evidence/203/ac4.txt; npx jest 2>&1 | awk '/^Summary of all failing tests/{s=1} /^Tests:/{s=0} !s' | grep -e '^FAIL' -e '  ● ' -e 'Tests:' | grep -v '● Console' | tee -a .koba/evidence/203/ac4.txt; }
st() { git diff --no-index --numstat ".bak/s203/$1.orig" "src/$1" | cut -f1,2 | tee -a .koba/evidence/203/ac4.txt; }
P=phraseSets/chunkExtensions.ts
```

2. **The extension of `be-out` as spec 202 had it** (its core is the split core of both phrases):

```sh
sed -i '' "s/^  'be-out': .*\$/  'be-out': { core: \"I'll be out\", chunk: 'tomorrow morning', native: '明日の午前はいません', target: \"I'll be out tomorrow morning.\" },/" src/$P
st $P; run 2; put_back
```

3. **Another new core that is a split core** (the second phrase of It takes about ~ is split at It takes about 20 minutes):

```sh
sed -i '' "s/^  'takes-about': .*\$/  'takes-about': { core: 'It takes about 20 minutes', chunk: 'by bike', native: '自転車で約20分かかります', target: 'It takes about 20 minutes by bike.' },/" src/$P
st $P; run 3; put_back
```

`st` must print 1 and 1 in both steps. Each run has 1080 tests. Both runs must report 1 failed and 1079 passed, under `FAIL src/phraseSets/chunkExtensions.test.ts`: "33 extensions build on a sentence in one block of their pattern … (spec 202)".

4. Remove the copy and check that nothing is left changed:

```sh
git diff origin/main...HEAD -- src | git patch-id --stable | tee -a .koba/evidence/203/ac4.txt
command rm .bak/s203/phraseSets/*.orig && rmdir .bak/s203/phraseSets .bak/s203 .bak
git status --short -- . ':!.koba'
```

The patch id must be the id of AC-1, and `git status` must print nothing. `.bak/` is never committed.

## Seen when this spec was written

On `proto/203`, on `origin/main` at `2affd2c`: `npx tsc --noEmit`, `npm run -s lint` and `npx jest` passed, with 1080 tests in 76 test files, and the changed test file alone passed with 5. With the data of `origin/main` and the new test, 1 failed and 4 passed (`be-out`). The breaks of steps 2 and 3 gave the counts written under step 3; with the test file of `origin/main`, both passed all 5 tests of the file. `git apply --check` of the patch succeeded on a clean worktree of `origin/main` at `2affd2c`. The app was not run (nothing visible changes).

## Decisions for a human

- **A new core for `be-out`** (assistant's choice): I'll be out of the office + next Monday. It is one line of data, and the test's rule stays one sentence: with `from` the core is a sentence already said, without it the core is new. Check the sentence. One doubt: every core of `I'll be out ~` starts with `I'll be out`, so this one is the split core of spec 200 made longer by `of the office`. It is a set expression, and is counted here as one core.
- **The alternative, not taken**: keep I'll be out tomorrow morning. and say the relation as it is, with a second optional field (for example `splitOf: 0`, "the core of this extension is the core phrase 1 is split at"). It keeps the sentence, and it is the second choice spec 202 asked the owner about ("reuse a core of spec 200 with another chunk"). It changes the type, the comment, the test and its title (33 built on a sentence, 1 on a split core, 3 new) for one pattern, so it is the larger change. Take it if the learner should move from the split sentences of `be-out` to the same core.
