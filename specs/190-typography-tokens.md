---
id: 190
title: The typography tokens of the design system — src/design-system/tokens/typography.ts (page title 24, section heading 18, body 15, caption 12, English phrase 30; semibold and regular; Noto Sans JP and Inter), the two fonts loaded behind the launch screen, and the text styles of those roles drawn from the tokens
status: done                      # draft / approved / done (only a human can set approved)
work_item: work-items/190-typography-tokens.md
irreversible:
  - "Two new dependencies, @expo-google-fonts/noto-sans-jp 0.4.4 and @expo-google-fonts/inter 0.4.3 (MIT for the code, SIL Open Font License 1.1 for the fonts); the four font files add about 12.1 MB to the app"
issues: []
human_check:
  - "The look of home, practice, 場面で言う, 出だしチャレンジ, 続きを言う, the phrase sets, the settings and the licence screen on an iPhone (375 x 812): every text in Noto Sans JP, the English phrases of practice in Inter, the headings and other heavy text semibold (was bold), the body 15 (was 16); home still fits on one screen (spec 136) with the taller lines of Noto Sans JP"
  - "The launch screen stays until the fonts are loaded, and the app opens with no frame drawn in the system typeface first"
  - "Android (not verified yet, CLAUDE.md): the semibold faces draw with no fake bold over them"
---

## Purpose

The owner's design system for the app (#769, Hitokotome Design System v1.0; the owner chose A, C, C) sets the type: Noto Sans JP for Japanese and Inter for English, headings semibold and the body regular, English phrases larger, and a scale of page title 24, section heading 18, body 15, caption 12 and English phrase 24 to 30. On #769 the owner then allowed a new dependency for the two fonts. With this spec the type lives in code, in `src/design-system/tokens/typography.ts`, the two fonts are loaded at launch, and the shared text styles and the text styles of those roles take their font, weight and size from the tokens. This is the third spec of #769, after the colours (spec 188) and spacing and radius (spec 189).

Refs #769.

## Before this spec

The patch was made on `proto/190b`, a branch on `97108a9` (`origin/main` with specs 188 and 189 merged, and node-forge 1.5.0 of #777). It is applied on `origin/main` once specs 188 and 189 are merged. Before applying it, check, from the root of the repository:

```sh
git fetch origin
test -e src/design-system/tokens/radius.ts; echo $?
test -e src/design-system/tokens/typography.ts; echo $?
grep -c "^  heavy: { fontWeight: '700' },$" src/theme.ts
grep -c 'fontSize: 16 },$' src/textStyles.ts
grep -c '@expo-google-fonts/' package.json
git grep -l 'spec 190' -- src | wc -l
git apply --check work-items/190-typography-tokens.patch
```

The first `test -e` must print `0` (spec 189 is merged: the radius tokens are there, and with them the colour tokens of spec 188), the second `1` (not applied yet), the first `grep -c` `1` (the system typeface in bold), the second `2` (`type.body` and `type.soft` at 16), the third `0` (no font package), `git grep … | wc -l` `0`, and `git apply --check` must succeed. If specs 188 and 189 are not merged, do not apply this patch. If `git apply --check` fails, do not change the patch by hand and do not apply it with `--3way` or `--reject`: stop, write a record that names the hunks that failed (the output of `git apply --check -v work-items/190-typography-tokens.patch`), and leave the patch to be made again on the new `origin/main` (with `npm install` and `npm run licenses` run again there). The id of AC-1, the counts of AC-3, AC-4 and AC-5, and the lists of changed tests are then written again from the new patch.

After `git apply`, run `npm ci`: the patch changes `package.json` and `package-lock.json`.

## Scope

- In scope: a new `src/design-system/tokens/typography.ts` with its test `src/design-system/tokens/typography.test.ts`; a new `src/fonts.ts` (the four font files) and a new `src/Root.tsx` (loads them behind the launch screen) with its test `src/Root.test.tsx`; `index.ts` (registers `Root`); `package.json` and `package-lock.json` (the two font packages); `scripts/licenses.mjs` and the `src/licenses.json` it writes (the font licence); `src/theme.ts` (`fonts`), `src/textStyles.ts` (`type.body`, `type.soft`); the text styles listed under "The change" in `src/App.tsx`, `src/About.tsx`, `src/Challenge.tsx`, `src/ContinueIt.tsx`, `src/HomeScenes.tsx`, `src/PhraseSets.tsx`, `src/Practice.tsx`, `src/SceneSay.tsx`, `src/SceneSteps.tsx`, `src/Settings.tsx`; the tests and the test helper listed under "Changed existing tests"
- Out of scope: every other file and every other text style. Not changed here (each under "Decisions for a human"): the page titles at 20 and 22, the section headings at 15 and 16, the English phrases at 36, the English words outside practice (lists, calendar, home), the label of an outline button, the fields. Not touched: colours (the Secondary Text colour is its own spec after this one; `textSoft` stays), spacing, radius, `MAX_FONT_SCALE` and every `maxFontSizeMultiplier` (spec 139), the bottom bar and its labels, the line of the day at the top of home, the components of #769, the home layout, photos, `app.json` (no expo-font plugin, no font file named there), `src/storage/`, `e2e/`, `docs/`, `design/`, `store-listing/`. No migration

## The change

The change is exactly what `work-items/190-typography-tokens.patch` makes: apply it with `git apply work-items/190-typography-tokens.patch`, run `npm ci`, and change nothing else.

1. **`src/design-system/tokens/typography.ts`** exports `typography`:
   - `size`: `pageTitle` 24, `section` 18, `body` 15, `caption` 12, `phrase` 30 (the top of #769's 24 to 30: one size, for the English phrase of a card or a question);
   - `weight`: `semibold` '600', `regular` '400';
   - `family`: `ja` `{ regular: 'NotoSansJP_400Regular', semibold: 'NotoSansJP_600SemiBold' }`, `en` `{ regular: 'Inter_400Regular', semibold: 'Inter_600SemiBold' }`, the names the fonts are loaded under;
   - and the types `TypeSizeToken` and `TypeWeightToken`.
2. **The fonts.** `@expo-google-fonts/noto-sans-jp` and `@expo-google-fonts/inter` (the standard Expo way: the fonts come as npm packages, versioned in `package-lock.json` and listed with their licences by `npm run licenses` like every other package; files under `assets/fonts` would need a second, hand-kept licence list). `src/fonts.ts` imports each weight from its own path (`@expo-google-fonts/inter/400Regular` and so on), so only the regular and semibold files are bundled: four files, 5.7 MB and 5.7 MB for Noto Sans JP, 342 KB and 344 KB for Inter (`npx expo export --platform ios` lists exactly these four assets).
3. **Loading behind the launch screen.** `src/Root.tsx` keeps the launch screen (`expo-splash-screen`, already a dependency: the leaf on the green) while `useFonts` of `expo-font` (already a dependency) loads the four files, renders nothing under it, and then shows `App` and hides the launch screen. If a font cannot be loaded, the app opens anyway and that text falls back to the system typeface. `index.ts` registers `Root` in place of `App`. The fonts are loaded at run time, not embedded with the expo-font config plugin: the plugin names a font differently on iOS (by the family inside the file) and on Android (by the file name), and a unit test cannot check it; `useFonts` gives the same name on both and is checked in `src/Root.test.tsx`.
4. **`fonts`** in `src/theme.ts` becomes four faces, each a family and its weight together (iOS picks the face of the family by the weight; on Android the weight equals the face's own, so no fake bold is drawn):
   - `body` Noto Sans JP regular 400 (was the system typeface 400), `heavy` Noto Sans JP semibold 600 (was the system typeface 700);
   - `phrase` Inter regular 400 and `phraseHeavy` Inter semibold 600, new.
   Every text of the app spreads one of them, so every text now has a font of the design system; no file but `typography.ts` names a font or writes a weight.
5. **The English phrases of practice take Inter** (`phraseHeavy` for the phrase, `phrase` for the examples): the answer of a card and its words (`target`, `shown`, `fresh`, `hidden`, `shownPattern` in `src/Practice.tsx`), the opening, question and examples of a talk (`talkOpening`, `talkQuestion`, `talkExample`), the first words and the sentence of 出だしチャレンジ (`first`, `target` in `src/Challenge.tsx`), the opening and examples of 続きを言う (`opening`, `example` in `src/ContinueIt.tsx`), the question and examples of 場面で言う (`question`, `example` in `src/SceneSay.tsx`).
6. **The body is 15** (was 16): `type.body` and `type.soft` take `typography.size.body`, and so does every regular text style that was 16 or 15 in its own style.
7. **The text styles of the roles take the sizes of the tokens.** The sizes that already were the token's keep their look:

| Role | Token | Styles | Before | After |
|---|---|---|---|---|
| Page title | `pageTitle` | `appName` (App), `heading` (Challenge, ContinueIt, SceneSay), `sayHeading` (Practice) | 24 | 24 |
| Section heading | `section` | `sheetTitle` (PhraseSets: the title of the sheet of a set) | 18 | 18 |
| Body | `body` | `type.body`, `type.soft` (textStyles); `todayGloss` (App), `endCounts` (Practice), `target` (Challenge), `rowText` (About), `aboutText`, `otherText`, `noticeText`, `noticeWords` (Settings) | 16 | 15 |
| Body | `body` | `chipTextOn`, `chipTextOff` (PhraseSets), `entryText` (SceneSteps) | 15 | 15 |
| Caption | `caption` | `label`, `labelOn`, `todayWeekSoft` (App), `smallText` (PhraseSets), `line` (HomeScenes, SceneSteps), `text` (About) | 12 | 12 |
| English phrase | `phrase` | `question` (SceneSay), `talkQuestion` (Practice) | 30 | 30 |

8. **The licence screen shows the font licence.** `scripts/licenses.mjs` takes every licence file of a package, `LICENSE_FONT` too, and joins them: the two font packages keep the MIT licence of their code in `LICENSE` and the SIL Open Font License of the fonts in `LICENSE_FONT`, and the OFL asks that its text goes with the fonts. No other package of the list has more than one licence file, so no other text changes; `src/licenses.json` is written again with `npm run licenses` (470 packages, 189 texts).

### Every visible change

- **Typeface:** every text in Noto Sans JP (was SF Pro and Hiragino Sans on iOS, Roboto and Noto Sans CJK on Android); the English phrases of item 5 in Inter. Noto Sans JP draws taller lines than Hiragino Sans where a style sets no line height.
- **Weight:** every heavy text (headings, buttons, chosen chips, figures, the phrases) semibold 600, was bold 700.
- **Size 16 to 15:** every text that uses `type.body` or `type.soft` without a size of its own (47 places: the notes and messages of the settings, the phrase sets, the editors and the licence screen, 残り N and N / M in practice, the gloss of a pattern, the version line, the hint lines), and the meaning beside today's first words on home (`todayGloss`), the counts on the end screen (`endCounts`), the sentence under the first words of 出だしチャレンジ (`target`), the rows of the licence screen (`rowText`), and the choices, the notice text and the link of the settings (`otherText`, `noticeText`, `noticeWords`, `aboutText`).
- **Launch:** the launch screen stays until the four fonts are loaded (read from the app itself, a short moment).
- No other size changes.

New tests (8):

- In `src/design-system/tokens/typography.test.ts`, group "the typography tokens of the design system (spec 190)":
  - "the type scale of #769: page title 24, section heading 18, body 15, caption 12, the English phrase 30; semibold and regular (spec 190)"
  - "the body and the chosen text styles read their sizes from the tokens (spec 190)" (the 26 styles of the table above and `type.body`, `type.soft`)
  - "no text of src is set at 16 in the regular weight: the body is 15, the label of an outline button aside (spec 190)"
  - "no file of src names a font or writes a weight itself: only typography.ts has them (spec 190)"
  - "the fonts are Noto Sans JP and Inter in a regular and a semibold face, loaded under the names the styles use, and the licence screen has the SIL Open Font License of both (spec 190)"
- In `src/Root.test.tsx`, group "the fonts are loaded at launch, behind the launch screen (spec 190)" (expo-font, expo-splash-screen and `App` mocked):
  - "the launch screen stays while the four fonts load, and nothing of the app is drawn under it (spec 190)"
  - "once the fonts are loaded, the app shows and the launch screen goes (spec 190)"
  - "a font that cannot be loaded does not keep the app closed: the app shows in the system typeface (spec 190)"

### Renamed and changed existing tests (3)

| File | Old name | New name | What changed |
|---|---|---|---|
| `src/theme.test.ts` | the system typeface in two weights, with no font file | Noto Sans JP and Inter, each in a regular and a semibold face, the weight going with the face (spec 190) | `fonts` is the four faces of item 4 (was two weights, no `fontFamily`) |
| `src/appConfig.test.ts` | no font is bundled: no font package and no expo-font plugin | the fonts are Noto Sans JP and Inter of @expo-google-fonts, loaded at launch: no expo-font plugin (spec 190) | the font packages are exactly the two (were none); still no expo-font plugin and no M PLUS Rounded or Zen Maru Gothic |
| `src/appConfig.test.ts` | no font file and no other font package: app.json names no .ttf or .otf, and no dependency but expo-font has font in its name | no font file and no other font package: app.json names no .ttf or .otf, and no dependency but expo-font and the two font packages has font in its name (spec 190) | the two font packages are allowed beside expo-font |

### Changed existing tests, not renamed (9), and the test helper

- `src/lookHelpers.testutil.ts` (a helper, not a test): `expectEveryTextThemed` asks for the font and weight of a text together to be one of the four faces of `fonts` (was: a weight of `fonts` and no `fontFamily`); `expectText` takes any face of `fonts` and checks its `fontFamily` (was: `body` or `heavy`, and no `fontFamily`). Every test that calls them now checks the fonts.
- `src/App.test.tsx`, "the look of today's card": `today-gloss` is 15 (was 16)
- `src/App.test.tsx`, "the settings at large text sizes (spec 142) › the label of 毎日の通知 holds 1日1回 as a word of its own, …": the two words of the label are 15 (were 16)
- `src/Challenge.test.tsx`, "the look of the challenge": `challenge-first` is `phraseHeavy` (was `heavy`), `challenge-target` `phrase` at 15 (was `body` at 16)
- `src/ContinueIt.test.tsx`, "the look: what is tapped has a face and the border, the opening and the examples are only shown": the opening is `phraseHeavy`, the examples `phrase` (were `heavy`, `body`)
- `src/SceneSay.test.tsx`, "the look: what is tapped has a face and the border, the scene, the question and the examples are only shown": the question is `phraseHeavy`, the examples `phrase` (were `heavy`, `body`)
- `src/HomeHero.test.tsx`, "the area at the top of home (spec 173) › with no photo it is a calm drawn ground: …": the line of the day is weight '600' (was '700')
- `src/Practice.test.tsx`, "the looks of the three kinds of word": the words and the sentence are `phraseHeavy`, with its `fontFamily` (were `heavy` and no `fontFamily`)
- `src/Practice.test.tsx`, "every text has a palette colour and the typeface": `Good morning` is `phraseHeavy` (was `heavy`)
- `src/Practice.test.tsx`, "the end screen lists what was practised › the look of the end screen with the list": the counts are 15 (were 16)

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/190-typography-tokens.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src index.ts package.json package-lock.json scripts` piped to `git patch-id --stable` prints the same id as `git patch-id --stable < work-items/190-typography-tokens.patch` (`f6528f5ac54299b8066736b0297eaadbbb12e90d` when this spec was written) |
| AC-2 | The new tests pass | The commands of "The tests (AC-2)": `ac2.txt` counts `8 passed` and no `failed` |
| AC-3 | Only the files in Scope change, and the existing tests change only as listed | `git diff --name-only origin/main...HEAD` prints only the 31 files of the patch (`index.ts`, `package.json`, `package-lock.json`, `scripts/licenses.mjs`, `src/About.tsx`, `src/App.tsx`, `src/App.test.tsx`, `src/Challenge.tsx`, `src/Challenge.test.tsx`, `src/ContinueIt.tsx`, `src/ContinueIt.test.tsx`, `src/HomeHero.test.tsx`, `src/HomeScenes.tsx`, `src/PhraseSets.tsx`, `src/Practice.tsx`, `src/Practice.test.tsx`, `src/Root.tsx`, `src/Root.test.tsx`, `src/SceneSay.tsx`, `src/SceneSay.test.tsx`, `src/SceneSteps.tsx`, `src/Settings.tsx`, `src/appConfig.test.ts`, `src/design-system/tokens/typography.ts`, `src/design-system/tokens/typography.test.ts`, `src/fonts.ts`, `src/licenses.json`, `src/lookHelpers.testutil.ts`, `src/textStyles.ts`, `src/theme.ts`, `src/theme.test.ts`), `specs/190-typography-tokens.md`, `work-items/190-typography-tokens.md`, `work-items/190-typography-tokens.patch` and files under `.koba/evidence/190/`. `git diff origin/main...HEAD -- ':(glob)src/**/*.test.ts*' \| grep -cE '^-\s*(test\|it\|describe)\('` prints `3` (the old names of the 3 renamed tests) and the same with `^\+` prints `13` (the 8 new tests, their 2 groups and the 3 new names). For each file, `git diff origin/main...HEAD -- <file> \| grep -E '^-' \| grep -vc '^---'` prints: `2` for `src/App.test.tsx`, `src/Challenge.test.tsx`, `src/ContinueIt.test.tsx` and `src/SceneSay.test.tsx`; `1` for `src/HomeHero.test.tsx`; `6` for `src/Practice.test.tsx` and `src/lookHelpers.testutil.ts`; `4` for `src/appConfig.test.ts`; `3` for `src/theme.test.ts`; `0` for `package.json` and `package-lock.json` |
| AC-4 | The tests catch heavy text written in bold again, a body of another size, a screen that writes the size of the body itself, a screen that names a font itself, an English phrase back in the Japanese font, and the app drawn before its fonts are loaded | The steps of "Breaking the app (AC-4)" |
| AC-5 | The checks pass, and the tests are 8 more | `.koba/verify.sh` passes, and its `Tests:` line counts 8 tests more than the `Tests:` line of `.koba/evidence/190/baseline.txt`, the summary `koba-run` keeps of its run on the branch before the change (do not write that file by hand) (1048 against 1040 when this spec was written: 8 added, none removed, 3 renamed and 9 changed as listed above) |

## The tests (AC-2)

```sh
mkdir -p .koba/evidence/190
E=.koba/evidence/190
npx jest src/design-system/tokens/typography.test.ts src/Root.test.tsx -t "\(spec 190\)" > $E/ac2-full.txt 2>&1
grep -e '● ' -e 'Tests:' $E/ac2-full.txt | grep -v '● Console' > $E/ac2.txt
command rm $E/ac2-full.txt
```

## Breaking the app (AC-4)

Run the steps after the change is committed on the branch and `npm ci` has run, in zsh on macOS (the `sed -i ''` lines are for its BSD sed, and `${=F}` splits the list in zsh), from the root of the repository. Each break changes one line and is for the run only. Each run is the whole suite (about 40 s on a Mac). Jest names each failed test and each failed file twice (once as it fails and once in the summary at the end); `run` keeps the `FAIL <file>` lines with the names, and the counts below are those of the `Tests:` line. A line `● Console` in the output is a message a test printed, not a failure; `run` leaves it out.

1. Keep a copy of the files the steps change (temporary), and set the helpers:

```sh
mkdir -p .bak/s190/design-system/tokens .koba/evidence/190
: > .koba/evidence/190/ac4.txt
F="theme.ts design-system/tokens/typography.ts Settings.tsx SceneSay.tsx Root.tsx"
for f in ${=F}; do command cp -f "src/$f" ".bak/s190/$f.orig"; done
put_back() { for f in ${=F}; do command cp -f ".bak/s190/$f.orig" "src/$f"; done; }
run() { echo "== $1" >> .koba/evidence/190/ac4.txt; npx jest 2>&1 | grep -e '^FAIL' -e '  ● ' -e 'Tests:' | grep -v '● Console' | tee -a .koba/evidence/190/ac4.txt; }
st() { git diff --no-index --numstat ".bak/s190/$1.orig" "src/$1" | cut -f1,2 | tee -a .koba/evidence/190/ac4.txt; }
```

2. **Heavy text is written in bold again (700):**

```sh
sed -i '' "s/^  heavy: { fontFamily: typography.family.ja.semibold, fontWeight: typography.weight.semibold },$/  heavy: { fontFamily: typography.family.ja.semibold, fontWeight: '700' },/" src/theme.ts
st theme.ts; run 2; put_back
```

3. **The body takes another size (16, the size before):**

```sh
sed -i '' "s/^    body: 15,$/    body: 16,/" src/design-system/tokens/typography.ts
st design-system/tokens/typography.ts; run 3; put_back
```

4. **A screen writes the size of the body itself (the choices of the settings, 16):**

```sh
sed -i '' "s/^  otherText: { ...fonts.body, color: palette.textSoft, fontSize: typography.size.body },$/  otherText: { ...fonts.body, color: palette.textSoft, fontSize: 16 },/" src/Settings.tsx
st Settings.tsx; run 4; put_back
```

5. **A screen names a font itself (the examples of 場面で言う, the same face as `fonts.phrase`):**

```sh
sed -i '' "s/^  example: { ...fonts.phrase, color: palette.text, fontSize: 18 },$/  example: { fontFamily: 'Inter_400Regular', fontWeight: '400', color: palette.text, fontSize: 18 },/" src/SceneSay.tsx
st SceneSay.tsx; run 5; put_back
```

6. **An English phrase is back in the Japanese font (the question of 場面で言う):**

```sh
sed -i '' "s/^  question: { ...fonts.phraseHeavy, color: palette.text, fontSize: typography.size.phrase, textAlign: 'center' },$/  question: { ...fonts.heavy, color: palette.text, fontSize: typography.size.phrase, textAlign: 'center' },/" src/SceneSay.tsx
st SceneSay.tsx; run 6; put_back
```

7. **The app is drawn before its fonts are loaded:**

```sh
sed -i '' "s/^  return ready ? <App \/> : null;$/  return <App \/>;/" src/Root.tsx
st Root.tsx; run 7; put_back
```

`st` must print 1 and 1 in every step. Each run has 1048 tests. The runs must report:

- step 2, 3 failed and 1045 passed: `FAIL src/theme.test.ts` "Noto Sans JP and Inter, each in a regular and a semibold face, the weight going with the face (spec 190)", `FAIL src/design-system/tokens/typography.test.ts` "no file of src names a font or writes a weight itself: only typography.ts has them (spec 190)", and `FAIL src/HomeHero.test.tsx` "the area at the top of home (spec 173) › with no photo it is a calm drawn ground: …";
- step 3, 7 failed and 1041 passed: `FAIL src/design-system/tokens/typography.test.ts` "the type scale of #769: … (spec 190)"; `FAIL src/Challenge.test.tsx` "the look of the challenge"; `FAIL src/Practice.test.tsx` "the end screen lists what was practised › the look of the end screen with the list"; `FAIL src/App.test.tsx` "the phrase sets screen › making a set", "the phrase sets screen › editing a set", "the look of today's card" and "the settings at large text sizes (spec 142) › the label of 毎日の通知 holds 1日1回 as a word of its own, …";
- step 4, 2 failed and 1046 passed, both in `FAIL src/design-system/tokens/typography.test.ts`: "the body and the chosen text styles read their sizes from the tokens (spec 190)" and "no text of src is set at 16 in the regular weight: … (spec 190)";
- step 5, 1 failed and 1047 passed: `FAIL src/design-system/tokens/typography.test.ts` "no file of src names a font or writes a weight itself: only typography.ts has them (spec 190)";
- step 6, 1 failed and 1047 passed: `FAIL src/SceneSay.test.tsx` "the look: what is tapped has a face and the border, the scene, the question and the examples are only shown";
- step 7, 1 failed and 1047 passed: `FAIL src/Root.test.tsx` "the fonts are loaded at launch, behind the launch screen (spec 190) › the launch screen stays while the four fonts load, and nothing of the app is drawn under it (spec 190)".

8. Remove the copy and check that nothing is left changed:

```sh
git diff origin/main...HEAD -- src index.ts package.json package-lock.json scripts | git patch-id --stable | tee -a .koba/evidence/190/ac4.txt
command rm .bak/s190/*.orig .bak/s190/design-system/tokens/*.orig && rmdir .bak/s190/design-system/tokens .bak/s190/design-system .bak/s190 .bak
git status --short -- . ':!.koba'
```

The patch id must be the id of AC-1, and `git status` must print nothing. `.bak/` is never committed.

## Seen when this spec was written

On `proto/190b` (on `97108a9`, main with specs 188 and 189 and #777): `npm run verify` passed with 1040 tests before the change and 1048 with it. The breaks of steps 2 to 7 gave the counts written under step 7, with the `FAIL` lines as listed. The 8 new tests run in under 0.4 s together on a Mac (the scans of `src` included). `npx expo export --platform ios` bundled and listed the four font files as the only font assets. The app was not run on a device or simulator.

## Decisions for a human

- **The page titles stay 20 and 22, under #769's 24** (assistant's choice). The titles of the screens under another (`topTitle` in App, `title` in Settings, PhraseSets, SetContents, About: 20, in a row of 44 beside the back arrow) and the title of the calendar (22) are page titles. Should they move to 24 (a visible change, and tests of 20 to change)?
- **The section headings stay 15 and 16, under #769's 18** (assistant's choice): 場面からえらぶ on home (`HomeScenes` `title`, 15, part of the layout that fits home on one screen, spec 136), the headings of the settings and the licence screen (`label`, 16), the step names of a scene (16). Should they move to 18?
- **The English phrases at 36 stay 36, above #769's 24 to 30** (assistant's choice): the answer of a practice card, the first words of 出だしチャレンジ, the opening of 続きを言う and of a talk. They are the largest words of their screens; moving them to 30 is a visible change of the main practice screen. Is 36 kept, or should they take `phrase` (30)?
- **Only the English of practice takes Inter.** The English words elsewhere (the phrase lists, the calendar, today's first words on home at 28, the last-said phrase, the examples on home, the end-screen list) are in Noto Sans JP, whose Latin letters differ from Inter's. Should a later spec move them to Inter?
- **Every heavy text is semibold**, not only the headings: #769 names two weights only, so buttons, chosen chips and figures go from 700 to 600 with the headings. Is that the intent?
- **The label of an outline button stays 16** (`ui.tsx`, `labels.outline`), and the fields stay 16 and 18: they belong to the Button and the components spec of #769.
- **The fonts add about 12.1 MB** (Noto Sans JP is 5.7 MB a weight). A subset of Noto Sans JP (the kana and the kanji the app uses) would be smaller but is not a package; is the size acceptable?
- **Decision 003, spec 102 and the requirements** name the system typeface and "no font file"; another change does the docs (#769: the design system overrides the old requirements).
- **#773 is not covered.** Its first point (the scan of spec 188 for a colour written as a hex in any position) is not part of this spec, which is type only; its second point is about the evidence of spec 188 and cannot be covered by code. #773 stays open.
- **`issues: []`**: #769 is a larger redesign and stays open (Refs #769).
