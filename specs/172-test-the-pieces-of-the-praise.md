---
id: 172
title: The tests of the leaf character check that the pieces start 1.5 times larger at a milestone and float 36 points down as they fade, and that Reduce Motion shows no piece from the first frame
status: approved                  # draft / approved / done (only a human can set approved)
work_item: work-items/172-test-the-pieces-of-the-praise.md
irreversible: []
issues: [720]
human_check: []                   # tests only; the machine checks are enough
---

## Purpose

The verifier of spec 171 noted two weak points of `src/LeafBuddy.test.tsx` (#720). This spec deals with both. It is a change of tests only: the app does not change.

1. No test of `src/LeafBuddy.test.tsx` looked at the size or the way down of the pieces. A new test checks that the pieces start at scale 1 when today's amount is finished and 1.5 at a milestone, that they end on average 36 points below where they flew, and that each goes down while it fades. The values of #720 are those of `src/Celebration.tsx` (`grow`, `FALL`).
2. The test with Reduce Motion looked for `end-celebration-spark` only after the whole run. It now looks in every frame it keeps, the first one included.

The first frame of the test is the one after the setting Reduce Motion is read. Before that, `useReduceMotion` gives `null` and `src/Celebration.tsx` has the pieces in the tree at opacity 0 (32 at a milestone, seen when this spec was written). They cannot be seen, and this spec does not change it.

Refs #720.

## Before this spec

The patch was first made on fbb56f5, the head of the change of spec 171 (#719), and made again on 62f75e6 (main after #719 was merged, with the 30 s limit of #723); the tests it adds are the same. Before applying it, check, from the root of the repository:

```sh
git fetch origin
grep -c 'testID="praise-buddy"' src/LeafBuddy.tsx
git apply --check work-items/172-test-the-pieces-of-the-praise.patch
```

`grep -c` must print `1` (spec 171 is merged) and `git apply --check` must succeed. If `grep -c` does not print `1`, stop and wait for spec 171. If `git apply --check` fails, do not change the patch by hand and do not apply it with `--3way` or `--reject`: stop, write a record that names the hunks that failed (the output of `git apply --check -v work-items/172-test-the-pieces-of-the-praise.patch`), and leave the patch to be made again on the new `origin/main`. The id of AC-1 is then written again from the new patch.

## Scope

- In scope: `src/LeafBuddy.test.tsx`
- Out of scope: every other file, including the app (`src/LeafBuddy.tsx`, `src/Celebration.tsx`, `src/celebrationSizes.ts` and the rest), the other tests, `e2e/`, `.koba/verify.sh`, `package.json` and `docs/`. One test is added; none is removed or renamed; no new dependency

## The change

The change is exactly what `work-items/172-test-the-pieces-of-the-praise.patch` makes: apply it with `git apply work-items/172-test-the-pieces-of-the-praise.patch` and change nothing else.

- A helper, `pieces`, reads the opacity, the way down and the scale of each `end-celebration-spark` on the screen.
- A new test, "the pieces start 1.5 times larger at a milestone than when today's amount is finished, and float 36 points down as they fade (spec 172)", follows each piece from its first frame to its last.
- `watch` also keeps the number of pieces of each frame, and the test with Reduce Motion checks that it is 0 in all of them.

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/172-test-the-pieces-of-the-praise.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src` piped to `git patch-id --stable` prints the same id as `git patch-id --stable < work-items/172-test-the-pieces-of-the-praise.patch` (`1e3054a2f77c55d5d5a0be7f53bf26297d4e2d21` when this spec was written) |
| AC-2 | The tests of the leaf character pass | The commands of "The tests (AC-2)": `ac2.txt` counts `4 passed` and no `failed` |
| AC-3 | Only the test file changes outside the files of the spec | `git diff --name-only origin/main...HEAD` prints only `src/LeafBuddy.test.tsx`, `specs/172-test-the-pieces-of-the-praise.md`, `work-items/172-test-the-pieces-of-the-praise.md`, `work-items/172-test-the-pieces-of-the-praise.patch` and files under `.koba/evidence/172/` |
| AC-4 | Pieces of another starting size, pieces that do not float down, and pieces shown with Reduce Motion only at first make a test fail; none of this did in this file before | The steps of "Breaking the app (AC-4)" |
| AC-5 | The checks pass, and the tests are 1 more | `.koba/verify.sh` passes, and its `Tests:` line counts 1 test more than the `Tests:` line of `.koba/evidence/172/baseline.txt`, the summary `koba-run` keeps of its run on the branch before the change (do not write that file by hand) (970 and 971 when this spec was written) |

## The tests (AC-2)

```sh
mkdir -p .koba/evidence/172
E=.koba/evidence/172
npx jest src/LeafBuddy.test.tsx > $E/ac2-full.txt 2>&1
grep -e '● ' -e 'Tests:' $E/ac2-full.txt > $E/ac2.txt
command rm $E/ac2-full.txt
```

## Breaking the app (AC-4)

Run the steps after the change is committed on the branch, in one shell (zsh or bash) on macOS (the `sed -i ''` lines are for its BSD sed), from the root of the repository. Each break is for the run only.

1. Keep copies of the files the steps change (all temporary), and set the helpers. `old` puts the tests as they were:

```sh
mkdir -p .bak/s172 .koba/evidence/172
: > .koba/evidence/172/ac4.txt
for f in Celebration.tsx LeafBuddy.test.tsx; do command cp -f "src/$f" ".bak/s172/$f.orig"; done
put_back() { for f in Celebration.tsx LeafBuddy.test.tsx; do command cp -f ".bak/s172/$f.orig" "src/$f"; done; }
old() { git apply -R work-items/172-test-the-pieces-of-the-praise.patch; }
run() { echo "== $1" >> .koba/evidence/172/ac4.txt; npx jest src/LeafBuddy.test.tsx 2>&1 | grep -e '  ● ' -e 'Tests:' | tee -a .koba/evidence/172/ac4.txt; }
st() { git diff --no-index --numstat ".bak/s172/$1.orig" "src/$1" | cut -f1,2 | tee -a .koba/evidence/172/ac4.txt; }
```

2. **No larger pieces at a milestone** (scale 1):

```sh
sed -i '' 's/look.waves > 1 ? 1.5 : 1;/look.waves > 1 ? 1 : 1;/' src/Celebration.tsx
st Celebration.tsx
run "scale 1, new tests"
old
run "scale 1, old tests"
put_back
```

3. **Larger pieces at every size:**

```sh
sed -i '' 's/look.waves > 1 ? 1.5 : 1;/look.waves > 1 ? 1.5 : 1.5;/' src/Celebration.tsx
st Celebration.tsx
run "scale 1.5 always, new tests"
old
run "scale 1.5 always, old tests"
put_back
```

4. **The pieces do not float down:**

```sh
sed -i '' 's/^const FALL = 36;/const FALL = 0;/' src/Celebration.tsx
st Celebration.tsx
run "no float, new tests"
old
run "no float, old tests"
put_back
```

5. **With Reduce Motion on, the pieces show for the first 100 ms only** (the character stays still):

```sh
sed -i '' -e 's/^      {still$/      {over/' -e 's/^      pop.setValue(1);$/      pop.setValue(1); setTimeout(() => setOver(true), 100);/' src/Celebration.tsx
st Celebration.tsx
run "first pieces, new tests"
old
run "first pieces, old tests"
put_back
```

`st` must print 1 and 1 in steps 2 to 4, and 2 and 2 in step 5. In each step the first run must report 1 failed and 3 passed (the failed test is the new one in steps 2 to 4, the test with Reduce Motion in step 5), and the second 3 passed.

6. Remove the copies and check that nothing is left changed:

```sh
git diff origin/main...HEAD -- src | git patch-id --stable | tee -a .koba/evidence/172/ac4.txt
command rm .bak/s172/*.orig && rmdir .bak/s172 .bak
git status --short -- . ':!.koba'
```

The patch id must be the id of AC-1, and `git status` must print nothing. `.bak/` is never committed.

## Seen when this spec was written

On fbb56f5: `.koba/verify.sh` passed with 970 tests before the change and 971 with the patch applied (not committed). The breaks of AC-4, steps 1 to 5, run on the uncommitted change, reported in each step 1 failed and 3 passed with the new tests and 3 passed with the old ones. The break of step 5 is also caught by the test with Reduce Motion of spec 167 in `src/Practice.test.tsx` (seen when this spec was written); what was missing is the check in the file of the leaf character.

## Decisions for a human

- **The float is read as an average.** The pieces of a burst fly all around, so their heights add up to nothing and their average end is the float. The test does not repeat the formula of the reach (assistant's choice).
- **Today's amount is checked too.** #720 names the milestone; "larger" needs the size it is larger than (assistant's choice).
- **The first frame is the one after the setting is read.** A check before it fails on the app as it is (see Purpose). Keeping the pieces out of the tree until the setting is known would be a change of the app, for another spec if wanted.
