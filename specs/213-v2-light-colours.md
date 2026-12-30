---
id: 213
title: The light colours of design system v2, Calm Professional — src/design-system/tokens/colors.ts holds the eight light tokens of #847 (white ground, #F8FAFC surface, blue #1D4ED8 primary, #64748B secondary text that now reads at 4.5:1, a success green, no gold), the palette follows them, and the leaf, its gold and its deep green stay as they are until the spec that retires the leaf
status: approved                  # draft / approved / done (only a human can set approved)
work_item: work-items/213-v2-light-colours.md
irreversible: []
issues: []
human_check:
  - "The look of home, a scene, practice, the calendar, フレーズ集 and the settings on an iPhone (375 x 812) in the v2 light colours: a white ground, cards and the faces of what is tapped a hair greyer (#F8FAFC) with no line, the panels that are only shown (hints, steps, examples, the hero with no photo, the tracks) pale blue (#EFF6FF), text and the 2-point border of what is tapped a blue-black (#0F172A), the soft text a cool grey (#64748B), 練習する and the other primary buttons, the progress bars and today on the calendar blue (#1D4ED8). Can the cards be told from the white ground without a line (see \"Decisions for a human\")?"
  - "What keeps the colours of v1.0 for now: the leaf mark at the top right of today's card once done, the leaf character and the fireworks of the end screen (deep green, pale green, gold), the calendar levels and the week circles (greens), the chosen scene card (pale green), the switches, the five sticker colours and the teal of the pattern words. Is the mix of the blue with these greens acceptable until their own specs?"
---

## Purpose

The owner's design system v2, Calm Professional (#847, palette A Calm Blue; R-18), replaces the deep green, pale green, warm off-white and gold of v1.0 (#769). With this spec the app shows the v2 light colours: the tokens of `src/design-system/tokens/colors.ts` take the light values of #847, and the palette of `src/theme.ts` follows them, so every screen changes colour without a layout change. Small soft text now reads at 4.5:1 on the ground and the card, as #847 asks. This is the first step of #847; dark mode and the theme setting, retiring the leaf, and the new icon and launch screen are later specs.

Refs #847.

## Before this spec

The patch was made on `proto/213`, a branch on `origin/main` at `a51d8ac` (spec 211 merged, #846). Before applying it, check, from the root of the repository:

```sh
git fetch origin
grep -c "primary: '#245B43'" src/design-system/tokens/colors.ts
git grep -il 'spec 213' -- src | wc -l
git apply --check work-items/213-v2-light-colours.patch
```

`grep -c` must print `1` (the tokens of v1.0 are there), `git grep … | wc -l` must print `0` (not applied yet), and `git apply --check` must succeed. If `git apply --check` fails, do not change the patch by hand and do not apply it with `--3way` or `--reject`: stop, write a record that names the hunks that failed (the output of `git apply --check -v work-items/213-v2-light-colours.patch`), and leave the patch to be made again on the new `origin/main`. The id of AC-1, the counts of AC-3 and AC-4 and the lists of changed tests are then written again from the new patch.

## Scope

- In scope: `src/design-system/tokens/colors.ts` and its test; `src/theme.ts` and its test; the leaf drawings that read the accent (`src/PraiseMark.tsx`, `src/LeafBuddy.tsx`, `src/Celebration.tsx`) and their tests; the fill of a day with no try on the calendar (`src/App.tsx`); the primary label and the comments of the design-system components (`src/design-system/components/Button.tsx`, `PhraseCard.tsx`, `ProgressBar.tsx`) and their tests; the tests that pin old colour values (`src/App.test.tsx`, `src/appConfig.test.ts`)
- Out of scope: every other file. Not changed: the dark tokens, the theme setting and `useColorScheme` (a later spec of #847); the leaf, its sparkles, the leaf character and the drawn mark (they keep their colours until the spec that retires the leaf); the role names of the palette but the new `leafDeep`; `TAPPABLE` and its 2-point border; layout, type, spacing and radius; `app.json`, the icon and launch images; `docs/` (a separate docs change updates the requirements and the design system documents), `design/`, `store-listing/`, `e2e/`. No new dependency, no migration

## The change

The change is exactly what `work-items/213-v2-light-colours.patch` makes: apply it with `git apply work-items/213-v2-light-colours.patch` and change nothing else.

1. **The tokens** are the eight light colours of #847: `primary` #1D4ED8, `primaryLight` #EFF6FF, `background` #FFFFFF, `surface` #F8FAFC, `text` #0F172A, `secondaryText` #64748B, `border` #E2E8F0, `success` #15803D. `accent` (the gold #D9AD62) is gone: v2 has no gold. `success` is only the small mark of what is done, never a fill (#847); no role takes it yet, nor `border`.
2. **The palette** (23 roles, one more than before):

| Role | Use | Before | After | From |
|---|---|---|---|---|
| ground | the ground of every screen | #F8F7F2 | #FFFFFF | `background` |
| card | cards, panels and the faces of what is tapped | #FFFFFF | #F8FAFC | `surface` |
| raised, onAccent | white faces; the label and icon on a primary button | #FFFFFF | #FFFFFF | `background` |
| text, line, raisedEdge, accentEdge | text and icons; the 2-point border of what is tapped | #26342D | #0F172A | `text` |
| textSoft | soft text | #7D887F | #64748B | `secondaryText` |
| accent | primary buttons, progress bars, today on the calendar | #245B43 | #1D4ED8 | `primary` |
| flat | what is only shown: hints, steps, examples, the hero with no photo, the tracks | #E5EFE8 | #EFF6FF | `primaryLight` |
| gold | sparkles, the leaf character's cheeks, the bar under 「できた！」 | #D9AD62 | #D9AD62 | kept, no longer a token |
| leafDeep (new) | the disc and line of the leaf mark, the leaf character, the deep leaves of a burst | (the accent) | #245B43 | kept: the deep green of v1.0 |
| leafPale, leafTurning, leafTurned, leafOff, sticker1 to sticker5, pattern | the leaf, states, calendar levels, switches, sets, scenes, pattern words | same | same | kept |

3. **The leaf keeps its colours.** `PraiseMark`, `LeafBuddy` and the leaves of a burst in `Celebration` read `palette.leafDeep` in place of `palette.accent`, so they stay deep green and do not turn blue; the gold keeps #D9AD62. The spec that retires the leaf removes both roles. Mapping the gold to the primary was not chosen: blue sparkles beside a green leaf clash more than the gold they had.
4. **Cards have no line.** The card (#F8FAFC) is 1.05:1 against the white ground. Spec 093 holds: only what can be pressed has a solid line, so the pressables keep their 2-point border in Text (17.85:1 on the ground, 17.06:1 on the card) and stay apart from the cards. WCAG asks no contrast of the edge of a card that is only shown, and its text reads at 4.5:1 or more on it. A Border hairline on cards is left to the components spec (see "Decisions for a human").
5. **A day with no try is white.** The calendar's fill of a day with 0 tries and the swatch of 0回 and 今日 in its key take `palette.ground` (white, as they were) in place of `palette.card`: #F8FAFC is 1.21:1 from leafPale, under the step of 1.25:1 that keeps the levels apart (spec 148); white is 1.27:1.
6. **The Button** of the design system draws its primary label in `colors.background` (white, 6.70:1 on the primary), as the surface is no longer white. The secondary and outline faces stay `colors.surface`. The comments of `Button`, `PhraseCard` and `ProgressBar` no longer say green or white.
7. **The launch screen and the icons** keep #1F5A44 in `app.json` and in the images of spec 156, left for the icon spec of #847. The two tests of `src/appConfig.test.ts` that held that green within 8 per channel of the accent now hold it to `palette.leafDeep` (5, 1 and 1 apart).

### Contrast (WCAG 2)

| Pair | Ratio | Rule |
|---|---|---|
| text on ground / card / flat | 17.85 / 17.06 / 16.40 | 4.5:1 |
| textSoft on ground / card | 4.76 / 4.55 | 4.5:1 (was 3.43 and 3.68) |
| textSoft on flat | 4.37 | 3:1 floor of spec 191, under 4.5:1 (see "Decisions for a human") |
| textSoft on leafPale / stickers / a tag of a set | 3.75 / 3.12 to 3.52 / 4.08 to 4.21 | 3:1 floor of spec 191 (was 2.90, 2.42 to 2.73, 3.26 to 3.38) |
| white (onAccent) on accent | 6.70 | 4.5:1 (was 7.92) |
| text on leafTurned | 6.65 | 4.5:1 (was 4.85) |
| pattern on ground / card / flat / stickers | 7.10 / 6.78 / 6.52 / 4.66 or more | 4.5:1 |
| primary / success / text (border) on ground | 6.70 / 5.02 / 17.85 | 3:1 for parts of the screen |
| primary / success / text (border) on card | 6.41 / 4.79 / 17.06 | 3:1 for parts of the screen |
| gold on ground / card | 2.08 / 1.99 | only adorns; the test floor of 2:1 is now on the ground |
| border on ground | 1.23 | a hairline, never the edge of a control |

The stickers and the pattern colour stay: every text drawn on them reads at the rule above. The pattern teal is 1.06:1 against the new primary, apart by hue only, as before.

### Colours written outside the tokens

`grep -rnE "#[0-9A-Fa-f]{3,8}\b" src` finds no colour in a component: every hit outside `colors.ts` and `theme.ts` is an issue number in a comment, and the tests' sample colours (`#123456` in `src/Icon.test.tsx`) are no palette value. The only colours written outside the tokens are the own roles of `src/theme.ts`, all kept here:

- Left for the leaf spec: `leafDeep` #245B43, `gold` #D9AD62, and `leafTurning` and `leafPale` where the leaf, the hero drawing and the fireworks use them.
- Left for a states spec (or the dark-mode spec): the calendar levels `leafPale`, `leafTurning`, `leafTurned`; the week circles and the switches (`leafTurned`, 2.68:1 on white, as on the white card of v1.0; `leafOff` 1.49:1); the chosen scene card, the すべて chip and a practised step number (`leafPale`); the five stickers; `pattern` #245F73.
- Left for the icon spec: `app.json` (`expo-splash-screen` and `android.adaptiveIcon`, both #1F5A44) and the images of `assets/`.

### Renamed and changed existing tests (15)

| File | Old name | New name |
|---|---|---|
| `src/design-system/tokens/colors.test.ts` | the eight colour tokens of #769 (spec 188) | the eight light colour tokens of v2, Calm Professional (#847): no gold, a success green (spec 188; spec 213) |
| | each role of the palette a token covers takes that token; the soft text takes secondary text, border is not taken yet (spec 188; spec 191) | … border and success are not taken yet (spec 188; spec 191; spec 213) |
| | text reads at 12.15:1 on the background and 13.03:1 on the surface, white at 7.92:1 on the primary; secondary text at 3.43:1 and 3.68:1, under 4.5:1 (spec 188; spec 191) | text reads at 17.85:1 on the background and 17.06:1 on the surface, white at 6.70:1 on the primary, secondary text at 4.76:1 and 4.55:1; the primary, success and the 2-point border reach 3:1 as parts of the screen (spec 188; spec 191; spec 213) |
| | (group) the soft text in Secondary Text #7D887F, the owner's choice on #769 (spec 191) | the soft text in Secondary Text, the owner's choice on #769, #64748B in v2 (spec 191; spec 213) |
| | the soft text of the palette is Secondary Text, and the warm grey it had (#5C574E) is gone from src (spec 191) | … (spec 191; spec 213) |
| | secondary text reads at 3:1 or more on the ground, the card and the flat face (3.43, 3.68, 3.13), under the 4.5:1 of the other text (spec 191) | secondary text reads at 4.5:1 or more on the ground and the card (4.76, 4.55), and at 3:1 or more on the flat face (4.37) (spec 191; spec 213) |
| | secondary text on the coloured fills it sits on, as measured: 2.90 on leafPale, 2.42 to 2.73 on the stickers, 3.26 to 3.38 on a tag (spec 191; spec 196) | … 3.75 on leafPale, 3.12 to 3.52 on the stickers, 4.08 to 4.21 on a tag (spec 191; spec 196; spec 213) |
| `src/theme.test.ts` | the all-season palette, from the colour tokens where one fits (spec 188) | the all-season palette, from the light colour tokens of v2 where one fits (spec 188; spec 213) |
| | the ground is a warm off-white, the accent a deep green, the soft fills pale greens and the gold a soft gold (spec 148; spec 188) | the ground is white, the accent a deep blue, the flat face a pale blue, the leaf a deep and a pale green and the gold a soft gold (spec 148; spec 188; spec 213) |
| | every text colour but secondary text reads at 4.5:1 or more on every fill it sits on, the white label on the deep green included (spec 148; spec 191) | every text colour reads at 4.5:1 or more on every fill it sits on, secondary text on the ground and the card, the white label on the blue included (spec 148; spec 191; spec 213) |
| | the gold is never a colour of text: under 4.5:1 on the card, … (spec 148; spec 188) | … under 4.5:1 on the ground, … (spec 148; spec 188; spec 213) |
| | the calendar levels 0, 1–4, 5–9 and 10+ still go from light to dark, … (spec 148) | … (spec 148; spec 213), level 0 is the ground |
| `src/design-system/components/Button.test.tsx` | each kind takes its face, label and border from the colour tokens: the Primary Button deep green with a white label, the Secondary Button and outline white with a green label and border (spec 192) | … the Primary Button the primary with a white label, the Secondary Button and outline the surface with a primary label and border (spec 192; spec 213); the primary label is `colors.background` |
| `src/design-system/components/PhraseCard.test.tsx` | the card is the white of the Surface token with the corners of a card … (spec 195) | the card is the Surface token with the corners of a card … (spec 195; spec 213); name only |
| `src/design-system/components/ProgressBar.test.tsx` | the track is the light green and the fill the deep green of the colour tokens; … (spec 194) | the track is the Primary Light and the fill the Primary of the colour tokens; … (spec 194; spec 213); name only |

### Changed existing tests, not renamed (9)

- `src/design-system/tokens/colors.test.ts`, "no file of src writes the colour of a token itself, in any position: only colors.ts has them (spec 188; spec 191)": its samples are the v2 colours, and the v1.0 colours are among the misses
- `src/App.test.tsx`, "the look of the dashboard" and "the month view of the calendar › the month: its title, …": a day with 0 tries and the swatches of 0回 are `palette.ground`; "what can be tapped is raised, what is only shown is flat › a new palette colour for what is only shown, a little darker than the ground": `#EFF6FF` and 23 roles
- `src/appConfig.test.ts`, "the launch screen is the leaf on the deep green of the icon" and "the icons point at the images in assets": near `palette.leafDeep`, not the accent
- `src/PraiseMark.test.tsx`, "the mark is the leaf of the app icon, … (spec 169)" and "the fireworks are small leaves … (spec 169)", and `src/LeafBuddy.test.tsx`, "the character is the leaf of the logo standing up, … (spec 171)": `palette.leafDeep` in place of `palette.accent`, also in the shared list `ALLOWED` of each file

No test is added or removed: the tests stay at 1050.

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/213-v2-light-colours.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src` piped to `git patch-id --stable` prints the same id as `git patch-id --stable < work-items/213-v2-light-colours.patch` (`09f5c8d6225a559372be0ecdd0329fdec54ce0a4` when this spec was written, from `git diff HEAD~1 HEAD -- src` on `proto/213`) |
| AC-2 | The tokens are the light colours of #847, and every text token reads at 4.5:1 or more on the ground and the card, white at 4.5:1 or more on the primary, and the primary, success and the border of what is tapped at 3:1 or more on both | The commands of "The tests (AC-2)": `ac2.txt` counts `14 passed` and no `failed` |
| AC-3 | Only the files in Scope change, and the existing tests change only as listed | `git diff --name-only origin/main...HEAD` prints only the 18 files of `work-items/213-v2-light-colours.patch` (`git apply --numstat` lists them), `specs/213-v2-light-colours.md`, `work-items/213-v2-light-colours.md`, `work-items/213-v2-light-colours.patch` and files under `.koba/evidence/213/`. `git diff origin/main...HEAD -- ':(glob)src/**/*.test.ts*' \| grep -cE '^-\s*(test\|it\|describe)\('` prints `15` and the same with `^\+` prints `15`. `app.json` and `docs/` are not in the list |
| AC-4 | The tests catch secondary text back under 4.5:1, cards as white as the ground, the leaf turning blue, a day with no try in the card colour, the primary label off white, and a screen that writes a token's colour itself | The steps of "Breaking the app (AC-4)" |
| AC-5 | The checks pass, and the number of tests is the same | `.koba/verify.sh` passes, and its `Tests:` line counts as many tests as the `Tests:` line of `.koba/evidence/213/baseline.txt`, the summary `koba-run` keeps of its run on the branch before the change (do not write that file by hand) (1050 and 1050 when this spec was written) |

## The tests (AC-2)

```sh
mkdir -p .koba/evidence/213
E=.koba/evidence/213
npx jest src/design-system/tokens/colors.test.ts src/theme.test.ts > $E/ac2-full.txt 2>&1
grep -e '● ' -e 'Tests:' $E/ac2-full.txt | grep -v '● Console' > $E/ac2.txt
command rm $E/ac2-full.txt
```

## Breaking the app (AC-4)

Run the steps after the change is committed on the branch, in zsh on macOS (the `sed -i ''` lines are for its BSD sed, and `${=F}` splits the list in zsh), from the root of the repository. Each break changes one line and is for the run only; each run is the whole suite. `run` leaves out jest's `Summary of all failing tests` repeat and the `● Console` lines.

1. Keep a copy of the files the steps change (temporary), and set the helpers:

```sh
mkdir -p .bak/s213/design-system/tokens .bak/s213/design-system/components .koba/evidence/213
: > .koba/evidence/213/ac4.txt
F="theme.ts design-system/tokens/colors.ts PraiseMark.tsx App.tsx design-system/components/Button.tsx HomeHero.tsx"
for f in ${=F}; do command cp -f "src/$f" ".bak/s213/$f.orig"; done
put_back() { for f in ${=F}; do command cp -f ".bak/s213/$f.orig" "src/$f"; done; }
run() { echo "== $1" >> .koba/evidence/213/ac4.txt; npx jest 2>&1 | awk '/^Summary of all failing tests/{s=1} /^Tests:/{s=0} !s' | grep -e '^FAIL' -e '  ● ' -e 'Tests:' | grep -v '● Console' | tee -a .koba/evidence/213/ac4.txt; }
st() { git diff --no-index --numstat ".bak/s213/$1.orig" "src/$1" | cut -f1,2 | tee -a .koba/evidence/213/ac4.txt; }
```

2. **Secondary text back to the colour of v1.0 (3.43:1 on the ground):**

```sh
sed -i '' "s/^  secondaryText: '#64748B',$/  secondaryText: '#7D887F',/" src/design-system/tokens/colors.ts
st design-system/tokens/colors.ts; run 2; put_back
```

3. **Cards as white as the ground:**

```sh
sed -i '' "s/^    card: colors.surface,$/    card: colors.background,/" src/theme.ts
st theme.ts; run 3; put_back
```

4. **The leaf mark turns blue (its disc takes the accent):**

```sh
sed -i '' 's/^      <Circle testID="praise-disc" cx={24} cy={26} r={17} fill={palette.leafDeep} \/>$/      <Circle testID="praise-disc" cx={24} cy={26} r={17} fill={palette.accent} \/>/' src/PraiseMark.tsx
st PraiseMark.tsx; run 4; put_back
```

5. **A day with no try takes the card colour:**

```sh
sed -i '' 's/tries >= 1 ? palette.leafPale : palette.ground;$/tries >= 1 ? palette.leafPale : palette.card;/' src/App.tsx
st App.tsx; run 5; put_back
```

6. **The primary label takes the surface, off white:**

```sh
sed -i '' 's/^  primary: { ...semibold, fontSize: typography.size.section, color: colors.background },$/  primary: { ...semibold, fontSize: typography.size.section, color: colors.surface },/' src/design-system/components/Button.tsx
st design-system/components/Button.tsx; run 6; put_back
```

7. **A screen writes the colour of a token itself (the hero of home, Primary Light):**

```sh
sed -i '' "s/^    backgroundColor: palette.flat,$/    backgroundColor: '#EFF6FF',/" src/HomeHero.tsx
st HomeHero.tsx; run 7; put_back
```

`st` must print 1 and 1 in every step. Each run has 1050 tests. The runs must report:

- step 2, 8 failed and 1042 passed: in `src/design-system/tokens/colors.test.ts` "the eight light colour tokens of v2, …", "text reads at 17.85:1 …", "no file of src writes the colour of a token itself, …" (the old colour is among its misses) and the three tests of the group "the soft text in Secondary Text, …"; in `src/theme.test.ts` "the all-season palette, …" and "every text colour reads at 4.5:1 or more …";
- step 3, 24 failed and 1026 passed: in `src/theme.test.ts` "the all-season palette, …", "the ground is white, …" and "every text colour reads at 4.5:1 or more …"; in `src/design-system/tokens/colors.test.ts` "each role of the palette a token covers takes that token; …" and the last two tests of the group "the soft text in Secondary Text, …"; and 18 look tests of what is tapped and what is shown, in `src/App.test.tsx` (9), `src/Practice.test.tsx` (6), `src/SceneSay.test.tsx`, `src/ContinueIt.test.tsx` and `src/Challenge.test.tsx` (1 each);
- step 4, 1 failed and 1049 passed: `src/PraiseMark.test.tsx` "the mark is the leaf of the app icon, … (spec 169)";
- step 5, 2 failed and 1048 passed: `src/App.test.tsx` "the look of the dashboard" and "the month view of the calendar › the month: …";
- step 6, 30 failed and 1020 passed: `src/design-system/components/Button.test.tsx` "each kind takes its face, label and border from the colour tokens: …", and 29 tests that check the label of a primary button in `src/App.test.tsx` (18), `src/Practice.test.tsx` (6), `src/ui.test.tsx` (2), `src/ContinueIt.test.tsx`, `src/SceneSay.test.tsx` and `src/Challenge.test.tsx` (1 each);
- step 7, 1 failed and 1049 passed: `src/design-system/tokens/colors.test.ts` "no file of src writes the colour of a token itself, …".

8. Remove the copy and check that nothing is left changed:

```sh
git diff origin/main...HEAD -- src | git patch-id --stable | tee -a .koba/evidence/213/ac4.txt
command rm .bak/s213/*.orig .bak/s213/design-system/tokens/*.orig .bak/s213/design-system/components/*.orig
rmdir .bak/s213/design-system/tokens .bak/s213/design-system/components .bak/s213/design-system .bak/s213 .bak
git status --short -- . ':!.koba'
```

The patch id must be the id of AC-1, and `git status` must print nothing. `.bak/` is never committed.

## Seen when this spec was written

On `proto/213`, on `origin/main` at `a51d8ac`: `.koba/verify.sh` (lint, `tsc --noEmit`, jest) passed with 1050 tests in 77 test files before and after the change. With the tokens and the palette changed and no test changed, 20 tests failed, all among those listed above as renamed or changed. The breaks of steps 2 to 7 gave the counts written above (the copies were kept outside the repository for that run). The app was not run on a device.

## Decisions for a human

- **Cards have no line** (assistant's choice). The card #F8FAFC is 1.05:1 against the white ground; spec 093 keeps solid lines for what can be pressed. Should cards get a 1-point Border hairline (#E2E8F0, 1.23:1) in the components spec, or should cards on the ground be white with the hairline?
- **Soft text on the pale blue panels is 4.37:1**, under the 4.5:1 #847 asks of small text (hints, the steps of a scene, the examples). Options: soft text on those panels takes the Text colour, or the panels take the surface. Which?
- **The leaf keeps the deep green (#245B43, new role `leafDeep`) and the gold (#D9AD62) of v1.0** until the spec that retires it; the primary is no longer used for the leaf.
- **States keep the greens of v1.0**: the calendar levels, the week circles, the switches (on: 2.68:1 on white, as on the white card of v1.0), the chosen scene card; the stickers and the pattern teal stay. A states or dark-mode spec decides their v2 colours.
- **Success (#15803D) is a token with no use yet**; the owner decided on #849 (2026-12-30) that the green stays, only for small marks such as a check mark, never as a fill.
