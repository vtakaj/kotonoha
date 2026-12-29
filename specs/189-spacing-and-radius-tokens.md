---
id: 189
title: The spacing and radius tokens of the design system — src/design-system/tokens/spacing.ts (4, 8, 12, 16, 24, 32) and radius.ts (card and button 16, pill fully round); RADIUS, PILL and the side of a screen draw from them, and no file of src writes the number of a corner but radius.ts
status: done                      # draft / approved / done (only a human can set approved)
work_item: work-items/189-spacing-and-radius-tokens.md
irreversible: []
issues: []
human_check: []
---

## Purpose

The owner's design system for the app (#769, Hitokotome Design System v1.0; the owner chose A, C, C) lays out `src/design-system/tokens/{colors,typography,spacing,radius}.ts` and asks that components take spacing and corners from the tokens, but leaves the values of spacing and radius to the implementation specs. With this spec the spacing and radius tokens live in code, with values that keep today's look, and the shared constants of corners (`RADIUS`, `PILL`) and of the side of a screen (`SCREEN_SIDE`) take their values from them. Nothing on a screen moves. This is the second spec of #769, after the colours (spec 188).

Refs #769.

## Before this spec

The patch was made on `proto/189`, a branch on `30fea3f` (`origin/main` at `ec62662`, release 0.27.0, with the patch of spec 188 applied). It is applied on `origin/main` once spec 188 is merged. Before applying it, check, from the root of the repository:

```sh
git fetch origin
test -e src/design-system/tokens/colors.ts; echo $?
test -e src/design-system/tokens/radius.ts; echo $?
grep -c '^export const RADIUS = 16;$' src/theme.ts
grep -c '^const SCREEN_SIDE = 24;$' src/App.tsx
git grep -l 'spec 189' -- src | wc -l
git apply --check work-items/189-spacing-and-radius-tokens.patch
```

The first `test -e` must print `0` (spec 188 is merged: the colour tokens are there), the second `1` (not applied yet), the two `grep -c` `1` and `1`, `git grep … | wc -l` `0`, and `git apply --check` must succeed. If spec 188 is not merged, do not apply this patch. If `git apply --check` fails, do not change the patch by hand and do not apply it with `--3way` or `--reject`: stop, write a record that names the hunks that failed (the output of `git apply --check -v work-items/189-spacing-and-radius-tokens.patch`), and leave the patch to be made again on the new `origin/main`. The id of AC-1 and the counts of AC-3, AC-4 and AC-5 are then written again from the new patch.

## Scope

- In scope: a new `src/design-system/tokens/spacing.ts` and a new `src/design-system/tokens/radius.ts` (values only), with their test `src/design-system/tokens/spacingAndRadius.test.ts`; `src/theme.ts` (`RADIUS` and `PILL` take the radius tokens); `src/App.tsx` (`SCREEN_SIDE` takes `spacing.xl`, and the import)
- Out of scope: every other file. No style of a component changes: every corner keeps reading `RADIUS` or `PILL`, and every padding, margin and gap keeps its number (moving them onto the scale is the components spec). Not touched: colours, type and fonts, the sizes that are neither spacing nor corners (`HERO_HEIGHT`, `SCENE_CARD_HEIGHT`, `OUTLINE_BUTTON_HEIGHT`, `ENTRY_HEIGHT`, `WEEK_CIRCLE`, the 44 and 48 of touch targets of specs 093 and 136), the components of #769, the home layout, photos, `TAPPABLE`, `src/storage/`, `e2e/`, `docs/`, `design/`, `store-listing/`. No new dependency, no migration

## The change

The change is exactly what `work-items/189-spacing-and-radius-tokens.patch` makes: apply it with `git apply work-items/189-spacing-and-radius-tokens.patch` and change nothing else.

1. **`src/design-system/tokens/spacing.ts`** exports `spacing` = `{ xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 }` and the type `SpacingToken`. Why these: steps of 4, and the six spacings the screens write most today (padding, margin and gap in the sources of `src`: 8 and 16 written 34 times each, 12 32 times, 24 16 times, 4 12 times, 32 5 times), so a screen that takes them later keeps its look. Today the sources also write 2 (16 times), 10 (16), 14 (12), 6 (8), 18 (4), 20 (6), 5 (2) and single 40, 44, 60 and 80; they stay as they are (count: `grep -rhoE '\b(padding|margin)(Horizontal|Vertical|Top|Bottom|Left|Right)?: *[0-9]+|\bgap: *[0-9]+' src --exclude='*.test.*' | sed -E 's/.*: *//' | sort -n | uniq -c`).
2. **`src/design-system/tokens/radius.ts`** exports `radius` = `{ card: 16, pill: 999, button: 16 }` and the type `RadiusToken`. Why these: they keep decision 011, item 8 and spec 127 (one radius of 16 for every box; fully round ends for everything else, 999 being above half of the tallest round thing, the 96-point disc of 場面で言う, so React Native cuts it to a half circle). #769 draws its Primary and Secondary buttons with "large rounded" corners; the buttons of the app (`Button` in `src/ui.tsx`, `borderRadius: PILL`) are already fully round, the largest rounding there is, so the assistant first gave `button` the pill; the owner chose corners of 16 instead (2026-12-28), so `button` is 16. `button` is taken by no style yet; the components spec gives it to the Button of #769.
3. **`RADIUS` and `PILL`** in `src/theme.ts` become `radius.card` and `radius.pill` (still 16 and 999). Every corner of the app already reads one of them (spec 127), so every corner now comes from the tokens.
4. **`SCREEN_SIDE`** in `src/App.tsx` (the side padding of a screen, spec 144) becomes `spacing.xl` (still 24). It is the one shared constant of `src` that is clearly a spacing; the other shared sizes (list in Scope) are heights and sizes of things, not spacings, and stay.
5. **No file of src writes the number of a corner but `radius.ts`.** The new test reads every source file of `src` (no tests, no test helpers, the folders under `src` too) for a key or constant whose name holds `radius` set to a number (`borderRadius: 16`, `RADIUS = 16`) and for the number 999 anywhere. The one exception is the key of the calendar (`swatch` in `src/App.tsx`, `borderRadius: 3`, a 12-point sample of a cell, the same exception as spec 127). Spec 127's test ("every corner in the source is RADIUS or PILL, …") already refuses a number in a style; this test adds that `RADIUS` and `PILL` themselves are not numbers again and that no other file holds the values.

New tests (4), all in `src/design-system/tokens/spacingAndRadius.test.ts`, group "the spacing and radius tokens of the design system (spec 189)":

- "the spacing scale is 4, 8, 12, 16, 24 and 32 (spec 189)"
- "the radius tokens: 16 for a card and a button, fully round for a pill (spec 189)"
- "RADIUS, PILL and the side of a screen draw from the tokens (spec 189)"
- "no file of src writes the number of a corner itself: only radius.ts has them, the key of the calendar aside (spec 189)"

### Changed existing tests

None. No existing test is renamed or changed; spec 127's tests in `src/radiusAndLines.test.ts` pass as they are (RADIUS is still 16, PILL still 999).

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/189-spacing-and-radius-tokens.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src` piped to `git patch-id --stable` prints the same id as `git patch-id --stable < work-items/189-spacing-and-radius-tokens.patch` (`d12fa40c684d3a4629d5e442bb17f6630af54dcd` when this spec was written, with `button` at 16 as the owner asked on the PR of this spec) |
| AC-2 | The new tests pass | The commands of "The tests (AC-2)": `ac2.txt` counts `4 passed` and no `failed` |
| AC-3 | Only the files in Scope change, and no existing test changes | `git diff --name-only origin/main...HEAD` prints only `src/design-system/tokens/spacing.ts`, `src/design-system/tokens/radius.ts`, `src/design-system/tokens/spacingAndRadius.test.ts`, `src/theme.ts`, `src/App.tsx`, `specs/189-spacing-and-radius-tokens.md`, `work-items/189-spacing-and-radius-tokens.md`, `work-items/189-spacing-and-radius-tokens.patch` and files under `.koba/evidence/189/`. `git diff origin/main...HEAD -- ':(glob)src/**/*.test.ts*' \| grep -cE '^-\s*(test\|it\|describe)\('` prints `0` and the same with `^\+` prints `5` (the 4 new tests and their group). For each file, `git diff origin/main...HEAD -- <file> \| grep -E '^-' \| grep -vc '^---'` prints `3` for `src/theme.ts` and `1` for `src/App.tsx`, and `git diff origin/main...HEAD -- <file> \| grep -E '^\+' \| grep -vc '^+++'` prints `4` for `src/theme.ts` and `2` for `src/App.tsx` |
| AC-4 | The tests catch `RADIUS` written as a number again, a card radius of another value, pills that are no longer round, a screen that writes the number of a corner, `SCREEN_SIDE` written as a number again, and a spacing step of another value | The steps of "Breaking the app (AC-4)" |
| AC-5 | The checks pass, and the tests are 4 more | `.koba/verify.sh` passes, and its `Tests:` line counts 4 tests more than the `Tests:` line of `.koba/evidence/189/baseline.txt`, the summary `koba-run` keeps of its run on the branch before the change (do not write that file by hand) (1040 against 1036 when this spec was written: 4 added, none removed, none renamed or changed) |

## The tests (AC-2)

```sh
mkdir -p .koba/evidence/189
E=.koba/evidence/189
npx jest src/design-system/tokens/spacingAndRadius.test.ts -t "the spacing and radius tokens of the design system" > $E/ac2-full.txt 2>&1
grep -e '● ' -e 'Tests:' $E/ac2-full.txt | grep -v '● Console' > $E/ac2.txt
command rm $E/ac2-full.txt
```

## Breaking the app (AC-4)

Run the steps after the change is committed on the branch, in zsh on macOS (the `sed -i ''` lines are for its BSD sed, and `${=F}` splits the list in zsh), from the root of the repository. Each break changes one line and is for the run only. Each run is the whole suite (about 40 s on a Mac). Jest names each failed test twice (once as it fails and once in the summary at the end); the counts below are those of the `Tests:` line. A line `● Console` in the output is a message a test printed, not a failure; `run` leaves it out.

1. Keep a copy of the files the steps change (temporary), and set the helpers:

```sh
mkdir -p .bak/s189/design-system/tokens .koba/evidence/189
: > .koba/evidence/189/ac4.txt
F="theme.ts design-system/tokens/radius.ts design-system/tokens/spacing.ts HomeHero.tsx App.tsx"
for f in ${=F}; do command cp -f "src/$f" ".bak/s189/$f.orig"; done
put_back() { for f in ${=F}; do command cp -f ".bak/s189/$f.orig" "src/$f"; done; }
run() { echo "== $1" >> .koba/evidence/189/ac4.txt; npx jest 2>&1 | grep -e '  ● ' -e 'Tests:' | grep -v '● Console' | tee -a .koba/evidence/189/ac4.txt; }
st() { git diff --no-index --numstat ".bak/s189/$1.orig" "src/$1" | cut -f1,2 | tee -a .koba/evidence/189/ac4.txt; }
```

2. **`RADIUS` is written as a number again (the same 16):**

```sh
sed -i '' "s/^export const RADIUS = radius.card;$/export const RADIUS = 16;/" src/theme.ts
st theme.ts; run 2; put_back
```

3. **The card radius takes another value (12):**

```sh
sed -i '' "s/^  card: 16,$/  card: 12,/" src/design-system/tokens/radius.ts
st design-system/tokens/radius.ts; run 3; put_back
```

4. **Pills are no longer round (the pill token 16):**

```sh
sed -i '' "s/^  pill: 999,$/  pill: 16,/" src/design-system/tokens/radius.ts
st design-system/tokens/radius.ts; run 4; put_back
```

5. **A screen writes the number of a corner itself (the hero of home, 16):**

```sh
sed -i '' "s/^    borderRadius: RADIUS,$/    borderRadius: 16,/" src/HomeHero.tsx
st HomeHero.tsx; run 5; put_back
```

6. **`SCREEN_SIDE` is written as a number again (the same 24):**

```sh
sed -i '' "s/^const SCREEN_SIDE = spacing.xl;$/const SCREEN_SIDE = 24;/" src/App.tsx
st App.tsx; run 6; put_back
```

7. **A spacing step takes another value (`xl` 20):**

```sh
sed -i '' "s/^  xl: 24,$/  xl: 20,/" src/design-system/tokens/spacing.ts
st design-system/tokens/spacing.ts; run 7; put_back
```

`st` must print 1 and 1 in every step. Each run has 1040 tests. The runs must report:

- step 2, 1 failed and 1039 passed: "no file of src writes the number of a corner itself: only radius.ts has them, the key of the calendar aside (spec 189)";
- step 3, 2 failed and 1038 passed: "the radius tokens: 16 for a card and a button, fully round for a pill (spec 189)" and "RADIUS is 16 and PILL is fully round (spec 127)";
- step 4, 33 failed and 1007 passed: 22 in `src/App.test.tsx`, 6 in `src/Practice.test.tsx`, and 1 each in `src/design-system/tokens/spacingAndRadius.test.ts` ("the radius tokens: …"), `src/radiusAndLines.test.ts` ("RADIUS is 16 and PILL is fully round (spec 127)"), `src/Challenge.test.tsx`, `src/ContinueIt.test.tsx` and `src/SceneSay.test.tsx` (the look tests that expect `borderRadius: PILL` on a button or pill);
- step 5, 2 failed and 1038 passed: "no file of src writes the number of a corner itself: … (spec 189)" and "every corner in the source is RADIUS or PILL, the key of the calendar aside (spec 127)";
- step 6, 1 failed and 1039 passed: "RADIUS, PILL and the side of a screen draw from the tokens (spec 189)";
- step 7, 2 failed and 1038 passed: "the spacing scale is 4, 8, 12, 16, 24 and 32 (spec 189)" and "on 型をえらぶ, the row of the chips runs to the screen edges: its margin takes back the side padding of the screen, and its content is padded by as much (spec 144)".

8. Remove the copy and check that nothing is left changed:

```sh
git diff origin/main...HEAD -- src | git patch-id --stable | tee -a .koba/evidence/189/ac4.txt
command rm .bak/s189/*.orig .bak/s189/design-system/tokens/*.orig && rmdir .bak/s189/design-system/tokens .bak/s189/design-system .bak/s189 .bak
git status --short -- . ':!.koba'
```

The patch id must be the id of AC-1, and `git status` must print nothing. `.bak/` is never committed.

## Seen when this spec was written

On `proto/189` (on `30fea3f`, main with spec 188): `npm run verify` passed with 1036 tests before the change and 1040 with it. The breaks of steps 2 to 7 gave the counts written under step 7. The four new tests take 2 ms or less each on a Mac (the scan of `src` included).

## Decisions for a human

- **The scale is six steps, 4 to 32** (assistant's choice). The screens also write 2, 6, 10, 14, 18 and 20 (about 60 places). Should the components spec move them onto the scale (a small change of look on many screens), or should the scale get more steps (for example 2 and 20)?
- **Buttons have corners of 16** (`radius.button` = 16). The owner decided this on the PR of this spec (2026-12-28): not a pill. Before that the assistant had chosen the pill. #769 says only "large rounded" for its buttons. The app's buttons have been pills since decision 011; a fixed radius (for example 16, the radius of a card) would square them off. Which does the owner want for the Button of #769?
- **The token names** (`xs` … `xxl`; `card`, `pill`, `button`) are assistant's choices; #769 gives no names. Are they the names the components spec should use?
- **Only the shared constants move to the tokens.** Every padding, margin and gap of a component keeps its number, so #769's rule that components take spacing from the tokens is not yet kept; no test asks for it. Moving them, and a test like the one of corners for spacing, belong to the components spec.
- **`issues: []`**: #769 is a larger redesign and stays open (Refs #769).
