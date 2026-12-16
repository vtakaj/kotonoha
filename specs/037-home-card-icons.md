---
id: 037
title: Home — a pencil to correct, the times said, no tagline, 練習する in the middle and a + button
status: done               # draft / approved / done (only a human can set approved)
work_item: work-items/037-home-card-icons.md
irreversible: []
issues: [149, 150, 155]
human_check: [on the simulator, the home screen with three phrases of which one was said several times, and with no phrase (the operator attaches screenshots in a comment on the pull request), the points under Decisions for a human]
---

## Purpose

The owner asked for changes to the home screen. A phrase card is corrected with a pencil at its top right instead of the 「直す」 button (#149). A card shows at its bottom right how many times the phrase was said (#150). The tagline 「言えるまで、口に出す。」 under the app name goes (#155). While checking the mock, the owner also asked that 練習する stand in the middle with an icon, and that フレーズを足す, which is used less, become a + button.

## Scope

- In scope: the home screen of `src/App.tsx` (the header, the phrase cards and the buttons at the bottom); a new file `src/Icon.tsx` with three icons; an optional `icon` prop of `Button` in `src/ui.tsx`; the unit tests of these files (`src/App.test.tsx`, `src/ui.test.tsx`, a new `src/Icon.test.tsx`); E2E flows only where they rely on the text 「直す」 or 「フレーズを足す」 being visible or on the tagline (not a criterion; the pull request lists each changed line)
- Out of scope: the edit and register screens themselves and what they save; the leaf with a face (`src/Leaf.tsx`) and its states; the size and place of the app name and its leaf (spec 039); 型の練習 and 書き出す, which stay as they are; the practice screen; the pair cards of pasting; `src/storage/**`, `src/theme.ts`, `src/leafState.ts`; a new dependency (`react-native-svg` is already one)

## The changes

1. **No tagline.** The `Text` 「言えるまで、口に出す。」 and its style are removed from `src/App.tsx`. Nothing takes its place; the list starts that much higher
2. **Icons.** A new component `Icon` in `src/Icon.tsx`, drawn with `react-native-svg` on a 24 × 24 view box, with the props `name`, `size` (default 20) and `color` (default `palette.text`). Its root `Svg` has the testID `icon-<name>` and is hidden from accessibility (`accessibilityElementsHidden` and `importantForAccessibility="no-hide-descendants"`), so the pressable around it carries the label. This spec adds three names, drawn with the paths of `design/kit.js`:
   - `pencil`: a pencil drawn as lines (stroke width 2, round caps and joins, no fill), slanting from bottom left to top right
   - `plus`: a plus drawn as two lines (stroke width 2.4, round caps, no fill)
   - `play`: a filled triangle pointing right, with rounded corners
3. **`Button` takes an optional `icon`** (an icon name), and its `label` becomes optional: a `Button` without `label` renders no `Text`. When given, the button shows `Icon` with that name before the label, in a row with a gap of 6, at size 20, in the colour of the label of that kind (`palette.text` for primary and secondary, `palette.textSoft` for outline). Without it, a button is as before
4. **The card's right side.** Each `phrase-card` keeps the face leaf on the left and the two sentences in the middle. On the right a column (testID `card-side`) stretches over the card's height, with the pencil at its top and the count at its bottom, both aligned to the right
5. **The pencil.** A `Pressable` with `accessibilityRole` `button`, `accessibilityLabel` 「直す」, at least 44 × 44, holding `Icon` `pencil` at size 22 in `palette.text`. Pressed, it opens the edit screen of that phrase, as the 「直す」 button does today. The card no longer shows the text 「直す」
6. **The count.** The number of saved attempts of the phrase whose result is `ok` (all of them, on any day). When it is 1 or more, the bottom of `card-side` shows a `Text` with the testID `said-count`, the text 「N回」 (for example 「3回」), `fonts.body`, `palette.textSoft`, size 14, and the `accessibilityLabel` 「言えた回数 N」. There is no mark beside it. When it is 0, `said-count` is not in the tree, and the pencil stays at the top
7. **The count follows saving.** After a practice is closed, the home screen shows the counts with the results of that practice, as the face leaf does today
8. **The bottom row.** The row at the bottom (testID `home-bottom`) holds 練習する in the middle and the + button at its right end:
   - 練習する: a primary `Button` with the label 「練習する」 and the icon `play`, 200 wide, centred in the row. It is shown when there is at least one phrase, as today
   - the + button: a secondary `Button` (no label text) with the testID `add-button`, 56 × 56 and round, holding `Icon` `plus` at size 26 in `palette.text`, with `accessibilityLabel` 「フレーズを足す」, placed at the right end of the row (`position` `absolute`, `right` 0, `top` 0; both buttons are 56 high, so they are centred on one line). Pressed, it opens the register screen, as フレーズを足す does today. It is shown always, also when there is no phrase
   - 型の練習 stays above this row as today

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | With phrases saved, the home screen has no text 「言えるまで、口に出す。」, and `src/App.tsx` does not contain it | `src/App.test.tsx`: "the home screen has no tagline"; `grep -c 言えるまで src/App.tsx` prints 0 |
| AC-2 | `Icon` with `name` `pencil`, `plus` and `play` each renders an `Svg` with the testID `icon-pencil` / `icon-plus` / `icon-play`, width and height equal to `size` (20 when not given, 22 when given 22), view box `0 0 24 24`, and hidden from accessibility as in change 2. The drawings of `pencil` and `plus` have `stroke` equal to the given `color` and `fill` `none`, and the drawing of `play` has `fill` equal to the given `color`, each set on the paths or on a `G` inside `icon-<name>` that holds them | `src/Icon.test.tsx` (new): "the pencil icon", "the plus icon", "the play icon" |
| AC-3 | A `Button` with `icon` `play` and kind `primary` holds `icon-play` with size 20 and colour `palette.text` before the label text, in a row with a gap of 6; with kind `outline` the icon's colour is `palette.textSoft`. A `Button` without `icon` holds no element whose testID starts with `icon-`. A `Button` without `label` holds no `Text` | `src/ui.test.tsx`: "a button with an icon", "a button without an icon" |
| AC-4 | Each `phrase-card` holds no element with the text 「直す」, and holds exactly one element with `accessibilityRole` `button` and `accessibilityLabel` 「直す」, which contains `icon-pencil` with size 22 and colour `palette.text` and whose flattened style has `width` or `minWidth` of at least 44 and `height` or `minHeight` of at least 44. In each card, `phrase-native` comes before the target sentence, and the target sentence before `icon-pencil`, in tree order. The card itself has no `accessibilityRole` and is not `accessible`, so a screen reader reaches the pencil inside it | `src/App.test.tsx`: "a card is corrected with the pencil" |
| AC-5 | Pressing the pencil of the second of two cards opens the edit screen (「フレーズを直す」) with that phrase's two sentences in `edit-native-input` and `edit-target-input`. After the target is changed there and 保存 is pressed, the home screen comes back, the second card shows the new target, and the first card is unchanged | `src/App.test.tsx`: "a card is corrected with the pencil" |
| AC-6 | The pencil is inside `card-side`, before `said-count` when there is one, and `card-side` has `alignSelf` `stretch`, `justifyContent` `space-between` and `alignItems` `flex-end` | `src/App.test.tsx`: "the pencil at the top, the count at the bottom" |
| AC-7 | With three phrases whose saved results are `ok, ng, ok, ok` (one phrase), `ng` (another) and none (the third): the first card's `said-count` has the text 「3回」, the style of change 6 and `accessibilityLabel` 「言えた回数 3」, and no element whose testID starts with `icon-` is in `card-side` other than `icon-pencil`; the second and third cards have no `said-count` | `src/App.test.tsx`: "the times said, as a number" |
| AC-8 | A phrase with no results is practised and marked 「言えた」; after the practice is closed, its card shows `said-count` with the text 「1回」 | `src/App.test.tsx`: "the count follows a practice" |
| AC-9 | With phrases: `home-bottom` holds the button 「練習する」, which contains `icon-play` and has width 200, and after it `add-button`, with `accessibilityLabel` 「フレーズを足す」, no `Text` inside it, `icon-plus` with size 26, width and height 56, `position` `absolute`, `right` 0 and `top` 0, and the look of a secondary button: background `palette.raised`, border `palette.raisedEdge` 3 wide, and `borderRadius` at least 28. `home-bottom` has `justifyContent` `center`. Pressing the + button opens the register screen | `src/App.test.tsx`: "練習する in the middle, フレーズを足す as a + button" |
| AC-10 | With no phrase: 「練習する」 is not in the tree, the + button is, and pressing it opens the register screen | `src/App.test.tsx`: "the + button with no phrase" |
| AC-11 | The tests of earlier specs still pass. Only these existing tests are changed, each as said: in `src/App.test.tsx`, "the top screen shows the app name and the tagline" and "the title is hidden during practice" check that 「言えるまで、口に出す。」 is not on the screen (instead of that it is); "the top screen has the new look" and "every text has a palette colour and the typeface" drop the line that checks the tagline's look; "each card has 直す" is replaced by the test of AC-4; in the test "書き出す ends the list", the line with `lastIndexOf('直す')` compares with the last `#icon-pencil` and the line with `indexOf('フレーズを足す')` compares with `#add-button` (`treeOrder` lists text and `#testID`s, not labels); tests that check フレーズを足す and 練習する side by side, or the look of フレーズを足す as a secondary button with a label, check the row of AC-9 instead (the check that フレーズを足す is a secondary button is done as in AC-9; `expectButton` and `expectText`, which find a button by its text, are no longer used for フレーズを足す, also not in "フレーズを足す is always on the top screen" and in the two lines of "every text has a palette colour and the typeface" that call `expectText('フレーズを足す', 'text', 'heavy')`); the test "the list shows no counts" is removed, because the list now shows a count; other tests that find the edit or add button by its text find it by its label (`getByLabelText` or the role and name) and still check what they checked. The pull request lists each changed test with the reason | `npm run test` passes; the reviewer reads the list in the pull request against the diff of the tests; `git diff -G "^[[:space:]]*test[.(]" --name-only origin/main...HEAD -- src` prints only names among `src/App.test.tsx`, `src/ui.test.tsx` and `src/Icon.test.tsx` |
| AC-12 | Only the home screen, `Button` and the new icon file change | `git diff --stat origin/main...HEAD -- src/storage src/theme.ts src/Leaf.tsx src/leafState.ts src/Practice.tsx package.json package-lock.json app.json docs` prints nothing; Check A of spec 013 (no colour outside the palette) still prints nothing |

## Notes

- **The mock.** The screen follows `design/home.html`, which the owner checked before the implementation, except the header and the shape of the leaf, which are spec 039. The icon paths are those of `design/kit.js`. Where the mock and a criterion differ, the criterion wins and the pull request says where
- The issue's example 「🍀4」 had a leaf mark. The owner dropped it on the mock, because it looked like the face leaf on the left of the card
- The edit button keeps the label 「直す」 and the + button the label 「フレーズを足す」, so screen readers and E2E flows that tap them by label keep working. If a flow found one only by visible text, it is changed to the label (see Scope)
- The count is counted from the attempts the home screen already loads (`attempts`); nothing new is saved or loaded
- Spec 038 uses the `icon` of `Button` and adds its own icons to `src/Icon.tsx`
- E2E is outside the gate and not a criterion. The operator runs the flows by hand after the merge

## Decisions for a human

- **The count is every 「言えた」, on any day.** The face leaf counts days in a row; the number counts all times. A phrase said three times today shows 「3回」. Other choices: count days, or count only since the last 「言えなかった」
- **「回」 after the number** was added on the mock, so the number is understood without a mark. A count of 0 is not shown
- **The + button is shown also with no phrase,** as the only way to add the first one; the text 「最初の1枚から。」 stays above it
- **練習する is 200 wide,** so the + button fits at its right on a 390-point screen without touching it
- **The tagline goes without a replacement.** The header with the leaf and 「kotonoha」 changes in spec 039
