---
id: 199
title: Tests only — the verifier follow-ups of spec 198 — the comment on the opening of 続きを言う says plainly which pattern comes first, and the doubled lines in the break record of spec 198 are closed with their reason
status: approved                  # draft / approved / done (only a human can set approved)
work_item: work-items/199-follow-ups-198.md
irreversible: []
issues: [805]
human_check: []
---

## Purpose

What the owner reads of spec 198 is clear: each point the verifier noted on it is made readable, or is closed with its reason. Nothing the learner sees or does changes.

## Before this spec

The patch was made on `proto/199`, a branch on `origin/main` at `c78f3b5` (with spec 198 merged). Before applying it, check, from the root of the repository:

```sh
git fetch origin
git grep -il 'spec 199' -- src | wc -l
git grep -c 'comes first after the shuffle' -- src/App.test.tsx | wc -l
git apply --check work-items/199-follow-ups-198.patch
```

Both `wc -l` must print `0` (not applied yet), and `git apply --check` must succeed. If `git apply --check` fails, do not change the patch by hand and do not apply it with `--3way` or `--reject`: stop, write a record that names the hunks that failed (the output of `git apply --check -v work-items/199-follow-ups-198.patch`), and leave the patch to be made again on the new `origin/main`. The id of AC-1 is then written again from the new patch.

## Scope

- In scope: one comment in `src/App.test.tsx`
- Out of scope: every other file. No production code changes. No change to `specs/198-follow-ups-182-186-188.md`, to `e2e/`, `docs/`, `design/`, `store-listing/`, `app.json`, or to the evidence of merged specs. No new dependency

## The change

The change is exactly what `work-items/199-follow-ups-198.patch` makes: apply it with `git apply work-items/199-follow-ups-198.patch` and change nothing else.

The points of the issue, and what covers each:

| Point | Covered by |
|---|---|
| #805, 1: every `FAIL` and `●` line of steps 2 to 4 is twice in `ac4.txt` of spec 198 | Closed with this reason: it is the evidence of a spec already merged, and past evidence is not changed. The cause is not the one the issue supposes: see "Why the lines are doubled" |
| #805, 2: the comment of "(spec 186, #752)" is hard to read | Rewritten: with `Math.random` at 0, the second pattern still on, in the order of `CHUNK_SET`, comes first after the shuffle |

The comment is true of the code: `selectContinue` keeps the patterns on in the order of `CHUNK_SET`, leaves out those that start with `~`, and shuffles them by swapping each place `i`, from the last down to 1, with place `floor(random() * (i + 1))`. At 0 that is always the first place, so the list moves round by one and the second comes first. The patterns still on in this test start with `about-to` and `still-working-on`, neither of which starts with `~`.

No test is added, removed, renamed or changed in what it checks. The issue is closed by the implementation PR.

### Renamed and changed existing tests (0)

None.

### Changed existing tests, not renamed (0)

None. Only a comment inside "with none of the patterns of the scene on, its steps take every pattern on (spec 186, #752)" changes.

## Why the lines are doubled

`tee -a` in the `run` helper writes each line it reads once. Jest prints the failures twice: when a run has failures and more than 20 test files, its default reporter repeats them at the end under `Summary of all failing tests`, and the `grep` of the helper keeps both copies. The `Tests:` line is printed once, which is why the counts of spec 198 are right. A run of 20 test files or fewer prints each failure once.

A later spec that breaks the app and runs the whole suite can leave out the repeat with this helper (`NNN` is the id of that spec):

```sh
run() { echo "== $1" >> .koba/evidence/NNN/ac4.txt; npx jest 2>&1 | awk '/^Summary of all failing tests/{s=1} /^Tests:/{s=0} !s' | grep -e '^FAIL' -e '  ● ' -e 'Tests:' | grep -v '● Console' | tee -a .koba/evidence/NNN/ac4.txt; }
```

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/199-follow-ups-198.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src` piped to `git patch-id --stable` prints the same id as `git patch-id --stable < work-items/199-follow-ups-198.patch` (`e48a7d458b35afff3dd0ba994f52faafa2f596de` when this spec was written, from `git diff HEAD~1 HEAD -- src` on `proto/199`) |
| AC-2 | The tests of the changed file pass | The commands of "The tests (AC-2)": `ac2.txt` counts `388 passed` and no `failed` |
| AC-3 | Only the file in Scope changes, and only in its comment | `git diff --name-only origin/main...HEAD` prints only the file of Scope, `specs/199-follow-ups-198.md`, `work-items/199-follow-ups-198.md`, `work-items/199-follow-ups-198.patch` and files under `.koba/evidence/199/`. `git diff origin/main...HEAD -- src \| grep -E '^[-+]' \| grep -vE '^(---\|\+\+\+)' \| grep -vcE '^[-+]\s*//'` prints `0`. `git diff origin/main...HEAD -- src/App.test.tsx \| grep -E '^-' \| grep -vc '^---'` prints `2` |
| AC-4 | The checks pass, and the number of tests is the same | `.koba/verify.sh` passes, and its `Tests:` line counts as many tests as the `Tests:` line of `.koba/evidence/199/baseline.txt`, the summary `koba-run` keeps of its run on the branch before the change (do not write that file by hand) (1066 and 1066 when this spec was written) |

## The tests (AC-2)

```sh
mkdir -p .koba/evidence/199
E=.koba/evidence/199
npx jest src/App.test.tsx > $E/ac2-full.txt 2>&1
grep -e '● ' -e 'Tests:' $E/ac2-full.txt | grep -v '● Console' > $E/ac2.txt
command rm $E/ac2-full.txt
```

## Breaking the app

This spec has no break check. It changes only a comment, so no break of the app could tell the branch from `origin/main`: the test checks the same things on both.

## Seen when this spec was written

On `proto/199`, on `origin/main` at `c78f3b5`: `npx tsc --noEmit`, `npm run -s lint` and `npx jest` passed, with 1066 tests in 74 test files, and `src/App.test.tsx` alone passed with 388. The repeat of "Why the lines are doubled" was seen on a throwaway project with one failing test: with 21 test files jest printed it twice, with 20 once, and the `awk` filter above left it once with 21.

## Decisions for a human

None.
