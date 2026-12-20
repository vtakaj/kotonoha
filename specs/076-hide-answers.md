---
id: 076
title: The contents of a set hide each answer until the card is tapped
status: approved             # draft / approved / done (only a human can set approved)
work_item: work-items/076-hide-answers.md
irreversible: []
issues: [301]
human_check: [the owner looks at the contents of a set on a build after the merge and checks that 「タップで答え」 reads as a hint, that a tap on a card shows and hides its answer, and that the card does not change its height; the owner may re-run the four flows of change 4 on a device]
---

## Purpose

In the contents of a set, each card shows the Japanese and hides the answer at first; a tap on the card shows it, and another tap hides it (#301). Reading the list becomes practice: say it first, then check.

## Scope

- In scope: `src/SetContents.tsx`; `src/App.test.tsx` (one new describe at the end); the Maestro flows that read a card of the list: `e2e/register.yaml`, `e2e/edit.yaml`, `e2e/listen.yaml`, `e2e/practice.yaml`
- Out of scope: practice, the challenge, home; the phrase data; the pencil (直す) and the said count; the other flows

## The changes

1. **The text of a card** (the Japanese and the answer) becomes a `Pressable` with `testID` `phrase-reveal`, role button, `accessibilityState` `{ expanded }`, and the label 「〈Japanese〉の答えを見る」 while hidden and 「〈Japanese〉の答え 〈answer〉」 while shown, so a screen reader reads the answer only once it is shown. A tap toggles that card only.
2. **Hidden.** The answer (`testID` `phrase-target`, the style it has today) stays in its place with `opacity: 0`, so the card keeps its height. Over it, in the same style, a hint 「タップで答え」 (`testID` `phrase-hint`) with `position: 'absolute', top: 0, left: 0`. A screen reader reads the button's label, not the hidden answer.
3. **Shown.** The answer has `opacity: 1` and the hint is not rendered.
4. **The flows** (E2E, off the gate). The card is one accessibility element, so the flows read it by its label:
   - `e2e/register.yaml` lines 24–25 and 32–33: `assertVisible: '.*Hello-ja.*'`, then `tapOn: 'Hello-jaの答えを見る'` and `assertVisible: '.*Hello-en.*'`.
   - `e2e/edit.yaml` line 20: the same tap, then `'.*Hello-en.*'`; lines 31–32: the tap, `assertVisible: '.*Hi-en.*'`, `assertNotVisible: '.*Hello-en.*'`; line 35: the tap, then `'.*Hi-en.*'`; line 45: `assertNotVisible: '.*Hello-ja.*'`.
   - `e2e/listen.yaml` line 20: the tap, then `'.*Hello-en.*'`.
   - `e2e/practice.yaml` line 32: `assertVisible: '.*Hello-ja.*'`.
5. **The state** lives in `SetContents` (a set of shown phrase ids). It is not saved: the contents always open with every answer hidden. All sets behave the same, the sets of the app included.

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | With two phrases in 自分のフレーズ, both cards start hidden (`phrase-target` opacity 0, `phrase-hint` 「タップで答え」 positioned absolute at top 0 left 0, `phrase-reveal` labelled 「…の答えを見る」 with `expanded: false`), and every text is themed; a tap shows that card's answer only (opacity 1, no hint, label 「おはようの答え Good morning」, `expanded: true`); `phrase-hint` and `phrase-target` are `fonts.body`, `palette.textSoft`, size 14, a second tap hides it; nothing is saved by a tap (`mockUpdateCalls` and `mockRemoveCalls` stay empty); 直す still opens フレーズを直す | new test in `src/App.test.tsx`, describe "the answers in the list": "a tap shows the answer of that card only, and a second tap hides it" |
| AC-2 | After showing an answer, leaving for home and opening 自分のフレーズ again shows it hidden | same describe: "the contents open with every answer hidden again" |
| AC-3 | In a set of the app (`default`), every `phrase-target` has opacity 0 and the first card is hidden as in AC-1 | same describe: "the sets of the app hide their answers too" |
| AC-4 | No existing test changes | `git diff -U0 origin/main...HEAD -- src/App.test.tsx` has one hunk, which deletes nothing and adds lines after the last line of the file on `origin/main` |
| AC-4b | The flows are changed as in change 4 and nowhere else | `git diff origin/main...HEAD -- e2e/` touches only the lines named in change 4 (the flows are not run: E2E is off the gate) |
| AC-5 | Nothing else changes | `git diff --name-only origin/main...HEAD` prints only `src/SetContents.tsx`, `src/App.test.tsx`, the four flows of change 4, `specs/076-hide-answers.md`, `work-items/076-hide-answers.md`, and files under `.koba/evidence/076/` |
| AC-6 | The checks pass | `.koba/verify.sh` passes |

(A prototype on main was tried before writing this spec: no existing test fails; with the three new tests all 466 tests, typecheck and lint pass; the new tests fail without the change. Hiding the answer from accessibility with `accessibilityElementsHidden` was tried and dropped: it makes `getByText` miss the answer in 70 existing tests, and the button's label already keeps a screen reader from reading it.)

## Decisions for a human

- None open. The flows of change 4 are not run by the gate; the owner may re-run them. The hint wording 「タップで答え」 and showing the answer per card (not all at once) are the recommended choices; `human_check` covers how they look.
