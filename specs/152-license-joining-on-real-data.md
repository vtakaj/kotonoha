---
id: 152
title: Tests only — joining of the license lines is shown on real data
status: done                      # draft / approved / done (only a human can set approved)
work_item: work-items/152-license-joining-on-real-data.md
irreversible: []
issues: [498]
human_check: []
---

## Purpose

The verifier left one point on spec 119 (#498): the test that runs over every text of `src/licenses.json` checks only that no word changes and no line is added, so it passes even when `reflow` returns its input unchanged. A new test checks that at least one real text comes out with fewer lines. Nothing the app does changes.

Refs #498.

## Before this spec

Spec 119 is in main. The patch was made on main after spec 151 and release 0.17.0.

## Scope

- In scope: `src/licenseText.test.ts`
- Out of scope: every other file, including all app code and data, `e2e/`, `docs/`. No new dependency

## The change

The change is exactly what `work-items/152-license-joining-on-real-data.patch` makes: apply it with `git apply work-items/152-license-joining-on-real-data.patch` and change nothing else. Do not run `npm ci` or `npm install`. If the patch does not apply, stop and write a record instead of changing it.

No test is renamed, removed or changed.

Added test (1), in `src/licenseText.test.ts`:

| Test | What it checks | Issue |
|---|---|---|
| "at least one license text of the list comes out with fewer lines: joining is shown on real data (spec 152)" | of the texts of `src/licenses.json`, at least one has fewer lines after `reflow` than in the file | #498 |

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | The two commands of "The patch (AC-1)" below |
| AC-2 | The tests of the file pass | `npx jest src/licenseText.test.ts` exits 0 with no `failed`, one test more than on `origin/main` (5 against 4 when this spec was written); record its `Tests:` line in `.koba/evidence/152/ac2.txt` |
| AC-3 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` prints only the files in Scope, `specs/152-license-joining-on-real-data.md`, `work-items/152-license-joining-on-real-data.md`, `work-items/152-license-joining-on-real-data.patch`, and files under `.koba/evidence/152/` |
| AC-4 | The added test catches a `reflow` that joins nothing | The steps of "Breaking the app (AC-4)" below |
| AC-5 | The added test runs and passes in the whole run | The commands of "The whole run (AC-5)" below: `npx jest -t "spec 152"` exits 0, and `ac5.txt` has `exit 0` and a `Tests:` line that counts `1 passed` and no `failed` |
| AC-6 | The checks pass, and one test is added and none removed | `.koba/verify.sh` passes, and its `Tests:` line counts one test more than the same run on `origin/main` (893 against 892 when this spec was written) |

## The patch (AC-1)

1. `git apply --check -R work-items/152-license-joining-on-real-data.patch` succeeds on the branch.
2. `git diff origin/main...HEAD -- src | git patch-id --stable` prints the same id as `git patch-id --stable < work-items/152-license-joining-on-real-data.patch` (`a44ef2d64a9853b9ccd100f4bac4c760458658a5` when this spec was written).

## The whole run (AC-5)

```sh
mkdir -p .koba/evidence/152
npx jest -t "spec 152" > .koba/evidence/152/ac5-full.txt 2>&1
code=$?
grep -e '● ' -e 'Tests:' .koba/evidence/152/ac5-full.txt > .koba/evidence/152/ac5.txt
echo "exit $code" >> .koba/evidence/152/ac5.txt
```

## Breaking the app (AC-4)

Run the steps in one shell, from the root of the repository, with the changes of the patch already committed.

1. Keep copies, then make `reflow` return its input unchanged (temporary):

```sh
mkdir -p .bak/s152
for f in licenseText.ts licenseText.test.ts; do command cp -f "src/$f" ".bak/s152/$f.orig"; done
sed -i '' 's/^export function reflow(text: string): string {$/& return text;/' src/licenseText.ts
```

2. Run `npx jest src/licenseText.test.ts`. The added test must be among the failed (3 failed and 2 passed when this spec was written).
3. Set `B="$(git merge-base origin/main HEAD)"`, put the old test file back with `git show "$B":src/licenseText.test.ts > src/licenseText.test.ts`, and run the same command with the app still broken. Test 3 ("in every license text of the list, only spaces and line breaks change, and no line is added") must not be among the failed (2 failed and 2 passed when this spec was written).
4. Record both `Tests:` lines and the names of the failed tests (the lines that start with `  ● `; the tests of this file have no `›` in their names) in `.koba/evidence/152/ac4.txt`.
5. Restore and remove the copies:

```sh
for f in licenseText.ts licenseText.test.ts; do command cp -f ".bak/s152/$f.orig" "src/$f"; done
command rm .bak/s152/*.orig && rmdir .bak/s152 .bak
```

`git diff "$B" -- src | git patch-id --stable` must print the id of AC-1 again (record that line in `ac4.txt` too), and `git status --short -- . ':!.koba'` must print nothing.

## Seen when this spec was written

With `reflow` returning its input unchanged: with the new test file, 3 failed and 2 passed; with the old one, 2 failed and 2 passed, and test 3 passed. With the app unchanged, the whole `npx jest` passed 893 tests, and the lint and the type check passed.

## Decisions for a human

None
