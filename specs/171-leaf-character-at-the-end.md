---
id: 171
title: The end of a practice is greeted by a leaf character — the leaf of the logo stands up with a face (eyes that blink, gold cheeks, the logo's smile) and two leaf hands, pops in, hops with squash and stretch and waves, larger and livelier for today's amount and a milestone, while the leaves and sparkles of spec 169 fly out and float down; drawn in code, only the palette, under two seconds, still with Reduce Motion, not read by VoiceOver; home keeps the still mark of spec 169
status: approved                  # draft / approved / done (only a human can set approved)
work_item: work-items/171-leaf-character-at-the-end.md
irreversible: []
issues: [717]
human_check: [on an iPhone with a development or Release build and the chunk set on (the iOS simulator is enough for (1) to (6); (7) is on Android), the owner (1) ends a practice of もう少し練習する and sees, above 「Nフレーズ、口に出した！」, a small leaf character (72 points) pop in, hop once (squashing before and after, stretching in the air) and blink once, with nothing flying, over in under a second; (2) ends a practice that finishes today's amount (a day after the first) and sees a larger character (104 points) hop twice and wave its right hand twice while one burst of small leaves and gold sparkles flies out and floats down, over in about 1.3 seconds, and presses ホームに戻る while it plays and is home at once; (3) on a new install, finishes today's amount in the first practice and sees the largest character (148 points) hop three times, higher, and wave three times, with two bursts of larger pieces across the width of the screen, above 「今日の分は終わり」 and the gold bar and line of spec 149, over in under two seconds, with the buttons never covered; (4) with Reduce Motion on, sees in (1) to (3) the character standing still in its size from the start and nothing flying; (5) with VoiceOver on, hears nothing for the character or the pieces, and on home still hears the mark as 「今日の分は終わり」, which is the 34-point mark of spec 169, unchanged and still; (6) says whether the end screen, now taller above its words (up to 200 points at a milestone), still reads well when scrolled; (7) on Android (if at hand), sees the same, with Remove animations on and off; (8) says whether the character (pale green body with a deep green line, open eyes, gold cheeks in place of pink, leaf hands), the sizes and what Decisions for a human leaves to the owner are acceptable]
---

## Purpose

The owner wants the end of a practice praised with a full, lively animation, as Duolingo does, and liked a prototype of a leaf character with a face (blinking, cheeks, a smile) that waves, hops with squash and stretch, and throws leaves and sparkles (#717). This spec puts that character on the end screen in place of the drawn mark of spec 169, and makes it larger and livelier at each of the three sizes of specs 167 and 169 (a plain end, today's amount finished, a milestone). What spec 167 decided stays: under two seconds, never holding a button, still with Reduce Motion, not read by VoiceOver, and a quiet home.

Refs #717.

## Before this spec

The patch was made on edfc6e5 (`origin/main`, release 0.25.0). Before applying it, check, from the root of the repository:

```sh
git fetch origin
grep -c 'testID="praise-leaf"' src/PraiseMark.tsx
grep -c '} finally {' src/PraiseMark.test.tsx
git apply --check work-items/171-leaf-character-at-the-end.patch
```

The first `grep -c` must print `1` (spec 169 is merged), the second `1` (spec 170 is merged), and `git apply --check` must succeed. If either `grep -c` prints another number, stop and wait for that spec. If `git apply --check` fails, do not change the patch by hand and do not apply it with `--3way` or `--reject`: stop, write a record that names the hunks that failed (the output of `git apply --check -v work-items/171-leaf-character-at-the-end.patch`), and leave the patch to be made again on the new `origin/main`; the id of AC-1 and the counts of AC-4 and AC-5 are then written again from the new patch.

## Scope

- In scope: `src/LeafBuddy.tsx` (new), `src/Celebration.tsx`, `src/celebrationSizes.ts`, and the tests `src/LeafBuddy.test.tsx` (new), `src/Practice.test.tsx`, `src/App.test.tsx`, `src/PraiseMark.test.tsx`, `src/celebrationSizes.test.ts`
- Out of scope: every other file, including `src/PraiseMark.tsx` (the mark and the pieces are drawn as before), `src/App.tsx` (home keeps the 34-point mark of spec 169), `src/Leaf.tsx` (its outline and smile are read, not changed), `src/Practice.tsx` (it shows `Celebration` as before), `src/reduceMotion.ts`, `src/theme.ts` (no colour is added), `src/haptics.ts`, `src/milestones.ts`, `assets/`, `e2e/`, `design/`, `docs/` and `store-listing/`. No new dependency: the character is drawn with `react-native-svg` and moved with React Native's `Animated`, both already used

## The change

The change is exactly what `work-items/171-leaf-character-at-the-end.patch` makes: apply it with `git apply work-items/171-leaf-character-at-the-end.patch` and change nothing else. The patch adds no dependency, so nothing is installed. If the patch does not apply, stop as written under "Before this spec".

- **The character** (`src/LeafBuddy.tsx`, new). `LeafBuddy({ size, motion })` is a square of `size` (`praise-buddy`) drawn in layers of one 64 × 64 box. The body (`praise-buddy-leaf`) is `LEAF_BODY` of `src/Leaf.tsx` standing up, filled with the pale green `palette.leafTurning` and outlined in the deep green `palette.accent`, with its vein at the tip (deep green, half opacity) and its stem as the feet; the smile is `LEAF_HAPPY_MOUTH` of the logo in deep green (`praise-buddy-mouth`); two open eyes in deep green with an off-white glint (`praise-buddy-eye`, `palette.ground`); two cheeks in gold at 0.4 opacity (`praise-buddy-cheek`); two hands, small leaves of the same outline in deep green (`praise-buddy-hand`), the left one hanging, the right one raised. Three layers move, each a view: the whole body (`praise-buddy-body`: `translateY`, `scaleX`, `scaleY`), the eyes (`praise-buddy-eyes`, centred on their line: `scaleY`) and the right hand (`praise-buddy-arm`, centred on the shoulder: `rotate`). `motion` gives the drivers: `hop` runs from 0 to `hops`, and each hop crouches (1.16 wide, 0.82 high), flies up `lift` × `size` (0.92 wide, 1.1 high), lands (1.14 wide, 0.84 high) and rests, the feet kept on the ground; `hand` runs from 0 to `hands`, and each wave goes to −32°, to 24° and back; `blink` from 0 to 1 and back narrows the eyes to 0.1. Without `motion` it stands still with no transform. It is hidden from VoiceOver (`accessible={false}`, `accessibilityElementsHidden`, `importantForAccessibility="no-hide-descendants"`). Its test IDs start with `praise-`, as the mark's do: `leaf-` is the leaf of a phrase, which the end screen never shows (R-30).
- **The sizes** (`src/celebrationSizes.ts`). `CELEBRATIONS` gains `hops`, `lift` and `hands`, and the character is larger: a plain end 72 points, 1 hop of 0.12, no wave; today's amount 104 points, 2 hops of 0.16, 2 waves, one burst of 12, reach 100; a milestone 148 points, 3 hops of 0.22, 3 waves, two bursts of 16, reach 150. New times: `POP_MS` 400 (was 500), `HOP_MS` 380, `HAND_MS` 320, a blink at `BLINK_AT_MS` 520 lasting `BLINK_MS` 140; the bursts keep `SPARK_START_MS`, `WAVE_GAP_MS` and `SPARK_MS`. `celebrationMs` is the latest of the pop and the hops, the pop and the waves, the blink and the bursts: 0.78, 1.3 and 1.75 seconds (the plain end was 0.5). `celebrationOf` is unchanged.
- **The praise** (`src/Celebration.tsx`). `end-celebration` is as wide as the end screen (`alignSelf: 'stretch'`) and `CELEBRATIONS[size].icon` × 1.35 high (97, 140, 200 points), with the character in its centre. `end-celebration-icon` holds `LeafBuddy` and pops as before (scale 0 to 1.2 to 1 in `POP_MS`); the hops and the waves start when the pop is over, the blink once at 520 ms, in one `Animated.parallel` with the bursts, so the whole is over at `celebrationMs` and nothing loops. The pieces of spec 169 (the same kinds, colours, counts and turning) fly 1.3 × the reach across and 0.8 × down or up, then float down 36 points as they fade; at a milestone they start 1.5 times larger. When it is over, or with Reduce Motion on from the start, the character is given no `motion` and the pieces go. `pointerEvents="none"`, the hiding from VoiceOver and the following of Reduce Motion are those of spec 167.

New tests (3), in `src/LeafBuddy.test.tsx`, group "the leaf character at the end of a practice (spec 171)" (`react-native-svg` is mocked as in `src/PraiseMark.test.tsx`):

- "the character is the leaf of the logo standing up, …; only palette colours, no text, and hidden from VoiceOver (spec 171)". The body is `LEAF_BODY` in `palette.leafTurning` with a `palette.accent` line, the mouth `LEAF_HAPPY_MOUTH` in deep green, two eyes in deep green, two cheeks in gold below full opacity, two hands of `LEAF_BODY` in deep green; every fill and stroke is one of the four colours and none is `palette.sticker3` (the pink); no text; no transform without `motion`.
- "a plain end hops once and blinks; finishing today's amount is larger, hops twice and waves twice; a milestone is the largest, hops three times higher and waves three times; every hop squashes and stretches, and all of it is over within two seconds with nothing left moving (spec 171)". `Celebration` of each size is played every 20 ms to a second past its end: the hops (the body above 8% of its size) are 1, 2 and 3, the waves (the hand past −20°) 0, 2 and 3, the widths 72, 104 and 148, the height of a hop grows; each squashes (`scaleY` under 0.9, `scaleX` over 1.1) and stretches (`scaleY` over 1.05) and blinks once (eyes under 0.5); the last moving frame is before `celebrationMs`, which is at most 2000; for the second after it nothing moves and no timer is left; the stage stretches and is `icon` × 1.35 high.
- "with Reduce Motion on, the character of a milestone is still from the start: it does not hop, wave or blink, and nothing flies (spec 171)".

Changed existing tests (6), none renamed and none removed. Each keeps what it checked; what read the mark of the end reads the character, and the sizes are the new ones:

| File | Test | What changes |
|---|---|---|
| `src/Practice.test.tsx` | "the praise at the end of a practice (spec 167) › every end with a saved mark is praised: …" | The drawing in `end-celebration-icon` is `praise-buddy` (was `praise-mark`); the sizes are 72, 72, 104 and 148 (were 44, 44, 56 and 72), read from its style; with no mark saved there is no `praise-buddy` |
| `src/Practice.test.tsx` | "… (spec 167) › the praise is over within two seconds and never holds a button: …" | Not read: no `praise-buddy` without hidden elements (was `praise-mark`); at the end the drawing is still there, through `drawn()` |
| `src/Practice.test.tsx` | "… (spec 167) › with Reduce Motion on, the mark is still from the start …" | The width of a finished today's amount is 104 (was 56) |
| `src/App.test.tsx` | "the end of today's amount: … (spec 167) › a 練習する that finishes today's amount ends with the mark and its fireworks, …" | The icon of the end holds a `praise-buddy` and is 148 wide (was a `praise-mark`, 72); the mark of home is checked as before |
| `src/PraiseMark.test.tsx` | "… (spec 169) › the fireworks are small leaves of the same outline and gold sparkles in turn, …" | The icon of the end holds a `praise-buddy` of 148 (was a `praise-mark` of 72); the checks of the pieces, and that every colour on the screen is one of the four, are unchanged |
| `src/celebrationSizes.test.ts` | "the sizes of the praise at the end of a practice (spec 167) › a plain end is light, …" | The lengths are 780, 1300 and 1750 ms (the plain end was 500) |

The other tests pass unchanged, among them those of the mark of home (`src/PraiseMark.test.tsx`, the first test), the counts of spec 168, and the tests of R-30 that no `leaf-` test ID is on the end screen.

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/171-leaf-character-at-the-end.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src` piped to `git patch-id --stable` prints the same id as `git patch-id --stable < work-items/171-leaf-character-at-the-end.patch` (`c4de3bea82e2714acb9538bc03eab767c8908611` when this spec was written) |
| AC-2 | The three new tests and the changed ones pass | The commands of "The tests (AC-2)" below: the run exits 0, the `Tests:` line in `ac2.txt` counts no `failed`, and each of the fourteen tests listed there is `passed` in `ac2-names.txt` (14 passed when this spec was written) |
| AC-3 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` prints only the files in Scope, `specs/171-leaf-character-at-the-end.md`, `work-items/171-leaf-character-at-the-end.md`, `work-items/171-leaf-character-at-the-end.patch`, and files under `.koba/evidence/171/`; no file under `assets/` and no `package.json` or `package-lock.json` |
| AC-4 | The tests catch pink cheeks, a milestone that hops once, hops with no squash, a hand that does not wave, eyes that do not blink, a praise longer than two seconds, a motion that loops past the end, and, as in specs 167 and 169, Reduce Motion ignored and a praise that takes the touch | The steps of "Breaking the app (AC-4)" below |
| AC-5 | The checks pass, and the tests are 3 more | `.koba/verify.sh` passes, and its `Tests:` line counts 3 tests more than the `Tests:` line of `.koba/evidence/171/baseline.txt`, the summary `koba-run` keeps of its run on the branch before the change (do not write that file by hand) (970 against 967 when this spec was written: 3 added, 6 changed, none renamed or removed) |

## The tests (AC-2)

```sh
mkdir -p .koba/evidence/171
E=.koba/evidence/171
T='spec 167|spec 169|spec 171|a phrase said for the first time is listed'
npx jest src/App.test.tsx src/Practice.test.tsx src/celebrationSizes.test.ts src/PraiseMark.test.tsx src/LeafBuddy.test.tsx -t "$T" --json --outputFile=$E/ac2.json > $E/ac2-full.txt 2>&1
grep -e '● ' -e 'Tests:' $E/ac2-full.txt > $E/ac2.txt
node -e 'for (const f of require("./.koba/evidence/171/ac2.json").testResults) for (const a of f.assertionResults) if (a.status !== "pending") console.log(a.status + " | " + a.fullName)' > $E/ac2-names.txt
command rm $E/ac2.json $E/ac2-full.txt
```

`ac2.json` holds the absolute paths of the test files, so it is removed once the names are read; it is never committed.

The fourteen tests (each must be `passed` in `ac2-names.txt`):

1. `src/LeafBuddy.test.tsx` "the leaf character at the end of a practice (spec 171) the character is the leaf of the logo standing up, …" (new)
2. `src/LeafBuddy.test.tsx` "… (spec 171) a plain end hops once and blinks; …" (new)
3. `src/LeafBuddy.test.tsx` "… (spec 171) with Reduce Motion on, the character of a milestone is still from the start …" (new)
4. `src/PraiseMark.test.tsx` "the drawn mark of a finished day and its fireworks (spec 169) the mark is the leaf of the app icon, …" (unchanged)
5. `src/PraiseMark.test.tsx` "… (spec 169) the fireworks are small leaves of the same outline and gold sparkles in turn, …"
6. `src/Practice.test.tsx` "the end screen lists what was practised a phrase said for the first time is listed with the others, and no phrase twice" (unchanged)
7. `src/Practice.test.tsx` "the praise at the end of a practice (spec 167) every end with a saved mark is praised: …"
8. `src/Practice.test.tsx` "… (spec 167) the praise is over within two seconds and never holds a button: …"
9. `src/Practice.test.tsx` "… (spec 167) with Reduce Motion on, the mark is still from the start …"
10. `src/App.test.tsx` "… (spec 146) once today's amount is done, the same card has a mark at its top right in place of 「できた！」 (spec 167), …" (unchanged)
11. `src/App.test.tsx` "… (spec 146) 「10問・約3分」, 「10問で終わります」 and the mark that took the place of 「できた！」 (spec 167) stop at MAX_FONT_SCALE, …" (unchanged)
12. `src/App.test.tsx` "… (spec 148) … the small gold mark went with 「できた！」 (spec 167) and the card has the mark only (spec 148)" (unchanged)
13. `src/App.test.tsx` "the end of today's amount: the praise on the end screen, a still mark on home (spec 167) a 練習する that finishes today's amount ends with the mark and its fireworks, …"
14. `src/celebrationSizes.test.ts` "the sizes of the praise at the end of a practice (spec 167) a plain end is light, …"

## Breaking the app (AC-4)

Run the steps after the change is committed on the branch, in one shell (zsh or bash) on macOS (the `sed -i ''` lines are for its BSD sed), from the root of the repository. Every run goes through `run`, which runs the fourteen tests of AC-2 and keeps the lines that count in `.koba/evidence/171/ac4.txt`; `st` adds the size of the break to the same file. Each run is 14 tests (the others of the five files are skipped). What counts in each step is that the tests it names fail and every other of the fourteen passes; if a test with spec 167, 169 or 171 in its name was merged before the run, the totals differ by that many, and the names still decide.

1. Keep copies of the files the steps change (all temporary), and set the helpers:

```sh
mkdir -p .bak/s171 .koba/evidence/171
: > .koba/evidence/171/ac4.txt
for f in LeafBuddy.tsx Celebration.tsx celebrationSizes.ts; do command cp -f "src/$f" ".bak/s171/$f.orig"; done
put_back() { for f in LeafBuddy.tsx Celebration.tsx celebrationSizes.ts; do command cp -f ".bak/s171/$f.orig" "src/$f"; done; }
T='spec 167|spec 169|spec 171|a phrase said for the first time is listed'
run() { echo "== $*" >> .koba/evidence/171/ac4.txt; npx jest src/App.test.tsx src/Practice.test.tsx src/celebrationSizes.test.ts src/PraiseMark.test.tsx src/LeafBuddy.test.tsx -t "$T" 2>&1 | grep -e '  ● ' -e 'Tests:' | tee -a .koba/evidence/171/ac4.txt; }
st() { git diff --no-index --stat ".bak/s171/$1.orig" "src/$1" | tail -1 | tee -a .koba/evidence/171/ac4.txt; }
```

2. **Pink cheeks** (a sticker colour, outside the four):

```sh
sed -i '' 's/cx={21.5} cy={41.5} r={3} fill={palette.gold}/cx={21.5} cy={41.5} r={3} fill={palette.sticker3}/' src/LeafBuddy.tsx
st LeafBuddy.tsx; run 2; put_back
```

`st` must show 1 insertion and 1 deletion. The run must report 2 failed and 12 passed: tests 1 and 5 (the second checks every colour on the screen, the character included).

3. **A milestone hops once:**

```sh
sed -i '' 's/hops: 3, lift: 0.22/hops: 1, lift: 0.22/' src/celebrationSizes.ts
st celebrationSizes.ts; run 3; put_back
```

1 insertion and 1 deletion; 1 failed (test 2) and 13 passed.

4. **The hops do not squash or stretch** (`scaleY` stays 1):

```sh
sed -i '' 's/outputRange: frames.map((f) => f.sy) })/outputRange: frames.map(() => 1) })/' src/LeafBuddy.tsx
st LeafBuddy.tsx; run 4; put_back
```

1 insertion and 1 deletion; 1 failed (test 2) and 13 passed.

5. **The hand does not wave** (it rises to −10°, under the line of −20°):

```sh
sed -i '' 's/{ t: 0.25, deg: -32 }/{ t: 0.25, deg: -10 }/' src/LeafBuddy.tsx
st LeafBuddy.tsx; run 5; put_back
```

1 insertion and 1 deletion; 1 failed (test 2) and 13 passed.

6. **The eyes do not blink:**

```sh
sed -i '' 's/outputRange: \[1, 0.1\]/outputRange: [1, 1]/' src/LeafBuddy.tsx
st LeafBuddy.tsx; run 6; put_back
```

1 insertion and 1 deletion; 1 failed (test 2) and 13 passed.

7. **The praise is longer than two seconds** (a milestone becomes 2.2 seconds):

```sh
sed -i '' 's/^export const HOP_MS = 380;/export const HOP_MS = 600;/' src/celebrationSizes.ts
st celebrationSizes.ts; run 7; put_back
```

1 insertion and 1 deletion; 3 failed (tests 2, 8 and 14) and 11 passed.

8. **A motion that loops past the end** (a loop after the blink, so the praise never ends):

```sh
sed -i '' 's/^\(        Animated.timing(blink, { toValue: 0, duration: BLINK_MS \/ 2, easing: Easing.linear, useNativeDriver: false }),\)$/\1 Animated.loop(Animated.delay(900)),/' src/Celebration.tsx
st Celebration.tsx; run 8; put_back
```

1 insertion and 1 deletion; 2 failed (tests 2 and 8) and 12 passed.

9. **Reduce Motion is ignored** (as step 9 of spec 169):

```sh
sed -i '' 's/const still = reduce === true || over;/const still = over;/; s/    if (reduce) {/    if (reduce === undefined) {/' src/Celebration.tsx
st Celebration.tsx; run 9; put_back
```

2 insertions and 2 deletions; 2 failed (tests 3 and 9) and 12 passed.

10. **The praise takes the touch** (as step 8 of spec 169):

```sh
sed -i '' 's/pointerEvents="none"/pointerEvents="auto"/' src/Celebration.tsx
st Celebration.tsx; run 10; put_back
```

1 insertion and 1 deletion; 2 failed (tests 8 and 13) and 12 passed.

11. Remove the copies and check that nothing is left changed:

```sh
git diff origin/main...HEAD -- src | git patch-id --stable | tee -a .koba/evidence/171/ac4.txt
command rm .bak/s171/*.orig && rmdir .bak/s171 .bak
git status --short -- . ':!.koba'
```

The patch id must be the id of AC-1, and `git status` must print nothing. `.bak/` is never committed.

## Seen when this spec was written

On edfc6e5: `.koba/verify.sh` passed with 967 tests before the change (on a clean checkout of edfc6e5), and with the patch applied (not committed) lint, the type check and 970 tests passed. The run of AC-2 reported 14 passed. Steps 2 to 10, run on the uncommitted change, reported: step 2 2 failed (tests 1 and 5), step 3 1 failed (test 2), step 4 1 failed (test 2), step 5 1 failed (test 2), step 6 1 failed (test 2), step 7 3 failed (tests 2, 8 and 14), step 8 2 failed (tests 2 and 8), step 9 2 failed (tests 3 and 9), step 10 2 failed (tests 8 and 13), each with 14 tests run and the others skipped, and each `st` as written above. The id of AC-1 was taken from the change with `git add -N` for the two new files, since nothing was committed. The character was drawn as a still SVG (five frames of a hop and the three sizes mid-burst) by a script that follows `src/LeafBuddy.tsx`, and looked at as a picture outside the app; nothing was looked at on a simulator or a device, and no native build was made: that is the human check.

## Decisions for a human

- **Drawn in code, not Rive or Lottie** (#717 left the way open). The character is drawn with `react-native-svg` and moved with `Animated`, both already dependencies, so nothing is installed and no native build changes. Rive (a state machine and an editor) or Lottie (a designer's After Effects file) would each be a new dependency with a native module, which is the owner's decision and not this spec's. They would suit a richer animation made by a designer; if the owner wants that, it is a later spec, and `LeafBuddy` is where it would go.
- **The cheeks are gold, not pink.** The pink of the prototype is outside the palette of spec 148 (the nearest is `sticker3`, #F6C7B8, a sticker colour), so the cheeks are `palette.gold` at 0.4 opacity, which reads as a warm tan on the pale green. Other ways: the off-white (barely seen on the pale green), or adding a blush pink to the palette (the owner's decision; the tests of the four colours would then name it).
- **The body is pale green with a deep green line.** The icon's leaf is off-white on a deep green disc; on the off-white ground of the end screen an off-white body would vanish, and a disc behind a hopping character would look like a sticker. The logo outlines its leaf in the ink, which is not one of the four colours of #717, so the line is the deep green.
- **The eyes are open.** The logo's happy eyes are closed curves, which cannot blink; the character has open eyes with an off-white glint, and keeps the logo's smile. Its face is then the face of no state of a phrase (R-30 is about the leaf of a phrase).
- **The character takes the place of the mark at the end; home is unchanged.** The end screen no longer shows the disc and sparkles of spec 169; home keeps that 34-point mark, still, read as 「今日の分は終わり」. Another way is the character beside or above the mark (more detail in the same space).
- **"The whole screen" is the width above the words.** The stage is as wide as the end screen and 97, 140 or 200 points high (it was 66, 84 or 108), and at a milestone the pieces fly up to about 195 points to each side, across an iPhone's width, over the words but with no touch. It never covers the buttons, which are below the scroll view. A full-screen overlay over the words was left out: it would hide what was practised while it plays. The cost is that the words of the end start lower, by up to 92 points at a milestone; scrolling is as before.
- **The lengths.** A plain end is 0.78 seconds (was 0.5) to fit one hop; today's amount 1.3 and a milestone 1.75, as before. There is no loop: the blink is once, inside the praise, so the character stands still and no timer is left when it is over. A blink every few seconds while the end screen stays open was left out (it would be a timer that never ends; the tests of spec 167 check that none is left).
- **The fireworks are those of spec 169, kept.** The same 12 and 16 × 2 pieces (gold sparkles and deep green and pale green leaves, the leaves turning), now flying wider than high and floating 36 points down as they fade, and 1.5 times larger at a milestone, so the counts of specs 167 to 169 and their tests keep their meaning.
- **The sizes** (assistant's choice): 72, 104 and 148 points, so that a plain end is still small and a milestone fills the top of the screen; the hop is 0.12, 0.16 and 0.22 of the size; waves 0, 2 and 3.
- **Test IDs and names.** The parts are `praise-buddy-…`, because the tests of R-30 refuse any `leaf-…` test ID on the end screen. The tests of spec 167 that say "mark" for the end are not renamed, so the names of AC-2 stay those of spec 169; renaming them to "character" is a choice for later.
- **Not seen on a device.** The nested transforms (a turning hand inside a squashed body) and the pieces drawn outside the stage are not checked on iOS or Android; that is the human check.
- **Docs (not changed here; for the owner's docs pull request)**: `docs/requirements.md` and `docs/requirements.ja.md`, row R-33, say every end screen with a record opens with the praise mark (the leaf of the app icon on a deep green disc) that pops in; they may say "opens with a leaf character that pops in, hops and waves, more for today's amount and a milestone", with a line "Changed on 2026-12-27 (#717, spec 171)", while home keeps the mark. `docs/decisions/011-redesign-practice-first.md` and its `.ja.md` may add a line for #717 and spec 171 under "Later changes".
