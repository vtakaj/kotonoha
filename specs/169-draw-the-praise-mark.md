---
id: 169
title: The praise is drawn, not an emoji — the 🎉 of spec 167 becomes the leaf of the app icon on a deep green disc with gold sparkles, still on home and popping in at the end, and the round dots of the fireworks become small leaves and gold sparkles; only the palette's deep green, pale green, gold and off-white; sizes, lengths, Reduce Motion and VoiceOver as in spec 167
status: done                      # draft / approved / done (only a human can set approved)
work_item: work-items/169-draw-the-praise-mark.md
irreversible: []
issues: [709]
human_check: [on an iPhone with a development or Release build and the chunk set on (the iOS simulator is enough for (1) to (6); (7) is on Android), the owner (1) finishes today's amount and sees on home, at the top right of the card beside 今日のひとこと目 and the date, the leaf of the app icon (off-white, with its happy face) on a small deep green disc with gold sparkles, still, where the 🎉 was, and says whether it reads at 34 points and does not look like a second logo under the header; (2) ends a practice of もう少し練習する and sees the mark pop in above 「Nフレーズ、口に出した！」 and settle, with nothing flying; (3) ends a practice that finishes today's amount (a day after the first) and sees a larger mark with one burst of small leaves (deep green and pale green) and gold sparkles, the leaves turning as they fly, over in about 1.3 seconds, and presses ホームに戻る while it plays and is home at once; (4) on a new install, finishes today's amount in the first practice and sees the largest mark with two bursts, above 「今日の分は終わり」 and the gold bar and line of spec 149, over in under two seconds; (5) with Reduce Motion on, sees in (2) to (4) the mark in its size from the start and nothing flying; (6) with VoiceOver on, hears the mark of home as 「今日の分は終わり」 (an image) and nothing for the mark or the pieces of the end screen; at the largest accessibility text size, sees the mark of home stay 34 points beside the larger title; (7) on Android (if at hand), sees the same mark as on the iPhone, with Remove animations on and off; (8) says whether the design (the icon's leaf on a disc with sparkles, the confetti of leaves and sparkles) and what Decisions for a human leaves to the owner are acceptable]
---

## Purpose

Spec 167 praised the end of a practice with the 🎉 emoji and round dots in the sticker colours. An emoji looks different on iPhone and Android, and neither it nor the sticker colours sit in the deep green, warm off-white and gold of spec 148. The owner asked for a drawn picture and animation in place of the ready-made emoji, in the palette, with the leaf of the app icon as a motif (#709). This spec draws one mark of a finished day, the leaf of the app icon on a deep green disc with gold sparkles, and uses it in both places the 🎉 was; the fireworks become small leaves and gold sparkles. Everything else spec 167 decided stays: the three sizes, the lengths, that the praise never holds a button, Reduce Motion and what VoiceOver reads.

Refs #709.

## Before this spec

The patch was made on b3e471a (`origin/main`, release 0.24.0). Before applying it, check, from the root of the repository:

```sh
git fetch origin
grep -c "const celebrationOf" src/celebrationSizes.ts
grep -c "toHaveLength(32);" src/App.test.tsx
git apply --check work-items/169-draw-the-praise-mark.patch
```

The first `grep -c` must print `1` (spec 167 is merged), the second `1` (spec 168 is merged), and `git apply --check` must succeed. If either `grep -c` prints `0`, stop and wait for that spec. If `git apply --check` fails, do not change the patch by hand and do not apply it with `--3way` or `--reject`: stop, write a record that names the hunks that failed (the output of `git apply --check -v work-items/169-draw-the-praise-mark.patch`), and leave the patch to be made again on the new `origin/main`; the id of AC-1 and the counts of AC-4 and AC-5 are then written again from the new patch.

## Scope

- In scope: `src/PraiseMark.tsx` (new), `src/Celebration.tsx`, `src/App.tsx`, `src/Leaf.tsx` (its outline and happy face are exported, unchanged), `src/celebrationSizes.ts` (comments only), and the tests `src/PraiseMark.test.tsx` (new), `src/App.test.tsx`, `src/Practice.test.tsx`
- Out of scope: every other file, including `src/Practice.tsx` (it shows `Celebration` as before), `src/reduceMotion.ts`, the values of `src/celebrationSizes.ts` (sizes, counts, reach and times), `src/theme.ts` (no colour is added), `src/haptics.ts` and `src/milestones.ts`, `assets/` (no image file is added), `e2e/`, `design/`, `docs/` and `store-listing/`. No new dependency: the mark is drawn with `react-native-svg`, already used by the logo and the icons, and moved with React Native's `Animated`

## The change

The change is exactly what `work-items/169-draw-the-praise-mark.patch` makes: apply it with `git apply work-items/169-draw-the-praise-mark.patch` and change nothing else. The patch adds no dependency, so nothing is installed. If the patch does not apply, stop as written under "Before this spec".

- **The mark** (`src/PraiseMark.tsx`, new). `PraiseMark({ size })` is an SVG of `size` × `size` on a view box of 48 × 48 (`praise-mark`): a deep green disc (`praise-disc`, `palette.accent`, r 17); in it the leaf of the logo, at 0.6 of its size and turned 28° as in `src/Leaf.tsx`, filled with the off-white `palette.ground` (`praise-leaf`), with its stem in the off-white, its vein in the pale green `palette.leafTurning`, and the happy face of the logo (closed eyes and an open smile) in deep green; and three four-pointed sparkles (`praise-sparkle`) in `palette.gold` at the top right (the largest), the top left and the bottom right. It is the app icon made small: an off-white leaf with a face on deep green, with gold. It is only drawn (`accessible={false}`, `accessibilityElementsHidden`, `importantForAccessibility="no-hide-descendants"`); whoever shows it names it or hides it. `PraisePiece({ kind, colour })` is a piece of the fireworks, 12 × 12: a small leaf of the same outline (`praise-piece-leaf`) or a sparkle (`praise-piece-sparkle`), in one colour.
- **The leaf is one** (`src/Leaf.tsx`). Its outline and the happy face become the exported constants `LEAF_BODY`, `LEAF_HAPPY_EYES` and `LEAF_HAPPY_MOUTH` (the same strings as before), so the mark draws the very leaf of the logo. The logo does not change.
- **Home** (`src/App.tsx`, `Dashboard`). The `today-done-icon` of spec 167 is a view of 34 × 34 (`TODAY_DONE_MARK`, the line height the 🎉 had) holding `PraiseMark` of 34, in place of the text 🎉. It keeps `accessible`, `accessibilityRole="image"` and `accessibilityLabel="今日の分は終わり"`, its place after 今日のひとこと目 and the date, and it does not move. As a drawing it does not follow the text size: the 🎉 grew up to `MAX_FONT_SCALE` (1.4), the mark stays 34.
- **The praise** (`src/Celebration.tsx`). `end-celebration-icon` is an animated view of the size of `CELEBRATIONS[size].icon` (44, 56, 72) holding `PraiseMark` of that size, and pops as the 🎉 did (scale 0 to 1.2 to 1 in `POP_MS`, the same opacity). Each piece of a burst (`end-celebration-spark`, 12 × 12, no fill or rounding of its own) holds a `PraisePiece`, in turn a gold sparkle, a deep green leaf, a gold sparkle and a pale green leaf (`palette.leafTurning`), so 12 and 16 pieces are half sparkles and half leaves; a leaf turns 120° as it flies, every other one the other way, and a sparkle does not turn. The paths, the timing, the fading and shrinking, `pointerEvents="none"`, the hiding from VoiceOver and Reduce Motion are those of spec 167.
- **The sizes** (`src/celebrationSizes.ts`): only the comments, which named the 🎉. `CELEBRATIONS`, `celebrationMs` and `celebrationOf` are unchanged: 44, 56 and 72 points; 0, 12 and 32 pieces (16 × 2); 0.5, 1.3 and 1.75 seconds.

New tests (2), in `src/PraiseMark.test.tsx`, group "the drawn mark of a finished day and its fireworks (spec 169)" (`react-native-svg` is mocked as in `src/Leaf.test.tsx`, so the colours are read as written):

- "the mark is the leaf of the app icon, off-white with its happy face, on a deep green disc with three gold sparkles; only palette colours, no emoji, and hidden from VoiceOver (spec 169)". The leaf is `LEAF_BODY` in `palette.ground`, the eyes and the mouth are those of the logo in `palette.accent`, the disc is `palette.accent`, the three sparkles `palette.gold`; every fill and stroke is one of `palette.accent`, `palette.leafTurning`, `palette.gold` and `palette.ground`; no 🎉 is in the tree.
- "the fireworks are small leaves of the same outline and gold sparkles in turn, the leaves deep green and pale green and turning as they fly; every piece is from the palette (spec 169)". `Celebration` of a milestone, 100 ms in: the mark is 72, there are 32 pieces, each with one drawing and no round fill; 16 gold sparkles, 8 deep green and 8 pale green leaves drawn with `LEAF_BODY`; 800 ms in, 8 leaves have turned one way and 8 the other (more than 10°), and no sparkle has turned.

Changed existing tests (8), seven of them renamed (their names said 🎉); none removed. Each keeps what it checked; only what read the emoji reads the drawn mark:

| File | Test (new name, where renamed) | What changes |
|---|---|---|
| `src/Practice.test.tsx` | "the end screen lists what was practised › a phrase said for the first time is listed with the others, and no phrase twice" (not renamed) | The praise (`end-celebration`) is the first child of the end and the title the second; the first texts are `['2フレーズ、口に出した！', '言えた 1・言えなかった 1']` (the 🎉 was a text before them) |
| `src/Practice.test.tsx` | "the praise at the end of a practice (spec 167) › every end with a saved mark is praised: a light mark for a plain end, …, a larger mark and two bursts …"; "🎉" became "mark" | The size is `width` and `height` of `end-celebration-icon` and of its `praise-mark` (44, 44, 56, 72) in place of `fontSize`; the cap of the text size (`maxFontSizeMultiplier` 1.4) becomes a fixed size (jest's window has a font scale of 2); the praise comes before the title by place; with no mark saved there is no `praise-mark` |
| `src/Practice.test.tsx` | "… (spec 167) › the praise is over within two seconds …, then the pieces go, the mark stays still and no timer is left (spec 167)"; was "… then the dots go, the 🎉 stays still …" | Not read: no `praise-mark` without hidden elements (was no text 🎉); at the end the `praise-mark` is still there (was the text 🎉) |
| `src/Practice.test.tsx` | "… (spec 167) › with Reduce Motion on, the mark is still from the start and no piece flies; turned on while it plays, the pieces go at once (spec 167)"; was "… the 🎉 is still … no dot flies; … the dots go …" | The size is the `width` 56 (was `fontSize`) |
| `src/App.test.tsx` | "… (spec 146) › once today's amount is done, the same card has a mark at its top right in place of 「できた！」 (spec 167), …"; "a 🎉" became "a mark" | `today-done-icon` is 34 × 34 and holds a `praise-mark` of 34 (was the text 🎉, 28 on 34, heavy, ink); the first texts of the card are 今日のひとこと目, the date and the first words (the 🎉 was the third) |
| `src/App.test.tsx` | "… (spec 146) › 「10問・約3分」, 「10問で終わります」 and the mark that took the place of 「できた！」 (spec 167) stop at MAX_FONT_SCALE, …"; "the 🎉" became "the mark" | `today-done-icon` stays 34 × 34 at jest's font scale of 2 (was `maxFontSizeMultiplier` of `MAX_FONT_SCALE`) |
| `src/App.test.tsx` | "… (spec 148) › … once today's amount is done, the small gold mark went with 「できた！」 (spec 167) and the card has the mark only (spec 148)"; "the 🎉 only" became "the mark only" | The comment over the check that no view of the card is filled gold says the sparkles of the drawn mark are gold and checked in `src/PraiseMark.test.tsx`; no assertion changes |
| `src/App.test.tsx` | "the end of today's amount: the praise on the end screen, a still mark on home (spec 167) › a 練習する that finishes today's amount ends with the mark and its fireworks, …, a still mark at the top right of the card read as 今日の分は終わり, …"; group and test, "🎉" became "mark" | The icon of the end holds a `praise-mark` and is 72 wide (was the text 🎉 of `fontSize` 72); `today-done-icon` holds a `praise-mark` (was the text 🎉); its role, name, no transform and no opacity are checked as before |

The other tests (the logo, `src/Leaf.test.tsx`, the counts of spec 168, `src/celebrationSizes.test.ts`) pass unchanged.

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/169-draw-the-praise-mark.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src` piped to `git patch-id --stable` prints the same id as `git patch-id --stable < work-items/169-draw-the-praise-mark.patch` (`471db173786490cfd6f30411ecf66e686b89d528` when this spec was written) |
| AC-2 | The two new tests and the changed ones pass | The commands of "The tests (AC-2)" below: the run exits 0, the `Tests:` line in `ac2.txt` counts no `failed`, and each of the eleven tests listed there is `passed` in `ac2-names.txt` (11 passed when this spec was written) |
| AC-3 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` prints only the files in Scope, `specs/169-draw-the-praise-mark.md`, `work-items/169-draw-the-praise-mark.md`, `work-items/169-draw-the-praise-mark.patch`, and files under `.koba/evidence/169/`; no file under `assets/` and no `package.json` or `package-lock.json` |
| AC-4 | The tests catch a colour outside the palette, a leaf that is not the icon's, pieces with no drawing, fireworks with no leaves, leaves that do not turn, a mark of home of another size, and, as in spec 167, a mark of home with no name, a praise that takes the touch and Reduce Motion ignored | The steps of "Breaking the app (AC-4)" below |
| AC-5 | The checks pass, and the tests are 2 more | `.koba/verify.sh` passes, and its `Tests:` line counts 2 tests more than the `Tests:` line of `.koba/evidence/169/baseline.txt`, the summary `koba-run` keeps of its run on the branch before the change (do not write that file by hand) (967 against 965 when this spec was written: 2 added, 8 changed of which 7 renamed, none removed) |

## The tests (AC-2)

```sh
mkdir -p .koba/evidence/169
E=.koba/evidence/169
T='spec 167|spec 169|a phrase said for the first time is listed'
npx jest src/App.test.tsx src/Practice.test.tsx src/celebrationSizes.test.ts src/PraiseMark.test.tsx -t "$T" --json --outputFile=$E/ac2.json > $E/ac2-full.txt 2>&1
grep -e '● ' -e 'Tests:' $E/ac2-full.txt > $E/ac2.txt
node -e 'for (const f of require("./.koba/evidence/169/ac2.json").testResults) for (const a of f.assertionResults) if (a.status !== "pending") console.log(a.status + " | " + a.fullName)' > $E/ac2-names.txt
command rm $E/ac2.json $E/ac2-full.txt
```

`ac2.json` holds the absolute paths of the test files, so it is removed once the names are read; it is never committed. `-t` picks the tests whose names have spec 167 or spec 169 (the renamed ones keep spec 167 in their names) and the one changed test of the end screen.

The eleven tests (each must be `passed` in `ac2-names.txt`):

1. `src/PraiseMark.test.tsx` "the drawn mark of a finished day and its fireworks (spec 169) the mark is the leaf of the app icon, …" (new)
2. `src/PraiseMark.test.tsx` "the drawn mark of a finished day and its fireworks (spec 169) the fireworks are small leaves of the same outline and gold sparkles in turn, …" (new)
3. `src/Practice.test.tsx` "the end screen lists what was practised a phrase said for the first time is listed with the others, and no phrase twice"
4. `src/Practice.test.tsx` "the praise at the end of a practice (spec 167) every end with a saved mark is praised: a light mark for a plain end, …"
5. `src/Practice.test.tsx` "the praise at the end of a practice (spec 167) the praise is over within two seconds and never holds a button: …"
6. `src/Practice.test.tsx` "the praise at the end of a practice (spec 167) with Reduce Motion on, the mark is still from the start …"
7. `src/App.test.tsx` "… (spec 146) once today's amount is done, the same card has a mark at its top right in place of 「できた！」 (spec 167), …"
8. `src/App.test.tsx` "… (spec 146) 「10問・約3分」, 「10問で終わります」 and the mark that took the place of 「できた！」 (spec 167) stop at MAX_FONT_SCALE, …"
9. `src/App.test.tsx` "… (spec 148) … the small gold mark went with 「できた！」 (spec 167) and the card has the mark only (spec 148)"
10. `src/App.test.tsx` "the end of today's amount: the praise on the end screen, a still mark on home (spec 167) a 練習する that finishes today's amount ends with the mark and its fireworks, …"
11. `src/celebrationSizes.test.ts` "the sizes of the praise at the end of a practice (spec 167) a plain end is light, …" (unchanged)

## Breaking the app (AC-4)

Run the steps after the change is committed on the branch, in one shell (zsh or bash) on macOS (the `sed -i ''` lines are for its BSD sed), from the root of the repository. Every run goes through `run`, which runs the eleven tests of AC-2 and keeps the lines that count in `.koba/evidence/169/ac4.txt`; `st` adds the size of the break to the same file. Each run is 11 tests (the others of the four files are skipped). What counts in each step is that the tests it names fail and every other of the eleven passes; if a test with spec 167 or spec 169 in its name was merged before the run, the totals differ by that many, and the names still decide.

1. Keep copies of the files the steps change (all temporary), and set the helpers:

```sh
mkdir -p .bak/s169 .koba/evidence/169
: > .koba/evidence/169/ac4.txt
for f in App.tsx Celebration.tsx PraiseMark.tsx; do command cp -f "src/$f" ".bak/s169/$f.orig"; done
put_back() { for f in App.tsx Celebration.tsx PraiseMark.tsx; do command cp -f ".bak/s169/$f.orig" "src/$f"; done; }
T='spec 167|spec 169|a phrase said for the first time is listed'
run() { echo "== $*" >> .koba/evidence/169/ac4.txt; npx jest src/App.test.tsx src/Practice.test.tsx src/celebrationSizes.test.ts src/PraiseMark.test.tsx -t "$T" 2>&1 | grep -e '  ● ' -e 'Tests:' | tee -a .koba/evidence/169/ac4.txt; }
st() { git diff --no-index --stat ".bak/s169/$1.orig" "src/$1" | tail -1 | tee -a .koba/evidence/169/ac4.txt; }
```

2. **A sparkle of the mark in a colour outside the four** (a sticker colour):

```sh
sed -i '' 's/d={sparklePath(40.5, 8.5, 6.5)} fill={palette.gold}/d={sparklePath(40.5, 8.5, 6.5)} fill={palette.sticker1}/' src/PraiseMark.tsx
st PraiseMark.tsx; run 2; put_back
```

`st` must show 1 insertion and 1 deletion. The run must report 2 failed and 9 passed: tests 1 and 2 of AC-2 (the second also checks every colour on the screen, the mark included).

3. **The leaf of the mark is not the leaf of the icon:**

```sh
sed -i '' 's/d={LEAF_BODY} fill={palette.ground}/d="M24 2L41 30L7 30Z" fill={palette.ground}/' src/PraiseMark.tsx
st PraiseMark.tsx; run 3; put_back
```

1 insertion and 1 deletion; 1 failed (test 1) and 10 passed.

4. **The pieces of the fireworks have no drawing:**

```sh
sed -i '' 's/<PraisePiece kind={piece.kind} colour={piece.colour} \/>/{null}/' src/Celebration.tsx
st Celebration.tsx; run 4; put_back
```

1 insertion and 1 deletion; 1 failed (test 2) and 10 passed.

5. **The fireworks have no deep green leaves** (they become deep green sparkles):

```sh
sed -i '' "s/{ kind: 'leaf', colour: palette.accent }/{ kind: 'sparkle', colour: palette.accent }/" src/Celebration.tsx
st Celebration.tsx; run 5; put_back
```

1 insertion and 1 deletion; 1 failed (test 2) and 10 passed.

6. **The mark of home is of another size** (48 in place of 34):

```sh
sed -i '' 's/^const TODAY_DONE_MARK = 34;/const TODAY_DONE_MARK = 48;/' src/App.tsx
st App.tsx; run 6; put_back
```

1 insertion and 1 deletion; 2 failed (tests 7 and 8) and 9 passed.

7. **The mark of home has no name for VoiceOver** (as step 7 of spec 167):

```sh
sed -i '' 's/accessibilityLabel="今日の分は終わり"/accessibilityLabel={undefined}/' src/App.tsx
st App.tsx; run 7; put_back
```

1 insertion and 1 deletion; 1 failed (test 10) and 10 passed.

8. **The praise takes the touch** (as step 4 of spec 167):

```sh
sed -i '' 's/pointerEvents="none"/pointerEvents="auto"/' src/Celebration.tsx
st Celebration.tsx; run 8; put_back
```

1 insertion and 1 deletion; 2 failed (tests 10 and 5) and 9 passed.

9. **Reduce Motion is ignored** (as step 6 of spec 167):

```sh
sed -i '' 's/const still = reduce === true || over;/const still = over;/; s/    if (reduce) {/    if (reduce === undefined) {/' src/Celebration.tsx
st Celebration.tsx; run 9; put_back
```

2 insertions and 2 deletions; 1 failed (test 6) and 10 passed.

10. **The leaves of the fireworks do not turn:**

```sh
sed -i '' 's/(i % 4 === 1 ? 120 : -120)/(i % 4 === 1 ? 0 : 0)/' src/Celebration.tsx
st Celebration.tsx; run 10; put_back
```

1 insertion and 1 deletion; 1 failed (test 2) and 10 passed.

11. Remove the copies and check that nothing is left changed:

```sh
git diff origin/main...HEAD -- src | git patch-id --stable | tee -a .koba/evidence/169/ac4.txt
command rm .bak/s169/*.orig && rmdir .bak/s169 .bak
git status --short -- . ':!.koba'
```

The patch id must be the id of AC-1, and `git status` must print nothing. `.bak/` is never committed.

## Seen when this spec was written

On b3e471a: `.koba/verify.sh` passed with 965 tests before the change, and with the patch applied (not committed) lint, the type check and 967 tests passed. The run of AC-2 reported 11 passed. Steps 2 to 10, run on the uncommitted change, reported: step 2 2 failed (tests 1 and 2), step 3 1 failed (test 1), step 4 1 failed (test 2), step 5 1 failed (test 2), step 6 2 failed (tests 7 and 8), step 7 1 failed (test 10), step 8 2 failed (tests 10 and 5), step 9 1 failed (test 6), step 10 1 failed (test 2), each with 11 tests run and the others skipped, and each `st` as written above; the id of step 11 was taken from the change put in the index with `git add -N` for the two new files, since nothing was committed, and was the id of AC-1. The mark was drawn as a still SVG of the three sizes, the mark of home on a mock of the card and bursts at three moments, and looked at as a picture outside the app; nothing was looked at on a simulator or a device: that is the human check.

## Decisions for a human

- **The design: the app icon made small** (assistant's choice among the leaf ideas of #709). One mark of a finished day, used on home and at the end: the off-white leaf of the icon with its happy face on a deep green disc, as on the icon, and three gold sparkles outside the disc, which say "done" and keep it apart from the logo of the header (a leaf with no disc and no gold). Other ways were left out: a leaf alone (too close to the logo beside it), the leaf with a gold ribbon or a crown (more detail than 34 points can show), and drawing the 🎉 itself in the palette (still a party popper, with no tie to the app).
- **The confetti are leaves and sparkles.** Half gold sparkles, half small leaves of the same outline, in turn deep green and pale green; the leaves turn as they fly. Off-white is the leaf of the mark only: a piece in off-white would not be seen on the off-white ground of the end screen. The pale green of the pieces is `palette.leafTurning` (#A8D5AE), not `palette.leafPale` (#D4EAD6), which is 1.2:1 on the ground and would vanish (`leafTurning` is 1.5:1, a piece only seen while it flies); the vein of the mark is the same pale green. The sticker colours of spec 167 are no longer used (assistant's choice).
- **The ink is not used.** The logo of the header outlines its leaf in the ink (`palette.text`); the mark, like the app icon, has no outline, so it uses only the four colours #709 names. Gold stays a mark and never a text (spec 148).
- **The size of the mark of home.** 34 × 34, the line height the 🎉 had; the disc is 24 points across in it, and the face is small. As a drawing it does not grow with the text size, where the 🎉 grew to 1.4 times: at the largest text size it is smaller beside the title. Growing it with the text size (capped at `MAX_FONT_SCALE`) is the other choice; it would read the font scale of the window, which nothing in the app reads yet (assistant's choice).
- **What stays from spec 167.** The three sizes (44, 56, 72), the counts (none, 12, 16 × 2), the reach, the lengths (0.5, 1.3, 1.75 seconds), the pop, that the praise takes no touch and stops when the screen is left, Reduce Motion (the mark still in its size, no piece), and VoiceOver (home: an image named 「今日の分は終わり」; the end: not read). The tests of spec 167 and 168 keep their checks; seven names said 🎉 and now say mark.
- **No image file.** The mark is drawn in code with `react-native-svg` (already a dependency, used by the logo and the icons), so it is sharp at every size and there is nothing in `assets/`. A Lottie animation or a confetti library would be a new dependency (the owner's decision), and is not needed for this.
- **The leaf is shared.** `src/Leaf.tsx` exports its outline and happy face, unchanged, so the mark cannot drift from the logo. The icon images in `assets/` are not read; if the icon is redrawn, the mark follows `src/Leaf.tsx`, not the PNG.
- **R-30 and the leaf.** R-30 says the leaf stays only as the logo, so that it no longer shows the state of a phrase. This mark is a leaf that shows no state of a phrase: it marks a finished day, as the 🎉 did, and #709 asks for the leaf as its motif. Whether R-30 should say so is for the owner's docs pull request (below). The tests that say "on home, the only leaf is the logo" look for the leaf of the phrases (`leaf-mark`) and pass; the mark has its own test IDs (`praise-…`).
- **Docs (not changed here; for the owner's docs pull request)**: `docs/requirements.md` and `docs/requirements.ja.md`, row R-33, name the 🎉 twice ("opens with a 🎉 that pops in", "a still 🎉 at its top right"); they may say "a drawn mark (the leaf of the app icon with gold sparkles)" and "fireworks of small leaves and sparkles", with a line "Changed on 2026-12-27 (#709, spec 169)"; R-30 may add that the leaf is also the mark of a finished day. `docs/decisions/011-redesign-practice-first.md` and its `.ja.md` name the 🎉 in the line of #698; a line for #709 and spec 169 may follow it under "Later changes".
