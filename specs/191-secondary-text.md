---
id: 191
title: The soft text in the Secondary Text token of the design system — the palette's textSoft takes colors.secondaryText (#7D887F, was #5C574E), as the owner chose on #769 after seeing a sample; secondary text gets a contrast floor of its own (3:1 on the ground, the card and the flat face), every other text keeps 4.5:1; and the token scan of spec 188 catches a hex in any position (#773, first point)
status: done                      # draft / approved / done (only a human can set approved)
work_item: work-items/191-secondary-text.md
irreversible: []
issues: []
human_check:
  - "The look of the soft text on an iPhone (375 x 812) in #7D887F, a paler green-grey in place of the warm grey #5C574E: the notes and messages of the settings, the phrase sets, the editors and the licence screen; on home the minutes, 今週, the gloss of today's first words, the line and chevron of each scene card; the calendar's weekdays, key and future days; the hint lines' 閉じる, 残り N in practice, the step lines of a scene; the inactive labels and icons of the bottom bar; the gear at the top of home; the placeholders of the set editor; the label of an outline button (外す and the like)"
  - "The soft text on the coloured fills, under 3:1 (Decisions for a human): the line and chevron of the chosen scene card on home (leafPale, 2.90:1), and on the sticker colours the count and chevron of a set that is on and the answer, 「タップで答え」 and the count of a phrase card (2.42 to 2.73:1)"
---

## Purpose

The owner's design system for the app (#769, Hitokotome Design System v1.0) names Secondary Text `#7D887F` for supporting text. Spec 188 put the token in code but kept the soft text of the app at the warm grey `#5C574E`, because `#7D887F` reads at 3.43:1 on the Background, under the 4.5:1 that spec 148 asked of every text. The owner then decided on #769 (comment of 2026-12-28 12:50 UTC): Secondary Text is `#7D887F`, as in the issue, on the Background `#F8F7F2`, after checking in a sample how pale it looks. With this spec the soft text of the app draws from that token, and the contrast tests give secondary text its own documented floor, so that every other text still has to read at 4.5:1. This is the fourth spec of #769, after the colours (spec 188), spacing and radius (spec 189) and type (spec 190).

The first point of #773 (the token scan of spec 188 matched only a quoted hex) is small and in the same test file, so it is done here.

Refs #769. Refs #773.

## Before this spec

The patch was made on `proto/191`, a branch on `0952bad` (`origin/main` at `ec62662`, release 0.27.0, with the patches of specs 188, 189 and 190 applied). It is applied on `origin/main` once specs 188, 189 and 190 are merged. Before applying it, check, from the root of the repository:

```sh
git fetch origin
test -e src/design-system/tokens/typography.ts; echo $?
grep -c "^  secondaryText: '#7D887F',$" src/design-system/tokens/colors.ts
grep -c "^    textSoft: '#5C574E',$" src/theme.ts
git grep -l 'spec 191' -- src | wc -l
git apply --check work-items/191-secondary-text.patch
```

The `test -e` must print `0` (spec 190 is merged, and with it specs 188 and 189), the first `grep -c` `1` (the token is there), the second `1` (the soft text is still the warm grey), `git grep … | wc -l` `0`, and `git apply --check` must succeed. If specs 188, 189 and 190 are not merged, do not apply this patch. If `git apply --check` fails, do not change the patch by hand and do not apply it with `--3way` or `--reject`: stop, write a record that names the hunks that failed (the output of `git apply --check -v work-items/191-secondary-text.patch`), and leave the patch to be made again on the new `origin/main`. The id of AC-1, the counts of AC-3, AC-4 and AC-5, and the lists of changed tests are then written again from the new patch.

## Scope

- In scope: `src/theme.ts` (the role `textSoft`), `src/design-system/tokens/colors.ts` (the comment of `secondaryText` only), and the tests `src/theme.test.ts` and `src/design-system/tokens/colors.test.ts`
- Out of scope: every other file. No screen and no style changes: every soft text already reads `palette.textSoft` (directly or through `type.soft`), so the role carries the new colour. Not changed: the fills (leafPale, the stickers, flat; see "Decisions for a human"), the role name `textSoft`, the primary text (`text` stays `colors.text`), fonts and typography, the bottom bar's code and labels, the heading of home, `MAX_FONT_SCALE`, the leaf states, the stickers, the pattern words, `TAPPABLE`, `app.json` and the images, `src/storage/`, `e2e/`, `docs/`, `design/`, `store-listing/`. No new dependency, no migration

## The change

The change is exactly what `work-items/191-secondary-text.patch` makes: apply it with `git apply work-items/191-secondary-text.patch` and change nothing else.

1. **`textSoft` in `src/theme.ts` takes `colors.secondaryText`** (`#7D887F`, was the literal `#5C574E`). No file of `src` writes `#5C574E` any more.
2. **Which text is Secondary Text.** The design system has two text colours, Text (body text) and Secondary Text (supporting text). The app has the same two roles: `text` and `textSoft`. Every use of `textSoft` is supporting: notes, hints, counts, glosses, placeholders, inactive tabs, chevrons and the like; no heading, no body sentence the user reads to practise, and no chosen state uses it (a chosen chip, the chosen tab and a chosen scene chip's count switch to `text`). So the whole role moves, and nothing that is `text` today moves: `text` stays `colors.text` (`#26342D`).
3. **The contrast floors.** Every text colour but `textSoft` still reads at 4.5:1 or more on every fill it sits on (spec 148's test, renamed). Secondary text has a floor of its own, 3:1 (WCAG AA for large text and for marks), on the fills it mostly sits on, with the ratios pinned: 3.43:1 on the ground, 3.68:1 on the card, 3.13:1 on the flat face. On the coloured fills it also sits on, it is under 3:1; the test pins the measured ratios so that a change of the colour or of a fill shows, and the case goes to the owner (see "Decisions for a human"): 2.90:1 on leafPale, 2.73, 2.64, 2.42, 2.55 and 2.45:1 on sticker1 to sticker5. A tag of a set (the card at 0.7 over the sticker) is 3.26:1 or more.
4. **The token scan of spec 188 catches a hex in any position (#773, first point).** "No file of src writes the colour of a token itself" matched only `'#rrggbb'` and `"#rrggbb"`. It now matches a token's hex wherever it stands (quoted, in a template literal, bare in JSX or in a comment), in either case, with or without an alpha pair after it (`#26342D80`); a longer hex that only starts with a token (`#7D887F0`) does not count. The test lists its samples beside their results (spec 155). Nothing in `src` but `colors.ts` matches the wider scan.

### Measured contrast (WCAG 2, rounded to 2 places)

| Fill | `textSoft` before (#5C574E) | after (#7D887F) | Where secondary text sits on it |
|---|---|---|---|
| ground #F8F7F2 | 6.69 | 3.43 | the screens' notes and messages, the calendar, 型をえらぶ's note |
| card #FFFFFF | 7.17 | 3.68 | the bottom bar, today's card on home, the settings' panels, chips that are off, outline buttons, hint 閉じる |
| flat #E5EFE8 | 6.09 | 3.13 | the step lines of a scene, the licence texts, もとの文 of 替えて言う |
| leafPale #D4EAD6 | 5.65 | 2.90 | the chosen scene card on home (its line at 12 and its chevron) |
| sticker1 to sticker5 | 4.71 to 5.31 | 2.42 to 2.73 | a set that is on (its count at 14 and chevron), a phrase card (the answer at 14, 「タップで答え」, the count) |
| a tag (card 0.7 over a sticker) | 6.35 to 6.55 | 3.26 to 3.37 | the tags of a set |

### Every visible change

The colour of every soft text and soft mark goes from the warm grey `#5C574E` to the paler green-grey `#7D887F`. No size, weight, font, place or fill changes. It reaches:

- the 70 texts that spread `type.soft` (37 in `App.tsx`: the editor and paste messages, 型をえらぶ's note, the calendar's weekdays, key, future days and the seven days, home's minutes, 今週, today's gloss and the example lines, the share message, the inactive labels of the bottom bar; 9 in `Settings.tsx`; 8 in `PhraseSets.tsx`; 6 in `Practice.tsx`; 2 each in `About.tsx`, `SceneSteps.tsx`, `SetContents.tsx`; 1 each in `Challenge.tsx`, `EncouragementLine.tsx`, `Hint.tsx`, `HomeScenes.tsx`);
- the 15 other texts and marks that name `palette.textSoft` (besides `type.soft` itself: `Settings` `otherText`, the target line of a pasted pair, `Practice` `fresh` (a word as it appears in the answer, at 36), `chipLabel` 型 and `swapHintLabel` もとの文, `PhraseSets` `chipTextOff`, `soft`, `smallText` and the dashed border of a set that is off, the label of an outline button in `ui.tsx`, the answer and count of a phrase card in `SetContents`, the sentence under the first words of 出だしチャレンジ, the two placeholders of the set editor);
- the 7 icons in `textSoft`: the gear at the top of home, the chevrons (型 rows, scene cards, steps of a scene, sets), the plus of 新しいタグ, and the inactive icons of the bottom bar.

New tests (3), all in `src/design-system/tokens/colors.test.ts`, group "the soft text in Secondary Text #7D887F, the owner's choice on #769 (spec 191)":

- "the soft text of the palette is Secondary Text, and the warm grey it had (#5C574E) is gone from src (spec 191)"
- "secondary text reads at 3:1 or more on the ground, the card and the flat face (3.43, 3.68, 3.13), under the 4.5:1 of the other text (spec 191)"
- "secondary text on the coloured fills it sits on, as measured: 2.90 on leafPale, 2.42 to 2.73 on the stickers, 3.26 or more on a tag (spec 191)"

### Renamed and changed existing tests (4)

| File | Old name | New name | What changed |
|---|---|---|---|
| `src/design-system/tokens/colors.test.ts` | each role of the palette a token covers takes that token; secondary text and border are not taken yet (spec 188) | each role of the palette a token covers takes that token; the soft text takes secondary text, border is not taken yet (spec 188; spec 191) | `textSoft` is in the roles a token covers, and out of the roles that keep a value of their own |
| `src/design-system/tokens/colors.test.ts` | text reads at 12.15:1 on the background and 13.03:1 on the surface, white at 7.92:1 on the primary; secondary text at 3.43:1 and 3.68:1, for large text only (spec 188) | … secondary text at 3.43:1 and 3.68:1, under 4.5:1 (spec 188; spec 191) | the name and a comment only; the checks are unchanged |
| `src/design-system/tokens/colors.test.ts` | no file of src writes the colour of a token itself: only colors.ts has them (spec 188) | no file of src writes the colour of a token itself, in any position: only colors.ts has them (spec 188; spec 191) | the wider match of item 4, with its samples |
| `src/theme.test.ts` | every text colour reads at 4.5:1 or more on every fill it sits on, the white label on the deep green included (spec 148) | every text colour but secondary text reads at 4.5:1 or more on every fill it sits on, the white label on the deep green included (spec 148; spec 191) | the `textSoft` pairs leave the 4.5:1 list (they are in the new tests), and the pinned 6.09 of `textSoft` on flat goes; `text`, `pattern`, `onAccent` and `card` keep 4.5:1 |

### Changed existing tests, not renamed (1)

- `src/theme.test.ts`, "the all-season palette, from the colour tokens where one fits (spec 188)": `textSoft` is `#7D887F` (was `#5C574E`)

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/191-secondary-text.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src` piped to `git patch-id --stable` prints the same id as `git patch-id --stable < work-items/191-secondary-text.patch` (`231c29ec63f4f71368f9ade9511794313359032b` when this spec was written, from `git diff 0952bad HEAD -- src` on `proto/191`) |
| AC-2 | The new tests pass | The commands of "The tests (AC-2)": `ac2.txt` counts `3 passed` and no `failed` |
| AC-3 | Only the files in Scope change, and the existing tests change only as listed | `git diff --name-only origin/main...HEAD` prints only `src/theme.ts`, `src/theme.test.ts`, `src/design-system/tokens/colors.ts`, `src/design-system/tokens/colors.test.ts`, `specs/191-secondary-text.md`, `work-items/191-secondary-text.md`, `work-items/191-secondary-text.patch` and files under `.koba/evidence/191/`. `git diff origin/main...HEAD -- ':(glob)src/**/*.test.ts*' \| grep -cE '^-\s*(test\|it\|describe)\('` prints `4` (the old names of the 4 renamed tests) and the same with `^\+` prints `8` (the 3 new tests, their group and the 4 new names). For each file, `git diff origin/main...HEAD -- <file> \| grep -E '^-' \| grep -vc '^---'` prints `4` for `src/theme.ts`, `4` for `src/theme.test.ts`, `2` for `src/design-system/tokens/colors.ts` and `10` for `src/design-system/tokens/colors.test.ts` |
| AC-4 | The tests catch the soft text back in the warm grey, a Secondary Text token of another value, primary text moved to Secondary Text, a screen that writes the token's hex in a template literal (which the scan of spec 188 missed), and a fill that puts secondary text under 3:1 | The steps of "Breaking the app (AC-4)" |
| AC-5 | The checks pass, and the tests are 3 more | `.koba/verify.sh` passes, and its `Tests:` line counts 3 tests more than the `Tests:` line of `.koba/evidence/191/baseline.txt`, the summary `koba-run` keeps of its run on the branch before the change (do not write that file by hand) (1051 against 1048 when this spec was written: 3 added, none removed, 4 renamed and 1 changed as listed above) |

## The tests (AC-2)

```sh
mkdir -p .koba/evidence/191
E=.koba/evidence/191
npx jest src/design-system/tokens/colors.test.ts -t "the soft text in Secondary Text" > $E/ac2-full.txt 2>&1
grep -e '● ' -e 'Tests:' $E/ac2-full.txt | grep -v '● Console' > $E/ac2.txt
command rm $E/ac2-full.txt
```

## Breaking the app (AC-4)

Run the steps after the change is committed on the branch, in zsh on macOS (the `sed -i ''` lines are for its BSD sed, and `${=F}` splits the list in zsh), from the root of the repository. Each break changes one line and is for the run only. Each run is the whole suite (about 40 s on a Mac), but for step 5b. Jest names each failed test and each failed file twice (once as it fails and once in the summary at the end); `run` keeps the `FAIL <file>` lines with the names, and the counts below are those of the `Tests:` line. A line `● Console` in the output is a message a test printed, not a failure; `run` leaves it out.

1. Keep a copy of the files the steps change (temporary), and set the helpers:

```sh
mkdir -p .bak/s191/design-system/tokens .koba/evidence/191
: > .koba/evidence/191/ac4.txt
F="theme.ts design-system/tokens/colors.ts design-system/tokens/colors.test.ts HomeScenes.tsx"
for f in ${=F}; do command cp -f "src/$f" ".bak/s191/$f.orig"; done
put_back() { for f in ${=F}; do command cp -f ".bak/s191/$f.orig" "src/$f"; done; }
run() { echo "== $1" >> .koba/evidence/191/ac4.txt; npx jest "${@:2}" 2>&1 | grep -e '^FAIL' -e '  ● ' -e 'Tests:' | grep -v '● Console' | tee -a .koba/evidence/191/ac4.txt; }
st() { git diff --no-index --numstat ".bak/s191/$1.orig" "src/$1" | cut -f1,2 | tee -a .koba/evidence/191/ac4.txt; }
```

2. **The soft text is back in the warm grey:**

```sh
sed -i '' "s/^    textSoft: colors.secondaryText,$/    textSoft: '#5C574E',/" src/theme.ts
st theme.ts; run 2; put_back
```

3. **The Secondary Text token takes another value (a paler grey-green):**

```sh
sed -i '' "s/^  secondaryText: '#7D887F',$/  secondaryText: '#8A948C',/" src/design-system/tokens/colors.ts
st design-system/tokens/colors.ts; run 3; put_back
```

4. **Primary text is moved to Secondary Text:**

```sh
sed -i '' "s/^    text: colors.text,$/    text: colors.secondaryText,/" src/theme.ts
st theme.ts; run 4; put_back
```

5. **A screen writes the token's hex in a template literal (the chevron of a scene card on home)**, then 5b, the same break against the scan of spec 188 (that test file as it was at `0952bad`):

```sh
sed -i '' 's/^        <Icon name="chevron" size={18} color={palette.textSoft} \/>$/        <Icon name="chevron" size={18} color={`#7D887F`} \/>/' src/HomeScenes.tsx
st HomeScenes.tsx; run 5
git show 0952bad:src/design-system/tokens/colors.test.ts > src/design-system/tokens/colors.test.ts
run 5b src/design-system/tokens/colors.test.ts; put_back
```

6. **The flat face turns darker, so secondary text on it is under 3:1 (flat in the colour of leafPale):**

```sh
sed -i '' "s/^    flat: colors.primaryLight,$/    flat: '#D4EAD6',/" src/theme.ts
st theme.ts; run 6; put_back
```

`st` must print 1 and 1 in every step but 5b. Each full run has 1051 tests. The runs must report:

- step 2, 5 failed and 1046 passed: `FAIL src/theme.test.ts` "the all-season palette, from the colour tokens where one fits (spec 188)"; `FAIL src/design-system/tokens/colors.test.ts` "each role of the palette a token covers takes that token; the soft text takes secondary text, … (spec 188; spec 191)" and the 3 new tests of spec 191;
- step 3, 7 failed and 1044 passed: `FAIL src/design-system/tokens/colors.test.ts` "the eight colour tokens of #769 (spec 188)", "text reads at 12.15:1 on the background … (spec 188; spec 191)", "no file of src writes the colour of a token itself, in any position: … (spec 188; spec 191)" (its samples name `#7D887F`, no longer a token) and the 3 new tests of spec 191; `FAIL src/theme.test.ts` "the all-season palette, from the colour tokens where one fits (spec 188)";
- step 4, 4 failed and 1047 passed: `FAIL src/theme.test.ts` "the all-season palette, …" and "every text colour but secondary text reads at 4.5:1 or more on every fill it sits on, … (spec 148; spec 191)"; `FAIL src/design-system/tokens/colors.test.ts` "each role of the palette a token covers takes that token; … (spec 188; spec 191)"; `FAIL src/App.test.tsx` "型をえらぶ and この7日間 at large text, read well and cut at the screen edge (spec 144) › on 型をえらぶ, the count of the chosen chip is in the text colour, at least 4.5:1 on its fill; the others stay soft (spec 144)";
- step 5, 1 failed and 1050 passed: `FAIL src/design-system/tokens/colors.test.ts` "no file of src writes the colour of a token itself, in any position: only colors.ts has them (spec 188; spec 191)";
- step 5b, 1 failed and 3 passed of 4: only "each role of the palette a token covers takes that token; secondary text and border are not taken yet (spec 188)", which fails because the soft text now takes the token; the scan of spec 188, "no file of src writes the colour of a token itself: only colors.ts has them (spec 188)", passes with the hex in the template literal (#773);
- step 6, 4 failed and 1047 passed: `FAIL src/design-system/tokens/colors.test.ts` "each role of the palette a token covers takes that token; … (spec 188; spec 191)" and "secondary text reads at 3:1 or more on the ground, the card and the flat face … (spec 191)"; `FAIL src/theme.test.ts` "the all-season palette, …"; `FAIL src/App.test.tsx` "what can be tapped is raised, what is only shown is flat › a new palette colour for what is only shown, a little darker than the ground".

7. Remove the copy and check that nothing is left changed:

```sh
git diff origin/main...HEAD -- src | git patch-id --stable | tee -a .koba/evidence/191/ac4.txt
command rm .bak/s191/*.orig .bak/s191/design-system/tokens/*.orig && rmdir .bak/s191/design-system/tokens .bak/s191/design-system .bak/s191 .bak
git status --short -- . ':!.koba'
```

The patch id must be the id of AC-1, and `git status` must print nothing. `.bak/` is never committed.

## Seen when this spec was written

On `proto/191` (on `0952bad`, main with specs 188, 189 and 190): `npm run verify` passed with 1048 tests before the change and 1051 with it. With only `textSoft` changed and no test changed, 3 tests failed: "the all-season palette, …", "each role of the palette a token covers takes that token; secondary text and border are not taken yet (spec 188)" and "every text colour reads at 4.5:1 or more on every fill it sits on, … (spec 148)". No test of a screen failed: they compare with `palette.textSoft`, not a hex. The breaks of steps 2 to 6 gave the counts written under step 6, with the `FAIL` lines as listed, and the patch id after them was the id of AC-1. The app was not run on a device or simulator.

## Decisions for a human

- **Secondary text on the coloured fills is under 3:1** (measured, not changed here). The line (12) and chevron of the chosen scene card on home sit on leafPale at 2.90:1; on the sticker colours, the count (14) and chevron of a set that is on, and the answer (14), 「タップで答え」 and the count (14) of a phrase card sit at 2.42 to 2.73:1. The owner accepted `#7D887F` on the Background (3.43:1). Are these acceptable too, or should a later spec put that text in `text` on coloured fills, or move those cards to white (the components spec of #769)?
- **The flat face is 3.13:1** (the step lines of a scene at 12, the licence texts, もとの文 of 替えて言う): above 3:1, but the lowest of the three plain fills. Acceptable?
- **The bottom bar's inactive labels and icons turn #7D887F with the role** (3.68:1 on the card). No code of the bottom bar changes and its labels stay (the owner's decision 3 on #769); only their colour follows Secondary Text. If the bottom bar is to keep the warm grey, it needs a role of its own, outside the eight tokens. Is the paler colour right there?
- **The whole role `textSoft` is Secondary Text** (assistant's choice), icons, placeholders, the dashed border of a set that is off and the label of an outline button included. The outline button's label (外す and the like, at 16) is supporting by the app's own role; #769's Secondary Button has a green label, which is the components spec's. The word that appears in the answer of practice (`fresh`, at 36) also takes it; at that size 3:1 is AA.
- **The role keeps its name `textSoft`** (assistant's choice): renaming it to `secondaryText` would touch the 120 lines of `src` that name it, across the screens and tests, for no visible change. Rename in the components spec?
- **The 3:1 floor is the assistant's reading of the owner's decision**: the owner accepted the colour; 3:1 is WCAG AA for large text and for marks, and the three plain fills meet it. The test also pins the exact ratios, so a change of the colour or of a fill fails a test. Is 3:1 the floor the owner wants written down?
- **Decision 003, spec 148 and the design system document** name `#5C574E` or list Secondary Text as pending; another change does the docs (the design system document's "Pending" item 1 is now decided).
- **#773 is not fully covered.** Its first point (the scan for a hex in any position) is done here (item 4). Its second point asks for file names in the evidence of spec 188, AC-4 step 6; that evidence is spec 188's and cannot be changed by code (specs 190 and 191 already record `FAIL <file>` lines). So `issues: []`, and #773 stays open for its second point, to be closed with that reason.
- **#769 stays open** (Refs #769): a larger redesign; it is not in `issues`.
