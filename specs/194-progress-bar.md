---
id: 194
title: The Progress of the design system — src/design-system/components/ProgressBar.tsx, drawn from the tokens only, a label and a count over a thin bar with the light green track (colors.primaryLight) and the deep green fill (colors.primary), held between 0 and 1, and the count at the top of a ladder of practice taken from it
status: approved                  # draft / approved / done (only a human can set approved)
work_item: work-items/194-progress-bar.md
irreversible: []
issues: []
human_check:
  - "The look of the top of a ladder of practice on an iPhone (375 x 812), from 練習を始める on today's card and from もう少し練習する: in place of the white pill 「1 / 4」, the count in the semibold over a thin bar (6 high, light green track #E5EFE8, deep green fill #245B43), across the row up to やめる; the fill grows as the sentences go (a quarter at 1 / 4, full at 4 / 4) and keeps its place on the swaps and the steps of 続きを言う and 場面で言う"
  - "VoiceOver on that count: it still reads 「4問中1問目」, now as a progress bar with its value (Decisions for a human)"
---

## Purpose

The owner's design system for the app (#769, Hitokotome Design System v1.0) defines a Progress: the label 「今日の練習」, a count like 「6 / 10問」 and a thin progress bar with a light green track and a deep green fill. Its implementation layout puts it in `src/design-system/components/ProgressBar.tsx`, taking colour and spacing from the tokens, and leaves the sizes to the implementation. The owner decided on #769 (comment of 2026-12-28 13:11 UTC, on spec 189's open points) that spacing snaps to the steps (4, 8, 12, 16, 24, 32) without new steps, that the token names stay, and that the spacing inside each component moves to the tokens in that component's spec. With this spec the app has the Progress of the design system, drawn from the tokens only, and the one count of the app that counts sentences toward a total, the count at the top of a ladder of practice (spec 161), takes it. This is the sixth spec of #769, after the colours (188), spacing and radius (189), type (190), Secondary Text (191) and the Button (192).

Refs #769.

## Before this spec

The patch was made on `proto/194`, a branch on `origin/main` at `7471fdc` (with specs 188 to 193 merged). Before applying it, check, from the root of the repository:

```sh
git fetch origin
grep -c "^  primaryLight: '#E5EFE8',$" src/design-system/tokens/colors.ts
grep -c "^  button: 16,$" src/design-system/tokens/radius.ts
test -e src/design-system/components/Button.tsx; echo $?
test -e src/design-system/components/ProgressBar.tsx; echo $?
git grep -l 'spec 194' -- src | wc -l
git apply --check work-items/194-progress-bar.patch
```

The first `grep -c` must print `1` (spec 188 is merged with the light green token), the second `1` (spec 189 is merged with `radius.button` at 16), the first `test -e` `0` (spec 192 is merged), the second `test -e` `1`, `git grep … | wc -l` `0`, and `git apply --check` must succeed. If `git apply --check` fails, do not change the patch by hand and do not apply it with `--3way` or `--reject`: stop, write a record that names the hunks that failed (the output of `git apply --check -v work-items/194-progress-bar.patch`), and leave the patch to be made again on the new `origin/main`. The id of AC-1, the counts of AC-3, AC-4 and AC-5 and the lists of changed tests are then written again from the new patch.

## Scope

- In scope: the new `src/design-system/components/ProgressBar.tsx` and `ProgressBar.test.tsx`; the count at the top of a ladder in `src/Practice.tsx` (its JSX, one style and two imports); the tests listed below
- Out of scope: every other file. Not changed: what is "not here" (below), the pill 残り N, the timer bars, the switches, the Button, the chips and cards, `TAPPABLE`, `PILL` and `RADIUS`, the tokens (no new token, no new spacing step), fonts, the labels and accessibility labels, `MAX_FONT_SCALE`, the behaviour of practice and of the count (spec 161), the test IDs, `app.json`, `src/storage/`, `e2e/`, `docs/`, `design/`, `store-listing/`. No new dependency, no migration

## The change

The change is exactly what `work-items/194-progress-bar.patch` makes: apply it with `git apply work-items/194-progress-bar.patch` and change nothing else.

1. **`src/design-system/components/ProgressBar.tsx`** holds `ProgressBar` with the props `label` (optional), `current`, `total`, `unit` (optional, after the total: 「問」 in 「6 / 10問」), `accessibilityLabel`, `testID` and `style`, and the constant `TRACK_HEIGHT` (6). It imports `colors`, `typography`, `spacing` and `radius` and nothing of `theme.ts`: no hex, no palette, no `PILL`, no `RADIUS`.
2. **The bar**: the track `colors.primaryLight` (#E5EFE8, the token #769 calls 淡いグリーン), the fill `colors.primary` (#245B43), both 6 high with the round ends of `radius.pill`; the track cuts the fill (`overflow: hidden`). #769's light green track has a token of its own, so no token is added.
3. **The fill** is `current / total` as a width in per cent, held between 0 and 1: a count past the total fills the bar, a count under 0 or a total of 0 leaves it empty.
4. **The texts**: the label at `typography.size.caption` (12) in the regular in `colors.secondaryText`; the count `current / total` and the unit at `typography.size.body` (15) in the semibold in `colors.text`. The label on the left and the count on the right of one row; without a label, only the count. Both stop at `MAX_FONT_SCALE` (spec 139).
5. **Spaces, on the steps**: `spacing.sm` (8) between the row and the bar and between the label and the count.
6. **Accessibility**: the whole is one element with `accessibilityRole="progressbar"` and `accessibilityValue` `{ min: 0, max: total, now }`, `now` the count held between 0 and the total; it is read by `accessibilityLabel`, or by the label when none is given.
7. **The count at the top of a ladder takes it.** In `Practice.tsx`, with `countSentences` (a ladder: 練習を始める on today's card, the notice, もう少し練習する; spec 161), the white pill with 「N / T」 becomes `<ProgressBar testID="sentence-count" current={sentenceNo} total={phrases.length} accessibilityLabel={`${phrases.length}問中${sentenceNo}問目`} />` with no label and no unit, across the row up to やめる (`flex: 1`, `spacing.lg` before やめる). The words 「N / T」, the accessibility label, the test ID and when N moves (spec 161) do not change.

### Every visible change

- At the top of a ladder of practice: the white pill with 「N / T」 in the regular goes; 「N / T」 stands in the semibold on the left, over a thin bar across the row up to やめる, filled to N / T (a quarter at 1 / 4).
- VoiceOver reads the count as a progress bar with its value, with the same label 「T問中N問目」.

### Not here

Not #769's Progress, or not clearly; they keep their look:

- The pill 「残り N」 at the top of every other practice (`remaining-pill`): a count down with no total.
- The timer bars of practice (`say-time`, `time-left`, `cardTrack`): they have the role progressbar but show time left before the answer, not progress through a set; they are 24 high in the accent and gold.
- 「N / M ステップ」 on the scene cards of home and 「N / M ステップを練習しました」 on the scene screen (spec 177): words only, no bar, and the progress of a scene, not of today's practice.
- The card of 今日の練習 on home (今日のN問, 約N分, 今週は N日; spec 179): it shows today's amount, not a count done of it. Showing 「6 / 10問」 there would be a new feature.
- The switches of the settings and the sets (`notice-switch-track`, `set-switch-track-*`), the circles of この7日間, the cells and key of the calendar, the gold mark of a milestone.

### New tests (5)

All in `src/design-system/components/ProgressBar.test.tsx`, group "the Progress of the design system (spec 194)":

- "the track is the light green and the fill the deep green of the colour tokens; the bar is thin, with round ends (spec 194)"
- "the fill follows current / total and is held between 0 and 1; the value read out follows it (spec 194)"
- "the label and the count: 「今日の練習」 in the caption size of Secondary Text, 「6 / 10問」 in the body size, semibold, in the text colour; a progressbar read by its label (spec 194)"
- "ProgressBar.tsx writes no colour, font, size of type or spacing itself and does not read the palette: it draws from the tokens (spec 194)"
- "the count at the top of a ladder of practice is the Progress, and nothing else draws one (spec 194)"

### Renamed and changed existing tests (1)

| File | Old name | New name | What changed |
|---|---|---|---|
| `src/radiusAndLines.test.ts` | every corner in the source is RADIUS or PILL, or the radius of a button, the key of the calendar aside (spec 127; spec 192) | every corner in the source is RADIUS or PILL (or radius.pill, the token PILL is), or the radius of a button, the key of the calendar aside (spec 127; spec 192; spec 194) | `radius.pill` is accepted as a corner |

### Changed existing tests, not renamed (2)

The helper `expectCount` of the group "the count of the sentences at the top (spec 161)" in `src/Practice.test.tsx` also checks that the count is a progressbar with the value `{ min: 0, max: T, now: N }` and a fill of N / T. It is used by:

- `src/Practice.test.tsx`: "countSentences: the top shows N / T in place of 残り; T counts the sentences, N the one in front; the swaps, the steps after them and a sentence that comes back keep N (spec 161)"; "without countSentences the top shows 残り, and with no sentence it shows no count (spec 161)"

No other test changed: the tests of the look of practice, of the caps (spec 139) and of the frame (spec 140) pass on the new count as they are.

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/194-progress-bar.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src` piped to `git patch-id --stable` prints the same id as `git patch-id --stable < work-items/194-progress-bar.patch` (`d145fd7e2562728f3ac775eddeb758ccd3ac9684` when this spec was written, from `git diff 7471fdc HEAD -- src` on `proto/194`) |
| AC-2 | The new tests pass | The commands of "The tests (AC-2)": `ac2.txt` counts `5 passed` and no `failed` |
| AC-3 | Only the files in Scope change, and the existing tests change only as listed | `git diff --name-only origin/main...HEAD` prints only the files of Scope, `specs/194-progress-bar.md`, `work-items/194-progress-bar.md`, `work-items/194-progress-bar.patch` and files under `.koba/evidence/194/`. `git diff origin/main...HEAD -- ':(glob)src/**/*.test.ts*' \| grep -cE '^-\s*(test\|it\|describe)\('` prints `1` (the old name of the renamed test) and the same with `^\+` prints `7` (the 5 new tests, their group and the 1 new name). For each file, `git diff origin/main...HEAD -- <file> \| grep -E '^-' \| grep -vc '^---'` prints `3` for `src/Practice.tsx`, `2` for `src/radiusAndLines.test.ts`, and `0` for `src/Practice.test.tsx` and the two new files |
| AC-4 | The tests catch a track off the light green, a colour written in the Progress, a fill not held at 1, a space off the steps, the count in another colour, a thick bar, and a count that is not a progressbar | The steps of "Breaking the app (AC-4)" |
| AC-5 | The checks pass, and the tests are 5 more | `.koba/verify.sh` passes, and its `Tests:` line counts 5 tests more than the `Tests:` line of `.koba/evidence/194/baseline.txt`, the summary `koba-run` keeps of its run on the branch before the change (do not write that file by hand) (1061 against 1056 when this spec was written: 5 added, none removed, 1 renamed and 2 changed as listed above) |

## The tests (AC-2)

```sh
mkdir -p .koba/evidence/194
E=.koba/evidence/194
npx jest src/design-system/components/ProgressBar.test.tsx -t "the Progress of the design system" > $E/ac2-full.txt 2>&1
grep -e '● ' -e 'Tests:' $E/ac2-full.txt | grep -v '● Console' > $E/ac2.txt
command rm $E/ac2-full.txt
```

## Breaking the app (AC-4)

Run the steps after the change is committed on the branch, in zsh on macOS (the `sed -i ''` lines are for its BSD sed, and `${=F}` splits the list in zsh), from the root of the repository. Each break changes one line and is for the run only; each run is the whole suite (about 40 s on a Mac). Jest names each failed test and each failed file twice (once as it fails and once in the summary at the end); `run` keeps the `FAIL <file>` lines with the names, and the counts below are those of the `Tests:` line. A line `● Console` is a message a test printed, not a failure; `run` leaves it out.

1. Keep a copy of the file the steps change (temporary), and set the helpers:

```sh
mkdir -p .bak/s194/design-system/components .koba/evidence/194
: > .koba/evidence/194/ac4.txt
F="design-system/components/ProgressBar.tsx"
for f in ${=F}; do command cp -f "src/$f" ".bak/s194/$f.orig"; done
put_back() { for f in ${=F}; do command cp -f ".bak/s194/$f.orig" "src/$f"; done; }
run() { echo "== $1" >> .koba/evidence/194/ac4.txt; npx jest "${@:2}" 2>&1 | grep -e '^FAIL' -e '  ● ' -e 'Tests:' | grep -v '● Console' | tee -a .koba/evidence/194/ac4.txt; }
st() { git diff --no-index --numstat ".bak/s194/$1.orig" "src/$1" | cut -f1,2 | tee -a .koba/evidence/194/ac4.txt; }
P=design-system/components/ProgressBar.tsx
```

2. **The track is the Border token, not the light green:**

```sh
sed -i '' "s/^  track: { height: TRACK_HEIGHT, borderRadius: radius.pill, backgroundColor: colors.primaryLight, overflow: 'hidden' },$/  track: { height: TRACK_HEIGHT, borderRadius: radius.pill, backgroundColor: colors.border, overflow: 'hidden' },/" src/$P
st $P; run 2; put_back
```

3. **The Progress writes a colour itself (the deep green of the fill):**

```sh
sed -i '' "s/^  fill: { height: TRACK_HEIGHT, borderRadius: radius.pill, backgroundColor: colors.primary },$/  fill: { height: TRACK_HEIGHT, borderRadius: radius.pill, backgroundColor: '#245B43' },/" src/$P
st $P; run 3; put_back
```

4. **The fill is not held at 1:**

```sh
sed -i '' "s/^  return Math.min(1, current \/ total);$/  return current \/ total;/" src/$P
st $P; run 4; put_back
```

5. **The space under the count is off the steps (10):**

```sh
sed -i '' "s/^  box: { gap: spacing.sm },$/  box: { gap: 10 },/" src/$P
st $P; run 5; put_back
```

6. **The count is in Secondary Text:**

```sh
sed -i '' "s/^  count: { fontFamily: typography.family.ja.semibold, fontWeight: typography.weight.semibold, fontSize: typography.size.body, color: colors.text },$/  count: { fontFamily: typography.family.ja.semibold, fontWeight: typography.weight.semibold, fontSize: typography.size.body, color: colors.secondaryText },/" src/$P
st $P; run 6; put_back
```

7. **The bar is thick (24, the timer bars of practice):**

```sh
sed -i '' "s/^export const TRACK_HEIGHT = 6;$/export const TRACK_HEIGHT = 24;/" src/$P
st $P; run 7; put_back
```

8. **The count is not a progressbar:**

```sh
sed -i '' 's/^      accessibilityRole="progressbar"$/      accessibilityRole="text"/' src/$P
st $P; run 8; put_back
```

`st` must print 1 and 1 in every step. Each run has 1061 tests. The runs must report:

- step 2, 1 failed and 1060 passed: `FAIL src/design-system/components/ProgressBar.test.tsx` "the track is the light green and the fill the deep green of the colour tokens; … (spec 194)";
- step 3, 2 failed and 1059 passed: `FAIL src/design-system/components/ProgressBar.test.tsx` "ProgressBar.tsx writes no colour, font, size of type or spacing itself … (spec 194)"; `FAIL src/design-system/tokens/colors.test.ts` "no file of src writes the colour of a token itself, in any position: only colors.ts has them (spec 188; spec 191)";
- step 4, 1 failed and 1060 passed: `FAIL src/design-system/components/ProgressBar.test.tsx` "the fill follows current / total and is held between 0 and 1; … (spec 194)";
- step 5, 2 failed and 1059 passed: `FAIL src/design-system/components/ProgressBar.test.tsx` "the label and the count: … (spec 194)" and "ProgressBar.tsx writes no colour, font, size of type or spacing itself … (spec 194)";
- step 6, 1 failed and 1060 passed: `FAIL src/design-system/components/ProgressBar.test.tsx` "the label and the count: … (spec 194)";
- step 7, 1 failed and 1060 passed: `FAIL src/design-system/components/ProgressBar.test.tsx` "the track is the light green and the fill the deep green of the colour tokens; the bar is thin, with round ends (spec 194)";
- step 8, 3 failed and 1058 passed: `FAIL src/design-system/components/ProgressBar.test.tsx` "the label and the count: … (spec 194)"; `FAIL src/Practice.test.tsx` "countSentences: the top shows N / T in place of 残り; … (spec 161)" and "without countSentences the top shows 残り, and with no sentence it shows no count (spec 161)".

9. Remove the copy and check that nothing is left changed:

```sh
git diff origin/main...HEAD -- src | git patch-id --stable | tee -a .koba/evidence/194/ac4.txt
command rm .bak/s194/design-system/components/*.orig && rmdir .bak/s194/design-system/components .bak/s194/design-system .bak/s194 .bak
git status --short -- . ':!.koba'
```

The patch id must be the id of AC-1, and `git status` must print nothing. `.bak/` is never committed.

## Seen when this spec was written

On `proto/194` (on `7471fdc`, main with specs 188 to 193): `npx tsc --noEmit`, `npm run -s lint` and `npx jest` passed, with 1056 tests before the change and 1061 with it. With only `ProgressBar.tsx` and the count of `Practice.tsx` changed and no test changed, 1 test failed (the corners of `radiusAndLines.test.ts`). The breaks of steps 2 to 8 gave the counts written under step 8, with the `FAIL` lines as listed, and the patch id after them was the id of AC-1. The app was not run on a device or simulator.

## Decisions for a human

- **Where the Progress is used** (assistant's choice): the count at the top of a ladder (spec 161) is the one count of the app toward a total, so it takes the Progress. It has **no label 「今日の練習」**: a ladder is also もう少し練習する and the notice, and spec 161 keeps 「今日」 off that count (its test checks it). The label is in the component and its tests, unused in the app. Should the top of the ladder from today's card read 「今日の練習」, and the count 「N / T問」?
- **The fill counts the sentence in front** (assistant's choice): N is the sentence on the screen (spec 161), so the bar is a quarter full on the first of four sentences and full on the last, before it is said. Filling to the sentences done ((N − 1) / T) would need a second number and would no longer match the words 「N / T」.
- **No face** (assistant's choice): the white pill goes; the count and the bar stand on the ground of the screen. #769 does not say whether the Progress sits on a card.
- **Sizes** (#769 leaves them to the implementation): the bar 6 high (`TRACK_HEIGHT`, a size and not a spacing, as the heights of the Button), round ends (`radius.pill`), 8 (`spacing.sm`) under the row and 16 (`spacing.lg`) before やめる. The count is the body size in the semibold (was the regular), the label the caption size in Secondary Text. Is 6 thin enough, or 4?
- **The track** is `colors.primaryLight` (#E5EFE8), the token #769 names 淡いグリーン; no token is added. On the ground (#F8F7F2) it is faint (1.10:1); the fill on it is 6.73:1. The track is a decoration; the count carries the figure.
- **VoiceOver** now reads the count as a progress bar with its value (min 0, max T, now N) beside the label 「T問中N問目」, which may repeat the figure. Is the value wanted, or only the label as before?
- **Not here** (see the list): 残り N, the timer bars, the steps of a scene and the card of 今日の練習 keep their look; the timer bars could take the colours of the Progress in a later spec.
- **The design system document and decision 012** still list the sizes of components as pending; another change does the docs.
- **#769 stays open** (Refs #769, the owner's decision 5): it is not in `issues`.
