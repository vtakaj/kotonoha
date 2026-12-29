---
id: 197
title: Tests only — the verifier follow-up of spec 196 — each hit sample of the font and weight rule is checked against the exact text it matches
status: approved                  # draft / approved / done (only a human can set approved)
work_item: work-items/197-follow-up-196.md
irreversible: []
issues: [799]
human_check: []
---

## Purpose

What the owner relies on in spec 196 stays checked: the point the verifier noted on it now has an assertion that fails when the behaviour is changed. Nothing the learner sees or does changes.

## Before this spec

The patch was made on `proto/197`, a branch on `origin/main` at `d718d1e` (with spec 196 merged). Before applying it, check, from the root of the repository:

```sh
git fetch origin
git grep -l 'spec 197' -- src | wc -l
git apply --check work-items/197-follow-up-196.patch
```

`git grep … | wc -l` must print `0` (not applied yet), and `git apply --check` must succeed. If `git apply --check` fails, do not change the patch by hand and do not apply it with `--3way` or `--reject`: stop, write a record that names the hunks that failed (the output of `git apply --check -v work-items/197-follow-up-196.patch`), and leave the patch to be made again on the new `origin/main`. The id of AC-1, the counts of AC-2 to AC-5 and the list of changed tests are then written again from the new patch.

## Scope

- In scope: the tests in `src/design-system/tokens/typography.test.ts`
- Out of scope: every other file. No production code changes: no test of this spec found a fault. No change to `e2e/`, `docs/`, `design/`, `store-listing/`, `app.json`. No new dependency

## The change

The change is exactly what `work-items/197-follow-up-196.patch` makes: apply it with `git apply work-items/197-follow-up-196.patch` and change nothing else.

The point of the issue, and what covers it:

| Point | Covered by |
|---|---|
| #799: a hit sample of the scan of spec 196 is only checked to have matched something (`length > 0`), so it can pass on an unintended match | Each hit sample is listed with the exact texts the scan matches in it, and the whole list is compared with `toEqual`: a match that is shorter, longer, other or one too many fails, and names its sample |

No test is added, so the number of tests does not change. The scan itself, its samples and the samples that must not match are the same.

Some expected texts are only the part of the sample the patterns take, and are written as they are: `fontWeight']: weight` (a key in brackets), `fontFamily={family` (up to the brace that closes), `fontWeight="bold">` (up to the end of the line) and `'NotoSansJP_4` (the start of the name of a font file).

### Renamed and changed existing tests (0)

None.

### Changed existing tests, not renamed (1)

- `src/design-system/tokens/typography.test.ts`: "no file of src names a font or writes a weight itself: a fontFamily or fontWeight takes its value from typography or fonts, and only typography.ts writes one (spec 190; spec 196)" (the hit samples and their assertion)

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/197-follow-up-196.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src` piped to `git patch-id --stable` prints the same id as `git patch-id --stable < work-items/197-follow-up-196.patch` (`01c9117462c1d01abb257b46e3a057799990f008` when this spec was written, from `git diff HEAD~1 HEAD -- src` on `proto/197`) |
| AC-2 | The changed test passes | The commands of "The tests (AC-2)": `ac2.txt` counts `5 passed` and no `failed` |
| AC-3 | Only the files in Scope change, and the existing tests change only as listed | `git diff --name-only origin/main...HEAD` prints only the file of Scope, `specs/197-follow-up-196.md`, `work-items/197-follow-up-196.md`, `work-items/197-follow-up-196.patch` and files under `.koba/evidence/197/`. `git diff origin/main...HEAD -- ':(glob)src/**/*.test.ts*' \| grep -cE '^[-+]\s*(test\|it\|describe)\('` prints `0`. `git diff origin/main...HEAD -- src/design-system/tokens/typography.test.ts \| grep -E '^-' \| grep -vc '^---'` prints `16` |
| AC-4 | The test catches a hit sample that matches another text than the one it was written for, though it still matches something | The steps of "Breaking the scan (AC-4)" |
| AC-5 | The checks pass, and the number of tests is the same | `.koba/verify.sh` passes, and its `Tests:` line counts as many tests as the `Tests:` line of `.koba/evidence/197/baseline.txt`, the summary `koba-run` keeps of its run on the branch before the change (do not write that file by hand) (1066 and 1066 when this spec was written) |

## The tests (AC-2)

```sh
mkdir -p .koba/evidence/197
E=.koba/evidence/197
npx jest src/design-system/tokens/typography.test.ts > $E/ac2-full.txt 2>&1
grep -e '● ' -e 'Tests:' $E/ac2-full.txt | grep -v '● Console' > $E/ac2.txt
command rm $E/ac2-full.txt
```

## Breaking the scan (AC-4)

The app does not change in this spec, so the breaks change the scan the test itself holds. Run the steps after the change is committed on the branch, in zsh on macOS (the `sed -i ''` lines are for its BSD sed), from the root of the repository. Each break changes one line and is for the run only.

1. Keep a copy of the file (temporary), and set the helpers:

```sh
mkdir -p .bak/s197 .koba/evidence/197
: > .koba/evidence/197/ac4.txt
T=src/design-system/tokens/typography.test.ts
command cp -f $T .bak/s197/test.orig
put_back() { command cp -f .bak/s197/test.orig $T; }
run() { echo "== $1" >> .koba/evidence/197/ac4.txt; npx jest $T 2>&1 | grep -e '  ● ' -e 'Tests:' | grep -v '● Console' | tee -a .koba/evidence/197/ac4.txt; }
st() { git diff --no-index --numstat .bak/s197/test.orig $T | cut -f1,2 | tee -a .koba/evidence/197/ac4.txt; }
```

2. **The scan reports the value alone, without the name before it:**

```sh
sed -i '' 's/\.map((m) => m\[0\]\.trim()),$/.map((m) => m[1].trim()),/' $T
st; run 2; put_back
```

3. **The pattern of a font file also takes a family name in quotes:**

```sh
sed -i '' 's/(?:NotoSansJP|Inter)_\\d/(?:NotoSansJP|Inter)_?\\d*/' $T
st; run 3; put_back
```

`st` must print 1 and 1 in both steps. Each run has 5 tests and must report 1 failed and 4 passed: "no file of src names a font or writes a weight itself: … (spec 190; spec 196)".

4. Remove the copy and check that nothing is left changed:

```sh
git diff origin/main...HEAD -- src | git patch-id --stable | tee -a .koba/evidence/197/ac4.txt
command rm .bak/s197/test.orig && rmdir .bak/s197 .bak
git status --short -- . ':!.koba'
```

The patch id must be the id of AC-1, and `git status` must print nothing. `.bak/` is never committed.

## Seen when this spec was written

On a worktree of `origin/main` at `d718d1e` with the patch applied: `npx tsc --noEmit`, `npm run -s lint` and `npx jest` passed, with 1066 tests before the change and 1066 with it. The breaks of steps 2 and 3 gave the counts written above. With the test of `origin/main`, both breaks passed all 5 tests.

## Decisions for a human

None.
