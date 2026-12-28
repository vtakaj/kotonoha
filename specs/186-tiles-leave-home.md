---
id: 186
title: The four tiles leave home — 型をえらぶ, 質問に答える, 続きを言う and 3秒で言える？ are opened from the steps of the scene screen only, and home is the line of the day, today's card, 今日言えた, 練習する場面 and この7日間
status: done                      # draft / approved / done (only a human can set approved)
work_item: work-items/186-tiles-leave-home.md
irreversible: []
issues: [752]
human_check:
  - "The look of home on an iPhone (375 x 812) without the four tiles: 練習する場面 followed by この7日間 (home may scroll: the owner, #730, 2026-12-28)"
---

## Purpose

Spec 181 left two ways into the same practices: the four tiles of home (every pattern on) and the steps of the scene screen (the patterns of the scene). The owner's mock and plan row 181 of #730 have no tiles: with this spec the tiles leave home, and a learner reaches 型をえらぶ, 質問に答える, 続きを言う and 3秒で言える？ by a scene card of 練習する場面, then a step. Home keeps one lead, today's card. The points of follow-up #752 (tests of the scene screen) are covered too.

Refs #730.

## Before this spec

The patch was made on `origin/main` with spec 181 (PR #751, `origin/koba/181-scene-screen`) and spec 185 merged: it removes the tiles of the home that spec 181 left, and changes tests of spec 181's group neighbours and of spec 185's file layout, so it applies only once both are in. Before applying it, check, from the root of the repository:

```sh
git fetch origin
grep -c 'SceneSteps' src/App.tsx
grep -c 'spec 185' src/App.test.tsx
grep -c 'home-tiles' src/App.tsx
grep -c 'spec 186' src/App.test.tsx
git apply --check work-items/186-tiles-leave-home.patch
```

The first `grep -c` must print `2` (spec 181 is in), the second `6` (spec 185 is in), the third `1` and the fourth `0` (not applied yet), and `git apply --check` must succeed. If `git apply --check` fails, do not change the patch by hand and do not apply it with `--3way` or `--reject`: stop, write a record that names the hunks that failed (the output of `git apply --check -v work-items/186-tiles-leave-home.patch`), and leave the patch to be made again on the new `origin/main`. The id of AC-1, the counts of AC-3, AC-4 and AC-5, and the lists of changed tests are then written again from the new patch.

## Scope

- In scope: `src/App.tsx` (the tiles and their props leave `Dashboard`; comments) and the tests in `src/App.test.tsx`
- Out of scope: every other file. Not touched: `src/SceneSteps.tsx`, `src/HomeScenes.tsx`, `src/onboarding.ts` (the lines of spec 153 and their names `tile-…` stay), `src/storage/`, `src/paths.ts`, `src/stepProgress.ts`, `e2e/`, `docs/`, `store-listing/`. No new dependency, no migration
- Left for later: **a step practised from the scene screen counts** (spec 177). What counts as practised for 続きを言う, 質問に答える and 3秒で言える？, which save nothing, is the owner's decision (see Decisions); this spec records nothing new

## The change

The change is exactly what `work-items/186-tiles-leave-home.patch` makes: apply it with `git apply work-items/186-tiles-leave-home.patch` and change nothing else.

- **Home** has no tiles (`home-tiles`, `scene-patterns`, `say-entry`, `continue-entry`, `challenge-entry` are gone, with the `Tile` component, its styles and `TILE_NAME_MIN_SCALE`). Its children, in order: the line of the day (`home-hero`), today's card, the row 今日言えた (when something was said), 練習する場面 (`home-scenes`), この7日間 (`dash-week`). Nothing else on home changes.
- **Every practice a tile opened stays reachable**, from the steps of the scene screen (spec 181): 型をえらぶ (基本のひとこと, `step-pattern`), 質問に答える and 続きを言う (会話で使う, `step-say`, `step-continue`), 3秒で言える？ (実践, `step-challenge`). No tile opened anything else. The steps take the patterns of the scene, or every pattern on when none of them is on (spec 181). 型をえらぶ over every pattern at once (すべて of all 37, with five chips) has no way in any more: each pattern is in a scene (spec 175), and 型をえらぶ of a scene has its parts as chips (see Decisions).
- **Scene cards and tiles showed in the same states**: both need a pattern on (with none, `today` is undefined and no practice has anything to ask), so no state loses a way in.
- **The lines of spec 153** are shown from the steps as spec 181 made them, under their names `tile-patterns`, `tile-say`, `tile-continue` and `tile-challenge` (kept in settings as `hintSeen.<name>`), so a line seen on a tile before this change is not shown again from its step.

New tests (3), all in `src/App.test.tsx`, group "the steps of the scene screen are the way into the practices of the tiles (spec 186)":

- "替えて言う of 表現を広げる takes the first 2 patterns of the scene in the order of pattern practice: the swaps of the first, then the card of the second (spec 186, #752)"
- "with none of the patterns of the scene on, its steps take every pattern on (spec 186, #752)"
- "a line of spec 153 seen on a tile before the tiles left is not shown again from its step (spec 186)"

A helper is added to `src/App.test.tsx`: `openStep(step, pathScene = 'work')` presses the card of a scene (仕事 unless another is given; 仕事 is the scene chosen when none is saved and every pattern is on) and then a step button. The helpers `openPatterns` and `startPatternPractice` go through it: `openPatterns(pathScene = 'work')` opens 型をえらぶ of that scene; `startPatternPractice(chip)` opens 型をえらぶ of 日常生活 for the chips `chat` and `travel`, of 仕事 otherwise. The helpers `TILE_IDS`, `tileIds`, `challengeEntry`, and the local `entry`, `sayEntry` and `strokesUnder` are removed (no test uses them).

### Removed existing tests (6), all in `src/App.test.tsx`

Each checked only the look of a tile. The buttons of the steps have their own look, checked by spec 181 ("a press on a scene card opens its screen: …": the tapped look, 2-point border, 48 high, none turned off).

- "the look of the entry" (spec 061/130, top level)
- "the entry is a box of RADIUS with the border; its bar is round with no line, its ▶ round with the border (spec 127)"
- "the 型の練習 tile comes first in the tiles, and opens 型をえらぶ, where pattern practice starts" (group "the footer and the calendar"); that pattern practice starts from 型をえらぶ is still checked by "pattern practice starts from the home screen"
- "on home, the name of each tile stays on one line and gets smaller to fit, with the same words and look (spec 135)", with its group "no lone last character (spec 135)", which had no other test
- "the disc of every tile sits at the top, with the name under it, whatever the lines of the name (spec 136)"
- "the four tiles step back behind the hero: discs of the ground colour, soft icons, and soft names in the regular weight; their sizes and places stay (spec 146)"

### Renamed and changed existing tests (19), all in `src/App.test.tsx`

Each said or checked that home has a tile; the new name says what it checks now. Where it opened a practice by a tile, it opens it by the step.

| Old name | New name | What changed |
|---|---|---|
| 型の練習 is the chip on home, and the calendar has no patterns panel | 型の練習 is reached from a scene of home (spec 186), and the calendar has no patterns panel | home has no 型をえらぶ and has the card 仕事 |
| home has the 3-second challenge | 3秒で言える？ is a step of the scene screen, not a tile of home, and opens the challenge (spec 186) | the button is found in 実践 of 仕事; the order checks of home moved to "the row sits under today's card" |
| on home, the entries are cards that can be tapped: 今日のひとこと目 with a big ▶ of 60, and 3秒で言える？ ending in a ▶ mark | on home, the card of 今日のひとこと目 is only shown, and its 練習を始める and 聞く can be tapped; no tile (spec 186) | the checks of the four tiles are replaced by: no `home-tiles` |
| home takes the sizes of the mock, so it fits on one screen of a 375 x 812 iPhone | home takes the sizes of the mock (spec 186: with no tiles) | the sizes of the tiles are replaced by: no `home-tiles`; "fits on one screen" is dropped (the owner, #730) |
| nothing on home is removed | nothing on home is removed but the tiles, which left for the steps of the scene screen (spec 186) | the parts in order are now settings, today's card, 練習を始める, 今日言えた, 練習する場面, この7日間, tab bar |
| home has one card 続きを言う, right under 3秒で言える？, that opens ten English openings | 続きを言う is a step of the scene screen, not a tile of home, and opens ten English openings (spec 186) | the button is found in 会話で使う of 仕事 |
| the look of the card: the shape of 3秒で言える？ in its own colour, ending in a ▶ mark, and one flat look | the screen of 続きを言う has one flat look; its tile and the look of the tile left home (spec 186) | the tile's look is dropped; home and the screen keep one flat look |
| home has a small 場面で言う button at the end of the heading 場面からえらぶ, and no new card | 質問に答える is a step of the scene screen, not a tile of home, and opens ten questions (spec 186) | the button is found in 会話で使う of 仕事 |
| the look of the button: the look of 復習する on the heading line, a place to press of 44, and one flat look | the screen of 質問に答える has one flat look; its tile and the look of the tile left home (spec 186) | the tile's look is dropped; home and the screen keep one flat look |
| four tiles in the order of the mock open the screens of the entrances they replace (spec 130) | the steps of the scene screen open the screens the four tiles of spec 130 opened; home has no tile (spec 186) | each screen is opened from its step; home's children are `home-hero`, `today-card`, `home-scenes`, `dash-week` |
| 3秒で言える？ is read and pressed by the words it shows; the tiles name what they show (spec 134) | 3秒で言える？ is read and pressed by the words it shows; the buttons of the steps name what they show (spec 134, spec 186) | on the scene screen |
| on home, the tiles are at least 44 high, and on 型をえらぶ each scene chip is pressed over 44 inside a row as high as its slop (spec 134) | on 型をえらぶ each scene chip is pressed over 44 inside a row as high as its slop (spec 134; spec 186: the tiles left home) | the tile heights are dropped; 4 chips (すべて and the 3 parts of 仕事) |
| with 今日のひとこと目, the empty row under home takes no height, and the card and the tiles are lower, so home fits on one screen (spec 136) | with 今日のひとこと目, the empty row under home takes no height, and the card is lower (spec 136; spec 186: no tiles) | the tile sizes are replaced by: no `home-tiles` |
| on home, the app name, the title, date and first words of 今日のひとこと目, 練習する, the names of the tiles, この7日間 and the tab names stop at MAX_FONT_SCALE, and so do the heading and the chips of the scenes on 型をえらぶ (spec 139) | the same without "the names of the tiles", ending "(spec 139; spec 186: no tiles)" | `allCapped('home-tiles')` is dropped; 4 chips |
| home has 練習する and the four tiles 型をえらぶ, 質問に答える, 続きを言う and 3秒で言える？ only: no scenes, no 場面からえらぶ (spec 143) | home has 練習する and 練習する場面, and no tile: no scene chips, no 場面からえらぶ (spec 143; spec 186) | この7日間 follows 練習する場面 |
| 質問に答える: the tile is shown and read by that name, and opens the questions of the scenes as before (spec 143) | 質問に答える: the button of 会話で使う is shown and read by that name, and opens the questions of the scenes as before (spec 143; spec 186) | on the scene screen |
| 型をえらぶ opens its screen: the title, すべて chosen, the five patterns practice takes next in its order, and 練習する starts them; back goes home (spec 143) | … ; back goes to the scene (spec 143; spec 186) | from 仕事: すべて counts its 27 patterns, the chips are its 3 parts; back goes to the scene, and its back home |
| the system back on 型をえらぶ goes home (spec 143) | the system back on 型をえらぶ goes to the scene, and there home (spec 143; spec 186) | a second system back |
| the first tap on each tile opens its screen with its one line over it, once; 閉じる takes the line away, and the second tap shows none, after the first practice too (spec 153) | the first press on each step that a tile became opens its screen with the line of that tile over it, once; 閉じる takes the line away, and the second press shows none, after the first practice too (spec 153; spec 186) | the four steps in place of the four tiles; the lines and their saved names are the same |

### Changed existing tests, not renamed (45), all in `src/App.test.tsx`

**A practice is opened from a step, not a tile** (`openStep`, or `openPatterns` / `startPatternPractice`, of 仕事 unless named); where 型をえらぶ was left by back, back now goes to the scene and a second back (or `goHome`) goes home; a wait for a tile on home is a wait for `home-scenes` or `dashboard`:

- "back during the 3-second challenge brings home back" (group "the system back on Android")
- "pattern practice starts from the home screen" (top level): also, home has no 型をえらぶ and the card 仕事 is after 練習を始める
- "the challenge saves nothing"
- "the footer is not shown in practice, in the 3-second challenge, on the settings, or on the contents of a set" (group "the footer and the calendar")
- "the 型の練習 chip counts the patterns on, and is not there without them" (group "the footer and the calendar"): 型をえらぶ is checked on the scene screen; with the chunk set off, and with none, there is no `home-scenes`
- "no ？ and no criteria on the calendar, in practice or in the 3-second challenge either"
- "on 型をえらぶ, the small things that can be tapped have a 2-point border and no edge below: the chips" (4 chips of 仕事)
- "the screen of the 3-second challenge has the gap of home too"
- "home, 型をえらぶ, the calendar and the settings: what is tapped has a face and a 2-point border, what is shown is flat" (the tapped check of the tiles is dropped)
- "practice and the 3-second challenge: 言えた and 言えなかった have one shape and differ only in colour"
- "the bubble of 今日のひとこと目 and the track of the challenge bar are flat"
- group "続きを言う": "a whole round: ten questions from ten chunks, …" and "the back button closes it and brings home back"
- group "場面で言う": "a whole round: ten questions of the scenes, …" and "the back button closes it and brings home back"
- "a tap during the 3-second challenge only opens the app: the challenge goes on" (group "the daily notification (R-35, #294)")
- "pattern practice and scene practice after the practice of a notice has ended start with their card and nothing of the round before (spec 132)"
- "an install with tries saved before the notes came (an update) is decided once to get none: no lines, no bubble, no line on a tile (spec 153)"
- "the first tap on 3秒で言える？ keeps the three seconds back under its line until 閉じる; the second tap starts them at once (spec 162)"

**The chips of 型をえらぶ are those of the scene it was opened from** (仕事: 会議で, 進み具合を伝える, 考えを伝える; 日常生活: 雑談で, 旅行で), so a test of all five opens both:

- "型をえらぶ has the scenes", "only scenes with phrases on" (also no `home-scenes` with the chunk set off), "the look of the scenes" (top level, spec 064)
- "a scene on 型をえらぶ narrows the patterns to its own, and 練習する practises those only, as a scene chip of home did (spec 143)" (日常生活: 雑談, then 旅行, then すべて of its 10)
- group "型をえらぶ: a pattern pressed, … (spec 163)": "a pattern pressed on 型をえらぶ starts the practice from that pattern, …", "やめる on a practice of 型をえらぶ, and the system back, go back to 型をえらぶ with the scene still chosen; …", "the scene last chosen is chosen again when 型をえらぶ opens, …" (all from 日常生活)
- "each question of 質問に答える is under the name of its scene as a chip of 型をえらぶ shows it, … (spec 164)"
- group "型をえらぶ and この7日間 at large text, … (spec 144)": "on 型をえらぶ, the count of the chosen chip is in the text colour, …", "on 型をえらぶ, every chip is read 「<scene>、<n>個の型」, …" (すべて、27個の型), "on 型をえらぶ, the note 次のNつの型を練習します stops at MAX_FONT_SCALE, …"

**The order of home** has 練習する場面 then この7日間, with no `home-tiles`:

- "the row sits under today's card" (the children of the dashboard are exactly `home-hero`, `today-card`, `last-said`, `home-scenes`, `dash-week`)
- "home shows the last 7 days in the place of the old leaves panel: …" (group "study time (R-31)")
- "home keeps the ways into practice, has no leaves and no 復習する, and loses what moved to the calendar" (`home-scenes` in place of the tiles)

**"No way in" is checked by 練習する場面, not by a tile or by the text 型をえらぶ** (both are gone, so the old line could not fail):

- top level: "no pattern practice without the chunk set", "the dashboard leaves out sets that are off", "the look of the dashboard with nothing in it", "no card without the chunk set", "no challenge without the chunk set"
- group "the phrase sets screen › practice": "practice leaves out a set that is off", "practice with the set on has both" (has `home-scenes`), "nothing to practise with every set off", "a phrase of one's own keeps 練習する with every set off"
- "no 続きを言う without the chunk set", "no 場面で言う without the chunk set"
- "with no chunk on, 練習する stays at the bottom of home with no count, and there is no card and no tile (spec 130)"

Unchanged tests whose path changed through the helpers (they call `startPatternPractice`, which now opens 型をえらぶ of a scene; their checks hold as they are): "pattern practice ends with the end screen", and the tests of specs 124, 125, 128, 129, 157 ("型をえらぶ with 旅行で practises Where is ~ …", from 日常生活), 160 and 178 ("a practice started anywhere else than 今日の練習 counts for no step") that start pattern practice.

The points of #752, and what covers each:

| Point | Covered by |
|---|---|
| 1: the second card set of 替えて言う is the scene's second pattern in pattern-practice order | New: "替えて言う of 表現を広げる takes the first 2 patterns of the scene …" |
| 2: すべて of 型をえらぶ against the scene's patterns; the chips of 日常生活 (雑談, 旅行) and of 仕事 (会議で, 進み具合, 考え) | Changed: "型をえらぶ has the scenes" (names and counts of the chips of both scenes); "型をえらぶ opens its screen: …" (すべて of 仕事 counts its patterns, and shows the first five of them in order); "a scene on 型をえらぶ narrows …" (すべて of 日常生活: its 10 patterns, the first five shown) |
| 3: the first press on 型をえらぶ, 質問に答える and 3秒で言える？ shows its line; a line seen from a tile is not shown again from the step, and the other way round | Changed: "the first press on each step that a tile became opens its screen with the line of that tile over it, once; …" (all four steps). New: "a line of spec 153 seen on a tile before the tiles left is not shown again from its step". The other way round no longer applies: there is no tile |
| 4: with none of the scene's patterns on, the step practices take every pattern on | New: "with none of the patterns of the scene on, its steps take every pattern on …" |
| 5: やめる of a practice opened from 型をえらぶ, reached from the scene screen, goes back to 型をえらぶ | Changed: "pattern practice starts from the home screen", "やめる on a practice of 型をえらぶ, …" (spec 163) and "型をえらぶ opens its screen: …" (spec 143) now reach 型をえらぶ from the scene screen and check that やめる goes back to it |

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/186-tiles-leave-home.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src` piped to `git patch-id --stable` prints the same id as `git patch-id --stable < work-items/186-tiles-leave-home.patch` (`7a1ed979308bc6fc517781d50a5992fb8ff553a1` when this spec was written) |
| AC-2 | The new tests pass | The commands of "The tests (AC-2)": `ac2.txt` counts `3 passed` and no `failed` |
| AC-3 | Only the files in Scope change, and the existing tests change only as listed | `git diff --name-only origin/main...HEAD` prints only `src/App.tsx`, `src/App.test.tsx`, `specs/186-tiles-leave-home.md`, `work-items/186-tiles-leave-home.md`, `work-items/186-tiles-leave-home.patch` and files under `.koba/evidence/186/`. `git diff origin/main...HEAD -- ':(glob)src/**/*.test.ts*'` removes 26 lines that start with `test(`, `it(` or `describe(` (after their indent): the 19 old names of the renamed tests, the 6 removed tests and the group "no lone last character (spec 135)", and adds 23: the 19 new names, the 3 new tests and their group. `git diff origin/main...HEAD -- src/App.test.tsx` removes 458 lines and `git diff origin/main...HEAD -- src/App.tsx` 58 (lines that start with `-` and not `---`) |
| AC-4 | The tests catch a practice of a tile with no step to reach it (3秒で言える？, 型をえらぶ), 表現を広げる in another order, steps with no fallback to every pattern on, and lines of spec 153 under new names that forget what was seen on a tile | The steps of "Breaking the app (AC-4)" |
| AC-5 | The checks pass, and the tests are 3 fewer | `.koba/verify.sh` passes, and its `Tests:` line counts 3 tests fewer than the `Tests:` line of `.koba/evidence/186/baseline.txt`, the summary `koba-run` keeps of its run on the branch before the change (do not write that file by hand) (1020 against 1023 when this spec was written: 3 added, 6 removed, 19 renamed and 45 changed as listed above) |

## The tests (AC-2)

```sh
mkdir -p .koba/evidence/186
E=.koba/evidence/186
npx jest src/App.test.tsx -t "the steps of the scene screen are the way into the practices of the tiles" > $E/ac2-full.txt 2>&1
grep -e '● ' -e 'Tests:' $E/ac2-full.txt | grep -v '● Console' > $E/ac2.txt
command rm $E/ac2-full.txt
```

## Breaking the app (AC-4)

Run the steps after the change is committed on the branch, in zsh on macOS (the `sed -i ''` lines are for its BSD sed, and `${=F}` splits the list in zsh), from the root of the repository. Each break changes one line of `src/App.tsx` and is for the run only. A line `● Console` in the output is a message a test printed, not a failure; `run` leaves it out.

1. Keep a copy of the file the steps change (temporary), and set the helpers:

```sh
mkdir -p .bak/s186 .koba/evidence/186
: > .koba/evidence/186/ac4.txt
F="App.tsx"
for f in ${=F}; do command cp -f "src/$f" ".bak/s186/$f.orig"; done
put_back() { for f in ${=F}; do command cp -f ".bak/s186/$f.orig" "src/$f"; done; }
run() { echo "== $1" >> .koba/evidence/186/ac4.txt; npx jest src/App.test.tsx 2>&1 | grep -e '  ● ' -e 'Tests:' | grep -v '● Console' | tee -a .koba/evidence/186/ac4.txt; }
st() { git diff --no-index --numstat ".bak/s186/$1.orig" "src/$1" | cut -f1,2 | tee -a .koba/evidence/186/ac4.txt; }
```

2. **3秒で言える？ has no way in (its step has no button, as if it had stayed a tile only):**

```sh
sed -i '' "s/      challenge: challengeItems.length > 0 ? { testID: 'step-challenge',/      challenge: false ? { testID: 'step-challenge',/" src/App.tsx
st App.tsx; run 2; put_back
```

3. **型をえらぶ has no way in:**

```sh
sed -i '' "s/      pattern: showPatterns ? { testID: 'step-pattern',/      pattern: false ? { testID: 'step-pattern',/" src/App.tsx
st App.tsx; run 3; put_back
```

4. **表現を広げる takes the first 2 patterns of the scene in the other order:**

```sh
sed -i '' 's/  const swapPatterns = selectPatterns(stepEntries, attempts).slice(0, SWAP_STEP_PATTERNS);/  const swapPatterns = selectPatterns(stepEntries, attempts).slice(0, SWAP_STEP_PATTERNS).reverse();/' src/App.tsx
st App.tsx; run 4; put_back
```

5. **The steps of a scene with none of its patterns on take nothing (no fallback to every pattern on):**

```sh
sed -i '' 's/  const stepEntries = openPath ? entriesOfScene(openPath, onChunkEntries) : onChunkEntries;/  const stepEntries = openPath ? onChunkEntries.filter((e) => openPath.chunkIds.includes(e.chunkId)) : onChunkEntries;/' src/App.tsx
st App.tsx; run 5; put_back
```

6. **The lines of spec 153 are looked up under new names, so what was seen on a tile is forgotten:**

```sh
sed -i '' 's/^    const due = hintDue(name);$/    const due = hintDue(`step-${name}` as HintName);/' src/App.tsx
st App.tsx; run 6; put_back
```

`st` must print 1 and 1 in every step. Each run has 384 tests. The runs must report:

- step 2, 17 failed and 367 passed: "back during the 3-second challenge brings home back"; "3秒で言える？ is a step of the scene screen, … (spec 186)"; "the challenge saves nothing"; "the footer is not shown in practice, in the 3-second challenge, …"; "no ？ and no criteria on the calendar, in practice or in the 3-second challenge either"; "the screen of the 3-second challenge has the gap of home too"; "practice and the 3-second challenge: 言えた and 言えなかった have one shape …"; "the bubble of 今日のひとこと目 and the track of the challenge bar are flat"; "a tap during the 3-second challenge only opens the app: …"; "the steps of the scene screen open the screens the four tiles of spec 130 opened; … (spec 186)"; "3秒で言える？ is read and pressed by the words it shows; … (spec 134, spec 186)"; "the first press on each step that a tile became … (spec 153; spec 186)"; "an install with tries saved before the notes came … (spec 153)"; "the first tap on 3秒で言える？ keeps the three seconds back … (spec 162)"; "a press on a scene card opens its screen: … (spec 181)"; "続きを言う, 質問に答える and 3秒で言える？ ask of the scene only, … (spec 181)"; "a line of spec 153 seen on a tile before the tiles left is not shown again from its step (spec 186)";
- step 3, 39 failed and 345 passed: "pattern practice starts from the home screen"; "pattern practice ends with the end screen"; "型の練習 is reached from a scene of home (spec 186), …"; "型をえらぶ has the scenes"; "a scene practises its patterns"; "only scenes with phrases on"; "the look of the scenes"; "the 型の練習 chip counts the patterns on, …"; "on 型をえらぶ, the small things that can be tapped …: the chips"; "home takes the sizes of the mock (spec 186: with no tiles)"; "home, 型をえらぶ, the calendar and the settings: …"; "the sentences of 練習する do not stay for the practice of today's pattern after it (spec 124)"; "the practice of today's pattern alone keeps 残り and ends with ホームに戻る only (spec 125)"; "the practice of today's pattern alone shows no swaps (spec 128)"; "the practice of today's pattern alone shows no step of 続きを言う or 場面で言う (spec 129)"; "pattern practice and scene practice after the practice of a notice has ended … (spec 132)"; "the steps of the scene screen open the screens the four tiles of spec 130 opened; … (spec 186)"; "on 型をえらぶ each scene chip is pressed over 44 … (spec 134; …)"; "on home, the app name, … (spec 139; spec 186: no tiles)"; the four tests of spec 143 "型をえらぶ opens its screen: …", "a scene on 型をえらぶ narrows the patterns …", "on 型をえらぶ, the title, the heading, the chips and 練習する stop at MAX_FONT_SCALE; …", "the system back on 型をえらぶ goes to the scene, …"; the three tests of spec 163; the test of spec 164; the four tests of spec 144 on 型をえらぶ; "the first press on each step that a tile became … (spec 153; spec 186)"; "型をえらぶ with 旅行で practises Where is ~ … (spec 157)"; "a practice started from 型をえらぶ that finishes today's amount … (spec 160)"; "a practice started anywhere else than 今日の練習 counts for no step (spec 178)"; "a press on a scene card opens its screen: … (spec 181)"; "型をえらぶ of 基本のひとこと has the patterns of the scene … (spec 181)"; "with none of the patterns of the scene on, its steps take every pattern on (spec 186, #752)"; "a line of spec 153 seen on a tile before the tiles left … (spec 186)";
- step 4, 1 failed ("替えて言う of 表現を広げる takes the first 2 patterns of the scene … (spec 186, #752)") and 383 passed;
- step 5, 1 failed ("with none of the patterns of the scene on, its steps take every pattern on (spec 186, #752)") and 383 passed;
- step 6, 4 failed and 380 passed: "the first press on each step that a tile became … (spec 153; spec 186)", "the first tap on 3秒で言える？ keeps the three seconds back … (spec 162)", "the first press on a step opens its practice with the line of its tile over it (spec 153), once (spec 181)" and "a line of spec 153 seen on a tile before the tiles left is not shown again from its step (spec 186)".

7. Remove the copy and check that nothing is left changed:

```sh
git diff origin/main...HEAD -- src | git patch-id --stable | tee -a .koba/evidence/186/ac4.txt
command rm .bak/s186/*.orig && rmdir .bak/s186 .bak
git status --short -- . ':!.koba'
```

The patch id must be the id of AC-1, and `git status` must print nothing. `.bak/` is never committed.

## Seen when this spec was written

On a local branch with specs 181 and 185 committed on `origin/main` (e8396a2): `npm run verify` passed with 1023 tests before the change and 1020 with it. The breaks of steps 2 to 6 gave the counts written under step 6. The three new tests take about 0.3 s, 0.03 s and 0.07 s on a Mac, and no changed test takes more than 1.5 s; no test needs a longer timeout.

## Decisions for a human

- **The requirements still name the tiles.** R-36 of `docs/requirements.md` speaks of "the first tap of each of the four tiles", and decision 011, item 7 keeps "the small entries on home". The plan of #730 (row 181) and the owner's mock take the tiles off home, and each practice is still there, one level down. The owner's PR changes `docs/`; is "a line at the first press of each step that was a tile" the wording for R-36?
- **型をえらぶ over every pattern at once is gone** (assistant's choice). The tile opened すべて of all 37 patterns with five chips; 型をえらぶ of a scene has the patterns of that scene and its parts as chips (spec 181). Every pattern is in a scene, so none is lost, but a learner can no longer pick a pattern of 会議で and one of 旅行で from one list. Is that acceptable, or should a scene-free 型をえらぶ come back (for example as 「すべて見る」)?
- **Reaching a practice now chooses a scene.** A press on a scene card chooses it (spec 181), so going to 3秒で言える？ of 日常生活 also moves 今日の練習 to 日常生活. With the tiles nothing was chosen. Should opening a scene only to practise one step keep the scene of 今日の練習?
- **The practices take the patterns of one scene.** 続きを言う, 質問に答える and 3秒で言える？ from a tile asked of every pattern on; from a step, of the scene (or of every pattern on when none of the scene's is on). Is that the intent?
- **The look tests of the tiles are removed, not moved** (specs 127, 130, 135, 136, 146): what they checked (discs, soft names, 76 high, one line that shrinks) belonged to the tile. The buttons of the steps keep the look spec 181 gave them. A step button's name is not set to shrink to one line as a tile's was (spec 135); whether 3秒で言える？ stays on one line on its button at large text sizes is not checked here (part of the look of the scene screen, spec 181).
- **The lines of spec 153 keep their names** `tile-patterns`, `tile-say`, `tile-continue`, `tile-challenge` in settings and code, so what a learner saw on a tile stays seen. Renaming them would need a migration of the saved keys for no change on screen.
- **Recording a step practised from the scene screen is still open.** What counts as practised for 続きを言う, 質問に答える and 3秒で言える？ (which save nothing) is the owner's decision; until then the progress of the scene screen moves only by 今日の練習 (spec 178).
- **The E2E flows**: no flow in `e2e/` presses a tile or names 型をえらぶ, 質問に答える, 続きを言う or 3秒で言える？ (checked with `grep`; the flows were not run), so none is known to break.
- **`issues: [752]`**: every point of #752 is covered (table above); its third point's "the other way round" no longer applies, as there is no tile. #730 stays open.
