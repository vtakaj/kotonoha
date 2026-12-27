---
id: 170
title: The tests of spec 169 check the colours of the vein and the stem and the radius of the disc, and give the real timers back when they fail
status: done                      # draft / approved / done (only a human can set approved)
work_item: work-items/170-harden-the-praise-mark-tests.md
irreversible: []
issues: [712]
human_check: []                   # tests only; the machine checks are enough
---

## Purpose

The verifier of spec 169 noted two weak points of `src/PraiseMark.test.tsx` (#712). This spec deals with both. It is a change of tests only: the app does not change.

1. The test of the mark checked that every colour is one of the four allowed ones, but not which colour the vein and the stem of the leaf have, nor the size of the disc. A vein or a stem painted in another of the four, or a disc of another radius, passed it. It now checks what `src/PraiseMark.tsx` draws: the vein (`M24 6V11`) in `palette.leafTurning`, the stem (`M24 43V47.5`) in `palette.ground`, and the disc (`praise-disc`) of r 17. The values of #712 are those of the code.
2. The test of the fireworks called `jest.useRealTimers()` as its last line, so when it failed the fake timers stayed on for the tests after it in the file. The call is now in a `finally`, as `src/leaf.test.ts` and `src/practiceSelection.test.ts` do.

Refs #712.

## Before this spec

The patch was made on c1f944a, the head of the change of spec 169 (#711). Before applying it, check, from the root of the repository:

```sh
git fetch origin
grep -c 'testID="praise-leaf"' src/PraiseMark.tsx
git apply --check work-items/170-harden-the-praise-mark-tests.patch
```

`grep -c` must print `1` (spec 169 is merged) and `git apply --check` must succeed. If `grep -c` does not print `1`, stop and wait for spec 169. If `git apply --check` fails, do not change the patch by hand and do not apply it with `--3way` or `--reject`: stop, write a record that names the hunks that failed (the output of `git apply --check -v work-items/170-harden-the-praise-mark-tests.patch`), and leave the patch to be made again on the new `origin/main`. The id of AC-1 is then written again from the new patch.

## Scope

- In scope: `src/PraiseMark.test.tsx`, the two tests of spec 169
- Out of scope: every other file, including the app (`src/PraiseMark.tsx`, `src/Celebration.tsx`, `src/theme.ts` and the rest), the other tests, `e2e/`, `.koba/verify.sh`, `package.json` and `docs/`. No test is added, removed or renamed; no new dependency

## The change

The change is exactly what `work-items/170-harden-the-praise-mark-tests.patch` makes: apply it with `git apply work-items/170-harden-the-praise-mark-tests.patch` and change nothing else.

- In "the mark is the leaf of the app icon, …": the check of the fill of the disc also checks `r` 17, and two assertions, with a comment over them, check the stroke of the stem and of the vein. The elements are found by their paths, as the eyes and the mouth are.
- In "the fireworks are small leaves …": what follows `jest.useFakeTimers()` is in a `try`, and `jest.useRealTimers()` is in its `finally`. The lines inside are only indented; `git diff -w` shows no other change to them.

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/170-harden-the-praise-mark-tests.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src` piped to `git patch-id --stable` prints the same id as `git patch-id --stable < work-items/170-harden-the-praise-mark-tests.patch` (`75a5b56015c9923d0d3048ee769d98887ba942c3` when this spec was written) |
| AC-2 | The two tests of spec 169 pass | The commands of "The tests (AC-2)": `ac2.txt` counts `2 passed` and no `failed` |
| AC-3 | Only the test file changes outside the files of the spec | `git diff --name-only origin/main...HEAD` prints only `src/PraiseMark.test.tsx`, `specs/170-harden-the-praise-mark-tests.md`, `work-items/170-harden-the-praise-mark-tests.md`, `work-items/170-harden-the-praise-mark-tests.patch` and files under `.koba/evidence/170/` |
| AC-4 | Another allowed colour of the vein or the stem, or another radius of the disc, makes the test fail, and a failing test of the fireworks leaves no fake timers behind; none of this held before | The steps of "Breaking the app (AC-4)" |
| AC-5 | The checks pass, and the tests are as many as before | `.koba/verify.sh` passes, and its `Tests:` line counts as many tests as the `Tests:` line of `.koba/evidence/170/baseline.txt`, the summary `koba-run` keeps of its run on the branch before the change (do not write that file by hand) (967 and 967 when this spec was written) |

## The tests (AC-2)

```sh
mkdir -p .koba/evidence/170
E=.koba/evidence/170
npx jest src/PraiseMark.test.tsx > $E/ac2-full.txt 2>&1
grep -e '● ' -e 'Tests:' $E/ac2-full.txt > $E/ac2.txt
command rm $E/ac2-full.txt
```

## Breaking the app (AC-4)

Run the steps after the change is committed on the branch, in one shell (zsh or bash) on macOS (the `sed -i ''` lines are for its BSD sed), from the root of the repository. Each break is for the run only.

1. Keep copies of the files the steps change (all temporary), and set the helpers. `old` puts the tests as they were; `probe` adds, for the run only, a test at the end of the file that fails if the timers are still fake:

```sh
mkdir -p .bak/s170 .koba/evidence/170
: > .koba/evidence/170/ac4.txt
for f in PraiseMark.tsx Celebration.tsx PraiseMark.test.tsx; do command cp -f "src/$f" ".bak/s170/$f.orig"; done
put_back() { for f in PraiseMark.tsx Celebration.tsx PraiseMark.test.tsx; do command cp -f ".bak/s170/$f.orig" "src/$f"; done; }
old() { git apply -R work-items/170-harden-the-praise-mark-tests.patch; }
probe() { printf "\ntest('probe: the timers are real', () => {\n  expect('clock' in setTimeout).toBe(false);\n});\n" >> src/PraiseMark.test.tsx; }
run() { echo "== $1" >> .koba/evidence/170/ac4.txt; npx jest src/PraiseMark.test.tsx 2>&1 | grep -e '  ● ' -e 'Tests:' | tee -a .koba/evidence/170/ac4.txt; }
st() { git diff --no-index --numstat ".bak/s170/$1.orig" "src/$1" | cut -f1,2 | tee -a .koba/evidence/170/ac4.txt; }
```

2. **The vein in gold** (an allowed colour):

```sh
sed -i '' 's/d="M24 6V11" stroke={palette.leafTurning}/d="M24 6V11" stroke={palette.gold}/' src/PraiseMark.tsx
st PraiseMark.tsx
run "vein, new tests"
old
run "vein, old tests"
put_back
```

3. **The stem in the pale green** (an allowed colour):

```sh
sed -i '' 's/d="M24 43V47.5" stroke={palette.ground}/d="M24 43V47.5" stroke={palette.leafTurning}/' src/PraiseMark.tsx
st PraiseMark.tsx
run "stem, new tests"
old
run "stem, old tests"
put_back
```

4. **A disc of radius 18:**

```sh
sed -i '' 's/cy={26} r={17}/cy={26} r={18}/' src/PraiseMark.tsx
st PraiseMark.tsx
run "radius, new tests"
old
run "radius, old tests"
put_back
```

In steps 2 to 4, `st` must print 1 and 1. The first run must report 1 failed (the test of the mark) and 1 passed; the second 2 passed.

5. **The test of the fireworks fails** (its leaves do not turn), with the probe after it:

```sh
sed -i '' 's/(i % 4 === 1 ? 120 : -120)/(i % 4 === 1 ? 0 : 0)/' src/Celebration.tsx
st Celebration.tsx
probe
run "timers, new tests"
command cp -f .bak/s170/PraiseMark.test.tsx.orig src/PraiseMark.test.tsx
old
probe
run "timers, old tests"
put_back
```

`st` must print 1 and 1. The first run must report 1 failed (the test of the fireworks) and 2 passed; the second 2 failed (the test of the fireworks and the probe) and 1 passed.

6. Remove the copies and check that nothing is left changed:

```sh
git diff origin/main...HEAD -- src | git patch-id --stable | tee -a .koba/evidence/170/ac4.txt
command rm .bak/s170/*.orig && rmdir .bak/s170 .bak
git status --short -- . ':!.koba'
```

The patch id must be the id of AC-1, and `git status` must print nothing. `.bak/` is never committed.

## Seen when this spec was written

On c1f944a: `.koba/verify.sh` passed with 967 tests before the change and 967 with the patch applied (not committed). The breaks of AC-4, steps 1 to 5, run on the uncommitted change, reported: for the vein, the stem and the radius, 1 failed and 1 passed with the new tests and 2 passed with the old ones; with the fireworks broken, 1 failed and 2 passed with the new tests and 2 failed and 1 passed with the old ones.

## Decisions for a human

- **The paths are written in the test.** The vein and the stem have no test ID, and adding one would change the app, so they are found by their `d` (assistant's choice). A redrawn vein or stem makes the test fail, and the path is then written again.
- **The `finally` gives back the timers only.** `screen.unmount()` stays inside the `try`: the testing library unmounts after each test by itself (assistant's choice).
- **The probe is not kept.** It is there to see the leak in AC-4; as a lasting test it would depend on the order of the tests (assistant's choice).
