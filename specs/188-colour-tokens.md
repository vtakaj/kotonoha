---
id: 188
title: The colour tokens of the design system — src/design-system/tokens/colors.ts holds the eight colours of #769, and the palette of src/theme.ts takes each role a token covers from it; the 2-point border of what is tapped stays, in the Text token
status: done                      # draft / approved / done (only a human can set approved)
work_item: work-items/188-colour-tokens.md
irreversible: []
issues: []
human_check:
  - "The look of home, the scene screen, practice and the calendar on an iPhone (375 x 812) in the new colours: the ground a little greyer (#F8F7F2), the panels and tracks that are only shown a pale green (#E5EFE8) in place of the warm grey-beige, ink, text and the 2-point border a dark green-black (#26342D), 練習する and the other primary buttons in the primary green (#245B43), the sparkles and the bar under 「できた！」 a softer gold (#D9AD62)"
---

## Purpose

The owner's design system for the app (#769, Hitokotome Design System v1.0; the owner chose A, C, C: taste A warm and friendly, photos C large on home and restrained on the practice screens, deliverable C implementation code in Expo) names eight colour tokens. With this spec the tokens live in code, in `src/design-system/tokens/colors.ts` (the layout #769 proposes), and the one palette of the app (decision 003: screens do not write colours themselves) takes its colours from them, so every screen shows the colours of the design system without a component changing. This is the first spec of #769; type, spacing, radius, components, the home layout and photos are later specs.

Refs #769.

## Before this spec

The patch was made on `origin/main` at `ec62662` (release 0.27.0, spec 186 merged). Before applying it, check, from the root of the repository:

```sh
git fetch origin
test -e src/design-system/tokens/colors.ts; echo $?
grep -c "accent: '#1F5A44'" src/theme.ts
grep -c "expect(palette.flat).toBe('#EFEAE0')" src/App.test.tsx
grep -c 'spec 188' src/theme.test.ts
git apply --check work-items/188-colour-tokens.patch
```

The `test -e` must print `1` (not applied yet), the first `grep -c` `1` and the second `1` (the colours of spec 148 are there), the third `0`, and `git apply --check` must succeed. If `git apply --check` fails, do not change the patch by hand and do not apply it with `--3way` or `--reject`: stop, write a record that names the hunks that failed (the output of `git apply --check -v work-items/188-colour-tokens.patch`), and leave the patch to be made again on the new `origin/main`. The id of AC-1, the counts of AC-3, AC-4 and AC-5, and the lists of changed tests are then written again from the new patch.

## Scope

- In scope: a new `src/design-system/tokens/colors.ts` (the eight tokens) with its test `src/design-system/tokens/colors.test.ts`; `src/theme.ts` (the palette takes the tokens); the tests that pin old colour values: `src/theme.test.ts`, `src/appConfig.test.ts`, `src/App.test.tsx`
- Out of scope: every other file. No component changes: every screen keeps reading `palette` (moving components onto the tokens is the components spec). Not touched: type and fonts (Noto Sans JP and Inter would be a new dependency: the owner's decision), spacing, radius, layout, photos, components, `TAPPABLE` and its 2-point border, the role names of the palette, `app.json` and the icon and launch images (they keep the green `#1F5A44` of spec 156), `src/storage/`, `e2e/`, `docs/`, `design/`, `store-listing/`. No new dependency, no migration

## The change

The change is exactly what `work-items/188-colour-tokens.patch` makes: apply it with `git apply work-items/188-colour-tokens.patch` and change nothing else.

1. **`src/design-system/tokens/colors.ts`** exports `colors` with the eight tokens of #769: `primary` #245B43, `primaryLight` #E5EFE8, `background` #F8F7F2, `surface` #FFFFFF, `accent` #D9AD62, `text` #26342D, `secondaryText` #7D887F, `border` #E8E9E2, and the type `ColorToken`. No other file of `src` writes one of these values.
2. **The palette `allSeason`** keeps its 22 roles. Each role a token covers takes it; the others keep the value of spec 148:

| Role | Use | Before | After | From |
|---|---|---|---|---|
| ground | the ground of every screen | #FAF7F0 | #F8F7F2 | `background` |
| card, raised | white cards and faces | #FFFFFF | #FFFFFF | `surface` |
| onAccent | the label and icon on a primary button | #FFFFFF | #FFFFFF | `surface` |
| text | text and icons | #23211C | #26342D | `text` |
| line, raisedEdge, accentEdge | the 2-point border of what is tapped, the tab bar line, the calendar | #23211C | #26342D | `text` |
| accent | primary buttons, progress bars, today on the calendar | #1F5A44 | #245B43 | `primary` |
| flat | what is only shown: panels, steps, hint lines, the tracks of the time bars, the hero | #EFEAE0 | #E5EFE8 | `primaryLight` |
| gold | small marks only: sparkles, the bar under 「できた！」, cheeks | #B8892B | #D9AD62 | `accent` |
| textSoft | soft text (small) | #5C574E | #5C574E | kept (see below) |
| leafPale, leafTurning, leafTurned, leafOff | chosen chips, the leaf, the calendar levels, switches, the week circles | #D4EAD6, #A8D5AE, #5FAE7A, #D9D3C7 | same | kept: states, which the tokens do not define |
| sticker1 to sticker5 | the colours of sets, scenes and steps | same | same | kept |
| pattern | the pattern words | #245F73 | #245F73 | kept (decision 003) |

   - **textSoft is not `secondaryText`.** Secondary Text reads 3.43:1 on Background and 3.68:1 on Surface, under the 4.5:1 of WCAG AA for small text, and `textSoft` (23 uses in `src`) colours small text, such as the line of a step at 12 and the head line of a scene at 14. It keeps #5C574E (6.69:1 on the ground, 6.09:1 on the new flat).
   - **leafPale is not `primaryLight`.** Primary Light against white is 1.18:1, under the 1.25:1 step that keeps the calendar levels 0 and 1〜4 apart (spec 148). Primary Light takes `flat` instead, the pale green of the progress track of #769.
   - **leafOff is not `border`.** Border on the ground is 1.14:1: the open ring of a day not practised (spec 183) and the disabled month arrows would nearly vanish.
   - **`secondaryText` and `border` are taken by no role yet.** Secondary Text may be used for large text (24 or more, or 19 or more in bold) and for icons and marks (3:1 or more on Background, Surface and Primary Light: 3.43, 3.68, 3.13), never for small text. Border is a line colour, and the app draws no light line today (spec 093: only what can be pressed has a solid line); its place is the components spec.
3. **The 2-point border of what is tapped stays, in the Text token** (`TAPPABLE` is unchanged and takes `palette.text`, now #26342D, a dark green-black in place of the warm near-black). Spec 093's rule holds as it is: only what can be pressed has a solid line. The Border token cannot take this job (1.22:1 on white, under the 3:1 of WCAG for the edge of a control, and the same faint line #769 draws around cards, so pressed and shown would look alike). Moving the border to Primary, as #769's secondary button (white, green label and green border), changes the look of every pressable and with it 65 existing tests (AC-4, step 6); it belongs to the components spec, where the owner sees the Button of #769 as a whole.
4. **The contrast of the tokens** (WCAG 2): Text on Background 12.15:1 and on Surface 13.03:1; white (Surface) on Primary 7.92:1; Secondary Text on Background 3.43:1 and on Surface 3.68:1 (AA for large text only). Every pair the palette draws (spec 148's list) is still 4.5:1 or more; the lowest are text on leafTurned 4.85:1 (was 5.99) and the sticker pairs of textSoft (4.71 or more, unchanged).
5. **The launch screen and the icons** keep `#1F5A44` in `app.json` and in the images of spec 156: the images carry that green, and redrawing them is not part of this spec. The two tests of `src/appConfig.test.ts` that tied that green to `palette.accent` now check that it is within 8 in each channel of the accent (#1F5A44 against #245B43: 5, 1 and 1), and that the Android icon and the launch screen still share one green.

New tests (4), all in `src/design-system/tokens/colors.test.ts`, group "the colour tokens of the design system, and the palette drawn from them (spec 188)":

- "the eight colour tokens of #769 (spec 188)"
- "each role of the palette a token covers takes that token; secondary text and border are not taken yet (spec 188)"
- "text reads at 12.15:1 on the background and 13.03:1 on the surface, white at 7.92:1 on the primary; secondary text at 3.43:1 and 3.68:1, for large text only (spec 188)"
- "no file of src writes the colour of a token itself: only colors.ts has them (spec 188)"

### Renamed and changed existing tests (3), all in `src/theme.test.ts`

| Old name | New name | What changed |
|---|---|---|
| the all-season palette | the all-season palette, from the colour tokens where one fits (spec 188) | the values of ground, text, line, raisedEdge, accentEdge, accent, gold and flat |
| the ground is a warm off-white, the accent a deep green, the pale fill a pale green and the gold a muted gold (spec 148) | the ground is a warm off-white, the accent a deep green, the soft fills pale greens and the gold a soft gold (spec 148; spec 188) | the gold's luminance may be up to 0.5 (was 0.4); flat is a pale green (green the largest channel), not a grey-beige, and still darker than the ground |
| the gold is never a colour of text: under 4.5:1 on the card, it is a mark of 3:1 or more, and no style in src draws text in it (spec 148) | the gold is never a colour of text: under 4.5:1 on the card, it is a mark that only adorns, and no style in src draws text in it (spec 148; spec 188) | the floor on the card is 2:1 (was 3:1); the gold is 2.08:1 |

### Changed existing tests, not renamed (4)

- `src/theme.test.ts`, "every text colour reads at 4.5:1 or more on every fill it sits on, the white label on the deep green included (spec 148)": the ratios it lists are 7.92 (onAccent on accent, was 8.06), 6.09 (textSoft on flat, was 5.98) and 4.85 (text on leafTurned, was 5.99); the 4.5:1 check over every pair is unchanged
- `src/appConfig.test.ts`, "the launch screen is the leaf on the deep green of the icon" and "the icons point at the images in assets": `toBe(palette.accent)` becomes "within 8 in each channel of the accent", and the Android icon's green equals the launch screen's
- `src/App.test.tsx`, "a new palette colour for what is only shown, a little darker than the ground" (group "what can be tapped is raised, what is only shown is flat"): `palette.flat` is `#E5EFE8` (was `#EFEAE0`)

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/188-colour-tokens.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src` piped to `git patch-id --stable` prints the same id as `git patch-id --stable < work-items/188-colour-tokens.patch` (`3e9f2eb736167df07c7f50f4da5eafe61d991efa` when this spec was written) |
| AC-2 | The new tests pass | The commands of "The tests (AC-2)": `ac2.txt` counts `4 passed` and no `failed` |
| AC-3 | Only the files in Scope change, and the existing tests change only as listed | `git diff --name-only origin/main...HEAD` prints only `src/design-system/tokens/colors.ts`, `src/design-system/tokens/colors.test.ts`, `src/theme.ts`, `src/theme.test.ts`, `src/appConfig.test.ts`, `src/App.test.tsx`, `specs/188-colour-tokens.md`, `work-items/188-colour-tokens.md`, `work-items/188-colour-tokens.patch` and files under `.koba/evidence/188/`. `git diff origin/main...HEAD -- ':(glob)src/**/*.test.ts*' \| grep -cE '^-\s*(test\|it\|describe)\('` prints `3` (the old names of the 3 renamed tests) and the same with `^\+` prints `8` (the 4 new tests, their group and the 3 new names). For each file, `git diff origin/main...HEAD -- <file> \| grep -E '^-' \| grep -vc '^---'` prints `15` for `src/theme.ts`, `18` for `src/theme.test.ts`, `4` for `src/appConfig.test.ts` and `1` for `src/App.test.tsx` |
| AC-4 | The tests catch a role that stops taking its token, a token with another value, soft text in Secondary Text (under AA), a screen that writes a token's colour itself, and the border of what is tapped in the Border token | The steps of "Breaking the app (AC-4)" |
| AC-5 | The checks pass, and the tests are 4 more | `.koba/verify.sh` passes, and its `Tests:` line counts 4 tests more than the `Tests:` line of `.koba/evidence/188/baseline.txt`, the summary `koba-run` keeps of its run on the branch before the change (do not write that file by hand) (1036 against 1032 when this spec was written: 4 added, none removed, 3 renamed and 4 changed as listed above) |

## The tests (AC-2)

```sh
mkdir -p .koba/evidence/188
E=.koba/evidence/188
npx jest src/design-system/tokens/colors.test.ts -t "the colour tokens of the design system, and the palette drawn from them" > $E/ac2-full.txt 2>&1
grep -e '● ' -e 'Tests:' $E/ac2-full.txt | grep -v '● Console' > $E/ac2.txt
command rm $E/ac2-full.txt
```

## Breaking the app (AC-4)

Run the steps after the change is committed on the branch, in zsh on macOS (the `sed -i ''` lines are for its BSD sed, and `${=F}` splits the list in zsh), from the root of the repository. Each break changes one line and is for the run only. Each run is the whole suite (about 35 s on a Mac). A line `● Console` in the output is a message a test printed, not a failure; `run` leaves it out.

1. Keep a copy of the files the steps change (temporary), and set the helpers:

```sh
mkdir -p .bak/s188/design-system/tokens .koba/evidence/188
: > .koba/evidence/188/ac4.txt
F="theme.ts design-system/tokens/colors.ts HomeHero.tsx"
for f in ${=F}; do command cp -f "src/$f" ".bak/s188/$f.orig"; done
put_back() { for f in ${=F}; do command cp -f ".bak/s188/$f.orig" "src/$f"; done; }
run() { echo "== $1" >> .koba/evidence/188/ac4.txt; npx jest 2>&1 | grep -e '  ● ' -e 'Tests:' | grep -v '● Console' | tee -a .koba/evidence/188/ac4.txt; }
st() { git diff --no-index --numstat ".bak/s188/$1.orig" "src/$1" | cut -f1,2 | tee -a .koba/evidence/188/ac4.txt; }
```

2. **The ground stops taking the Background token (back to the colour of spec 148):**

```sh
sed -i '' "s/^    ground: colors.background,$/    ground: '#FAF7F0',/" src/theme.ts
st theme.ts; run 2; put_back
```

3. **The Primary token takes another value (the green of spec 148):**

```sh
sed -i '' "s/^  primary: '#245B43',$/  primary: '#1F5A44',/" src/design-system/tokens/colors.ts
st design-system/tokens/colors.ts; run 3; put_back
```

4. **Soft text takes Secondary Text, under AA for small text:**

```sh
sed -i '' "s/^    textSoft: '#5C574E',$/    textSoft: colors.secondaryText,/" src/theme.ts
st theme.ts; run 4; put_back
```

5. **A screen writes the colour of a token itself (the hero of home, Primary Light):**

```sh
sed -i '' "s/^    backgroundColor: palette.flat,$/    backgroundColor: '#E5EFE8',/" src/HomeHero.tsx
st HomeHero.tsx; run 5; put_back
```

6. **The 2-point border of what is tapped takes the Border token:**

```sh
sed -i '' "s/^export const TAPPABLE = { borderWidth: 2, borderColor: palette.text };$/export const TAPPABLE = { borderWidth: 2, borderColor: colors.border };/" src/theme.ts
st theme.ts; run 6; put_back
```

`st` must print 1 and 1 in every step. Each run has 1036 tests. The runs must report:

- step 2, 2 failed and 1034 passed: "the all-season palette, from the colour tokens where one fits (spec 188)" and "each role of the palette a token covers takes that token; …";
- step 3, 4 failed and 1032 passed: "the eight colour tokens of #769 (spec 188)", "text reads at 12.15:1 on the background … (spec 188)", "the all-season palette, from the colour tokens where one fits (spec 188)" and "every text colour reads at 4.5:1 or more on every fill it sits on, … (spec 148)" (onAccent on accent is 8.06, not 7.92);
- step 4, 3 failed and 1033 passed: "the all-season palette, from the colour tokens where one fits (spec 188)", "every text colour reads at 4.5:1 or more on every fill it sits on, … (spec 148)" and "each role of the palette a token covers takes that token; …";
- step 5, 1 failed ("no file of src writes the colour of a token itself: only colors.ts has them (spec 188)") and 1035 passed;
- step 6, 65 failed and 971 passed: 54 in `src/App.test.tsx`, 6 in `src/Practice.test.tsx`, and 1 each in `src/Challenge.test.tsx`, `src/ContinueIt.test.tsx`, `src/Hint.test.tsx`, `src/SceneSay.test.tsx` and `src/ui.test.tsx` (the look tests of spec 093 and those that use `expectTappable`, `expectButton` or `expectOneFlatLook`).

7. Remove the copy and check that nothing is left changed:

```sh
git diff origin/main...HEAD -- src | git patch-id --stable | tee -a .koba/evidence/188/ac4.txt
command rm .bak/s188/*.orig .bak/s188/design-system/tokens/*.orig && rmdir .bak/s188/design-system/tokens .bak/s188/design-system .bak/s188 .bak
git status --short -- . ':!.koba'
```

The patch id must be the id of AC-1, and `git status` must print nothing. `.bak/` is never committed.

## Seen when this spec was written

On a local branch on `origin/main` (`ec62662`): `npm run verify` passed with 1032 tests before the change and 1036 with it. With the palette changed and no test changed, 7 tests failed: the 7 listed above as renamed or changed. The breaks of steps 2 to 6 gave the counts written under step 6. The four new tests take under 5 ms each on a Mac (the scan of `src` about 4 ms); the changed tests of `src/theme.test.ts` and `src/appConfig.test.ts` take 20 ms or less.

## Decisions for a human

- **Soft text stays #5C574E, a warm grey outside the eight tokens** (assistant's choice). Secondary Text #7D887F is 3.43:1 on Background: taking it for `textSoft` would put small text under AA (AC-4, step 4). Should Secondary Text be used only for large text and marks, as written here, or should the design system get a darker secondary text (a green-grey of 4.5:1 or more) for small text?
- **The pressable border stays a 2-point line in Text** (assistant's choice, spec 093 unchanged). #769 draws the secondary button white with a green label and green border, and the primary button with no visible border. Is the border to move to Primary (and off the primary button) in the components spec, with the 65 tests of step 6?
- **The panels that are only shown turn pale green** (`flat` = Primary Light). #769 shows white cards on a light ground; the app's flat panels (この7日間, 今日言えた, the steps of a scene, hint lines, the examples, the hero without a photo, the time bar tracks) become the pale green of the progress track. Is that the intent, or should they be white cards with a Border hairline (the components spec)?
- **States are not in the design system** (#769 leaves states, pressed and dark mode open). The leaf states, the calendar levels, the switches and the week circles keep the greens of spec 148; the five sticker colours and the teal of the pattern words (1.12:1 against the new Primary, told apart by hue only) stay. Which of them should the design system define, and should the stickers stay in a calm design?
- **The gold is softer and only adorns** (`gold` = Accent, 2.08:1 on white; spec 148 kept it at 3:1 or more). Each gold mark sits beside words that carry its meaning (「できた！」), so WCAG asks no contrast of it. Is the lower contrast acceptable?
- **The launch screen and the icons keep #1F5A44** (spec 156): the images carry that green. Should they be redrawn on Primary #245B43 (a later spec with new images)?
- **Decision 003 and the requirements** name `#1F5A44` and the colours of spec 148; another change does the docs. The design system as a requirement that overrides the old ones (#769) is to be written there.
- **`issues: []`**: #769 is a larger redesign and stays open (Refs #769).
