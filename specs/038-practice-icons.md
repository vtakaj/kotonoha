---
id: 038
title: Practice — icons on もう一度, 聞く and やめる, no leaf above the card
status: done               # draft / approved / done (only a human can set approved)
work_item: work-items/038-practice-icons.md
irreversible: []
issues: [151, 152, 153, 154]
human_check: [on the simulator, the practice screen while the answer flows in and when answered (the operator attaches screenshots in a comment on the pull request), the points under Decisions for a human]
---

## Purpose

The owner asked for four changes to the practice screen. 「もう一度流す」 becomes a refresh icon and 「もう一度」 (#151). 聞く gets a speaker icon (#152). 「やめる」 at the top right gets a door icon (#153). The leaf above the card goes (#154).

## Scope

- In scope: the practice screen (`src/Practice.tsx`); three more icons in `src/Icon.tsx` (made by spec 037); the unit tests of these files (`src/Practice.test.tsx`, `src/Icon.test.tsx`, and `src/App.test.tsx` where it presses 「もう一度流す」); E2E flows only where they tap 「もう一度流す」 or look for the leaf of the practice card (not a criterion; the pull request lists each changed line)
- Out of scope: the end screen of a practice and its leaves (「今日、色づいた葉」); the timing of a showing (spec 029); the marks and what they save; what 聞く speaks; the save feedback, including the button 「もう一度」 after a failed save; the pattern card and the pattern chip; the home screen; `src/storage/**`, `src/theme.ts`, `src/Leaf.tsx`, `src/leafState.ts`, `src/App.tsx`, `src/ui.tsx` (the `icon` of `Button` comes from spec 037); a new dependency

This spec depends on spec 037 (the file `src/Icon.tsx` and the `icon` of `Button`). It is implemented after 037 is merged. If `src/Icon.tsx` is not on the base branch, or `Button` has no `icon`, the run stops and records that, and creates no icon file.

## The changes

1. **Three more icons** in `src/Icon.tsx`, drawn with the paths of `design/kit.js`, as the pencil of spec 037 (lines of width 2, round caps and joins, no fill, on a 24 × 24 view box; testID `icon-<name>`; hidden from accessibility):
   - `refresh`: an open circle of about three quarters with an arrow head at one end
   - `speaker`: a speaker body with two arcs of sound to its right
   - `door`: a door frame open on the right and an arrow pointing out through it
2. **The buttons use the `icon` of `Button`** (spec 037): the icon stands before the label, at size 20, in the colour of the label
3. **もう一度.** The replay button of spec 029 rule 9 has the label and `accessibilityLabel` 「もう一度」 and the icon `refresh`. What it does, where it is, and when it is shown do not change
4. **聞く.** The listen button has the label and `accessibilityLabel` 「聞く」 and the icon `speaker`. When it is shown and what it speaks do not change
5. **やめる.** The button at the top right has the label and `accessibilityLabel` 「やめる」 and the icon `door`. What it does does not change
6. **No leaf above the card.** The `Leaf` between the pattern chip (or the top) and `answer-card` is removed from a showing, for a phrase and in pattern practice. The end screen keeps its leaves. The middle of the screen keeps `justifyContent` `center`, so the card sits a little higher (checked by a human on the simulator)

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | `Icon` with `name` `refresh`, `speaker` and `door` each renders an `Svg` with the testID `icon-refresh` / `icon-speaker` / `icon-door`, view box `0 0 24 24`, hidden from accessibility, whose drawing has `stroke` equal to the given `color` and `fill` `none`, set on the paths or on a `G` inside `icon-<name>` that holds them | `src/Icon.test.tsx`: "the refresh, speaker and door icons" |
| AC-2 | `src/ui.tsx` is not changed by this spec | `git diff --stat origin/main...HEAD -- src/ui.tsx` prints nothing |
| AC-3 | At 0 ms of a showing, `answer-card` holds a button with the text and `accessibilityLabel` 「もう一度」 containing `icon-refresh` with size 20 and colour `palette.textSoft`, and no element anywhere has the text 「もう一度流す」. `src/Practice.tsx` does not contain 「もう一度流す」 | `src/Practice.test.tsx`: "もう一度 has the refresh icon"; `grep -c もう一度流す src/Practice.tsx` prints 0 |
| AC-4 | The tests of spec 029 AC-8, AC-9 and AC-10, with 「もう一度」 in place of 「もう一度流す」, still pass: pressed it starts the showing again, it is not a showing, and it is not in the tree while saving or after a failed save. After a failed save, the button 「もう一度」 that retries the save is the only element with that text. The tests tell the replay button from the retry button by `icon-refresh`: the replay button holds it, the retry button does not; "no もう一度 while saving or after a failed save" checks that no button holding `icon-refresh` is in the tree | `src/Practice.test.tsx`: the three tests of spec 029, renamed; "after a failed save, もう一度 retries the save" |
| AC-5 | When answered, the button 「聞く」 contains `icon-speaker` with size 20 and colour `palette.textSoft`; pressing it speaks the target as before | `src/Practice.test.tsx`: "聞く has the speaker icon" |
| AC-6 | The button 「やめる」 contains `icon-door` with size 20 and colour `palette.textSoft` and has the same parent `View` as `remaining-pill`; pressing it closes the practice as before | `src/Practice.test.tsx`: "やめる has the door icon" |
| AC-7 | During a showing of a phrase (0 ms and when answered), and in pattern practice on the pattern card and on the first and a later phrase, no element whose testID starts with `leaf-` is in the tree. On the end screen, the leaves of 「今日、色づいた葉」 are shown as before | `src/Practice.test.tsx`: "no leaf above the card", and the existing tests of the end screen |
| AC-8 | The tests of earlier specs still pass. A test is edited only where it presses or looks for 「もう一度流す」 (it uses 「もう一度」, and tells the replay button from the retry button by `icon-refresh` as in AC-4), or where it checks the leaf of a showing; a test whose whole subject is the leaf of a showing (for example "the leaf follows the saved results") may be removed. The pull request lists each edited or removed test with the reason | `npm run test` passes; the reviewer reads the list in the pull request against the diff of the tests; `git diff -G "^[[:space:]]*test[.(]" --name-only origin/main...HEAD -- src` prints only names among `src/Practice.test.tsx`, `src/App.test.tsx` and `src/Icon.test.tsx` |
| AC-9 | Only the practice screen and the icon file change | `git diff --stat origin/main...HEAD -- src/storage src/theme.ts src/Leaf.tsx src/leafState.ts src/App.tsx package.json package-lock.json app.json docs` prints nothing; Check A of spec 013 (no colour outside the palette) still prints nothing |

## Notes

- **The mock.** The screen follows `design/practice.html`, which the owner checked before the implementation. The icon paths are those of `design/kit.js`. Where the mock and a criterion differ, the criterion wins and the pull request says where
- The three issues write the icon before the text for もう一度 and やめる, and 「「聞く」テキスト＋スピーカーアイコン」 for 聞く. All three buttons put the icon before the label, so they look alike
- After a failed save the screen has a primary button 「もう一度」 that retries the save (spec 005). The replay button is never shown at the same time (spec 029 rule 9), so the two never stand side by side
- The end screen works out its own leaf states. The variable used only by the leaf above the card (`state` in `src/Practice.tsx`) is removed with it, so the lint passes
- E2E is outside the gate and not a criterion. The operator runs the flows by hand after the merge

## Decisions for a human

- **The icon comes before the label on all three buttons,** including 聞く, where the issue wrote the text first
- **「もう一度」 is also the label of the retry button after a failed save.** They are never on the screen together. Renaming the retry button (for example 「もう一度記録する」) was the other choice
- **The leaf goes from every showing,** for phrases and pattern practice. The end screen keeps the leaves that turned today
- **The icons are drawn by the app** (no icon package), with simple lines, in the colour of each button's label
