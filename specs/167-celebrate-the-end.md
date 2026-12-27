---
id: 167
title: Home is quiet and the end is loud — 「できた！」 leaves the card of home for a still 🎉 at its top right, and the end of a practice praises with a 🎉 that pops in, fireworks when today's amount is finished and more for a milestone; over in under two seconds, never holding a button, still with Reduce Motion
status: done                      # draft / approved / done (only a human can set approved)
work_item: work-items/167-celebrate-the-end.md
irreversible: []
issues: [698]
human_check: [on an iPhone with a development or Release build and the chunk set on (the iOS simulator is enough for (1) to (7); (8) is on Android and (9) needs an iPhone), the owner (1) finishes today's amount and sees on home no 「できた！」 and no gold bar, a 🎉 at the top right of the card beside 今日のひとこと目 and the date, still, and 「もう少し練習する」, and says the card no longer reads as if 「できた」 were the meaning of the pattern; (2) ends a practice of もう少し練習する and sees a 🎉 pop in above 「Nフレーズ、口に出した！」 and settle, with no fireworks; (3) ends a practice that finishes today's amount (a day after the first) and sees a larger 🎉 with one burst of coloured dots, over in about 1.3 seconds, and presses ホームに戻る while it plays and is home at once; (4) on a new install, finishes today's amount in the first practice and sees the largest 🎉 with two bursts, above 「今日の分は終わり」 and the gold bar and line of spec 149, over in under two seconds, and says whether it reads as larger than (3) and not too much; (5) with Reduce Motion on (Settings > Accessibility > Motion), sees in (2) to (4) the 🎉 in its size from the start, with no pop and no dot; (6) with VoiceOver on, hears the 🎉 of home as 「今日の分は終わり」 (an image) and nothing for the 🎉 or the dots of the end screen; (7) at the largest accessibility text size, sees the 🎉 of home and of the end stop growing where the other capped texts stop, and the dots not cut in an ugly way at the top of the end screen; (8) on Android (if at hand), sees the same with Remove animations on and off; (9) feels the success tap of spec 149 in (3) and (4) as before and none in (2); (10) says whether the three sizes, the 🎉 drawn as an emoji and what Decisions for a human leaves to the owner are acceptable]
---

## Purpose

Once today's amount was done, the card of home began with a large 「できた！」, and right under it came 今日のひとこと目 and the pattern, so 「できた」 read as the meaning of that pattern (seen by the owner on a device, #698). The owner asked for home to be quiet and the moment a practice ends to be loud: the card loses 「できた！」 and gets a 🎉 at its top right (「もう少し練習する」 and the 🎉 say that today is done), and the end screen praises with an animated 🎉 and fireworks. With spec 149 (only the milestones made the end larger) this becomes: every end is praised a little, finishing today's amount more, a milestone most; and the animation is short enough not to take time from saying sentences.

Refs #698.

## Before this spec

The patch was made on 5e78989: `origin/main` 35dc6f7 with the patch of spec 166 (a test of `src/App.test.tsx`, being made by koba-run) applied. Spec 166 is to be merged first. Before applying this patch, check, from the root of the repository:

```sh
git fetch origin
grep -c "const { SCENE_QUESTIONS } = require('./sceneQuestions')" src/App.test.tsx
grep -c 'testID="today-done"' src/App.tsx
git apply --check work-items/167-celebrate-the-end.patch
```

The first `grep -c` must print `1` (the line spec 166 adds: spec 166 is merged), the second `1` (「できた！」 is still on home), and `git apply --check` must succeed. If the first prints `0`, spec 166 is not merged yet: wait for it. If `git apply --check` fails, do not change the patch by hand and do not apply it with `--3way` or `--reject`: stop, write a record that names the hunks that failed (the output of `git apply --check -v work-items/167-celebrate-the-end.patch`), and leave the patch to be made again on the new `origin/main`; the id of AC-1, the counts of AC-5 and `baseline.txt` are then written again from the new patch.

## Scope

- In scope: `src/App.tsx`, `src/Practice.tsx`, `src/Celebration.tsx` (new), `src/celebrationSizes.ts` (new), `src/reduceMotion.ts` (new), and the tests `src/App.test.tsx`, `src/Practice.test.tsx`, `src/celebrationSizes.test.ts` (new)
- Out of scope: every other file, including `src/haptics.ts` and `src/milestones.ts` (the taps and the milestones of spec 149 do not change), `src/theme.ts` (the colours of the dots are colours of the palette), 3秒チャレンジ, 続きを言う and 質問に答える opened from home (`src/Challenge.tsx`, `src/ContinueIt.tsx`, `src/SceneSay.tsx`, which have no end screen of a practice), `e2e/` (no flow looks for 「できた！」), `design/` and `docs/`. No new dependency: the animation is React Native's `Animated`, and the 🎉 is the emoji drawn as text

## The change

The change is exactly what `work-items/167-celebrate-the-end.patch` makes: apply it with `git apply work-items/167-celebrate-the-end.patch` and change nothing else. The patch adds no dependency, so nothing is installed. If the patch does not apply, stop as written under "Before this spec".

- **Home** (`src/App.tsx`, `Dashboard`). Once today's amount is done (`done`), the card no longer has the head of 「できた！」 (`today-done`, a header) and the gold bar under it (`today-done-mark`, spec 148); the styles `todayDone`, `todayDoneHead` and `todayDoneMark` go. In their place, in the row of 今日のひとこと目 and the date (`todayHead`), after them, is a 🎉 (`today-done-icon`): a text in `type.heavy`, 28 on a line of 34 (the size 「できた！」 had), `maxFontSizeMultiplier={MAX_FONT_SCALE}`, `accessible`, `accessibilityRole="image"` and `accessibilityLabel="今日の分は終わり"`. It does not move. 「もう少し練習する」 (outline) is not changed. Before today's amount is done the card is as before.
- **The sizes** (`src/celebrationSizes.ts`). `celebrationOf({ practised, todayDone, milestone })` gives `null` when no mark of the practice was saved, `'milestone'` for a milestone of spec 149, `'today'` when the practice finished today's amount (`todayDone` of spec 149, the same as the success tap), and `'light'` otherwise (a plain end, もう少し練習する, a practice that leaves some of the amount, one with no amount). `CELEBRATIONS` gives each its 🎉 (44, 56, 72), its dots per burst (0, 12, 16), its bursts (0, 1, 2) and how far a dot flies (0, 80, 110). `celebrationMs` is how long each plays: 500, 1300 and 1750 ms (`POP_MS` 500, `SPARK_START_MS` 200, `WAVE_GAP_MS` 450, `SPARK_MS` 1100).
- **The praise** (`src/Celebration.tsx`). A view `end-celebration` of 1.5 times the 🎉 square, with `pointerEvents="none"`, `accessibilityElementsHidden` and `importantForAccessibility="no-hide-descendants"`. The 🎉 (`end-celebration-icon`, `type.heavy`, `accessible={false}`, `maxFontSizeMultiplier={MAX_FONT_SCALE}`) grows from nothing to 1.2 times its size in 300 ms and settles to its size in 200 ms. Each burst is a ring of dots (`end-celebration-spark`, 10 × 10, `PILL`, in turn gold and the sticker colours) that fly out from the 🎉, shrink and fade in 1100 ms, the first 200 ms in, the second 450 ms after it, nearer and turned by half a step. When the animation ends the dots are removed and the 🎉 stays still at its size. The animation runs with `useNativeDriver: false`, as the bars of practice do, and stops when the screen goes (ホームに戻る or もう少し練習する pressed while it plays).
- **Reduce Motion** (`src/reduceMotion.ts`). `useReduceMotion()` reads `AccessibilityInfo.isReduceMotionEnabled()` (a failure counts as off) and follows `reduceMotionChanged`; it is `null` until known. With it on, the 🎉 is shown still at its size and no dot is drawn; turned on while the praise plays, the dots go at once and the 🎉 takes its size. Nothing in the app read this setting before.
- **The end screen** (`src/Practice.tsx`). The praise of `celebrationOf({ practised: practised.length, todayDone, milestone: milestone !== null })` is the first thing of the summary, above 「Nフレーズ、口に出した！」; with `null` (記録できませんでした) there is none. The words, 「今日の分は終わり」, the bar and line of a milestone, the list and the buttons do not change, nor `doneTap` (spec 149) and `saidTap`.

New tests (5):

- `src/Practice.test.tsx`, group "the praise at the end of a practice (spec 167)", at the end of the file:
  - "every end with a saved mark is praised: a light 🎉 for a plain end, fireworks when today's amount is finished, a larger 🎉 and two bursts for a milestone, and nothing with no mark saved; the success tap of spec 149 is unchanged (spec 167)". No amount, an amount already done (`[]`), today's amount finished on a later day, and the first completion: the 🎉 44, 44, 56, 72, the dots 0, 0, 12, 32, `doneTap` 0, 0, 1, 1 times; the 🎉 is the first text, themed and capped; a practice whose only save fails has no praise.
  - "the praise is over within two seconds and never holds a button: it takes no touch and is not read, ホームに戻る and もう少し練習する work while it plays, then the dots go, the 🎉 stays still and no timer is left (spec 167)". With fake timers: at 100 ms the dots are there and the 🎉 is under its size, and both buttons call their handlers; every `celebrationMs` is 2000 or less; at 1750 ms there is no dot, the 🎉 has scale 1, and after unmount no timer is left.
  - "with Reduce Motion on, the 🎉 is still from the start and no dot flies; turned on while it plays, the dots go at once (spec 167)". `isReduceMotionEnabled` and `addEventListener` of `AccessibilityInfo` are spied on.
- `src/App.test.tsx`, group "the end of today's amount: the praise on the end screen, a still 🎉 on home (spec 167)", after the group of spec 148: "a 練習する that finishes today's amount ends with the 🎉 and its fireworks, and ホームに戻る works while they play; home then has no 「できた！」, a still 🎉 at the top right of the card read as 今日の分は終わり, and もう少し練習する (spec 167)". A new install, as in the test of spec 159; the 🎉 of home is found by the role image and its name, and has no transform or opacity.
- `src/celebrationSizes.test.ts`, group "the sizes of the praise at the end of a practice (spec 167)": "a plain end is light, finishing today's amount adds fireworks and a milestone more; nothing with no mark saved; each is over within two seconds (spec 167)".

Changed existing tests (4), three of them renamed (their old names said 「できた！」 was on the card); none removed:

| File | Test (new name, where renamed) | What changes |
|---|---|---|
| `src/Practice.test.tsx` | "the end screen lists what was practised › a phrase said for the first time is listed with the others, and no phrase twice" (not renamed) | The first texts are `['🎉', '2フレーズ、口に出した！', '言えた 1・言えなかった 1']` (were the last two) |
| `src/App.test.tsx` | "the hero of home … (spec 146) › once today's amount is done, the same card has a 🎉 at its top right in place of 「できた！」 (spec 167), keeps today's first words, meaning and example with 聞く, and drops 「10問・約3分」 (spec 146)"; was "… the same card says 「できた！」 at its top, …" | No `today-done` and no 「できた！」; `today-done-icon` is 🎉, 28 on 34, in the row of the title and the date after them; the first texts of the card are 今日のひとこと目, the date, 🎉 |
| `src/App.test.tsx` | "the hero of home … (spec 146) › 「10問・約3分」, 「10問で終わります」 and the 🎉 that took the place of 「できた！」 (spec 167) stop at MAX_FONT_SCALE, as the title of the card does (spec 146)"; was "… and 「できた！」 stop at MAX_FONT_SCALE, …" | Checks the cap on `today-done-icon` in place of `today-done` |
| `src/App.test.tsx` | "the colours of #608 on home … (spec 148) › 練習する is the deep green with a white label and keeps its 2-point border; once today's amount is done, the small gold mark went with 「できた！」 (spec 167) and the card has the 🎉 only (spec 148)"; was "… a small gold mark sits under 「できた！」, drawn and not read (spec 148)" | Once done: no `today-done-mark`, nothing gold in the card, `today-done-icon` there, the first texts 今日のひとこと目 and the date |

The other tests of spec 146 that check 「できた！」 is absent before the amount is done, or with no card, pass unchanged.

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/167-celebrate-the-end.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src` piped to `git patch-id --stable` prints the same id as `git patch-id --stable < work-items/167-celebrate-the-end.patch` (`d3632ace66f2829ef2d54cae060d370ddcd76169` when this spec was written) |
| AC-2 | The five new tests and the three renamed ones pass | The commands of "The tests (AC-2)" below: the run exits 0, the `Tests:` line in `ac2.txt` counts no `failed`, and each of the eight tests listed there is `passed` in `ac2-names.txt` (8 passed when this spec was written) |
| AC-3 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` prints only the files in Scope, `specs/167-celebrate-the-end.md`, `work-items/167-celebrate-the-end.md`, `work-items/167-celebrate-the-end.patch`, and files under `.koba/evidence/167/` |
| AC-4 | The tests catch a plain end with no praise, today's amount without its fireworks, a praise that takes the touch, a praise longer than its time, Reduce Motion ignored, and a 🎉 of home with no name | The steps of "Breaking the app (AC-4)" below |
| AC-5 | The checks pass, and the tests are 5 more | `.koba/verify.sh` passes, and its `Tests:` line counts 5 tests more than the `Tests:` line in `.koba/evidence/167/baseline.txt` (the same run on the branch before the change; 965 against 960 when this spec was written: 5 added, 4 changed of which 3 renamed, none removed) |

## The tests (AC-2)

```sh
mkdir -p .koba/evidence/167
E=.koba/evidence/167
npx jest src/App.test.tsx src/Practice.test.tsx src/celebrationSizes.test.ts -t "spec 167" --json --outputFile=$E/ac2.json > $E/ac2-full.txt 2>&1
grep -e '● ' -e 'Tests:' $E/ac2-full.txt > $E/ac2.txt
node -e 'for (const f of require("./.koba/evidence/167/ac2.json").testResults) for (const a of f.assertionResults) if (a.status !== "pending") console.log(a.status + " | " + a.fullName)' > $E/ac2-names.txt
command rm $E/ac2.json
```

`ac2.json` holds the absolute paths of the test files, so it is removed once the names are read; it is never committed. `-t "spec 167"` also picks the three renamed tests, whose new names have spec 167.

The eight tests (each must be `passed` in `ac2-names.txt`):

1. `src/Practice.test.tsx` "the praise at the end of a practice (spec 167) every end with a saved mark is praised: …"
2. `src/Practice.test.tsx` "the praise at the end of a practice (spec 167) the praise is over within two seconds and never holds a button: …"
3. `src/Practice.test.tsx` "the praise at the end of a practice (spec 167) with Reduce Motion on, the 🎉 is still from the start …"
4. `src/App.test.tsx` "the end of today's amount: the praise on the end screen, a still 🎉 on home (spec 167) a 練習する that finishes today's amount ends with the 🎉 and its fireworks, …"
5. `src/celebrationSizes.test.ts` "the sizes of the praise at the end of a practice (spec 167) a plain end is light, …"
6. `src/App.test.tsx` "… (spec 146) once today's amount is done, the same card has a 🎉 at its top right in place of 「できた！」 (spec 167), …" (renamed)
7. `src/App.test.tsx` "… (spec 146) 「10問・約3分」, 「10問で終わります」 and the 🎉 that took the place of 「できた！」 (spec 167) stop at MAX_FONT_SCALE, …" (renamed)
8. `src/App.test.tsx` "… (spec 148) 練習する is the deep green with a white label and keeps its 2-point border; once today's amount is done, the small gold mark went with 「できた！」 (spec 167) …" (renamed)

## Breaking the app (AC-4)

Run the steps after the change is committed on the branch, in one shell (zsh or bash) on macOS (the `sed -i ''` lines are for its BSD sed), from the root of the repository. Every run goes through `run`, which runs the tests whose names have spec 167 in the three test files and keeps the lines that count in `.koba/evidence/167/ac4.txt`; `st` adds the size of the break to the same file. Each run is 8 tests.

1. Keep copies of the files the steps change (all temporary), and set the helpers:

```sh
mkdir -p .bak/s167 .koba/evidence/167
: > .koba/evidence/167/ac4.txt
for f in App.tsx Celebration.tsx celebrationSizes.ts; do command cp -f "src/$f" ".bak/s167/$f.orig"; done
B="$(git merge-base origin/main HEAD)"
put_back() { for f in App.tsx Celebration.tsx celebrationSizes.ts; do command cp -f ".bak/s167/$f.orig" "src/$f"; done; }
run() { echo "== $*" >> .koba/evidence/167/ac4.txt; npx jest src/App.test.tsx src/Practice.test.tsx src/celebrationSizes.test.ts -t 'spec 167' 2>&1 | grep -e '  ● ' -e 'Tests:' | tee -a .koba/evidence/167/ac4.txt; }
st() { git diff --no-index --stat ".bak/s167/$1.orig" "src/$1" | tail -1 | tee -a .koba/evidence/167/ac4.txt; }
```

2. **A plain end is not praised:**

```sh
sed -i '' "s/todayDone ? 'today' : 'light'/todayDone ? 'today' : null/" src/celebrationSizes.ts
st celebrationSizes.ts; run 2; put_back
```

`st` must show 1 insertion and 1 deletion. The run must report 2 failed and 6 passed: tests 5 and 1 of AC-2.

3. **Finishing today's amount gets no fireworks** (it is praised as a plain end):

```sh
sed -i '' "s/todayDone ? 'today' : 'light'/todayDone ? 'light' : 'light'/" src/celebrationSizes.ts
st celebrationSizes.ts; run 3; put_back
```

1 insertion and 1 deletion; 3 failed (tests 5, 1 and 3) and 5 passed.

4. **The praise takes the touch:**

```sh
sed -i '' 's/pointerEvents="none"/pointerEvents="auto"/' src/Celebration.tsx
st Celebration.tsx; run 4; put_back
```

1 insertion and 1 deletion; 2 failed (tests 4 and 2) and 6 passed.

5. **The dots fly three times as long as their time:**

```sh
sed -i '' 's/duration: SPARK_MS,/duration: SPARK_MS * 3,/' src/Celebration.tsx
st Celebration.tsx; run 5; put_back
```

1 insertion and 1 deletion; 1 failed (test 2) and 7 passed.

6. **Reduce Motion is ignored:**

```sh
sed -i '' 's/const still = reduce === true || over;/const still = over;/; s/    if (reduce) {/    if (reduce === undefined) {/' src/Celebration.tsx
st Celebration.tsx; run 6; put_back
```

2 insertions and 2 deletions; 1 failed (test 3) and 7 passed.

7. **The 🎉 of home has no name for VoiceOver:**

```sh
sed -i '' 's/accessibilityLabel="今日の分は終わり"/accessibilityLabel={undefined}/' src/App.tsx
st App.tsx; run 7; put_back
```

1 insertion and 1 deletion; 1 failed (test 4) and 7 passed.

8. Remove the copies and check that nothing is left changed:

```sh
git diff "$B" -- src | git patch-id --stable | tee -a .koba/evidence/167/ac4.txt
command rm .bak/s167/*.orig && rmdir .bak/s167 .bak
git status --short -- . ':!.koba'
```

The patch id must be the id of AC-1, and `git status` must print nothing (after the change is committed). `.bak/` is never committed.

## Seen when this spec was written

On 5e78989 with the patch applied (not committed): lint, the type check and `npx jest` pass, 965 tests (960 before, `baseline.txt`). The run of AC-2 reported 8 passed. Steps 2 to 7, run on the uncommitted change, reported: step 2 2 failed (tests 5 and 1), step 3 3 failed (tests 5, 1 and 3), step 4 2 failed (tests 4 and 2), step 5 1 failed (test 2), step 6 1 failed (test 3), step 7 1 failed (test 4), each with 8 tests run; the id of step 8 was taken from the change put in a temporary index, since the new files were not committed, and was the id of AC-1. Nothing was looked at on a simulator or a device: that is the human check.

## Decisions for a human

- **Which end gets which praise.** `light` (a 🎉 that pops in, no dots) for every end with a saved mark that is not one of the two below: a plain practice, もう少し練習する after today's amount, a practice that leaves some of it, one with no amount; `today` (a larger 🎉 and one burst) when the practice itself finishes today's amount; `milestone` (the largest 🎉 and two bursts, with the bar and line of spec 149 as before) for the first completion, 今週5日 and 100 phrases. `today` and `milestone` are exactly the ends that get the success tap of spec 149, so the tap and the fireworks keep one meaning. A practice with no saved mark (記録できませんでした) gets none (assistant's choice).
- **How it relates to spec 149.** Spec 149 left animation out and made only the milestones larger. #698 asks for every end to be praised a little and the milestones more, so this spec keeps everything of spec 149 (the taps, the bar and the line) and adds the praise above the words. "No animation" was a choice in the Decisions of spec 149, not a line of `docs/`.
- **How long.** The light pop is 0.5 seconds, today's amount 1.3 seconds, a milestone 1.75 seconds; none holds a button (the praise takes no touch and the buttons are shown at once), and it stops when the screen is left. Whether it feels short enough, or too short, is seen on a device: the human check.
- **The 🎉 as an emoji, the fireworks as dots.** No dependency is added (Lottie or a confetti library would be one, the owner's decision); the 🎉 is the emoji drawn as text, so it looks as the system draws it (Apple's on iOS, Noto on Android), and the fireworks are round dots in the gold and sticker colours of the palette. It sits at the start of the end screen, as the words do, and the dots may pass over the title while they fly; at the top edge of the scroll they may be cut (point (7) of the human check).
- **Reduce Motion.** Nothing in the app read it before; `useReduceMotion` is new and only the praise uses it. With it on the 🎉 is shown still in its size, so the three sizes still differ, and no dot is drawn. The answer bar and the pattern card of practice also animate, and this spec does not change them (they carry timing, not decoration).
- **VoiceOver.** The app's way is that what is only drawn is not read (the gold bar of spec 148, the bar of a milestone of spec 149) and that something with a meaning has a name (聞く is 「例文を聞く」). So the 🎉 and the dots of the end screen are hidden from VoiceOver (the end says 「Nフレーズ、口に出した！」 and 「今日の分は終わり」 in words), and the 🎉 of home, which now alone says that today is done, is an image named 「今日の分は終わり」, the words of the end screen. 「できた！」 was a header; the card no longer has one (assistant's choice).
- **The gold bar of home goes with 「できた！」.** It was the mark under 「できた！」 (spec 148, spec 154); left alone above the title it would read as a stray line. The 🎉 takes its place as the mark of a finished day. The gold stays in the bar of a milestone and in the dots (assistant's choice).
- **Home does not move.** The 🎉 of home is still, with no animation when home is opened after the end screen: "home quiet, the end loud" (#698).
- **Docs (not changed here; for the owner's docs pull request)**: `docs/requirements.md` and `docs/requirements.ja.md`, row R-33, say that only the milestones add a short mark and one line to the end screen; that stays true, and the row may add that every end with a saved mark is praised with a short animated 🎉, with fireworks when the practice finishes today's amount and more for a milestone, still with Reduce Motion, and that home shows a still 🎉 once today's amount is done; a line for #698 and spec 167 under "Later changes" of `docs/decisions/011-redesign-practice-first.md` and its `.ja.md`. No file of `docs/` names 「できた！」, so nothing else is affected.
