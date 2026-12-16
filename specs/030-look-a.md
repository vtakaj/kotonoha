---
id: 030
title: Look A — a light ground, sticker colours and the M PLUS Rounded 1c typeface
status: done             # draft / approved / done (only a human can set approved)
work_item: work-items/030-look-a.md
irreversible: [one dependency replaced (@expo-google-fonts/zen-maru-gothic by @expo-google-fonts/m-plus-rounded-1c 0.4.4) and about 7 MB of font files in the app in place of about 8 MB]
issues: []               # numbers of the issues this spec resolves. The pull request closes them when it is merged
human_check: [on the simulator or a device, every screen in the new colours and typeface (the operator attaches screenshots of the top screen, registration, practice while waiting and when answered, chunk practice and the end screen in a comment on the pull request), that every text is in the rounded typeface, that the three leaves can be told apart on the light ground, that the pattern of chunk practice can be read on the yellow card, the points under Decisions for a human]
---

## Purpose

The owner chose look A of the design proposals: a light ground, phrases as bright stickers with a white edge, dark ink for text and outlines, and the M PLUS Rounded 1c typeface. This spec changes the colours and the typeface of every screen; what the screens do and where things are stays as it is.

## Scope

- In scope: the values and roles of the palette in `src/theme.ts` and the two typeface names; the look of every screen (top, registration, paste, list of pairs, edit, practice including chunk practice, end of practice) as far as colours, borders and typeface go; the leaf's outline and face colour; the status bar; replacing the font dependency and the two font files in `app.json`; the tests that name the old colours, the old typeface or the light status bar; in the row R-18 of `docs/requirements.md` and `docs/requirements.ja.md`, the typeface name Zen Maru Gothic replaced by M PLUS Rounded 1c (the implementation pull request is merged by the owner)
- Out of scope: what a screen does, the order and place of its controls, and its words; the layout of the design proposal (two columns of stickers, tilted stickers, the count of grown leaves, a leaf on top of the card); the app icon, the adaptive icon background and the splash screen (`app.json` keeps `#1E1B4B` there); seasonal palettes; a dark mode; `src/storage/**`, `src/pastePairs.ts`, `src/practiceSelection.ts`, `src/leafState.ts`, `src/chunks.ts`

This spec builds on spec 029 (one card in practice). It is implemented after the implementation of spec 029 is merged, not only its spec.

## The look

**Palette `allSeason`** (the only palette; its values change and six roles are added):

| Role | Colour | Used for |
|---|---|---|
| `ground` | `#F3F5F9` | the background of every screen |
| `card` | `#FFFFFF` | the 「残り N」 pill, text fields, the edge of a sticker, the track of `say-time`, the steps of chunk practice that are not the current one |
| `raised` | `#FFFFFF` | secondary buttons; the track of `time-left` inside the answer card |
| `raisedEdge` | `#1D1B2E` | the border and the edge below a secondary button |
| `line` | `#1D1B2E` | the border of a text field and of an outline button; a dot of the saying not done yet |
| `text` | `#1D1B2E` | text; the label of a primary button; the answer; the outline and the face of a leaf; the fill of a time bar |
| `textSoft` | `#4A4860` | secondary text; the tagline; the label of an outline button |
| `accent` | `#FF7A59` | primary buttons; the current step of chunk practice; a dot of the saying that is done |
| `accentEdge` | `#1D1B2E` | the border and the edge below a primary button |
| `leafPale` | `#E4E2F7` | a leaf in the state 淡い (unchanged) |
| `leafTurning` | `#7BD88F` | a leaf in the state 色づき始め (unchanged) |
| `leafTurned` | `#1FA85A` | a leaf in the state 色づいた (unchanged) |
| `sticker1` | `#FFD84D` | the answer card, the pattern card and chip of chunk practice; the 1st, 6th, 11th… phrase card |
| `sticker2` | `#9BE3C3` | the 2nd, 7th… phrase card |
| `sticker3` | `#FFB8C6` | the 3rd, 8th… phrase card |
| `sticker4` | `#A9D4FF` | the 4th, 9th… phrase card |
| `sticker5` | `#C9B8FF` | the 5th, 10th… phrase card |
| `pattern` | `#4B22B0` | the pattern of chunk practice: the text of `pattern-card` and `pattern-chip`, and the shown words of the pattern in the answer (today `accent`) |

Contrast ratios, computed with the WCAG formula: `text` on `ground` 15.41, on `card` 16.82, on the stickers 12.16, 11.35, 10.35, 10.85, 9.44, on `accent` 6.55; `textSoft` on `ground` 8.06, on `card` 8.80, on the stickers 6.36, 5.94, 5.41, 5.68, 4.94; `text` (the face) on the leaves 13.23, 9.66, 5.45; `pattern` on `sticker1` 7.05, on `ground` 8.93. `pattern` and `text` differ in hue and in lightness (relative luminance 0.058 and 0.012). The leaves on `ground` are 1.16, 1.60 and 2.83, which is why a leaf now has an outline in `text`.

**Stickers.** A phrase card (`phrase-card`) and a pair card (`pair-card`) have the background `sticker1` to `sticker5` by their place in the list (the n-th card takes `sticker((n − 1) mod 5 + 1)`), a border of 4 in `card` and a `borderRadius` of at least 18. The answer card (`answer-card`), the pattern card (`pattern-card`) and the pattern chip (`pattern-chip`) have the background `sticker1` and a border of 4 in `card`.

**The answer.** A shown word has the colour `text` (a shown word of the pattern in chunk practice: `pattern`, so the pattern is still told apart as spec 015 requires), a fresh word `textSoft`, a hidden word `sticker1` (the colour of the answer card). The `Text` holding them has the colour `text`. The rest of spec 014 and spec 029 is unchanged.

**Buttons.** The three kinds of spec 013 stay, with these colours:

| Kind | Background | Label | Border | Edge below |
|---|---|---|---|---|
| primary | `accent` | `text` | 3 in `accentEdge` | in `accentEdge` |
| secondary | `raised` | `text` | 3 in `raisedEdge` | in `raisedEdge` |
| outline | `transparent` | `textSoft` | 2 in `line` | none |

**Leaf.** The body path of spec 013 is stroked in `text`, 2.4 wide, as well as filled with the colour of its state; the stem is unchanged. The face of each state is drawn as in spec 013 with `text` in place of `ground`.

**Typeface.** M PLUS Rounded 1c in two weights: Medium (500), called `body`, and ExtraBold (800), called `heavy`, used where spec 013 used `body` and `heavy`. On iOS the names are those inside the font files: `RoundedMplus1c-Medium` and `RoundedMplus1c-ExtraBold`; on Android the file names without the extension: `MPLUSRounded1c_500Medium` and `MPLUSRounded1c_800ExtraBold`.

**Status bar.** Dark content (`style="dark"`) on every screen.

## Acceptance criteria

Check A is the one of spec 013. Checks C and D are given under the table.

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | `palettes.allSeason` has exactly the eighteen roles and colours of the palette table; `palette` is `palettes.allSeason`; every entry of `palettes` has the same roles | `src/theme.test.ts`: "the all-season palette" and "every palette has every role" |
| AC-2 | `fonts` is `{ body: 'RoundedMplus1c-Medium', heavy: 'RoundedMplus1c-ExtraBold' }` on iOS and `{ body: 'MPLUSRounded1c_500Medium', heavy: 'MPLUSRounded1c_800ExtraBold' }` on Android | `src/theme.test.ts`: "two typefaces" (both platforms: by mocking `Platform.OS` and loading `src/theme.ts` again inside `jest.isolateModules`, or by checking the two arguments given to `Platform.select`) |
| AC-3 | No colour is written outside `src/theme.ts`, the tests and `src/storage/` | Check A prints nothing |
| AC-4 | The phrase cards on the top screen with seven phrases have the backgrounds `sticker1`, `sticker2`, `sticker3`, `sticker4`, `sticker5`, `sticker1`, `sticker2` in list order, each a border of 4 in `card` and a `borderRadius` of at least 18. The pair cards of the paste screen follow the same rule | `src/App.test.tsx`: "phrases are stickers" and "pairs are stickers" |
| AC-5 | In practice, `answer-card` has the background `sticker1` and a border of 4 in `card`; the words of the answer have the colours of "The answer" while waiting, hinting and when answered; in chunk practice `pattern-card` and `pattern-chip` have the background `sticker1`, their pattern text the colour `pattern`, and in the answer of stage 1 the shown words of the pattern are `pattern` and the other shown words `text` | `src/Practice.test.tsx`: "the answer card is a sticker" and "the chunk stickers" |
| AC-6 | Every button of the screens has the background, label colour, border width and colour of its kind in the table "Buttons"; the `minHeight` and `borderRadius` of spec 013 stay. The `disabled` look of spec 029 (opacity 0.35) is unchanged | `src/App.test.tsx`: "buttons of the top, registration and paste screens"; `src/Practice.test.tsx`: "buttons of practice" (the tests of spec 013, with the new colours and the borders; 「言えた」 is primary and 「言えなかった」 secondary) |
| AC-7 | Every `Text` and `TextInput` has a palette colour and the `fontFamily` `fonts.body` or `fonts.heavy`, and no `fontWeight`; the label of a primary button is `text`, the tagline `textSoft`, the answer `text` | `src/App.test.tsx` and `src/Practice.test.tsx`: "every text has a palette colour and the typeface" (the tests of spec 013 with the colours of this spec) |
| AC-8 | The leaf: `leaf-body` has the `fill` of its state and the `stroke` `text` with `strokeWidth` 2.4; under `leaf-face` each `stroke` that is set is `text` and each `fill` that is set is `text` or `none`. The three faces and the testIDs and labels of spec 013 are unchanged | `src/Leaf.test.tsx`: "one shape, three colours" and "three faces" |
| AC-9 | The time bars: the fill of `time-left` and of `say-time` is `text`; the track of `time-left` is `raised`, the track of `say-time` is `card`. In chunk practice the current step has the background `accent` and the label colour `text`; the other steps `card` and `textSoft`; a done dot is `accent`, a dot not done `line` | `src/Practice.test.tsx`: "the time bars" and "the steps of chunk practice" |
| AC-10 | Text fields have the background `card` and a border of at least 2 in `line` on the registration, paste and edit screens | `src/App.test.tsx`: "the fields" |
| AC-11 | The status bar is dark on every screen of the test of spec 013 | `src/App.test.tsx`: "the status bar is dark" (the test "the status bar is light", renamed, with `dark`) |
| AC-12 | The font files: the `expo-font` plugin in `app.json` names exactly `./node_modules/@expo-google-fonts/m-plus-rounded-1c/500Medium/MPLUSRounded1c_500Medium.ttf` and `./node_modules/@expo-google-fonts/m-plus-rounded-1c/800ExtraBold/MPLUSRounded1c_800ExtraBold.ttf`, and both files exist after `npm ci`; `package.json` depends on `@expo-google-fonts/m-plus-rounded-1c` at `0.4.4` (`^0.4.4` allowed) and no longer on `@expo-google-fonts/zen-maru-gothic`; no font is loaded while the app runs | `src/appConfig.test.ts`: "the launch screen is the leaf on the ground colour" compares the two paths exactly and checks that they exist; check C prints `MPLUSRounded1c_500Medium.ttf` and `MPLUSRounded1c_800ExtraBold.ttf` and nothing else; check D prints nothing; `grep -c zen-maru-gothic package.json app.json` prints `0` for each file |
| AC-13 | The tests of earlier specs still pass. An assertion is edited only where its expected value is a role, colour, typeface name or path that this spec changes (for example `card` as the background of a phrase card, the answer card or a hidden word; `accent` as the fill of a time bar, the colour of the answer, the tagline or the pattern; `ground` as a label or face colour; the old button borders; the light status bar; the Zen Maru Gothic paths); it then expects the value of this spec. In `src/appConfig.test.ts` the line that expects the splash colour to be `palette.ground` becomes a check that the splash and the adaptive icon background stay `#1E1B4B` and differ from `palette.ground`; that test may be renamed to say so (for example "the launch screen keeps the indigo ground"). No test is removed. The pull request lists each edited assertion | `npm run test` passes; for each of `src/theme.test.ts`, `src/App.test.tsx`, `src/Practice.test.tsx`, `src/Leaf.test.tsx` and `src/appConfig.test.ts`, `git grep -c -e "^[[:space:]]*test[.(]" -e "^[[:space:]]*it[.(]" origin/main -- src/App.test.tsx` and the same with `HEAD` in place of `origin/main` are run (and likewise with each of the other four file names), and the count on `HEAD` is not smaller |
| AC-14 | What the screens do is unchanged | `git diff --stat origin/main...HEAD -- src/storage src/pastePairs.ts src/pastePairs.test.ts src/practiceSelection.ts src/practiceSelection.test.ts src/leafState.ts src/leaf.test.ts src/chunks.ts src/chunks.test.ts src/speech.ts src/exportText.ts` prints nothing |
| AC-15 | The row R-18 names M PLUS Rounded 1c in place of Zen Maru Gothic in both languages; no other line of the two files changes | `git diff --numstat origin/main...HEAD -- docs/requirements.md docs/requirements.ja.md` prints `1` `1` for each of the two files; `grep "^. R-18 " docs/requirements.md docs/requirements.ja.md` prints two lines, each containing `M PLUS Rounded 1c` and neither `Zen Maru` (the history line about work item 013 keeps its words) |

Check C (the font files named in the app config):

```sh
grep -oE "MPLUSRounded1c_[0-9A-Za-z]+\.ttf" app.json | sort -u
```

Check D (no font is loaded while the app runs):

```sh
grep -rnE "useFonts|loadAsync|@expo-google-fonts" src --exclude="*.test.ts" --exclude="*.test.tsx"
```

## Notes

- The colours come from the design proposal A (a canvas outside the repository, 2026-12-16). Its sticker shadows, tilt and two-column grid are not part of this spec
- The font names were read from the name tables of the two files in `@expo-google-fonts/m-plus-rounded-1c` 0.4.4 (family "Rounded Mplus 1c Medium" / "Rounded Mplus 1c ExtraBold", PostScript names `RoundedMplus1c-Medium` / `RoundedMplus1c-ExtraBold`). That iOS takes the PostScript name in `fontFamily` is as with Zen Maru Gothic in spec 013; not tried for this font before writing the spec. A wrong name falls back to the system typeface without failing a test, so the screenshots are the check (`human_check`)
- Install with `npx expo install @expo-google-fonts/m-plus-rounded-1c` (the package is not in `bundledNativeModules.json`; if the command cannot reach the registry, `npm install @expo-google-fonts/m-plus-rounded-1c@0.4.4 --cache "$TMPDIR/npmcache"`), and remove the old package with `npm uninstall @expo-google-fonts/zen-maru-gothic`
- The first build after this change regenerates the native projects, because `app.json` and the dependencies change
- The splash screen and the adaptive icon keep the indigo background, so the app starts from indigo and then shows the light screens. Changing them belongs with the icon work
- The E2E flows are outside the gate and do not name colours; the screenshots of `e2e/look.yaml` will show the new look
- `package.json`, `package-lock.json` and `app.json` are human-review paths, so the merge waits for a human

## Decisions for a human

- **The palette keeps its name `allSeason` and changes its values.** A seasonal palette is still one more entry. The five sticker colours are new roles
- **Stickers take their colour by place in the list,** not by phrase. A phrase changes colour when a newer phrase is added above it. Keeping a colour per phrase would need a stored value (data shape), which this spec avoids
- **One sticker colour in practice.** The answer card is always `sticker1` (yellow), because a hidden word must have the card's colour; the proposal's prototype changed the card colour per phrase
- **「言えた」 stays a primary (orange) button.** The proposal drew it green; one colour for every primary button keeps the rule simple
- **A purple for the pattern.** The orange `accent` on the yellow card has a contrast of 1.86, so the pattern of chunk practice takes a new role `pattern` (`#4B22B0`); the proposal did not draw chunk practice
- **Outline on the leaf.** The pale leaf cannot be seen on the light ground without it (contrast 1.16)
- **Medium and ExtraBold.** The proposal used 500 and 800; 700 and 900 of Zen Maru Gothic go away. The two files are about 3.4 MB and 3.6 MB
- **The words of the proposal (「＋ 足す」, 「練習する（6枚）」, 「まだ」, 「言えた！」, 育った葉 N / M) are not taken.** The words stay as they are
- **Splash screen and icon stay indigo** for now (see Notes)
- **R-18 names the typeface.** The owner wrote Zen Maru Gothic in R-18; choosing look A changes it, so the row is updated in the same pull request
