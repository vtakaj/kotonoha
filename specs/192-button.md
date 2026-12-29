---
id: 192
title: The Button of the design system — src/design-system/components/Button.tsx, drawn from the tokens only, with corners of 16 (radius.button, the owner's decision on #769), the deep green border of #769's Secondary Button in place of the black border of spec 093, the spaces inside on the spacing steps, and every button of the app taken from it
status: approved                  # draft / approved / done (only a human can set approved)
work_item: work-items/192-button.md
irreversible: []
issues: []
human_check:
  - "The look of the buttons on an iPhone (375 x 812): corners of 16 in place of round ends on every button; 練習を始める on today's card (and もう少し練習する once done) with its chevron 12 from the end; 言えた and 言えなかった side by side in practice, 続きを言う, 場面で言う and 出だしチャレンジ (one shape, deep green and white); the top row's やめる with the door, 例を見る and 聞く in the deep green; the registration, paste and edit screens (登録, まとめて足す, 外す, 保存, このフレーズを消す), the delete dialogs and the set editor"
  - "The labels of the secondary and outline buttons in the deep green #245B43 (were the text colour #26342D and the soft #7D887F), and the outline label at 15 (was 16) (Decisions for a human)"
---

## Purpose

The owner's design system for the app (#769, Hitokotome Design System v1.0) defines a Primary Button (deep green face, white label, large rounded corners) and a Secondary Button (white face, green label and green border, large rounded corners), and its implementation layout puts them in `src/design-system/components/Button.tsx`, taking colour and spacing from the tokens. The owner decided on #769 (comment of 2026-12-28 13:11 UTC, on spec 189's open points) that a button is not a pill but has corners of 16, that spacing snaps to the steps (4, 8, 12, 16, 24, 32) without new steps, that the token names stay, and that the spacing inside each component moves to the tokens in that component's spec. With this spec the app has the Button of the design system, every button of the app takes it, and it draws colour, type, spacing and corners from the tokens only. This is the fifth spec of #769, after the colours (188), spacing and radius (189), type (190) and Secondary Text (191).

Refs #769.

## Before this spec

The patch was made on `proto/192`, a branch on `f19ebfd` (`origin/main` at `ec62662`, release 0.27.0, with the patches of specs 188, 189, 190 and 191 applied, and the change the owner asked for on the PR of spec 189: `radius.button` is 16). It is applied on `origin/main` once specs 188 to 191 are merged. Before applying it, check, from the root of the repository:

```sh
git fetch origin
grep -c "^    textSoft: colors.secondaryText,$" src/theme.ts
grep -c "^  button: 16,$" src/design-system/tokens/radius.ts
test -e src/design-system/components/Button.tsx; echo $?
git grep -l 'spec 192' -- src | wc -l
git apply --check work-items/192-button.patch
```

The first `grep -c` must print `1` (spec 191 is merged, and with it specs 188 to 190), the second `1` (spec 189 is merged with `radius.button` at 16, as the owner asked on its PR), the `test -e` `1`, `git grep … | wc -l` `0`, and `git apply --check` must succeed. If specs 188 to 191 are not merged, do not apply this patch. If `git apply --check` fails, do not change the patch by hand and do not apply it with `--3way` or `--reject`: stop, write a record that names the hunks that failed (the output of `git apply --check -v work-items/192-button.patch`), and leave the patch to be made again on the new `origin/main`. The id of AC-1, the counts of AC-3, AC-4 and AC-5 and the lists of changed tests are then written again from the new patch.

## Scope

- In scope: the new `src/design-system/components/Button.tsx` and `Button.test.tsx`; `src/ui.tsx` (the Button leaves it; `PracticeMiddle` stays); the imports of the Button in `App.tsx`, `Challenge.tsx`, `ContinueIt.tsx`, `PhraseSets.tsx`, `Practice.tsx`, `SceneSay.tsx`, `SetContents.tsx` (one line each, no other change); a comment of `src/theme.ts`; the test helper `src/lookHelpers.testutil.ts`; the tests listed below
- Out of scope: every other file. Not changed: what is pressed that is not a Button (see "Left for later specs"), the chips and cards, `TAPPABLE` and its 2-point black border on everything that is not a Button, `PILL` and `RADIUS`, fonts, the colour of Secondary Text and the role `textSoft`, the bottom bar, the heading of home, `MAX_FONT_SCALE`, the labels, accessibility labels and roles, the heights (56 and 44), the behaviour of every button, `app.json`, `src/storage/`, `e2e/`, `docs/`, `design/`, `store-listing/`. No new dependency, no migration, no new spacing step

## The change

The change is exactly what `work-items/192-button.patch` makes: apply it with `git apply work-items/192-button.patch` and change nothing else.

1. **`src/design-system/components/Button.tsx`** holds the Button that was in `src/ui.tsx`, with the same props (`label`, `lead`, `icon`, `iconSize`, `trail`, `kind`, `onPress`, `accessibilityLabel`, `testID`, `style`, `disabled`), the same role, state and `maxFontSizeMultiplier`, and `OUTLINE_BUTTON_HEIGHT` (44). It imports `colors`, `typography`, `spacing` and `radius` and nothing of `theme.ts`: no hex, no palette, no `TAPPABLE`, no `PILL`.
2. **Three kinds**, with the names of the app kept:
   - `primary`, #769's Primary Button: face `colors.primary` (#245B43), label and icon `colors.surface` (white), 56 high;
   - `secondary`, #769's Secondary Button: face `colors.surface`, label and icon `colors.primary`, 56 high;
   - `outline`, the smaller Secondary Button for what stands aside (やめる, 例を見る, 聞く, 外す): the look of `secondary`, 44 high, the label in the body size.
3. **The border.** Every kind has a 2-point border in `colors.primary` on every side. On a primary it is the colour of the face and does not show; on secondary and outline it is #769's green border. The 2-point black border of spec 093 leaves the buttons (decision 012); since every kind keeps the same box, 言えた and 言えなかった still have one shape and differ only in colour.
4. **Corners**: `radius.button`, 16, the owner's decision 2 on #769. Spec 189 already sets it to 16 (the owner asked for it on the PR of spec 189), so this spec does not change `radius.ts`.
5. **Type**: primary and secondary labels at `typography.size.section` (18) in the semibold, as before; the outline label at `typography.size.body` (15) in the regular (was 16, the one size off the scale spec 190 left for this spec).
6. **Spaces inside, on the steps**: the side padding `spacing.md` (12, as before); the gap between icon, lead and label `spacing.sm` (8, was 6); with a trail, the trail icon `spacing.md` (12, was 18) from the end and the side padding `spacing.xxl` (32, was 44), so the label keeps clear of a 20-point trail icon.
7. **Every button of the app takes it.** The seven screens that drew the Button of `ui.tsx` import it from `src/design-system/components/Button`; their 49 buttons (20 primary, 13 secondary, 15 outline, and home's 練習を始める, primary or outline) change no prop.
8. **The test helpers.** `expectButton` checks the looks of item 2 and 3 with corners of 16; `expectOneFlatLook` accepts, for what has a role and a face, the look of what can be tapped (spec 093) or the look of a Button (`isButtonLook`, values written out).

### Contrast

The green label on white and the white label on the green are the same pair, 7.92:1. The labels that were `text` (13.03:1 on white) or `textSoft` (3.68:1 on white) are now 7.92:1.

### Every visible change

- Every button of the app has corners of 16 in place of round ends.
- Primary buttons (練習を始める, 言えた, 答えを見る, もう一度, ホームへ, ホームに戻る at the end, 練習する of 型をえらぶ, 保存, 登録, N組を登録, 読み取る, 消さない, 消す of the set delete dialog, the submit of the set editor): the black border becomes the deep green of the face, so the button shows no border.
- Secondary buttons (言えなかった, 次へ, 消す, まとめて足す, 貼り直す, フレーズを足す, フレーズ集をつくる, やめる of the set editor and the delete dialog): the label turns from the text colour #26342D to the deep green #245B43, and the black border turns deep green. The face stays white.
- Outline buttons (やめる with the door at the top of practice, 続きを言う, 場面で言う and 出だしチャレンジ; 例を見る; 聞く; ホームに戻る under もう少し練習する; 外す; このフレーズを消す; もう少し練習する on today's card once done): the label and icon turn from #7D887F to the deep green, the label from 16 to 15, and the black border turns deep green.
- Between an icon or a lead and the label: 8 points (was 6).
- 練習を始める and もう少し練習する on today's card: the chevron 12 from the end (was 18).

### Left for later specs

What is pressed but is not a Button keeps its look (the 2-point black border of `TAPPABLE`, round with `PILL` or `RADIUS`): the back buttons and the gear, the disc 例文を聞く on home, the arrows of the month, the scene cards of home, the step rows of a scene, the set rows and their switch, the tag chips and 新しいタグ, the pencil 直す, the delete link of a set, the rows, steppers and switch of the settings, the rows of the licence screen, 閉じる of a hint, the chips of 型をえらぶ, the bottom bar. They belong to the specs of the chip, the card and the screens.

### New tests (5)

All in `src/design-system/components/Button.test.tsx`, group "the Button of the design system (spec 192)":

- "each kind takes its face, label and border from the colour tokens: the Primary Button deep green with a white label, the Secondary Button and outline white with a green label and border (spec 192)"
- "the label takes the type tokens: the section size in the semibold on primary and secondary, the body size in the regular on outline (spec 192)"
- "the corners are radius.button (16, not a pill) and every space inside is a step of the spacing scale (spec 192)"
- "Button.tsx writes no colour, font or size of type itself and does not read the palette: it draws from the tokens (spec 192)"
- "every screen takes its buttons from the Button of the design system; ui.tsx has none any more (spec 192)"

### Renamed and changed existing tests (4)

| File | Old name | New name | What changed |
|---|---|---|---|
| `src/ui.test.tsx` | every kind of button is fully round and keeps the 2-point border (spec 127) | every kind of button has corners of 16 and keeps the 2-point border, now in the deep green (spec 127; spec 192) | corners 16, border `palette.accent` |
| `src/radiusAndLines.test.ts` | every corner in the source is RADIUS or PILL, the key of the calendar aside (spec 127) | every corner in the source is RADIUS or PILL, or the radius of a button, the key of the calendar aside (spec 127; spec 192) | `radius.button` is accepted in `Button.tsx` only |
| `src/design-system/tokens/typography.test.ts` | no text of src is set at 16 in the regular weight: the body is 15, the label of an outline button aside (spec 190) | … the label of an outline button too (spec 190; spec 192) | the exception `ui.tsx outline` goes: the list is empty |
| `src/App.test.tsx` | 練習する is the deep green with a white label and keeps its 2-point border; once today's amount is done, … (spec 148) | 練習する is the deep green with a white label and keeps its 2-point border, now in the deep green of its face (spec 192); once today's amount is done, … (spec 148) | border `palette.accent` |

### Changed existing tests, not renamed (13)

The label colours of secondary and outline buttons (`accent` for `text` or `textSoft`), the border colour (`accent` for `text`), the corners (16 for `PILL` or `≥ minHeight / 2`), the gap (8 for 6) and the place of the trail (12 for 18):

- `src/App.test.tsx`: "buttons of the top, registration and paste screens"; "every text has a palette colour and the typeface"; "the look of フレーズを直す"; "the phrase sets screen › making a set"; "what can be tapped is raised, what is only shown is flat › on home, the card of 今日のひとこと目 … (spec 186)"; "the card of 今日の練習 (spec 179) › the card shows TODAY'S PRACTICE, … (spec 179)"
- `src/Practice.test.tsx`: "every text has a palette colour and the typeface"; "聞く has the speaker icon"; "やめる has the door icon"; "every text of pattern practice has a palette colour and the typeface"
- `src/ui.test.tsx`: "a button with an icon"; "a lead before the label › a lead is a text of its own …"; "a lead before the label › without an icon, …"

`src/ui.test.tsx` and `src/Practice.test.tsx` also import the Button and `OUTLINE_BUTTON_HEIGHT` from the new file. The helpers `expectButton` and `expectOneFlatLook` (item 8) are used by about 100 tests, unchanged themselves.

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/192-button.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src` piped to `git patch-id --stable` prints the same id as `git patch-id --stable < work-items/192-button.patch` (`2effb4711701e3ad69d9ad2b7f1f09046e27cb64` when this spec was written, from `git diff f19ebfd HEAD -- src` on `proto/192b`) |
| AC-2 | The new tests pass | The commands of "The tests (AC-2)": `ac2.txt` counts `5 passed` and no `failed` |
| AC-3 | Only the files in Scope change, and the existing tests change only as listed | `git diff --name-only origin/main...HEAD` prints only the files of Scope, `specs/192-button.md`, `work-items/192-button.md`, `work-items/192-button.patch` and files under `.koba/evidence/192/`. `git diff origin/main...HEAD -- ':(glob)src/**/*.test.ts*' \| grep -cE '^-\s*(test\|it\|describe)\('` prints `4` (the old names of the 4 renamed tests) and the same with `^\+` prints `10` (the 5 new tests, their group and the 4 new names). For each file, `git diff origin/main...HEAD -- <file> \| grep -E '^-' \| grep -vc '^---'` prints `81` for `src/ui.tsx`, `14` for `src/App.test.tsx`, `9` for `src/ui.test.tsx`, `7` for `src/Practice.test.tsx`, `6` for `src/lookHelpers.testutil.ts`, `3` for `src/design-system/tokens/typography.test.ts`, `2` each for `src/radiusAndLines.test.ts` and `src/theme.ts`, `1` each for the seven screens, and `0` for the two new files |
| AC-4 | The tests catch a button back to a pill, a colour written in the Button, the black border back, a padding off the steps, the outline label back at 16, an outline button under 44 points, and a secondary label back in the text colour | The steps of "Breaking the app (AC-4)" |
| AC-5 | The checks pass, and the tests are 5 more | `.koba/verify.sh` passes, and its `Tests:` line counts 5 tests more than the `Tests:` line of `.koba/evidence/192/baseline.txt`, the summary `koba-run` keeps of its run on the branch before the change (do not write that file by hand) (1056 against 1051 when this spec was written: 5 added, none removed, 5 renamed and 13 changed as listed above) |

## The tests (AC-2)

```sh
mkdir -p .koba/evidence/192
E=.koba/evidence/192
npx jest src/design-system/components/Button.test.tsx -t "the Button of the design system" > $E/ac2-full.txt 2>&1
grep -e '● ' -e 'Tests:' $E/ac2-full.txt | grep -v '● Console' > $E/ac2.txt
command rm $E/ac2-full.txt
```

## Breaking the app (AC-4)

Run the steps after the change is committed on the branch, in zsh on macOS (the `sed -i ''` lines are for its BSD sed, and `${=F}` splits the list in zsh), from the root of the repository. Each break changes one line and is for the run only; each run is the whole suite (about 40 s on a Mac). Jest names each failed test and each failed file twice (once as it fails and once in the summary at the end); `run` keeps the `FAIL <file>` lines with the names, and the counts below are those of the `Tests:` line. A line `● Console` is a message a test printed, not a failure; `run` leaves it out.

1. Keep a copy of the files the steps change (temporary), and set the helpers:

```sh
mkdir -p .bak/s192/design-system/tokens .bak/s192/design-system/components .koba/evidence/192
: > .koba/evidence/192/ac4.txt
F="design-system/tokens/radius.ts design-system/components/Button.tsx"
for f in ${=F}; do command cp -f "src/$f" ".bak/s192/$f.orig"; done
put_back() { for f in ${=F}; do command cp -f ".bak/s192/$f.orig" "src/$f"; done; }
run() { echo "== $1" >> .koba/evidence/192/ac4.txt; npx jest "${@:2}" 2>&1 | grep -e '^FAIL' -e '  ● ' -e 'Tests:' | grep -v '● Console' | tee -a .koba/evidence/192/ac4.txt; }
st() { git diff --no-index --numstat ".bak/s192/$1.orig" "src/$1" | cut -f1,2 | tee -a .koba/evidence/192/ac4.txt; }
B=design-system/components/Button.tsx
```

2. **A button is a pill again:**

```sh
sed -i '' "s/^  button: 16,$/  button: 999,/" src/design-system/tokens/radius.ts
st design-system/tokens/radius.ts; run 2; put_back
```

3. **The Button writes a colour itself (the white of a secondary face):**

```sh
sed -i '' "s/^  secondary: { backgroundColor: colors.surface },$/  secondary: { backgroundColor: '#FFFFFF' },/" src/$B
st $B; run 3; put_back
```

4. **The black border is back on the buttons:**

```sh
sed -i '' "s/^    borderColor: colors.primary,$/    borderColor: colors.text,/" src/$B
st $B; run 4; put_back
```

5. **The side padding is off the steps (10):**

```sh
sed -i '' "s/^    paddingHorizontal: spacing.md,$/    paddingHorizontal: 10,/" src/$B
st $B; run 5; put_back
```

6. **The outline label is back at 16:**

```sh
sed -i '' "s/^  outline: { ...regular, fontSize: typography.size.body, color: colors.primary },$/  outline: { ...regular, fontSize: 16, color: colors.primary },/" src/$B
st $B; run 6; put_back
```

7. **An outline button is under 44 points (40):**

```sh
sed -i '' "s/^export const OUTLINE_BUTTON_HEIGHT = 44;$/export const OUTLINE_BUTTON_HEIGHT = 40;/" src/$B
st $B; run 7; put_back
```

8. **The secondary label is back in the text colour:**

```sh
sed -i '' "s/^  secondary: { ...semibold, fontSize: typography.size.section, color: colors.primary },$/  secondary: { ...semibold, fontSize: typography.size.section, color: colors.text },/" src/$B
st $B; run 8; put_back
```

`st` must print 1 and 1 in every step. Each run has 1056 tests. The runs must report:

- step 2, 43 failed and 1013 passed: `FAIL` in `src/ui.test.tsx` ("every kind of button has corners of 16 … (spec 127; spec 192)"), `src/design-system/tokens/spacingAndRadius.test.ts` ("the radius tokens: 16 for a card and a button, … (spec 189)"), `src/design-system/components/Button.test.tsx` ("the corners are radius.button (16, not a pill) … (spec 192)"), and the screens' tests that check a button's look in `src/App.test.tsx`, `src/Practice.test.tsx`, `src/Challenge.test.tsx`, `src/ContinueIt.test.tsx` and `src/SceneSay.test.tsx`;
- step 3, 2 failed and 1054 passed: `FAIL src/design-system/components/Button.test.tsx` "Button.tsx writes no colour, font or size of type itself … (spec 192)"; `FAIL src/design-system/tokens/colors.test.ts` "no file of src writes the colour of a token itself, in any position: only colors.ts has them (spec 188; spec 191)";
- step 4, 36 failed and 1020 passed: `FAIL` in `src/ui.test.tsx` ("every kind of button has corners of 16 …"), `src/design-system/components/Button.test.tsx` ("each kind takes its face, label and border from the colour tokens: … (spec 192)"), `src/App.test.tsx` (among them "練習する is the deep green with a white label and keeps its 2-point border, now in the deep green of its face (spec 192); …"), `src/Practice.test.tsx`, `src/Challenge.test.tsx`, `src/ContinueIt.test.tsx` and `src/SceneSay.test.tsx`;
- step 5, 1 failed and 1055 passed: `FAIL src/design-system/components/Button.test.tsx` "the corners are radius.button (16, not a pill) and every space inside is a step of the spacing scale (spec 192)";
- step 6, 2 failed and 1054 passed: `FAIL src/design-system/components/Button.test.tsx` "the label takes the type tokens: … (spec 192)" and "Button.tsx writes no colour, font or size of type itself … (spec 192)";
- step 7, 17 failed and 1039 passed: `FAIL` in `src/design-system/components/Button.test.tsx` ("each kind takes its face, label and border from the colour tokens: … (spec 192)"), `src/ui.test.tsx`, `src/App.test.tsx`, `src/Practice.test.tsx`, `src/Challenge.test.tsx`, `src/ContinueIt.test.tsx` and `src/SceneSay.test.tsx`;
- step 8, 11 failed and 1045 passed: `FAIL src/design-system/components/Button.test.tsx` "each kind takes its face, label and border from the colour tokens: … (spec 192)"; `FAIL src/App.test.tsx` "buttons of the top, registration and paste screens", "every text has a palette colour and the typeface", "the look of フレーズを直す", "removing asks first", "the registration screen offers pasting"; `FAIL src/Practice.test.tsx` "buttons of practice" and "every text has a palette colour and the typeface"; `FAIL src/Challenge.test.tsx` "the look of the challenge"; `FAIL src/ContinueIt.test.tsx` and `FAIL src/SceneSay.test.tsx` "the look: what is tapped has a face and the border, …".

9. Remove the copy and check that nothing is left changed:

```sh
git diff origin/main...HEAD -- src | git patch-id --stable | tee -a .koba/evidence/192/ac4.txt
command rm .bak/s192/design-system/tokens/*.orig .bak/s192/design-system/components/*.orig && rmdir .bak/s192/design-system/tokens .bak/s192/design-system/components .bak/s192/design-system .bak/s192 .bak
git status --short -- . ':!.koba'
```

The patch id must be the id of AC-1, and `git status` must print nothing. `.bak/` is never committed.

## Seen when this spec was written

On `proto/192b` (on `f19ebfd`, main with specs 188 to 191 and `radius.button` at 16 from the PR of spec 189): `npm run verify` passed with 1051 tests before the change and 1056 with it. With only the Button moved and changed and no test changed, 56 tests failed, most through `expectButton` and `expectOneFlatLook`. The breaks of steps 2 to 8 gave the counts written under step 8, with the `FAIL` lines as listed, and the patch id after them was the id of AC-1. The app was not run on a device or simulator.

## Decisions for a human

- **The border** (assistant's choice, per decision 012 and #769): every kind has a 2-point border in the deep green. On secondary and outline it is #769's green border; on a primary it is the colour of the face and does not show, so every kind keeps one box and 言えた / 言えなかった one shape. #769 gives no width; 2 points is the width of the black border it replaces. Is 2 points right, or thinner (1 or 1.5)?
- **outline is the smaller Secondary Button** (assistant's choice): #769 defines two buttons only. The app's quiet buttons (やめる, 例を見る, 聞く, 外す, このフレーズを消す, もう少し練習する once done) take the Secondary look (green label and border) at 44 points and the body size, in place of a grey label. A quieter third look (a grey label, or the Border token #E8E9E2) would be outside #769. Is the green right on these, or should they step back more?
- **The arrow (→) of the Primary Button is not added** (assistant's choice): #769 shows 「練習を始める →」; the app's 練習を始める keeps the chevron of spec 179, and no other primary button gets an arrow. Should every primary button, or only 練習を始める, carry →?
- **Full width is left to each screen**: #769's Primary Button is full width; the app's buttons keep their widths (練習を始める across the card, 言えた / 言えなかった side by side).
- **Snapped values**: the gap 6 became 8 (`spacing.sm`), the trail 18 became 12 (`spacing.md`) and the padding with a trail 44 became 32 (`spacing.xxl`), the outline label 16 became 15 (`typography.size.body`). The heights 56 and 44 and the icon size 20 are sizes, not spacings, and stay.
- **No pressed state** is added (#769 leaves it undefined); the disabled look stays at 0.35 opacity.
- **The kind names stay** `primary`, `secondary`, `outline` (assistant's choice), so no screen changes more than its import.
- **The rest of what is pressed keeps the black border** (see "Left for later specs"). Until those specs, the app has two looks of what is pressed: the Button (green border, corners of 16) and the rest (black border, `PILL` or `RADIUS`).
- **The design system document and decision 012** still list sizes, spacing and radii of components as pending; another change does the docs.
- **#769 stays open** (Refs #769, the owner's decision 5): it is not in `issues`.
