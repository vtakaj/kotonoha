---
id: 122
title: A screen reader cannot read the answer in practice while it is hidden
status: done                  # draft / approved / done (only a human can set approved)
work_item: work-items/122-hidden-answer-a11y.md
irreversible: []
issues: [507]
human_check: [on the simulator, the accessibility tree of practice has no answer while the answer is hidden, and has the words shown once they appear (the operator attaches the trees in a comment on the pull request)]
---

## Purpose

#507: in practice, while the answer is hidden, VoiceOver reads it. The answer's label is the words shown so far, which is the empty string before the first word; iOS treats an empty label as no label and reads the text inside. A person using a screen reader hears the answer before saying it. The answer stops being an accessibility element while no word of it shows.

## Scope

- In scope: `src/Practice.tsx`, `src/Practice.test.tsx`
- Out of scope: every other file

## The change

The change is exactly what `work-items/122-hidden-answer-a11y.patch` makes: apply it with `git apply work-items/122-hidden-answer-a11y.patch` and change nothing else. Do not run `npm ci` or `npm install`. If the patch does not apply, stop and write a record instead of changing it. In words:

1. **`src/Practice.tsx`**: the words shown are worked out once (`visibleWords`); the answer `Text` takes `accessible={!answerHidden}`, where `answerHidden` is true while no word shows. Its label is still the words shown.
2. **`src/Practice.test.tsx`**: one new test, "a screen reader cannot read the answer while it is hidden (#507)": before the first word the answer is not accessible; after it, it is, with the label 「Nice」.

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/122-hidden-answer-a11y.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src \| git patch-id --stable` prints the same id as `git patch-id --stable < work-items/122-hidden-answer-a11y.patch` |
| AC-2 | The hidden answer is not an accessibility element, and the shown words are | `npx jest src/Practice.test.tsx -t "a screen reader cannot read the answer while it is hidden"` exits 0 with 1 test passed; record its `Tests:` line in `.koba/evidence/122/ac2.txt` |
| AC-3 | The test fails without the fix | In the working tree, change `accessible={!answerHidden}` to `accessible` in `src/Practice.tsx` and run the command of AC-2; record the output in `.koba/evidence/122/ac3.txt`; it must show the test failing. Then `git checkout src/Practice.tsx` |
| AC-4 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` prints only the files in Scope, `specs/122-hidden-answer-a11y.md`, `work-items/122-hidden-answer-a11y.md`, `work-items/122-hidden-answer-a11y.patch`, and files under `.koba/evidence/122/` |
| AC-5 | The checks pass, and no test is gone | `.koba/verify.sh` passes, and `git diff -G "^[[:space:]]*test[.(]" --name-only origin/main...HEAD -- ':(glob)src/**/*.test.ts*'` prints only `src/Practice.test.tsx` (the one added test) |

New tests (1): `src/Practice.test.tsx` › "a screen reader cannot read the answer while it is hidden (#507)".

Existing tests that change (0). "the label holds only the words that are visible" still expects the label `''` before the first word; the label is unchanged, only `accessible` is new.

(A prototype was made on main after release 0.13.0: lint, the type check and `npx jest` (759 tests) pass.)

## Decisions for a human

- **`accessible={false}` and not `accessibilityElementsHidden`**: the second hides the element from React Native Testing Library's queries too, and 35 existing tests that look at the hidden words would fail. `accessible={false}` makes the iOS text view no accessibility element, which is what VoiceOver needs.
- **Android is not checked**: TalkBack may still read a text that is not focusable when a person explores by touch. Android is not verified yet (CLAUDE.md); a follow-up is written if it reads the answer.
- **Other modes** (3秒で言える？, 続きを言う, 場面で言う) were not looked at in this spec; the UI/UX review checks them next.
