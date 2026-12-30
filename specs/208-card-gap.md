---
id: 208
title: The answer right under the Japanese — on the card of practice the English answer comes directly under the Japanese sentence, spacing.sm apart, in one container with it; the time bar and the note of the shortened wait move under the answer and keep their place when they fade, so nothing jumps before or after the answer shows or between its two blocks; no height is fixed, so the card grows with the text size and the middle scrolls; the buttons, the marks, the timer, the 型 chip and every practice are as before
status: done                          # draft / approved / done (only a human can set approved)
work_item: work-items/208-card-gap.md
irreversible: []
issues: [832]
human_check:
  - "On a device, 練習を始める on home, a normal sentence (e.g. 出張はどうでしたか / How was your business trip?): the English answer sits right under the Japanese, close enough to read as one question; the time bar drains under the place of the answer while it waits. Is the gap of spacing.sm (8 pt) right, or should it be spacing.md (12 pt) (see \"Decisions for a human\")?"
  - "Before and after 答えを見る, and when the answer flows in by itself: the Japanese does not move, the card keeps its height, and the bar (and 「N秒に短縮」 on a sentence said often) fade where they are, leaving the space under the answer"
  - "A sentence of the chunk set (spec 200), e.g. I'll be out all day on Friday.: the core, then the chunk 500 ms later, come in their place under the Japanese with no jump between the two blocks"
  - "A sentence whose English takes two lines, and the extension card of a pattern (spec 204, e.g. Once we know the cause, I'll fix it right away.): the answer wraps under the Japanese and nothing overlaps"
  - "With the largest text size (iOS: Settings > Accessibility > Display & Text Size > Larger Text; Android: font size at the largest): the Japanese and the English are not cut or overlapped, the card grows, the middle scrolls, and やめる and the marks stay on the screen (spec 140)"
  - "First-words mode (設定): only the first words come under the Japanese, then the whole answer for 1500 ms after the mark, as before"
---

## Purpose

The owner filed #832 (2026-12-30): on the card of practice seen on a device (7/10, 出張はどうでしたか / How was your business trip?), the Japanese sits at the top and the English answer far below it, so the two do not read as one question, and the gap looked bigger than before. Wanted: the English right under the Japanese, no unneeded blank space in the card, no large jump of the layout before and after the answer shows or between the two blocks of spec 200, and with large text sizes neither the Japanese nor the English cut off or overlapped. This spec puts the answer directly under the Japanese and moves the time bar and its note under the answer.

Closes #832.

## The cause

The card of practice (`answer-card` in `src/Practice.tsx`) has held, since spec 029, the Japanese, then the time bar, then the answer, one under the other with the card's gap of 16 between each. The bar is 24 high and, after the wait, only fades (opacity 0, so the card does not jump); since spec 077 the note 「N秒に短縮」 also stands under the bar when a sentence has been said twice or more, and fades the same way. So the answer always stood 16 + 24 + 16 = 56 pt under the Japanese, and 16 + 24 + 16 + the note (about 20) + 16 ≈ 92 pt under it on a sentence said often, with nothing seen in between once the answer shows. The middle of practice (`PracticeMiddle`, spec 140) centres the card and has no space-between or flex spacer inside the card; the answer has no reserved area at the bottom of a tall flex box: the gap is the faded bar and note.

What made it look bigger than before (checked with `git log -p` on `src/Practice.tsx`, `src/ui.tsx`, `src/theme.ts` and `src/design-system/` for specs 188 to 207):

- **Spec 190** (the fonts of the design system) changed the Japanese to Noto Sans JP and the answer to Inter. From the font files bundled (hhea): Noto Sans JP has a line of 1.448 em (ascent 1160, descent 288 per 1000), so at 24 pt about 4 pt of empty line under its glyphs; Inter has an ascent of 1984 per 2048, so at 36 pt about 9 pt of empty line over its capitals. Those add about 13 pt of empty space to the 56 pt above. How much more that is than the system fonts before spec 190 was not measured (not verified).
- **Spec 077**: the note shows only on a sentence said twice or more, so the more the owner practises, the more cards carry the extra 36 pt or so (not verified on the owner's device for that card).
- **Specs 195, 200, 204 and 206** changed no style of the card of practice: spec 195 gave the Phrase Card to the pattern card only (it is not on the card of practice), spec 200 and 204 changed only when the words come and which cards come, and spec 206 only the panel of 続きを言う.

## Before this spec

The patch was made on `proto/208`, a branch on `origin/main` at `a7c8516` (spec 207 merged). Before applying it, check, from the root of the repository:

```sh
git fetch origin
test -e src/extensionCard.ts; echo $?
git grep -l 'spec 208' -- src | wc -l
git apply --check work-items/208-card-gap.patch
```

`test -e` must print `0` (spec 204 is merged), `git grep … | wc -l` `0`, and `git apply --check` must succeed. If `git apply --check` fails, do not change the patch by hand and do not apply it with `--3way` or `--reject`: stop, write a record that names the hunks that failed (the output of `git apply --check -v work-items/208-card-gap.patch`), and leave the patch to be made again on the new `origin/main`. The id of AC-1 and the counts of AC-2 to AC-5 are then written again from the new patch.

## Scope

- In scope: `src/Practice.tsx` (the card of practice and one new style) and its test `src/Practice.test.tsx`
- Out of scope: every other file. Not changed: the Phrase Card and the pattern card (spec 195), the tokens (`src/design-system/tokens/`), `PracticeMiddle` (`src/ui.tsx`), the steps of 続きを言う and 質問に答える (their card `talk-card`), the 型 chip, the label and the hint of 替えて言う, the top (the count and やめる), 聞く and its space, 答えを見る, the marks, the timing of the wait, the word at a time and the first words first (decision 009, item 5; spec 123), the two blocks (spec 200), the extension (spec 204), the model of 続きを言う (spec 206), first-words mode (spec 080), the end screen, the database, `app.json`, `docs/`, `design/`, `store-listing/`. No new dependency, no new spacing step and no new or changed UI string

## The change

The change is exactly what `work-items/208-card-gap.patch` makes: apply it with `git apply work-items/208-card-gap.patch` and change nothing else.

1. **The Japanese and the answer together.** On the card of practice, the Japanese (`native-sentence`) and the text of the answer are put in one new container, `answer-pair`, with a gap of `spacing.sm` (8, a step of the scale of spec 189) and no other style: no height, no flex, no space-between, no margin. The answer is its second child, directly after the Japanese.
2. **The bar and the note under the answer.** The time bar (`time-left`) and the note (`delay-note`) follow the pair in the card, in that order, with the card's gap of 16 as before. They still fade when the wait is over (opacity 0) and keep their place, so the card keeps its height.
3. **The answer keeps its lines.** As before, every word of the answer is in the tree from the start, hidden words in the colour of the card, so the lines of the answer are reserved under the Japanese and showing it (by itself, by blocks or with 答えを見る) moves nothing.
4. **Large text sizes.** Nothing new fixes a height: the card, the pair, the Japanese and the answer have no height, max height or line height, no line limit and no cap on the text size (spec 139), so the card grows with the text size and the middle scrolls (spec 140).
5. **Nothing else changes.** The look of the card (white, corners, padding 24, gap 16), the Japanese and the answer keep their type and colour, the bar and the note keep their look, the 型 chip, 聞く, 答えを見る, the marks, the timing, first-words mode and the steps of 続きを言う and 質問に答える.

### Every visible change

Only on the card of a sentence (and of a card of 替えて言う and of the extension, which share it):

- The answer stands 8 pt under the Japanese (before: 56 pt, or about 92 pt with the note).
- While it waits, the bar drains under the place of the answer (before: between the Japanese and the place of the answer); the note is under the bar, as before.
- After the wait, the faded bar (and note) leave their space at the bottom of the card, under the answer.
- A screen reader reads the Japanese, then the answer, then the bar (before: the Japanese, the bar, the answer).

No string is added or changed.

### Not here

- Not the space around the card: the middle of practice still centres what it holds (spec 140), so the card, which keeps about the same height (8 pt less: the space of the bar moved under the answer), stays in the middle (see "Decisions for a human").
- Not the values of the card (padding 24, gap 16) written as tokens: they equal `spacing.xl` and `spacing.lg` and are left as they are, as spec 189 leaves the spaces of a screen to their own specs.
- Not the card of 続きを言う and 質問に答える, which has no answer under its prompt.
- Not the Phrase Card: the card of practice does not take it (its texts are centred, and the answer here comes a word at a time and is left-aligned, spec 123).

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/208-card-gap.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src` piped to `git patch-id --stable` prints the same id as `git patch-id --stable < work-items/208-card-gap.patch` (`46741b5cd72ed55109145c6b7eb0c885b32cc9a7` when this spec was written, from `git diff HEAD~1 HEAD -- src` on `proto/208`) |
| AC-2 | The tests of the changed files pass | The commands of "The tests (AC-2)": `ac2.txt` counts `183 passed` and no `failed`, and `ac2-spec208.txt` counts `4 passed` (the 4 new tests) |
| AC-3 | Only the files in Scope change, and the existing tests change only as listed | `git diff --name-only origin/main...HEAD` prints only the files of Scope, `specs/208-card-gap.md`, `work-items/208-card-gap.md`, `work-items/208-card-gap.patch` and files under `.koba/evidence/208/`. `git diff origin/main...HEAD -- ':(glob)src/**/*.test.ts*' \| grep -cE '^-\s*(test\|it\|describe)\('` prints `0` (no test renamed or removed) and the same with `^\+` prints `5` (the 4 new tests and their new group). For each file, `git diff origin/main...HEAD -- <file> \| grep -E '^-' \| grep -vc '^---'` prints `20` for `src/Practice.tsx` (the lines of the card moved into the pair, unchanged but indented) and `1` for `src/Practice.test.tsx` |
| AC-4 | The tests catch a gap off `spacing.sm`, a space-between spacer in the pair, a fixed height on the card, a line limit on the Japanese, and a card that shrinks when the answer shows | The steps of "Breaking the app (AC-4)" |
| AC-5 | The checks pass, and the tests are 4 more | `.koba/verify.sh` passes, and its `Tests:` line counts 4 tests more than the `Tests:` line of `.koba/evidence/208/baseline.txt`, the summary `koba-run` keeps of its run on the branch before the change (do not write that file by hand) (1095 against 1091 when this spec was written: 4 added, none removed or renamed, 1 changed as listed below) |

### New tests (4)

- `src/Practice.test.tsx`, group "the answer right under the Japanese (spec 208)":
  - "the answer is in the same container as the Japanese, directly after it, spacing.sm apart; the time bar and the note come under them (spec 208)"
  - "from the wait to the whole answer, through the two blocks and 答えを見る, the Japanese keeps its place and the answer its words; the bar and the note keep their place, unseen (spec 208)"
  - "the extension of a pattern has the same pair: its Japanese with its answer right under it (spec 208; spec 204)"
  - "nothing fixes a height that could cut the Japanese or the answer at a large text size: they wrap, grow with the text size and the middle scrolls (spec 208)"

### Renamed existing tests (0)

None.

### Changed existing tests, not renamed (1)

- `src/Practice.test.tsx` (1): "the question and the place of the answer on one card": the children of the card are now the pair and the bar (`['answer-pair', 'time-left']`) in place of the Japanese, the bar and the words (`['native-sentence', 'time-left', 'words']`); one line changed and one comment line added. What it checks is otherwise the same.

The other tests of the card find the Japanese, the words, the bar and the note by their test ids or check the order of the test ids from the bar on (「the note sits right under the bar, centred」), so they pass unchanged. With only the code changed and no test changed, this 1 test failed and the other 1090 passed.

## The tests (AC-2)

```sh
mkdir -p .koba/evidence/208
E=.koba/evidence/208
npx jest src/Practice.test.tsx > $E/ac2-full.txt 2>&1
grep -e '● ' -e 'Tests:' $E/ac2-full.txt | grep -v '● Console' > $E/ac2.txt
npx jest src/Practice.test.tsx -t "spec 208" > $E/ac2-full.txt 2>&1
grep -e '● ' -e 'Tests:' $E/ac2-full.txt | grep -v '● Console' > $E/ac2-spec208.txt
command rm $E/ac2-full.txt
```

## Breaking the app (AC-4)

Run the steps after the change is committed on the branch, in zsh on macOS (the `sed -i ''` lines are for its BSD sed), from the root of the repository. Each break changes one line and is for the run only; each run is the whole suite (about 50 s on a Mac). `run` is the helper of spec 199: it leaves out jest's `Summary of all failing tests` repeat and the `● Console` lines, so each failed test is listed once, after its `FAIL <file>` line.

1. Keep a copy of the file the steps change (temporary), and set the helpers:

```sh
mkdir -p .bak/s208 .koba/evidence/208
: > .koba/evidence/208/ac4.txt
P=Practice.tsx
command cp -f "src/$P" ".bak/s208/$P.orig"
put_back() { command cp -f ".bak/s208/$P.orig" "src/$P"; }
run() { echo "== $1" >> .koba/evidence/208/ac4.txt; npx jest 2>&1 | awk '/^Summary of all failing tests/{s=1} /^Tests:/{s=0} !s' | grep -e '^FAIL' -e '  ● ' -e 'Tests:' | grep -v '● Console' | tee -a .koba/evidence/208/ac4.txt; }
st() { git diff --no-index --numstat ".bak/s208/$P.orig" "src/$P" | cut -f1,2 | tee -a .koba/evidence/208/ac4.txt; }
```

2. **A larger gap** (`spacing.xl` in place of `spacing.sm`):

```sh
sed -i '' 's/^  answerPair: { gap: spacing\.sm },$/  answerPair: { gap: spacing.xl },/' src/$P
st; run 2; put_back
```

3. **A space-between spacer in the pair:**

```sh
sed -i '' "s/^  answerPair: { gap: spacing\.sm },\$/  answerPair: { gap: spacing.sm, flexGrow: 1, justifyContent: 'space-between' },/" src/$P
st; run 3; put_back
```

4. **A fixed height on the card:**

```sh
sed -i '' 's/paddingHorizontal: 24, gap: 16 },$/paddingHorizontal: 24, gap: 16, height: 240 },/' src/$P
st; run 4; put_back
```

5. **A line limit on the Japanese:**

```sh
sed -i '' 's/^            <Text testID="native-sentence" lineBreakStrategyIOS/            <Text testID="native-sentence" numberOfLines={2} lineBreakStrategyIOS/' src/$P
st; run 5; put_back
```

6. **The card shrinks when the answer shows** (the note taken out after the wait in place of fading):

```sh
sed -i '' 's/^          {delayMs < settingMs ? ($/          {delayMs < settingMs \&\& waiting ? (/' src/$P
st; run 6; put_back
```

`st` must print 1 and 1 in each step. Each run has 1095 tests. The runs must report:

- step 2, 2 failed and 1093 passed: `FAIL src/Practice.test.tsx` "the answer is in the same container as the Japanese, … (spec 208)" and "the extension of a pattern has the same pair: … (spec 208; spec 204)";
- step 3, 2 failed and 1093 passed: the same 2 tests as step 2;
- step 4, 2 failed and 1093 passed: `FAIL src/Practice.test.tsx` "the answer is in the same container as the Japanese, … (spec 208)" and "nothing fixes a height that could cut the Japanese or the answer at a large text size: … (spec 208)";
- step 5, 3 failed and 1092 passed: `FAIL src/Practice.test.tsx` "a long sentence breaks without a lone last character, … (spec 135)", "every card of a pattern breaks the same way: … (spec 135)" and "nothing fixes a height that could cut the Japanese or the answer at a large text size: … (spec 208)";
- step 6, 2 failed and 1093 passed: `FAIL src/Practice.test.tsx` "a phrase said four times waits three seconds, and says so while waiting" and "from the wait to the whole answer, through the two blocks and 答えを見る, … (spec 208)".

7. Remove the copy and check that nothing is left changed:

```sh
git diff origin/main...HEAD -- src | git patch-id --stable | tee -a .koba/evidence/208/ac4.txt
command rm .bak/s208/*.orig && rmdir .bak/s208 .bak
git status --short -- . ':!.koba'
```

The patch id must be the id of AC-1, and `git status` must print nothing. `.bak/` is never committed.

## Seen when this spec was written

On `proto/208` (on `a7c8516`): `npx tsc --noEmit`, `npm run -s lint` and `npx jest` passed, with 1091 tests in 77 test files before the change and 1095 in 77 with it. With only the code changed and no test changed, 1 test failed (the changed test above). `src/Practice.test.tsx` alone passed with 183 tests, the 4 new tests among them (`-t "spec 208"`: 4 passed). The breaks of steps 2 to 6 gave the counts and tests written under step 6, each test once; the copies and the output were kept outside the repository for that run, and the patch id after them was the id of AC-1. `git apply --check` of the patch succeeded on a clean worktree of `origin/main` at `a7c8516`. The line metrics of the cause were read from the bundled font files; the app was not run on a device or simulator.

## Decisions for a human

- **The gap is `spacing.sm` (8 pt)** (assistant's choice): the same step as between the phrase and the translation of the Phrase Card (spec 195). With the empty line of the two fonts (about 4 pt under the Japanese and 9 pt over the English capitals, see "The cause"), the ink stands about 21 pt apart. `spacing.md` (12 pt) would give about 25 pt; `spacing.xs` (4) would be tighter than the cards of the design system use. Recommendation: keep `spacing.sm`; check it on a device with the first item of `human_check`.
- **The bar and the note go under the answer** (assistant's choice): while waiting, the bar drains under the empty lines of the answer, where the answer will come. The other places: over the Japanese (the faded bar would then leave its space at the top of the card, over the question), or out of the card, under it (a change of the card of spec 029 and of the tests of the bar inside the card). Recommendation: under the answer.
- **Where the leftover space goes** (assistant's choice): after the wait the faded bar (24) and, on a sentence said often, the note (about 20) keep their space at the bottom of the card, under the answer, with the card's gap: about 40 pt, or about 76 pt with the note. Taking them out after the wait would make the card shorter but would move the card (and the Japanese, which the middle centres) when the answer shows, which #832 asks not to do. Recommendation: keep the space at the bottom.
- **The card stays centred in the middle** (unchanged, spec 140): the card is only 8 pt shorter (the space of the bar and the note moved from between the two texts to under the answer), and the middle still centres it between the top and the buttons. Putting it at the top of the middle would leave the space under it instead; that is a change of `PracticeMiddle` for every practice card, not done here.
- **A screen reader** now reads the Japanese, the answer (once a word shows, #507), then the bar, in place of the Japanese, the bar, the answer. Recommendation: keep it; the bar is read last as the wait under the question.
- **The card's own spaces** (padding 24, gap 16) stay written as numbers; they equal `spacing.xl` and `spacing.lg`. Moving them to the tokens changes nothing seen and is left to a spec of the card.
- **Decision 009, item 5, spec 080, spec 200 and spec 204** are unchanged: only the place of the bar and the note in the card changes, not when the words come.
