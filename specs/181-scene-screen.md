---
id: 181
title: The scene screen — a press on a card of 練習する場面 opens the screen of its scene, with the four steps of STEPS in their order, all open, each with how often it was practised and a button for each of its practices, which starts that practice over the patterns of the scene
status: done                      # draft / approved / done (only a human can set approved)
work_item: work-items/181-scene-screen.md
irreversible: []
issues: []
human_check:
  - "The look of the scene screen on an iPhone (375 x 812): the back row with the scene's name, the icon on its disc and 「N / 4 ステップを練習しました」, the four steps as flat panels with their number, name and line, and their buttons with the border; whether all four steps fit on one screen"
  - "The words 「N / 4 ステップを練習しました」, 「N回 練習しました」, 「まだ練習していません」, and 型をえらぶ as the button of 基本のひとこと (see Decisions)"
---

## Purpose

The owner wants each scene to lead somewhere (#730): the steps 基本のひとこと → 表現を広げる → 会話で使う → 実践, all open, with their progress. With this spec a press on a scene card of home opens the screen of that scene, and every step there starts its practice over the patterns of the scene, so the learner sees the steps of a scene and can practise any of them.

Refs #730.

## Before this spec

The patch was made on `origin/main` (33c1538) with spec 178 (PR #742, `origin/koba/178-today-follows-the-scene`, 00cfd7f), spec 179 (the card of 今日の練習) and spec 180 (練習する場面 on home) merged: it opens the screen from the press of spec 180 (`chooseScene`), reads `sceneProgress` of `src/stepProgress.ts` and `STEPS` and `PRACTICE_MODES` of `src/paths.ts`, and adds lines to two tests of spec 180 in `src/App.test.tsx`, so it applies only once all three are in. Before applying it, check, from the root of the repository:

```sh
git fetch origin
grep -c '^export function todayStep' src/stepProgress.ts
grep -c "TODAY&apos;S PRACTICE" src/App.tsx
grep -c 'HomeScenes' src/App.tsx
grep -c 'SceneSteps' src/App.tsx
git apply --check work-items/181-scene-screen.patch
```

The first `grep -c` must print `1` (spec 178 is in), the second `1` (spec 179 is in), the third `2` (spec 180 is in), the fourth `0` (not applied yet), and `git apply --check` must succeed. If `git apply --check` fails, do not change the patch by hand and do not apply it with `--3way` or `--reject`: stop, write a record that names the hunks that failed (the output of `git apply --check -v work-items/181-scene-screen.patch`), and leave the patch to be made again on the new `origin/main`. The id of AC-1, the counts of AC-3, AC-4 and AC-5, and the list of changed tests are then written again from the new patch.

## Scope

- In scope: `src/SceneSteps.tsx` (new: the screen's content), `src/App.tsx` (the open scene, what a card press and back do, the practices of the steps over the scene's patterns, 表現を広げる), and the tests in `src/App.test.tsx`
- Out of scope: every other file. Not touched: `src/storage/` (nothing new is saved; the step progress of spec 177 is read as it is), `src/stepProgress.ts`, `src/paths.ts`, `src/HomeScenes.tsx`, `src/Practice.tsx`, `src/Challenge.tsx`, `src/ContinueIt.tsx`, `src/SceneSay.tsx`, `src/onboarding.ts`, the card of 今日の練習, `e2e/`, `docs/`, `store-listing/`. No new dependency, no navigation library, no migration
- Left for the next spec (split from plan row 181, see Decisions): **the four tiles leave home**. They stay on home in this spec, unchanged and doing what they did (every pattern on); about 70 tests of `src/App.test.tsx` press a tile, and moving them is its own change. Also left: **a step practised from this screen counts** (spec 177 is written only by 今日の練習, spec 178)

## The change

The change is exactly what `work-items/181-scene-screen.patch` makes: apply it with `git apply work-items/181-scene-screen.patch` and change nothing else.

- **Opening.** A press on a scene card of 練習する場面 (spec 180) opens the screen of that scene and, as before, chooses it: it is saved (spec 176) and 今日の練習 follows it (spec 178). There is no other way in. Still no 「すべて見る」: every scene is on home.
- **The screen** (`scene-screen`), in the way of 型をえらぶ (no tab bar): the back row (`back-button`, 戻る) with the scene's name as its header; the drawn icon of the scene (`scene-screen-picture`, on a disc of the `flat` colour, hidden from VoiceOver) beside 「N / 4 ステップを練習しました」 (`scene-screen-line`, `sceneProgress` of spec 177); then the four steps of `STEPS` (spec 175) in their order, `scene-step-<id>`.
- **A step** is a flat panel (spec 093: the `flat` colour, the one radius, no border, no shadow): a number disc (`scene-step-<id>-number`, pale green once the step was practised, white before), the name (`scene-step-<id>-name`, read as a header) and one line (`scene-step-<id>-line`): 「N回 練習しました」, or 「まだ練習していません」 at 0. Every step is open: nothing is locked, dimmed or turned off by what was or was not practised.
- **The buttons of a step**, one for each practice of `PRACTICE_MODES` it is made of, each a button of the tapped look (white face, 2-point border, the one radius, at least 48 high, spec 136) with its name and a chevron:
  - 基本のひとこと: 型をえらぶ (`step-pattern`) opens 型をえらぶ (spec 143), the place 型で言う starts from: すべて is now the patterns of the scene, and the chips are only its parts (仕事: 会議で, 進み具合, 考え; 日常生活: 雑談, 旅行). Back goes to the scene screen, and from there home; やめる of its practice goes back to 型をえらぶ (spec 163).
  - 表現を広げる: 替えて言う (`step-swap`, new) starts a practice of the first 2 patterns of the scene in the order of pattern practice, each with its card, its sentences and then its 3 cards of 替えて言う (spec 128), about as many cards as 練習する.
  - 会話で使う: 続きを言う (`step-continue`) and 質問に答える (`step-say`), the questions of the scene only.
  - 実践: 3秒で言える？ (`step-challenge`), the phrases of the scene only.
  - A practice with nothing to ask in the scene has no button, as its tile has none. With none of the scene's patterns on, the practices take every pattern on, as 今日の練習 does (spec 178).
- **The lines of spec 153**: the first press on 型をえらぶ, 続きを言う, 質問に答える or 3秒で言える？ shows the line of its tile over the screen it opens, once; a line seen from a tile is not shown again from a step, and the other way round (one hint each). 替えて言う has no line of its own.
- **Leaving.** Back and the system back on the scene screen go home. A practice started from a step goes home when it closes (やめる, ホームへ, ホームに戻る), as from a tile; only やめる of a practice of 型をえらぶ goes back to 型をえらぶ.
- Home does not change. The tiles open what they opened, over every pattern on.

New tests (6), all in `src/App.test.tsx`, group "the scene screen (spec 181)":

- "a press on a scene card opens its screen: its name as the title, its drawn icon, the steps practised, and the four steps of STEPS in their order, all open, each with how often it was practised and a button for each of its practices (spec 181)"
- "back and the system back on the scene screen go home, where the scene pressed is the one 今日の練習 follows (spec 181)"
- "型をえらぶ of 基本のひとこと has the patterns of the scene and its parts as chips; back goes to the scene, then home (spec 181)"
- "替えて言う of 表現を広げる practises a pattern of the scene, its sentences and then its swaps; やめる goes home (spec 181)"
- "続きを言う, 質問に答える and 3秒で言える？ ask of the scene only, and each goes home when it closes (spec 181)"
- "the first press on a step opens its practice with the line of its tile over it (spec 153), once (spec 181)"

### Changed existing tests (2), both in `src/App.test.tsx`, group "練習する場面 on home (spec 180)"

Each pressed a scene card and then checked home. The press now opens the scene screen, so each presses back first (lines added, none removed); what they check does not change, and neither is renamed or removed.

- "a press on a scene card keeps it, and today's card follows it at once and after a restart (spec 180)": presses `back-button` after the press (and a comment line)
- "a failed save of the scene leaves the scene that is kept (spec 180)": presses `back-button` after the press

No test of the tiles (specs 130, 134, 135, 136, 143, 146, 153, 162) changes in this spec: the tiles stay on home.

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/181-scene-screen.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src` piped to `git patch-id --stable` prints the same id as `git patch-id --stable < work-items/181-scene-screen.patch` (`a9f232a5f7f91708a3944dd101688b199e40b337` when this spec was written) |
| AC-2 | The new tests pass | The commands of "The tests (AC-2)": `ac2.txt` counts `6 passed` and no `failed` |
| AC-3 | Only the files in Scope change, and the existing tests change only as listed | `git diff --name-only origin/main...HEAD` prints only `src/App.tsx`, `src/App.test.tsx`, `src/SceneSteps.tsx`, `specs/181-scene-screen.md`, `work-items/181-scene-screen.md`, `work-items/181-scene-screen.patch` and files under `.koba/evidence/181/`; no `src/storage/`, no `e2e/`, no `assets/`, no `package.json` or `package-lock.json`. `git diff origin/main...HEAD -- ':(glob)src/**/*.test.ts*'` removes no line that starts with `test(`, `it(` or `describe(` (after its indent). `git diff origin/main...HEAD -- src/App.test.tsx` removes 0 lines (lines that start with `-` and not `---`) |
| AC-4 | The tests catch a press that does not open the screen, steps out of order, the progress of another scene, a step with fewer buttons than its practices, practices not of the scene, a back that does not go home, a system back not handled, a practice that comes back to the screen, 表現を広げる with no swaps, a step with no line of spec 153, a button lower than 48, a step drawn as tapped, and a practised step not marked | The steps of "Breaking the app (AC-4)" |
| AC-5 | The checks pass, and the tests are 6 more | `.koba/verify.sh` passes, and its `Tests:` line counts 6 tests more than the `Tests:` line of `.koba/evidence/181/baseline.txt`, the summary `koba-run` keeps of its run on the branch before the change (do not write that file by hand) (1017 against 1011 when this spec was written: 6 added, 2 changed as listed above, none renamed or removed) |

## The tests (AC-2)

```sh
mkdir -p .koba/evidence/181
E=.koba/evidence/181
npx jest src/App.test.tsx -t "spec 181" > $E/ac2-full.txt 2>&1
grep -e '● ' -e 'Tests:' $E/ac2-full.txt | grep -v '● Console' > $E/ac2.txt
command rm $E/ac2-full.txt
```

## Breaking the app (AC-4)

Run the steps after the change is committed on the branch, in zsh on macOS (the `sed -i ''` lines are for its BSD sed, `perl` is the one macOS ships, and `${=F}` splits the list in zsh), from the root of the repository. Each break is for the run only. A line `● Console` in the output is a message a test printed, not a failure; `run` leaves it out.

1. Keep a copy of the files the steps change (temporary), and set the helpers:

```sh
mkdir -p .bak/s181 .koba/evidence/181
: > .koba/evidence/181/ac4.txt
F="App.tsx SceneSteps.tsx"
for f in ${=F}; do command cp -f "src/$f" ".bak/s181/$f.orig"; done
put_back() { for f in ${=F}; do command cp -f ".bak/s181/$f.orig" "src/$f"; done; }
run() { echo "== $1" >> .koba/evidence/181/ac4.txt; npx jest src/App.test.tsx 2>&1 | grep -e '  ● ' -e 'Tests:' | grep -v '● Console' | tee -a .koba/evidence/181/ac4.txt; }
st() { git diff --no-index --numstat ".bak/s181/$1.orig" "src/$1" | cut -f1,2 | tee -a .koba/evidence/181/ac4.txt; }
```

2. **A press on a card does not open the screen:**

```sh
sed -i '' 's/^    setOpenScene(sceneId);$/    void 0;/' src/App.tsx
st App.tsx; run 2; put_back
```

3. **The steps are not in the order of STEPS:**

```sh
sed -i '' 's/          steps={progress.steps.map((p) => ({/          steps={[...progress.steps].reverse().map((p) => ({/' src/App.tsx
st App.tsx; run 3; put_back
```

4. **The progress is that of another scene:**

```sh
sed -i '' 's/    const progress = sceneProgress(openPath.id, stepRecords);/    const progress = sceneProgress(PATH_SCENES[0].id, stepRecords);/' src/App.tsx
st App.tsx; run 4; put_back
```

5. **A step has a button for its first practice only:**

```sh
sed -i '' 's/            entries: p.step.modes.map((m) => entryOf\[m\])/            entries: p.step.modes.slice(0, 1).map((m) => entryOf[m])/' src/App.tsx
st App.tsx; run 5; put_back
```

6. **The practices of the steps take every pattern on, not those of the scene:**

```sh
sed -i '' 's/  const stepEntries = openPath ? entriesOfScene(openPath, onChunkEntries) : onChunkEntries;/  const stepEntries = onChunkEntries;/' src/App.tsx
st App.tsx; run 6; put_back
```

7. **Back on the scene screen does nothing:**

```sh
sed -i '' 's/<BackTop title={openPath.name} onBack={() => setOpenScene(null)} \/>/<BackTop title={openPath.name} onBack={() => {}} \/>/' src/App.tsx
st App.tsx; run 7; put_back
```

8. **The system back is not handled on the scene screen:**

```sh
perl -0pi -e 's/      if \(openScene !== null\) \{\n        setOpenScene\(null\);\n        return true;\n      \}\n//' src/App.tsx
st App.tsx; run 8; put_back
```

9. **A practice started from a step comes back to the scene screen when it closes:**

```sh
sed -i '' 's/^    else setOpenScene(null);$/    else void 0;/' src/App.tsx
st App.tsx; run 9; put_back
```

10. **表現を広げる has no cards of 替えて言う:**

```sh
sed -i '' 's/          swapCards={ladder || swapping ? SWAP_CARDS : undefined}/          swapCards={ladder ? SWAP_CARDS : undefined}/' src/App.tsx
st App.tsx; run 10; put_back
```

11. **A step shows no line of spec 153:**

```sh
sed -i '' "s/label: PRACTICE_MODES.continue, onPress: withTileHint('tile-continue', startContinue) }/label: PRACTICE_MODES.continue, onPress: startContinue }/" src/App.tsx
st App.tsx; run 11; put_back
```

12. **A button of a step is lower than 48:**

```sh
sed -i '' 's/^export const ENTRY_HEIGHT = 48;$/export const ENTRY_HEIGHT = 40;/' src/SceneSteps.tsx
st SceneSteps.tsx; run 12; put_back
```

13. **A step is drawn as something tapped (white, not flat):**

```sh
sed -i '' 's/  step: { borderRadius: RADIUS, backgroundColor: palette.flat, padding: 12, gap: 8 },/  step: { borderRadius: RADIUS, backgroundColor: palette.card, padding: 12, gap: 8 },/' src/SceneSteps.tsx
st SceneSteps.tsx; run 13; put_back
```

14. **A practised step is not marked:**

```sh
sed -i '' 's/s.count > 0 ? palette.leafPale : palette.card/s.count > 0 ? palette.card : palette.card/' src/SceneSteps.tsx
st SceneSteps.tsx; run 14; put_back
```

`st` must print 1 and 1 in every step but step 8, where it prints 0 and 4. Each run has 381 tests. The runs must report:

- step 2, 8 failed and 373 passed: the six tests of "the scene screen (spec 181)", and "a press on a scene card keeps it, …" and "a failed save of the scene leaves the scene that is kept (spec 180)";
- steps 3 and 4, each 1 failed ("a press on a scene card opens its screen: …") and 380 passed;
- step 5, 2 failed and 379 passed: "a press on a scene card opens its screen: …" and "続きを言う, 質問に答える and 3秒で言える？ ask of the scene only, …";
- step 6, 3 failed and 378 passed: "型をえらぶ of 基本のひとこと has the patterns of the scene …", "替えて言う of 表現を広げる practises a pattern of the scene, …" and "続きを言う, 質問に答える and 3秒で言える？ ask of the scene only, …";
- step 7, 4 failed and 377 passed: "a press on a scene card keeps it, …", "a failed save of the scene leaves the scene that is kept (spec 180)", "back and the system back on the scene screen go home, …" and "型をえらぶ of 基本のひとこと has the patterns of the scene …";
- step 8, 1 failed ("back and the system back on the scene screen go home, …") and 380 passed;
- steps 9 and 10, each 1 failed ("替えて言う of 表現を広げる practises a pattern of the scene, …") and 380 passed;
- step 11, 1 failed ("the first press on a step opens its practice with the line of its tile over it (spec 153), once (spec 181)") and 380 passed;
- steps 12, 13 and 14, each 1 failed ("a press on a scene card opens its screen: …") and 380 passed.

15. Remove the copy and check that nothing is left changed:

```sh
git diff origin/main...HEAD -- src | git patch-id --stable | tee -a .koba/evidence/181/ac4.txt
command rm .bak/s181/*.orig && rmdir .bak/s181 .bak
git status --short -- . ':!.koba'
```

The patch id must be the id of AC-1, and `git status` must print nothing. `.bak/` is never committed.

## Seen when this spec was written

On `origin/main` (33c1538) with spec 178 (`origin/koba/178-today-follows-the-scene`, 00cfd7f) and the changes of specs 179 and 180 committed on a local branch: `npm run verify` passed with 1011 tests before the change and 1017 with it. The breaks of steps 2 to 14 gave the counts written under step 14. The six new tests together took about 1 s on a Mac; no test needs a longer timeout.

## Decisions for a human

- **Split** (assistant's choice). Plan row 181 also takes the four tiles off home. Doing it in the same change broke 72 tests of `src/App.test.tsx` that open a practice by a tile (the groups of specs 061, 099, 101, 130, 134, 135, 136, 139, 143, 144, 146, 153, 157, 160, 162, 163, 164 and more), so it is left to the next spec, which names each of them and moves them to the steps (most only need the scene screen opened first; the step buttons have their own testIDs). Until then home has both ways into these practices: the tiles (every pattern on) and the steps (the scene's patterns). Is that acceptable for one release, or should the two specs be merged together?
- **A card press opens the screen and chooses the scene** (assistant's choice), as #730 ② asks (the scene chosen is remembered and 今日の練習 follows it), and as spec 180 made a press choose. The other way, a press that only opens the screen, would leave nothing on screen to choose the scene. Should opening a scene to look at it change 今日の練習?
- **Still no 「すべて見る」** (assistant's choice): with two scenes every scene is on home, and the card press is the way into a scene. It comes with a list of scenes once there are more than four. Show it already (e.g. opening the chosen scene)?
- **A step has a button for each practice it is made of** (assistant's choice), so 会話で使う has two (続きを言う, 質問に答える); the other steps have one. The other way, one press that runs 続きを言う and then 質問に答える, needs a change to both screens. Is one row per practice right?
- **基本のひとこと opens 型をえらぶ**, narrowed to the scene, rather than starting a practice at once: 型をえらぶ is where 型で言う starts (spec 143), and decision 011, item 7 keeps every way in. The button reads 型をえらぶ (what it opens), not 型で言う (the name in `PRACTICE_MODES`). Which?
- **表現を広げる is a new way in** (no tile started 替えて言う on its own): 2 patterns of the scene with their sentences and swaps, about 10 cards. The swaps are not saved (spec 128); the sentences are. Is 2 patterns the right size?
- **A practice from a step goes home when it closes**, as from a tile: its end screens say ホームへ and ホームに戻る. Coming back to the scene screen instead would need other words on those buttons. Which?
- **The progress shown does not move from this screen yet**: spec 177 is written only by 今日の練習 (spec 178), so 実践 (never part of 今日の練習) stays at 「まだ練習していません」. The next spec of the series can record a step practised from here (a practice of Practice with a mark; for 続きを言う, 質問に答える and 3秒で言える？, which save nothing, it has to say what counts).
- **The words**: 「N / 4 ステップを練習しました」, 「N回 練習しました」, 「まだ練習していません」. Spec 182 may change the progress to 「○場面で使えた」.
- **The lines of spec 153 stay on the steps**: each line still describes what the button opens, and it is shown once, whether first met on a tile or on a step.
- **No photo on the screen**: the drawn icon of spec 175, as on the card; a photo of the scene (spec 180's `photo` slot) can be placed in the head later.
- **The E2E flows** are not changed: none presses a scene card, and home is the same.
