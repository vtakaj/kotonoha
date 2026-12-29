---
id: 195
title: The Phrase Card of the design system — src/design-system/components/PhraseCard.tsx, drawn from the tokens only, a white card (colors.surface) with the corners of a card (radius.card, 16), a small label, a large English phrase and its Japanese translation, and the pattern card of practice taken from it
status: approved                  # draft / approved / done (only a human can set approved)
work_item: work-items/195-phrase-card.md
irreversible: []
issues: []
human_check:
  - "The look of the pattern card on an iPhone (375 x 812), from 練習を始める on today's card (the first card of a ladder): under 「この型を1回、声に出そう」, the white card with corners of 16, the pattern in the teal at 32 in the middle and its gloss under it in Secondary Text, as before this spec (no visible change is meant: the card, its spaces and both texts keep their values)"
  - "VoiceOver on the pattern card: the pattern and then the gloss, each read on its own, as before"
---

## Purpose

The owner's design system for the app (#769, Hitokotome Design System v1.0) defines a Phrase Card: a white card with a small label, a large English phrase and its Japanese translation. Its implementation layout puts it in `src/design-system/components/PhraseCard.tsx`, taking colour and spacing from the tokens, and leaves sizes, spacing, corners and shadow to the implementation. The owner decided on #769 (comment of 2026-12-28 13:11 UTC, on spec 189's open points) that spacing snaps to the steps (4, 8, 12, 16, 24, 32) without new steps, that the token names stay, that a card has corners of 16 (`radius.card`), and that the spacing inside each component moves to the tokens in that component's spec. With this spec the app has the Phrase Card of the design system, drawn from the tokens only, and the one card of the app that shows an English phrase over its Japanese translation, the pattern card of practice (spec 035), takes it. This is the seventh spec of #769, after the colours (188), spacing and radius (189), type (190), Secondary Text (191), the Button (192) and the Progress (194).

Refs #769.

## Before this spec

The patch was made on `proto/195`, a branch on `82d4745` (`proto/194`: spec 194 on `origin/main` at `7471fdc`, with specs 188 to 193 merged). It is applied on `origin/main` once spec 194 is merged. Before applying it, check, from the root of the repository:

```sh
git fetch origin
grep -c "^  card: 16,$" src/design-system/tokens/radius.ts
test -e src/design-system/components/ProgressBar.tsx; echo $?
test -e src/design-system/components/PhraseCard.tsx; echo $?
git grep -l 'spec 195' -- src | wc -l
git apply --check work-items/195-phrase-card.patch
```

The `grep -c` must print `1` (spec 189 is merged with `radius.card` at 16), the first `test -e` `0` (spec 194 is merged), the second `test -e` `1`, `git grep … | wc -l` `0`, and `git apply --check` must succeed. If spec 194 is not merged, do not apply this patch. If `git apply --check` fails, do not change the patch by hand and do not apply it with `--3way` or `--reject`: stop, write a record that names the hunks that failed (the output of `git apply --check -v work-items/195-phrase-card.patch`), and leave the patch to be made again on the new `origin/main`. The id of AC-1, the counts of AC-3, AC-4 and AC-5 and the lists of changed tests are then written again from the new patch.

## Scope

- In scope: the new `src/design-system/components/PhraseCard.tsx` and `PhraseCard.test.tsx`; the pattern card in `src/Practice.tsx` (its JSX, one style removed, one comment and one import); the test listed below
- Out of scope: every other file. Not changed: what is "not here" (below), the heading 「この型を1回、声に出そう」, the look of the pattern (its size 32, the teal of the pattern words, Noto Sans JP), the sizes of the English phrases (36 and 30, spec 190), the Button, the Progress, the chips and the pills, `TAPPABLE`, `PILL` and `RADIUS`, the tokens (no new token, no new spacing step), fonts, `MAX_FONT_SCALE`, the texts and accessibility, the behaviour of practice and of the pattern card (its 3 seconds, spec 035), the test IDs, `app.json`, `src/storage/`, `e2e/`, `docs/`, `design/`, `store-listing/`. No new dependency, no migration

## The change

The change is exactly what `work-items/195-phrase-card.patch` makes: apply it with `git apply work-items/195-phrase-card.patch` and change nothing else.

1. **`src/design-system/components/PhraseCard.tsx`** holds `PhraseCard` with the props `label` (optional), `phrase`, `translation` (optional), `phraseStyle` (optional), `testID` and `style`. It imports `colors`, `typography`, `spacing` and `radius` and nothing of `theme.ts`: no hex, no palette, no `fonts`, no `PILL`, no `RADIUS`. With a `testID`, the texts have the test IDs `<testID>-label`, `<testID>-phrase` and `<testID>-translation`.
2. **The card**: `colors.surface` (white), corners `radius.card` (16, the owner's decision on #769), `spacing.xl` (24) inside on every side, `spacing.sm` (8) between the texts, centred. It is only shown: flat, no border and no shadow (spec 093; #769 leaves the shadow to the implementation).
3. **The texts**, one under the other: the label at `typography.size.caption` (12) in the regular in `colors.secondaryText`; the phrase at `typography.size.phrase` (30, the top of #769's 24 to 30) in the semibold of Inter (`typography.family.en.semibold`) in `colors.text`, centred; the translation at `typography.size.body` (15) in the regular in `colors.secondaryText`. Without a label or a translation, the card has none.
4. **`phraseStyle`** is what a place keeps of its own look of the phrase; the card and the other texts do not change with it.
5. **Accessibility**: the card is not one accessibility element and has no role or label of its own; the label, the phrase and the translation are read one after the other, in that order. No text is capped at `MAX_FONT_SCALE`: they wrap at large text sizes, as the sentence and the answer of practice do (spec 139).
6. **The pattern card takes it.** In `Practice.tsx`, the card before the first phrase of a pattern (spec 035; also the first card of a ladder from today's card) becomes `<PhraseCard testID="pattern-card" phrase={pattern.pattern} translation={pattern.gloss} phraseStyle={styles.patternBig} />` with no label; the style `patternCard` goes. The pattern keeps `patternBig` (32, Noto Sans JP semibold, the teal `palette.pattern`, decision 003): the sizes of the English phrases and the colour of the pattern words change only by the owner's decision (spec 190, spec 188). The gloss had `type.soft` (15, regular, Secondary Text), the values of the translation of the card. The card had the same face, corners (`RADIUS` is `radius.card`), spaces (24 inside, 8 between) and centring.

### Every visible change

None meant. The pattern card keeps its face, corners, spaces, the look of the pattern and of the gloss, its place under the heading and its 3 seconds; VoiceOver reads the pattern and the gloss as before. The card is now drawn by the Phrase Card of the design system.

### Not here

Not #769's Phrase Card, or not clearly; they keep their look:

- The answer card of practice (`answer-card`): the Japanese sentence is the question at the top and the English answer shows word by word under a timer bar inside the card; it is a card of the practice itself, not a phrase with its translation.
- The talk card of practice (`talk-card`) and the cards of 続きを言う (`continue-card`) and 場面で言う (`say-card`): one English line, no translation and no label.
- The card of 出だしチャレンジ (`challenge-card`): the Japanese sentence, a timer bar, then the first words and the English sentence.
- On home, the example of today's card (`today-example`, 「たとえば」, the English example and its Japanese, with 例文を聞く): it sits on the ground colour inside today's card, its English at 18 with the pattern words in the teal, and holds a button. The first words of today's card (`today-first`, `today-gloss`) sit beside the picture with the pills of the scene.
- The hint 「もとの文」 of 替えて言う (`swap-hint`): a label and an English sentence on the pale green, no translation.
- The phrase lists: the phrases of a set (`phrase-card`, pressed to show the answer, Japanese first), the pair cards of the paste screen (`pair-card`, Japanese first, with 外す), the list of a day of the calendar, the rows of 型をえらぶ, the phrases at the end of practice. They are rows of a list, pressed or holding a mark or a button.

### New tests (5)

All in `src/design-system/components/PhraseCard.test.tsx`, group "the Phrase Card of the design system (spec 195)":

- "the card is the white of the Surface token with the corners of a card (radius.card, 16), flat with no border and no shadow, and the spaces inside are steps (spec 195)"
- "the label in the caption size of Secondary Text, the phrase large (the phrase size) in the semibold of Inter in the text colour, the translation in the body size of Secondary Text (spec 195)"
- "VoiceOver reads the label, the phrase and the translation one after the other; the card is not one element, no text is capped (they wrap), and a card has no label or translation when none is given (spec 195)"
- "PhraseCard.tsx writes no colour, font, size of type or spacing itself and does not read the palette: it draws from the tokens (spec 195)"
- "the pattern card of practice is the Phrase Card, the pattern over its gloss, and nothing else draws one (spec 195)"

### Renamed and changed existing tests (1)

| File | Old name | New name | What changed |
|---|---|---|---|
| `src/radiusAndLines.test.ts` | every corner in the source is RADIUS or PILL (or radius.pill, the token PILL is), or the radius of a button, the key of the calendar aside (spec 127; spec 192; spec 194) | every corner in the source is RADIUS or PILL (or radius.card and radius.pill, the tokens they are), or the radius of a button, the key of the calendar aside (spec 127; spec 192; spec 194; spec 195) | `radius.card` is accepted as a corner |

### Changed existing tests, not renamed (0)

No other test changed: the tests of the pattern card in `src/Practice.test.tsx` ("the pattern card comes first", "every text of pattern practice has a palette colour and the typeface", the caps of spec 139 and the frame of spec 140) and in `src/App.test.tsx` pass on the new card as they are.

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/195-phrase-card.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src` piped to `git patch-id --stable` prints the same id as `git patch-id --stable < work-items/195-phrase-card.patch` (`a7633c342ba1e62b70c36cff7927c277b2ed47ae` when this spec was written, from `git diff 82d4745 HEAD -- src` on `proto/195`) |
| AC-2 | The new tests pass | The commands of "The tests (AC-2)": `ac2.txt` counts `5 passed` and no `failed` |
| AC-3 | Only the files in Scope change, and the existing tests change only as listed | `git diff --name-only origin/main...HEAD` prints only the files of Scope, `specs/195-phrase-card.md`, `work-items/195-phrase-card.md`, `work-items/195-phrase-card.patch` and files under `.koba/evidence/195/`. `git diff origin/main...HEAD -- ':(glob)src/**/*.test.ts*' \| grep -cE '^-\s*(test\|it\|describe)\('` prints `1` (the old name of the renamed test) and the same with `^\+` prints `7` (the 5 new tests, their group and the 1 new name). For each file, `git diff origin/main...HEAD -- <file> \| grep -E '^-' \| grep -vc '^---'` prints `5` for `src/Practice.tsx`, `3` for `src/radiusAndLines.test.ts`, and `0` for the two new files |
| AC-4 | The tests catch a card off the white, a colour written in the card, round ends in place of the corners of a card, a space off the steps, the phrase in Secondary Text, the translation in the text colour, and a capped phrase | The steps of "Breaking the app (AC-4)" |
| AC-5 | The checks pass, and the tests are 5 more | `.koba/verify.sh` passes, and its `Tests:` line counts 5 tests more than the `Tests:` line of `.koba/evidence/195/baseline.txt`, the summary `koba-run` keeps of its run on the branch before the change (do not write that file by hand) (1066 against 1061 when this spec was written: 5 added, none removed, 1 renamed and changed as listed above) |

## The tests (AC-2)

```sh
mkdir -p .koba/evidence/195
E=.koba/evidence/195
npx jest src/design-system/components/PhraseCard.test.tsx -t "the Phrase Card of the design system" > $E/ac2-full.txt 2>&1
grep -e '● ' -e 'Tests:' $E/ac2-full.txt | grep -v '● Console' > $E/ac2.txt
command rm $E/ac2-full.txt
```

## Breaking the app (AC-4)

Run the steps after the change is committed on the branch, in zsh on macOS (the `sed -i ''` lines are for its BSD sed, and `${=F}` splits the list in zsh), from the root of the repository. Each break changes one line and is for the run only; each run is the whole suite (about 40 s on a Mac). Jest names each failed test and each failed file twice (once as it fails and once in the summary at the end); `run` keeps the `FAIL <file>` lines with the names, and the counts below are those of the `Tests:` line. A line `● Console` is a message a test printed, not a failure; `run` leaves it out.

1. Keep a copy of the file the steps change (temporary), and set the helpers:

```sh
mkdir -p .bak/s195/design-system/components .koba/evidence/195
: > .koba/evidence/195/ac4.txt
F="design-system/components/PhraseCard.tsx"
for f in ${=F}; do command cp -f "src/$f" ".bak/s195/$f.orig"; done
put_back() { for f in ${=F}; do command cp -f ".bak/s195/$f.orig" "src/$f"; done; }
run() { echo "== $1" >> .koba/evidence/195/ac4.txt; npx jest "${@:2}" 2>&1 | grep -e '^FAIL' -e '  ● ' -e 'Tests:' | grep -v '● Console' | tee -a .koba/evidence/195/ac4.txt; }
st() { git diff --no-index --numstat ".bak/s195/$1.orig" "src/$1" | cut -f1,2 | tee -a .koba/evidence/195/ac4.txt; }
P=design-system/components/PhraseCard.tsx
```

2. **The card is the Background token, not the white of Surface:**

```sh
sed -i '' "s/^  card: { backgroundColor: colors.surface, borderRadius: radius.card, padding: spacing.xl, alignItems: 'center', gap: spacing.sm },$/  card: { backgroundColor: colors.background, borderRadius: radius.card, padding: spacing.xl, alignItems: 'center', gap: spacing.sm },/" src/$P
st $P; run 2; put_back
```

3. **The card writes a colour itself (the white of its face):**

```sh
sed -i '' "s/^  card: { backgroundColor: colors.surface, borderRadius: radius.card, padding: spacing.xl, alignItems: 'center', gap: spacing.sm },$/  card: { backgroundColor: '#FFFFFF', borderRadius: radius.card, padding: spacing.xl, alignItems: 'center', gap: spacing.sm },/" src/$P
st $P; run 3; put_back
```

4. **The card has round ends (radius.pill) in place of the corners of a card:**

```sh
sed -i '' "s/^  card: { backgroundColor: colors.surface, borderRadius: radius.card, padding: spacing.xl, alignItems: 'center', gap: spacing.sm },$/  card: { backgroundColor: colors.surface, borderRadius: radius.pill, padding: spacing.xl, alignItems: 'center', gap: spacing.sm },/" src/$P
st $P; run 4; put_back
```

5. **The space between the texts is off the steps (10):**

```sh
sed -i '' "s/^  card: { backgroundColor: colors.surface, borderRadius: radius.card, padding: spacing.xl, alignItems: 'center', gap: spacing.sm },$/  card: { backgroundColor: colors.surface, borderRadius: radius.card, padding: spacing.xl, alignItems: 'center', gap: 10 },/" src/$P
st $P; run 5; put_back
```

6. **The phrase is in Secondary Text:**

```sh
sed -i '' "s/^  phrase: { fontFamily: typography.family.en.semibold, fontWeight: typography.weight.semibold, fontSize: typography.size.phrase, color: colors.text, textAlign: 'center' },$/  phrase: { fontFamily: typography.family.en.semibold, fontWeight: typography.weight.semibold, fontSize: typography.size.phrase, color: colors.secondaryText, textAlign: 'center' },/" src/$P
st $P; run 6; put_back
```

7. **The translation is in the text colour:**

```sh
sed -i '' "s/^  translation: { fontFamily: typography.family.ja.regular, fontWeight: typography.weight.regular, fontSize: typography.size.body, color: colors.secondaryText },$/  translation: { fontFamily: typography.family.ja.regular, fontWeight: typography.weight.regular, fontSize: typography.size.body, color: colors.text },/" src/$P
st $P; run 7; put_back
```

8. **The phrase is capped at MAX_FONT_SCALE (1.4):**

```sh
sed -i '' "s/^      <Text testID={part('phrase')} style={\[texts.phrase, phraseStyle\]}>$/      <Text testID={part('phrase')} maxFontSizeMultiplier={1.4} style={[texts.phrase, phraseStyle]}>/" src/$P
st $P; run 8; put_back
```

`st` must print 1 and 1 in every step. Each run has 1066 tests. The runs must report:

- step 2, 3 failed and 1063 passed: `FAIL src/design-system/components/PhraseCard.test.tsx` "the card is the white of the Surface token … (spec 195)" and "the label in the caption size of Secondary Text, … (spec 195)"; `FAIL src/Practice.test.tsx` "the pattern card comes first";
- step 3, 2 failed and 1064 passed: `FAIL src/design-system/components/PhraseCard.test.tsx` "PhraseCard.tsx writes no colour, font, size of type or spacing itself … (spec 195)"; `FAIL src/design-system/tokens/colors.test.ts` "no file of src writes the colour of a token itself, in any position: only colors.ts has them (spec 188; spec 191)";
- step 4, 2 failed and 1064 passed: `FAIL src/design-system/components/PhraseCard.test.tsx` "the card is the white of the Surface token … (spec 195)" and "PhraseCard.tsx writes no colour, font, size of type or spacing itself … (spec 195)";
- step 5, 2 failed and 1064 passed: `FAIL src/design-system/components/PhraseCard.test.tsx` "the card is the white of the Surface token … (spec 195)" and "PhraseCard.tsx writes no colour, font, size of type or spacing itself … (spec 195)";
- step 6, 1 failed and 1065 passed: `FAIL src/design-system/components/PhraseCard.test.tsx` "the label in the caption size of Secondary Text, … (spec 195)";
- step 7, 3 failed and 1063 passed: `FAIL src/design-system/components/PhraseCard.test.tsx` "the label in the caption size of Secondary Text, … (spec 195)"; `FAIL src/Practice.test.tsx` "the pattern card comes first" and "every text of pattern practice has a palette colour and the typeface";
- step 8, 2 failed and 1064 passed: `FAIL src/design-system/components/PhraseCard.test.tsx` "VoiceOver reads the label, the phrase and the translation one after the other; … (spec 195)"; `FAIL src/Practice.test.tsx` "without an amount for today the pill 残り stops at MAX_FONT_SCALE too; the pattern card and its heading do not (spec 139)".

9. Remove the copy and check that nothing is left changed:

```sh
git diff origin/main...HEAD -- src | git patch-id --stable | tee -a .koba/evidence/195/ac4.txt
command rm .bak/s195/design-system/components/*.orig && rmdir .bak/s195/design-system/components .bak/s195/design-system .bak/s195 .bak
git status --short -- . ':!.koba'
```

The patch id must be the id of AC-1, and `git status` must print nothing. `.bak/` is never committed.

## Seen when this spec was written

On `proto/195` (on `82d4745`, `proto/194` on `7471fdc`): `npx tsc --noEmit`, `npm run -s lint` and `npx jest` passed, with 1061 tests before the change and 1066 with it. With only `PhraseCard.tsx` and the pattern card of `Practice.tsx` changed and no test changed, 1 test failed (the corners of `radiusAndLines.test.ts`). The breaks of steps 2 to 8 gave the counts written under step 8, with the `FAIL` lines as listed, and the patch id after them was the id of AC-1. `git apply --check` of the patch succeeded on `82d4745`. The app was not run on a device or simulator.

## Decisions for a human

- **Where the Phrase Card is used** (assistant's choice): the pattern card is the one card of the app with an English phrase over its Japanese translation and nothing else in it, so it takes the Phrase Card. It has **no label**: the heading 「この型を1回、声に出そう」 over it is the heading of the screen (24), not a small label, and no words were added. The label is in the component and its tests, unused in the app. Should the pattern card carry a label (for example 「今日の型」), or the heading move into the card as its label?
- **The pattern keeps its look** (assistant's choice, from spec 190 and decision 003): 32, Noto Sans JP semibold and the teal `palette.pattern` (#245F73, not a token) through `phraseStyle`, in place of the card's phrase (30, Inter, the text colour). The pattern card therefore does not change. Should the pattern take the phrase of the card (30 and Inter; the teal kept or the text colour)? That is a visible change, and one more of the English phrase sizes spec 190 left to the owner (the 36 phrases are not touched here).
- **The phrase size of the card is 30** (`typography.size.phrase`, the top of #769's 24 to 30), the size spec 190 made for the English phrase of a card. No place uses it yet with the card.
- **Centred, no shadow, no border** (#769 leaves the shadow to the implementation): the card is flat as everything only shown is (spec 093); the texts stand in the middle, as the pattern card had them. Should the Phrase Card have a shadow, or the texts stand on the left?
- **Sizes and spaces** (#769 leaves them to the implementation): 24 inside (`spacing.xl`) and 8 between the texts (`spacing.sm`), the values the pattern card already had; corners `radius.card` (16, the owner's decision). The label at the caption size (12) and the translation at the body size (15), both in Secondary Text.
- **Not capped, not one element** (assistant's choice): the texts wrap at large text sizes (spec 139) and VoiceOver reads them one by one, as the pattern card did. No language is set on the English for VoiceOver (it was not before).
- **Not here** (see the list): the answer card, the talk cards, the cards of 出だしチャレンジ, 続きを言う and 場面で言う, the example of today's card, the hint もとの文 and the phrase lists keep their look; they differ from #769's Phrase Card in what they hold. Some of them (the cards of 続きを言う and 場面で言う, the example of today's card) could take it in a later spec once the owner decides.
- **The design system document and decision 012** still list the sizes of components as pending; another change does the docs.
- **#769 stays open** (Refs #769, the owner's decision 5): it is not in `issues`.
