---
id: 158
title: The follow-ups of spec 157 — the 疑問形 card checks its English answer, and the five patterns that ask check their examples against table B
status: approved                  # draft / approved / done (only a human can set approved)
work_item: work-items/158-follow-ups-157.md
irreversible: []
issues: [662]
human_check: []
---

## Purpose

The verifier passed spec 157 and left two points that did not block the merge (#662). This spec takes both, in the tests only: the test of the 疑問形 card in 練習する also checks the English answer it reveals, and the test of the five patterns that ask compares their examples (`CHUNK_EXAMPLES`) with table B of `specs/157-question-forms.md` instead of only checking that they are defined. Nothing the app does changes.

Refs #662.

## Before this spec

Spec 157 is in main. The patch was made on main fcb561e.

## Scope

- In scope: `src/App.test.tsx`, `src/phraseSets/chunkSwaps.test.ts`
- Out of scope: every other file, including `src/phraseSets/chunkSwaps.ts`, `src/phraseSets/chunkExamples.ts` and every other file of the app, `e2e/` and `docs/`. No new dependency

## The change

The change is exactly what `work-items/158-follow-ups-157.patch` makes: apply it with `git apply work-items/158-follow-ups-157.patch` and change nothing else. Do not run `npm install`. If the patch does not apply, stop and write a record instead of changing it.

Two existing tests get stronger checks; none is added, renamed or removed:

| File | Test | What it checks | Issue |
|---|---|---|---|
| `src/App.test.tsx` | "練習する shows the 疑問形 card of today's pattern second among its swaps, labelled 替えて言う・疑問形 with the 型 chip, and saves nothing (spec 157)" | After the 疑問形 card is revealed, beside the Japanese 週末を楽しみにしていますか, the screen shows the English answer "Are you looking forward to the weekend?" (`screen.getByText`), word for word | #662 (1) |
| `src/phraseSets/chunkSwaps.test.ts` | "the five patterns of spec 157 have three swaps of three kinds each, as the others, and an example (spec 157)" | The examples of the five patterns, in the order of table B, are compared with `toEqual` as pairs of the id and its example (`native` and `target`), with the strings of table B, in place of one `toBeDefined` per pattern | #662 (2) |

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | The two commands of "The patch (AC-1)" below |
| AC-2 | The two changed tests pass | The commands of "The changed tests (AC-2)" below: the run exits 0, and the `Tests:` line in `ac2.txt` counts `2 passed` and no `failed` |
| AC-3 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` prints only the files in Scope, `specs/158-follow-ups-157.md`, `work-items/158-follow-ups-157.md`, `work-items/158-follow-ups-157.patch`, and files under `.koba/evidence/158/` |
| AC-4 | The changed tests catch what the old ones let pass | The steps of "Breaking the app (AC-4)" below |
| AC-5 | The checks pass, and the number of tests does not change | `.koba/verify.sh` passes, and its `Tests:` line counts as many tests as the `Tests:` line in `.koba/evidence/158/baseline.txt` (the same run on the branch before the change; 937 when this spec was written) |

## The patch (AC-1)

1. `git apply --check -R work-items/158-follow-ups-157.patch` succeeds on the branch.
2. `git diff origin/main...HEAD -- src | git patch-id --stable` prints the same id as `git patch-id --stable < work-items/158-follow-ups-157.patch` (`2d7327304cc6cd839d38b9b9788dd20010d8c15e` when this spec was written).

## The changed tests (AC-2)

```sh
mkdir -p .koba/evidence/158
T='疑問形 card of today|the five patterns of spec 157 have three swaps'
npx jest src/App.test.tsx src/phraseSets/chunkSwaps.test.ts -t "$T" > .koba/evidence/158/ac2-full.txt 2>&1
grep -e '● ' -e 'Tests:' .koba/evidence/158/ac2-full.txt > .koba/evidence/158/ac2.txt
```

## Breaking the app (AC-4)

Run the steps after the change of `src` is committed on the branch, in one shell (zsh or bash) on macOS (the `sed -i ''` lines are for its BSD sed), from the root of the repository. Every run goes through `run`, which keeps the lines that count in `.koba/evidence/158/ac4.txt`.

1. Keep copies of the files the steps change (all temporary), and set the names of the runs:

```sh
mkdir -p .bak/s158 .koba/evidence/158
for f in phraseSets/chunkSwaps.ts phraseSets/chunkExamples.ts App.test.tsx phraseSets/chunkSwaps.test.ts; do command cp -f "src/$f" ".bak/s158/$(basename "$f").orig"; done
B="$(git merge-base origin/main HEAD)"
put_back() { for f in "$@"; do command cp -f ".bak/s158/$(basename "$f").orig" "src/$f"; done; }
run() { echo "== $*" >> .koba/evidence/158/ac4.txt; npx jest "$@" 2>&1 | grep -e '  ● ' -e 'Tests:' | tee -a .koba/evidence/158/ac4.txt; }
T1='練習する shows the 疑問形 card of today'
T2='the five patterns of spec 157 have three swaps'
```

2. **The English answer of the 疑問形 card.** Change only the English of the 疑問形 swap of `looking-forward-to` (its Japanese stays), and run the test of the card with the new test file, then with the old one:

```sh
sed -i '' "/kind: 'question', base: 1, native: '週末を楽しみにしていますか'/s/target: 'Are you looking forward to the weekend?'/target: 'Do you look forward to the weekend?'/" src/phraseSets/chunkSwaps.ts
run src/App.test.tsx -t "$T1"
git show "${B}:src/App.test.tsx" > src/App.test.tsx
run src/App.test.tsx -t "$T1"
put_back phraseSets/chunkSwaps.ts App.test.tsx
```

With the new test it must report 1 failed ("練習する shows the 疑問形 card of today's pattern second among its swaps, labelled 替えて言う・疑問形 with the 型 chip, and saves nothing (spec 157)"); with the old one, 1 passed.

3. **The examples of the five patterns.** Change one example at a time, its Japanese in break 1 and its English in break 2, and run the test of the five patterns with the new test file, then with the old one:

```sh
for n in 1 2; do
  case $n in
    1) sed -i '' "/^  'when-can-you': /s/native: 'いつ来られますか'/native: 'いつ来ますか'/" src/phraseSets/chunkExamples.ts ;;
    2) sed -i '' "/^  'where-is': /s/target: 'Where is the exit?'/target: 'Where is the way out?'/" src/phraseSets/chunkExamples.ts ;;
  esac
  run src/phraseSets/chunkSwaps.test.ts -t "$T2"
  git show "${B}:src/phraseSets/chunkSwaps.test.ts" > src/phraseSets/chunkSwaps.test.ts
  run src/phraseSets/chunkSwaps.test.ts -t "$T2"
  put_back phraseSets/chunkExamples.ts phraseSets/chunkSwaps.test.ts
done
```

For each break, the new test must report 1 failed ("the five patterns of spec 157 have three swaps of three kinds each, as the others, and an example (spec 157)") and the old one 1 passed.

4. Remove the copies and check that nothing is left changed:

```sh
command rm .bak/s158/*.orig && rmdir .bak/s158 .bak
git diff "$B" -- src | git patch-id --stable
git status --short -- . ':!.koba'
```

The patch id must be the id of AC-1, and `git status` must print nothing (after the change is committed). `.bak/` is never committed.

## Seen when this spec was written

On main fcb561e with the patch applied: lint, the type check and `npx jest` pass, 937 tests (937 on main; no test is added). The run of AC-2 reported 2 passed (the pattern matches exactly the two changed tests). In step 2 the new test reported 1 failed and the old one 1 passed; in step 3, for each of the two breaks, the new test reported 1 failed and the old one 1 passed.

## Decisions for a human

- **The English answer is found with `screen.getByText` on the whole sentence**, after the card is revealed, as the test of spec 157 already does for "Where is the ticket office?" on the end screen. It checks the words of the answer, not that each word is drawn as shown; the flow of the words is checked by the tests of the answer word by word (assistant's choice).
- **The examples are written out in the test**, the strings of table B copied word for word, not read from the spec file: the tests do not read `specs/` (assistant's choice). If table B is ever corrected, the test and `CHUNK_EXAMPLES` change together.
- **The test names stay**, so that the two changed tests still say which spec they belong to; the comments in the tests name spec 158.
