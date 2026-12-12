---
id: 011
title: A pale leaf has no vein; seven weak tests are strengthened
status: draft            # draft / approved / done (only a human can set approved)
work_item: work-items/011-pale-leaf-and-tests.md
irreversible: []         # hard-to-undo decisions (data shape, visibility, authentication, public API, dependencies)
human_check: [the border of the pale leaf at both corners in 011-home.png]
---

## Purpose

A user sees a pale leaf as a clean outline, with no white specks at its corners. The tests of specs 008 to 010 check what their criteria say.

## Scope

- In scope: whether the leaf draws its vein in the pale state (`src/Leaf.tsx`); the tests in `src/Leaf.test.tsx`, `src/App.test.tsx` and `src/practiceSelection.test.ts` named below; the name of one screenshot in `e2e/register.yaml`
- Out of scope: the vein of a turning or turned leaf, its ends included; the shape, size, outline and fills of the leaf; the rule for the state of a leaf; the selection of a practice; the order of the two sentences (issue #35); any change to `src/App.tsx`, `src/Practice.tsx` or `src/practiceSelection.ts`; `src/storage/`; new dependencies

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | A pale leaf contains no element with the testID `leaf-vein` | `src/Leaf.test.tsx`: "a pale leaf has no vein" (new test) |
| AC-2 | A turning leaf and a turned leaf each contain one element with the testID `leaf-vein`, not accessible, with the background `#FFFFFF`, a height of 2, a width of at least 36 and at most 46, and a transform that rotates it by `-45deg` | `src/Leaf.test.tsx`: "a vein runs from tip to tip" (the checks of the vein element now run over the two states) and "one shape, three fills" (the vein's `accessible` check now runs over the two states) |
| AC-3 | The leaf keeps, in all three states, its testID, its border color `#1F6F4A`, its width, height and corner radii, its centering (`alignItems` and `justifyContent` are `center`), and its fills `#FFFFFF`, `#6FAF88`, `#1F6F4A` | `src/Leaf.test.tsx`: "one shape, three fills" passes, changed only where it looked for the vein in the pale state; "the tips are at the bottom left and the top right" passes unchanged; "a vein runs from tip to tip" still checks the leaf's centering in all three states |
| AC-4 | The accessibility label of the leaf is exactly 「淡い」 when pale, 「色づき始め」 when turning and 「色づいた」 when turned | `src/Leaf.test.tsx`: "the label names the state" (new test; compares the three exact texts) |
| AC-5 | On the app, a pale leaf is still found by its id, and the screenshot of the list with a pale leaf is taken under the name `011-home` | `e2e/register.yaml` passes, changed only in one `takeScreenshot` name (`009-home` to `011-home`); `011-home.png` is in the evidence |
| AC-6 | 「フレーズを足す」 on the registration screen has the accessibility role `header` | `src/App.test.tsx`: "the registration screen" (finds it with `getByRole('header', { name: 'フレーズを足す' })`) |
| AC-7 | With one or more phrases registered, opening the registration screen shows none of the list: no element with the testID `phrase-native` | `src/App.test.tsx`: "the registration screen hides the list" (new test) |
| AC-8 | After 「登録」 with both fields filled and then 「閉じる」, the list shows the native sentence and the sentence in the language being learned of the phrase that was registered | `src/App.test.tsx`: "a phrase is registered and the screen stays open" (extended at its end: it presses 「閉じる」 and finds both sentences of the phrase it registered; text typed afterwards and not registered is not in the list) |
| AC-9 | With 10 phrases or fewer, the selection contains every phrase exactly once; with more, it contains 10 different phrases | `src/practiceSelection.test.ts`: "at most ten" (compares the sorted ids with the input's for 3 and 10 phrases; for 25, checks 10 distinct ids, each one an id of the input) |
| AC-10 | The selection is the same for at least three different orders of the same phrases and results, one of them neither the given order nor its reverse | `src/practiceSelection.test.ts`: "the same inputs give the same selection" (the orders are written out in the test, not random) |
| AC-11 | When a practice of more than 10 new phrases starts, the native sentence of the oldest phrase is on the screen before 「答えを見る」 is pressed, and its sentence in the language being learned is not | `src/App.test.tsx`: "practice starts with ten phrases, the oldest new one first" (before the press: `日本語0` is found and the target sentence of that phrase is not) |
| AC-12 | `src/App.tsx`, `src/Practice.tsx`, `src/practiceSelection.ts`, `src/leafState.ts`, `src/storage/`, `package.json` and `package-lock.json` are unchanged | With everything committed, `git diff --stat BASE HEAD -- src/App.tsx src/Practice.tsx src/practiceSelection.ts src/leafState.ts src/storage package.json package-lock.json` prints nothing, where BASE is the commit that `git merge-base origin/main HEAD` prints |

## Notes

- AC-4 and AC-6 to AC-11 change tests only (AC-4 and AC-7 add a test; the others extend one). If one of them fails against the current app, the app has a fault that the weak test hid: do not change the app under this spec. Leave the failing test in place, write a record (`kind: stopped`) naming the test and what it showed, and stop. What shows that this did not happen: all the tests pass with the files of AC-12 unchanged
- No existing assertion is removed or loosened, except the ones that looked for the vein element on a pale leaf. The assertions on the leaf's own style stay for all three states
- The other E2E flows are not edited. `e2e/attempts.yaml` still takes `008-list` and `008-end`, which show a turning leaf with its vein

## Decisions for a human

- Whether the pale leaf's border is unbroken at both corners is judged by eye from `011-home.png` at the merge. No test can show it
- A pale leaf has no vein element at all (decided here, from "a pale leaf shows no vein" in spec 008). The other way would be to keep the element and shorten it; that keeps a part nobody can see
