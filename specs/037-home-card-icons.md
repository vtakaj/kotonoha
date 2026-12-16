---
id: 037
title: Home cards — a pencil to correct, the times said with a leaf mark, no tagline
status: approved           # draft / approved / done (only a human can set approved)
work_item: work-items/037-home-card-icons.md
irreversible: []
issues: [149, 150, 155]
human_check: [on the simulator, the home screen with three phrases of which one was said several times (the operator attaches screenshots in a comment on the pull request), the points under Decisions for a human]
---

## Purpose

The owner asked for three changes to the home screen. A phrase card is corrected with a pencil at its top right instead of the 「直す」 button (#149). A card shows at its bottom right how many times the phrase was said, as a leaf mark and a number (#150). The tagline 「言えるまで、口に出す。」 under the app name goes (#155).

## Scope

- In scope: the home screen of `src/App.tsx` (the header and the phrase cards); a new file `src/Icon.tsx` with two line icons; the unit tests of these files (`src/App.test.tsx`, a new `src/Icon.test.tsx`); `e2e/edit.yaml` and other E2E flows only where they rely on the text 「直す」 being visible or on the tagline (not a criterion; the pull request lists each changed line)
- Out of scope: the edit screen itself and what it saves; the leaf with a face (`src/Leaf.tsx`) and its states; the size and place of the app name and its leaf; the practice screen; the pair cards of pasting; `src/storage/**`, `src/theme.ts`, `src/leafState.ts`, `src/ui.tsx`; a new dependency (`react-native-svg` is already one)

## The changes

1. **No tagline.** The `Text` 「言えるまで、口に出す。」 and its style are removed from `src/App.tsx`. Nothing takes its place; the list starts that much higher
2. **Icons.** A new component `Icon` in `src/Icon.tsx`, drawn with `react-native-svg` on a 24 × 24 view box, with the props `name`, `size` (default 20) and `color` (default `palette.text`). Its root `Svg` has the testID `icon-<name>` and is hidden from accessibility (`accessibilityElementsHidden` and `importantForAccessibility="no-hide-descendants"`), so the pressable around it carries the label. This spec adds two names:
   - `pencil`: a pencil drawn as lines (stroke width 2, round caps and joins, no fill), slanting from bottom left to top right
   - `leaf`: a small leaf without a face, filled with the given colour, with a short stem
3. **The card's right side.** Each `phrase-card` keeps the face leaf on the left and the two sentences in the middle. On the right a column (testID `card-side`) stretches over the card's height, with the pencil at its top and the count at its bottom, both aligned to the right
4. **The pencil.** A `Pressable` with `accessibilityRole` `button`, `accessibilityLabel` 「直す」, at least 44 × 44, holding `Icon` `pencil` at size 22 in `palette.text`. Pressed, it opens the edit screen of that phrase, as the 「直す」 button does today. The card no longer shows the text 「直す」
5. **The count.** The number of saved attempts of the phrase whose result is `ok` (all of them, on any day). When it is 1 or more, the bottom of `card-side` shows a `View` with the testID `said-count`: `Icon` `leaf` at size 16 in `palette.leafTurned`, then the number as text (`fonts.body`, `palette.textSoft`, size 14), and the `accessibilityLabel` 「言えた回数 N」. When it is 0, `said-count` is not in the tree, and the pencil stays at the top
6. **The count follows saving.** After a practice is closed, the home screen shows the counts with the results of that practice, as the face leaf does today

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | With phrases saved, the home screen has no text 「言えるまで、口に出す。」, and `src/App.tsx` does not contain it | `src/App.test.tsx`: "the home screen has no tagline"; `grep -c 言えるまで src/App.tsx` prints 0 |
| AC-2 | `Icon` with `name` `pencil` and with `name` `leaf` each renders an `Svg` with the testID `icon-pencil` / `icon-leaf`, width and height equal to `size` (20 when not given, 22 when given 22), view box `0 0 24 24`, and hidden from accessibility as in change 2. The pencil's paths have `stroke` equal to the given `color` and `fill` `none`; the leaf's body has `fill` equal to the given `color` | `src/Icon.test.tsx` (new): "the pencil icon", "the leaf icon" |
| AC-3 | Each `phrase-card` holds no element with the text 「直す」, and holds exactly one element with `accessibilityRole` `button` and `accessibilityLabel` 「直す」, which contains `icon-pencil` with size 22 and whose flattened style has `width` or `minWidth` of at least 44 and `height` or `minHeight` of at least 44. In each card, `phrase-native` comes before the target sentence, and the target sentence before `icon-pencil`, in tree order | `src/App.test.tsx`: "a card is corrected with the pencil" |
| AC-4 | Pressing the pencil of the second of two cards opens the edit screen (「フレーズを直す」) with that phrase's two sentences in `edit-native-input` and `edit-target-input`. After the target is changed there and 保存 is pressed, the home screen comes back, the second card shows the new target, and the first card is unchanged | `src/App.test.tsx`: "a card is corrected with the pencil" |
| AC-5 | The pencil is inside `card-side`, before `said-count` when there is one, and `card-side` has `alignSelf` `stretch`, `justifyContent` `space-between` and `alignItems` `flex-end` | `src/App.test.tsx`: "the pencil at the top, the count at the bottom" |
| AC-6 | With three phrases whose saved results are `ok, ng, ok, ok` (one phrase, over two days), `ng` (another) and none (the third): the first card's `said-count` has the text `3`, contains `icon-leaf` with size 16 and colour `palette.leafTurned`, and has `accessibilityLabel` 「言えた回数 3」; the second and third cards have no `said-count` | `src/App.test.tsx`: "the times said, as a leaf mark and a number" |
| AC-7 | A phrase with no results is practised and marked 「言えた」; after the practice is closed, its card shows `said-count` with the text `1` | `src/App.test.tsx`: "the count follows a practice" |
| AC-8 | The tests of earlier specs still pass. Only these existing tests of `src/App.test.tsx` are changed, each as said: "the top screen shows the app name and the tagline" and "the title is hidden during practice" check that 「言えるまで、口に出す。」 is not on the screen (instead of that it is); "the top screen has the new look" and "every text has a palette colour and the typeface" drop the line that checks the tagline's look; "each card has 直す" is replaced by the test of AC-3; the test of 書き出す that compares tree order with `lastIndexOf('直す')` compares with the last `icon-pencil` instead (`treeOrder` lists testIDs); other tests that find the edit button by its text find it by its label (`getByLabelText('直す')` or the role and name) and still check what they checked. The pull request lists each changed test with the reason | `npm run test` passes; the reviewer reads the list in the pull request against the diff of `src/App.test.tsx`; `git diff -G "^[[:space:]]*test[.(]" --name-only origin/main...HEAD -- src` prints only names among `src/App.test.tsx` and `src/Icon.test.tsx` |
| AC-9 | Only the home screen and the new icon file change | `git diff --stat origin/main...HEAD -- src/storage src/theme.ts src/Leaf.tsx src/leafState.ts src/ui.tsx src/Practice.tsx package.json package-lock.json app.json docs` prints nothing; Check A of spec 013 (no colour outside the palette) still prints nothing |

## Notes

- **The mock.** The screen follows `design/home.html`, which the owner checked before the implementation. The icon paths are those of `design/kit.js`. Where the mock and a criterion differ, the criterion wins and the pull request says where
- The issue's example 「🍀4」 uses an emoji. The mark here is drawn by the app (`Icon` `leaf`) in the palette, so it looks the same on iOS and Android and keeps to Check A
- The edit button keeps the label 「直す」, so screen readers and E2E flows that tap 「直す」 by its label keep working. If a flow found it only by visible text, it is changed to the label (see Scope)
- The count is counted from the attempts the home screen already loads (`attempts`); nothing new is saved or loaded
- E2E is outside the gate and not a criterion. The operator runs the flows by hand after the merge

## Decisions for a human

- **The count is every 「言えた」, on any day.** The face leaf counts days in a row; the number counts all times. A phrase said three times today shows 3. Other choices: count days, or count only since the last 「言えなかった」
- **A count of 0 is not shown.** A new phrase shows only the pencil. Showing 「0」 was the other choice
- **The mark is a small green leaf without a face,** not the clover emoji of the issue, so it does not compete with the face leaf on the left
- **The tagline goes without a replacement.** The header with the leaf and 「kotonoha」 stays as it is; making it smaller and centred was proposed separately and is not part of this spec
