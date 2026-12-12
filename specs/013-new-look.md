---
id: 013
title: A new look — rounded shapes, a leaf with a face, an all-season palette
status: done              # draft / approved / done (only a human can set approved)
work_item: work-items/013-new-look.md
irreversible: [three new dependencies (react-native-svg, expo-font, @expo-google-fonts/zen-maru-gothic) and about 8 MB of font files in the app]
human_check: [the top screen in 013-home.png (cards, the leaf faces told apart, the two buttons), the registration screen in 013-register.png (the fields can be told from the ground), the list of pairs in 013-preview.png, the practice screen in 013-ask.png and 013-answer.png, the end screen in 013-end.png, that every text in the six screenshots is in the rounded typeface]
---

## Purpose

A user opens an app that looks like something they want to tap: a dark indigo ground, rounded cards and buttons, and leaves whose faces show how well each phrase is said.

## Scope

- In scope: one module that holds the palette and the typeface names; the leaf drawn with a face; the look of every screen (top, registration, paste, list of pairs, practice, end of practice); the label 「フレーズを足す」 on the top screen; the typeface, embedded at build time; the status bar; the tests and flows that name the old look or the old label; six screenshots
- Out of scope: any change to what a screen does, to the order of its controls, or to its words other than the one label; seasonal palettes and a way to choose one; chunk practice (#45), hints (#43), the four-leaf idea (#44); the app icon, the launch screen and the window background (the app still starts from a white launch screen); animation other than the time bar that exists; a dark/light switch; tablets; Android (not verified in this project yet); `src/storage/**`, `src/pastePairs.ts`, `src/practiceSelection.ts`, `src/leafState.ts`

## The look

These tables say what "the palette", "the typeface" and the kinds of button mean in the criteria below.

**Palette `allSeason`**

| Role | Colour | Used for |
|---|---|---|
| `ground` | `#1E1B4B` | the background of every screen; the face on a leaf; text on `accent` |
| `card` | `#2F2B84` | phrase cards, the 「残り N」 pill, the answer card, text fields, the track of the time bar |
| `raised` | `#3B36A0` | secondary buttons |
| `raisedEdge` | `#12102F` | the edge below a secondary button |
| `line` | `#8F8AE6` | the border of a text field and of an outline button |
| `text` | `#FFFFFF` | text |
| `textSoft` | `#C9C5FF` | secondary text |
| `accent` | `#FFD23F` | primary buttons, the tagline, the answer, the fill of the time bar |
| `accentEdge` | `#A67C00` | the edge below a primary button |
| `leafPale` | `#E4E2F7` | a leaf in the state 淡い |
| `leafTurning` | `#7BD88F` | a leaf in the state 色づき始め |
| `leafTurned` | `#1FA85A` | a leaf in the state 色づいた |

Contrast ratios, computed with the WCAG formula: `text` on `ground` 15.99, on `card` 11.67, on `raised` 9.45; `textSoft` on `ground` 9.83, on `card` 7.18, on `raised` 5.81; `ground` on `accent` 11.07; `accent` on `ground` 11.07, on `card` 8.08; `line` on `ground` 5.29, on `card` 3.86; the leaves on `card`: 9.18, 6.70, 3.78; `ground` (the face) on the leaves: 12.58, 9.18, 5.18. The three leaves differ in lightness (relative luminance 0.78, 0.55, 0.29). The two edge colours are ornament and are not held to a ratio (`raisedEdge` on `raised` is 1.95).

**Text colours.** Every text has a colour from the palette:

| Colour | Texts |
|---|---|
| `text` | the app name; the headers フレーズを足す and まとめて足す; a native sentence in a card or a pair; 「残り N」; the native sentence in practice before the answer; 今日、色づいた葉 and 今日も口に出した。; a target sentence on the end screen; what is typed in a field; the label of a secondary button |
| `textSoft` | a target sentence in a card or a pair; the labels 母国語, 学習中の言語 and 日本語と英語を貼り付ける; the messages 最初の1枚から。, 両方の欄を入力してください, 足しました, N組を読み取りました, 組にできなかったもの N件, 重複していたもの N組, 組を読み取れませんでした, 登録する組がありません, 登録できませんでした and 記録できませんでした; the native sentence in practice after the answer and on the end screen; the label of an outline button |
| `accent` | the tagline 言えるまで、口に出す。; the target sentence in the answer card |
| `ground` | the label of a primary button |

**Typeface.** Zen Maru Gothic in two weights: Bold (700), called `body` here, and Black (900), called `heavy`. `heavy` is used for the app name, the headers, the native sentence in practice before the answer, the answer, 今日、色づいた葉, 今日も口に出した。 and the labels of primary and secondary buttons; everything else is `body`. A style that sets a `fontFamily` sets no `fontWeight`: the weight is in the font file.

**Buttons.** Three kinds, all pills (`borderRadius` at least half the `minHeight`):

| Kind | Background | Label | Edge or border | Buttons |
|---|---|---|---|---|
| primary | `accent` | `ground` | an edge below in `accentEdge` | 練習する, 登録, 読み取る, N組を登録, 答えを見る, 言えた, もう一度, 一覧に戻る |
| secondary | `raised` | `text` | an edge below in `raisedEdge` | フレーズを足す, まとめて足す, 貼り直す, 言えなかった, 次へ |
| outline | `transparent` or none | `textSoft` | a border in `line`, 2 wide | 閉じる, やめる, 外す |

Primary and secondary buttons have a `minHeight` of at least 56; outline buttons of at least 44. Two buttons that share a row (言えなかった and 言えた; フレーズを足す and 練習する) have the same height.

**Leaf.** Drawn with `react-native-svg` in the box `0 0 48 50`:

- body: `M24 9C38 9 45 22 38 33C34 39 27 44 24 46C21 44 14 39 10 33C3 22 10 9 24 9Z`, filled with the leaf colour of the state; stem: `M24 9V3`, stroked 3 wide with round caps in the same colour
- face. Lines are stroked in `ground`, 2.4 wide, with round caps and `fill="none"`; filled parts are filled with `ground`:
  - 淡い: closed eyes `M14 23q3 3 6 0M28 23q3 3 6 0` and a flat mouth `M21 32h6` (lines)
  - 色づき始め: two dots of radius 2.4 at (17, 24) and (31, 24) (filled), and a small smile `M20 30q4 4 8 0` (a line)
  - 色づいた: laughing eyes `M14 25q3-5 6 0M28 25q3-5 6 0` (lines) and an open mouth `M19 30h10a5 5 0 0 1-10 0z` (filled)

## Acceptance criteria

The commands named "check A" to "check E" are under the table.

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | `src/theme.ts` exports `palettes`, an object whose entry `allSeason` has exactly the twelve roles and colours of the palette table, a `palette` that is `palettes.allSeason`, and `fonts` with the two names `body` and `heavy`. Every entry of `palettes` has the same roles | `src/theme.test.ts`: "the all-season palette" (each of the twelve values) and "every palette has every role" |
| AC-2 | The screens take every colour from the palette: no colour is written in a file under `src/` other than `src/theme.ts`, the tests and `src/storage/`. The word `transparent` is allowed | Check A prints nothing |
| AC-3 | The leaf of each state keeps its testID (`leaf-pale`, `leaf-turning`, `leaf-turned`) and its accessibility label (淡い, 色づき始め, 色づいた). Inside it, an element with the testID `leaf-body` has the `fill` of that state's leaf colour, and an element with the testID `leaf-face` holds the face: on each of its parts a `stroke` that is set is `ground`, and a `fill` that is set is `ground` or `none`. The parts inside the leaf are not accessible elements of their own | `src/Leaf.test.tsx`: "one shape, three colours" and "the label names the state" |
| AC-4 | The three faces differ: the `d` values and the circle positions found under `leaf-face` are those of the table "Leaf" for that state, and no two states give the same set | `src/Leaf.test.tsx`: "three faces" |
| AC-5 | The leaf takes a `size` (its width in points; the height is `size * 50 / 48`); without one it is 48 wide. A leaf with the prop `decorative` has the testID `leaf-mark`, no accessibility label, and is hidden from accessibility | `src/Leaf.test.tsx`: "size" and "a decorative leaf" |
| AC-6 | The top screen has the background `ground`. It shows `kotonoha` in `heavy`, the tagline, and one decorative leaf (`leaf-mark`) drawn as 色づいた. The app name stays the header | `src/App.test.tsx`: "the top screen has the new look" |
| AC-7 | Each phrase is a card: an element with the testID `phrase-card`, background `card`, `borderRadius` at least 24 and a `minHeight` (not a `height`) of at least 72, holding the leaf, the native sentence (testID `phrase-native` as before) and the target sentence. A native sentence of 40 characters is shown whole: neither sentence has `numberOfLines` | `src/App.test.tsx`: "a phrase is a card" |
| AC-8 | The secondary button of the top screen reads 「フレーズを足す」, and 「葉を足す」 appears nowhere in the app. It is on the top screen with and without phrases; 「練習する」 is shown only with phrases, after 「フレーズを足す」 in the same row | `src/App.test.tsx`: "フレーズを足す is always on the top screen" and "練習する is shown only when there are phrases" (the tests of spec 009, with the new label and colours); check B prints nothing |
| AC-9 | The registration screen and the paste screen have the background `ground`. Each text field has the background `card`, a border in `line` at least 2 wide and a `borderRadius` of at least 12. The gap above 「閉じる」 on the registration screen stays (`marginTop` 40) | `src/App.test.tsx`: "the registration screen has the new look" and "the paste screen has the new look" |
| AC-10 | In the list of pairs each pair is a card as in AC-7 without a leaf (testID `pair-card`), with 「外す」 as an outline button | `src/App.test.tsx`: "a pair is a card" |
| AC-11 | Every button named in the table "Buttons" has the background, the label colour, the `minHeight` and the `borderRadius` of its kind, on the screen where it appears | `src/App.test.tsx`: "buttons of the top, registration and paste screens"; `src/Practice.test.tsx`: "buttons of practice" (including もう一度 and 次へ after a failed save, and 一覧に戻る) |
| AC-12 | Practice, before the answer: 「残り N」 is in a pill with the background `card`; the leaf of the phrase (testID as in AC-3, `size` at least 120) shows the state given by the results saved before practice began together with the results saved in this practice; the track of the time bar has the background `card` and a height of at least 16, and its fill is `accent`. The testIDs `time-left` and `time-left-fill` stay | `src/Practice.test.tsx`: "the look before the answer" and "the leaf follows the saved results" (a phrase that was 色づき始め before practice shows that leaf; marked 言えなかった, it comes back with a pale leaf) |
| AC-13 | Practice, after the answer: the target sentence is inside an element with the testID `answer-card` whose background is `card`; the leaf is still shown | `src/Practice.test.tsx`: "the look after the answer" |
| AC-14 | The end of practice: each phrase whose leaf rose shows its leaf (`size` at least 80) with the target sentence above the native sentence; with 10 such phrases all 10 are in the `ScrollView` and 「一覧に戻る」 is outside it. With none, 「今日も口に出した。」 is shown as before | `src/Practice.test.tsx`: "the look of the end screen" and "ten leaves on the end screen" |
| AC-15 | Every `Text` and every `TextInput` on every screen has a `color` that is a colour of the palette and a `fontFamily` that is `fonts.body` or `fonts.heavy`, and no `fontWeight`; each text named in the tables "Text colours" and "Typeface" has the colour and the typeface given there | `src/App.test.tsx`: "every text has a palette colour and the typeface" (the empty top screen, the top screen with phrases, the registration screen with each of its two messages, the paste screen with 組を読み取れませんでした, the list of pairs with both count lines, with 登録できませんでした and with 登録する組がありません); `src/Practice.test.tsx`: the test of the same name (before the answer, after it, after a failed save, both end screens). Each walks the whole rendered tree, then checks the named texts |
| AC-16 | The two font files are embedded at build time with the `expo-font` config plugin in `app.json`; no font is loaded while the app runs. The built app holds exactly those two font files | Check C prints `ZenMaruGothic_700Bold.ttf` and `ZenMaruGothic_900Black.ttf` and nothing else; check D prints nothing; check E, run after the E2E has built the app, prints the same two names and nothing else |
| AC-17 | The status bar has light content on every screen | `src/App.test.tsx`: "the status bar is light" |
| AC-18 | What the screens do is unchanged: the files that hold no look are not edited | `git diff --stat $(git merge-base origin/main HEAD) -- src/storage src/pastePairs.ts src/pastePairs.test.ts src/practiceSelection.ts src/practiceSelection.test.ts src/leafState.ts src/leaf.test.ts` prints nothing |
| AC-19 | The tests of earlier specs still pass. A test is edited only where it names an old colour, a border or its width, the old leaf drawing (`leaf-vein`, the border and the corner radii of the leaf view), a font weight, or the label 「葉を足す」; no test is removed without a test of this spec that covers the same behaviour. A test that pressed 「葉を足す」 and then looked for the text 「フレーズを足す」 looks for the header instead (`getByRole('header', { name: 'フレーズを足す' })`), so that it still fails when the screen does not change | `npm run test` passes; the pull request lists each removed or renamed test with the test that replaces it |
| AC-20 | On the app, the flows of the earlier specs pass with 「フレーズを足す」 in place of 「葉を足す」 and no other change to their steps | `e2e/smoke.yaml`, `e2e/register.yaml`, `e2e/attempts.yaml`, `e2e/practice.yaml` and `e2e/paste.yaml` pass; every added or removed line in `git diff $(git merge-base origin/main HEAD) -- e2e/register.yaml e2e/attempts.yaml e2e/practice.yaml e2e/paste.yaml`, other than the file headers and comment lines, contains 「葉を足す」 or 「フレーズを足す」 or is a `takeScreenshot` step of AC-21; `git diff --stat $(git merge-base origin/main HEAD) -- e2e/smoke.yaml` prints nothing |
| AC-21 | Six screenshots show the new look: `013-home` (the top screen with at least three phrases, among them a pale leaf and a 色づき始め leaf), `013-register` (the registration screen, fields empty), `013-preview` (the list of pairs), `013-ask` (practice, taken as the first step after a phrase is shown), `013-answer` (after the answer) and `013-end` (the end screen with at least one leaf that rose) | The flows take them with `takeScreenshot`, either in the flows of AC-20 or in a new flow `e2e/look.yaml`; the six files are in the evidence |

Check A (no colour outside the palette):

```sh
grep -rnE "#[0-9A-Fa-f]{3,8}\b|rgba?\(|hsla?\(|['\"](white|black|gray|grey|red|green|blue|yellow)['\"]" src --include='*.ts' --include='*.tsx' | grep -vE '^src/(theme\.ts|storage/)|\.test\.tsx?:'
```

Check B (the old label is gone):

```sh
grep -rn "葉を足す" src e2e
```

Check C (the font files named in the app config):

```sh
grep -oE "ZenMaruGothic_[0-9A-Za-z]+\.ttf" app.json | sort -u
```

Check D (no font is loaded while the app runs):

```sh
grep -rnE "useFonts|loadAsync|@expo-google-fonts" src
```

Check E (the font files in the built app):

```sh
find build/ios/Build/Products/Release-iphonesimulator -name '*.ttf' | sed 's|.*/||' | sort -u
```

## Notes

- The palette is an entry in `palettes` so that a seasonal palette is one more entry. Nothing chooses between palettes in this spec; `palette` is the all-season one
- How the edge below a button is made (a bottom border, a second view) is the implementer's choice; it is judged from the screenshots. So are the paddings, the gaps, the font sizes, the radii above the minimums given, and how the leaves of the end screen are arranged. The mockups used: app name 40, tagline 15, native sentence in a card 18, target sentence in a card 14, buttons 18 to 22, the native sentence in practice 36 to 44, the answer 36, the end heading 34; cards with radius 28, the answer card with radius 36, the time bar 24 high, an edge of 6 below a button
- The fonts are embedded with the config plugin, which the Expo documentation recommends over loading at run time (https://docs.expo.dev/versions/latest/sdk/font/). The paths in `app.json` point at the two `.ttf` files inside `node_modules/@expo-google-fonts/zen-maru-gothic/`. On iOS the family name comes from the font file, not from the file name; `fonts` in `src/theme.ts` holds the names that work (if they differ between iOS and Android, it chooses by platform; Android is not verified). In the unit tests a `fontFamily` is only a string, so nothing has to be mocked for the fonts
- A wrong family name does not fail a build or a unit test: the text falls back to the system typeface. The check is the look of the screenshots (`human_check`). The implementer looks at `013-home` before finishing; if the text is not rounded, the names are wrong
- `react-native-svg` and `expo-font` are installed with `npx expo install`, so that the versions match the SDK (`expo/bundledNativeModules.json` names `react-native-svg` 15.16.0 and `expo-font` ~58.0.12)
- The tests of AC-3 to AC-5 read the props (`testID`, `fill`, `stroke`, `d`, `cx`, `cy`, `r`) of the rendered svg elements. If the rendered elements of `react-native-svg` do not carry them as written under Jest, the test file may mock `react-native-svg` with plain views that keep their props; the mock lives in `src/Leaf.test.tsx` and nowhere else
- The first E2E after this change rebuilds the iOS project, because `app.json` and the dependencies change
- A state of 色づいた needs results on two different days, and the E2E cannot move the clock. So no screenshot shows a 色づいた leaf in the list; its face is seen on the decorative leaf beside the app name in `013-home`, and its colour in the list is checked by AC-3 only
- `013-ask` is taken while the time bar runs. If more than 5 seconds pass before the step, the screenshot shows the answer; the look before the answer is then covered by AC-12 alone, and the pull request says so
- Japanese text is broken wherever the line ends, also inside a word; React Native has no phrase-aware breaking. Accepted here
- A bottom border in another colour on a view with a large radius is drawn well on iOS; on Android it is not verified
- `package.json`, `package-lock.json` and `app.json` are human-review paths, so the merge waits for a human

## Decisions for a human

- **Two weights, not three.** The mockups used 500, 700 and 900. Each weight is about 3.9 MB (the package's five weights are 19.4 MB together). This spec bundles 700 and 900 and draws in 700 what the mockups drew in 500 (the target sentence in a card, secondary text)
- **A lighter line colour.** The mockups drew the border of 「やめる」 in `#4A45B8`, which has a contrast of 2.16 on the ground. A text field needs a border that can be seen, so this spec uses `#8F8AE6` (5.29) for field borders and outline buttons
- **The leaf in practice.** The practice screen now shows the leaf of the phrase, as the mockups do; today it shows none. It is a drawing with a label and changes nothing about how practice works
- **The end screen with many leaves.** The mockup showed two leaves side by side under a drawn branch. This spec drops the branch and lets the layout hold up to ten leaves (AC-14); how they are arranged is judged from `013-end`
- **「答えを見る」 becomes a primary (yellow) button**, as in the mockup; today it is an outline button. 「言えなかった」 is a secondary button and 「言えた」 the primary one
- **The app still starts from a white launch screen** before the indigo screens appear. Changing the launch screen and the window background needs one more dependency (`expo-system-ui`) and a splash setting; it is left for the work on the icon and the splash image
- **Line breaks inside Japanese words** are accepted (see Notes)
- The tests of specs 008 and 011 that pinned the old leaf (its border, its corner radii, the vein) are replaced by AC-3 to AC-5
