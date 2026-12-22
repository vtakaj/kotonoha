---
id: 115
title: Tests only: the message of a failed share stays until 4 seconds, not only goes
status: approved             # draft / approved / done (only a human can set approved)
work_item: work-items/115-share-message-timing.md
irreversible: []
issues: [471]
human_check: []
---

## Purpose

The point the verifier left on spec 114 (#471): the test "when the save fails" checks that the message 「追加できませんでした」 is gone after 4 seconds, but not that it is still there before. A message that goes at once would pass. The test now checks both sides of 4 seconds.

## Scope

- In scope: `src/App.test.tsx`
- Out of scope: every other file; `docs/`; `e2e/`

## The change

The change is exactly what `work-items/115-share-message-timing.patch` makes: apply it with `git apply work-items/115-share-message-timing.patch` and change nothing else. If it does not apply, stop and write a record instead of changing it. In words: in "a phrase from the share menu (R-34, #390) › when the save fails, home says so and nothing opens", the single advance of 4000 ms becomes an advance of 3999 ms, after which `share-message` still reads 「追加できませんでした」, and then an advance of 1 ms, after which it is gone.

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/115-share-message-timing.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src \| git patch-id --stable` prints the same id as `git patch-id --stable < work-items/115-share-message-timing.patch` |
| AC-2 | The test catches a message that goes too soon | In the working tree, change `const SHARE_MESSAGE_MS = 4000;` in `src/App.tsx` to `const SHARE_MESSAGE_MS = 3000;` and run `npx jest src/App.test.tsx -t "when the save fails, home says so"`. Record the output in `.koba/evidence/115/ac2.txt`; it must show that test failing. Then undo the change |
| AC-3 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` prints only `src/App.test.tsx`, `specs/115-share-message-timing.md`, `work-items/115-share-message-timing.md`, `work-items/115-share-message-timing.patch`, and files under `.koba/evidence/115/` |
| AC-4 | The checks pass, with the same number of tests | `.koba/verify.sh` passes; the `Tests:` line of `npx jest` shows the same total as on `git merge-base origin/main HEAD` |

New tests (0).

Existing tests that change (1):
  - `src/App.test.tsx` › "a phrase from the share menu (R-34, #390) › when the save fails, home says so and nothing opens": the message is still there at 3999 ms and gone at 4000 ms.

(A prototype was made on main: with the patch, `npx jest` passes 748 tests; with the change of AC-2, this test fails.)

## Decisions for a human

None.
