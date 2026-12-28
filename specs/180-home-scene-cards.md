---
id: 180
title: 練習する場面 on home — the scenes of PATH_SCENES as cards two to a row under today's card, each with its drawn icon, its name and the steps practised; a press chooses the scene and the card of 今日の練習 follows it
status: approved                  # draft / approved / done (only a human can set approved)
work_item: work-items/180-home-scene-cards.md
irreversible: []
issues: []
human_check:
  - "The look of 練習する場面 on an iPhone (375 x 812): the heading, the two cards side by side, the chosen one in pale green, the icon on its disc, the name, 「N / 4 ステップ」 and the chevron; and how far home now runs past one screen (spec 136)"
  - "The words 練習する場面 and 「N / 4 ステップ」 (see Decisions)"
---

## Purpose

The owner wants home to show the scenes one can practise, as in the mock of #730 (「練習する場面」, cards two to a row under the card of today), and to choose among them there: a press on a scene makes 今日の練習 practise that scene (specs 176 and 178). Until now the scene could only be the recommended one or one saved by a test; nothing on screen chose it.

Refs #730.

## Before this spec

The patch was made on `origin/main` (33c1538) with spec 178 (PR #742, `origin/koba/178-today-follows-the-scene`, 00cfd7f) and spec 179 (the card of 今日の練習) merged: it puts the section between the card of spec 179 and the tiles, reads `todayStep` and `sceneProgress` of `src/stepProgress.ts`, and changes lines of `src/App.test.tsx` near lines spec 179 changed, so it applies only once both are in. Before applying it, check, from the root of the repository:

```sh
git fetch origin
grep -c '^export function todayStep' src/stepProgress.ts
grep -c "TODAY&apos;S PRACTICE" src/App.tsx
grep -c 'HomeScenes\|home-scenes' src/App.tsx
git apply --check work-items/180-home-scene-cards.patch
```

The first `grep -c` must print `1` (spec 178 is in), the second `1` (spec 179 is in), the third `0` (not applied yet), and `git apply --check` must succeed. If `git apply --check` fails, do not change the patch by hand and do not apply it with `--3way` or `--reject`: stop, write a record that names the hunks that failed (the output of `git apply --check -v work-items/180-home-scene-cards.patch`), and leave the patch to be made again on the new `origin/main`. The id of AC-1, the counts of AC-3, AC-4 and AC-5, and the list of changed tests are then written again from the new patch.

## Scope

- In scope: `src/HomeScenes.tsx` (new: the section and its cards), `src/HomeScenes.test.tsx` (new), `src/App.tsx` (the cards' data, what a press does, the place of the section in `Dashboard`), `src/paths.ts` (`PathScene` gains an optional `photo`), and the tests in `src/App.test.tsx`
- Out of scope: every other file. Not touched: `src/storage/` (the setting of spec 176 is used as it is), `src/stepProgress.ts`, `src/Icon.tsx` (the icons of spec 175 are used), the card of 今日の練習 (spec 179), the tiles (they stay until spec 181), the row 今日言えた, この7日間, 型をえらぶ, `e2e/`, `docs/`, `store-listing/`. No photo file, no new dependency, no migration

## The change

The change is exactly what `work-items/180-home-scene-cards.patch` makes: apply it with `git apply work-items/180-home-scene-cards.patch` and change nothing else.

- **The section.** `HomeScenes` (`home-scenes`): the heading 「練習する場面」 (`home-scenes-title`, heavy 15 / 20, read as a header, as この7日間), then the scenes of `PATH_SCENES` (spec 175), in their order, two to a row (`home-scenes-row`, row, gap 8). With an odd number the last card keeps half the width beside an empty place (`home-scenes-gap`), as in a grid. Today there are two scenes, 仕事 and 日常生活: one row of two halves and nothing else (no empty cards for 雑談 or 旅行).
- **No 「すべて見る」.** There is no scene screen yet (spec 181) and every scene is already on home, so a 「すべて見る」 would open nothing new. It comes with spec 181.
- **Where.** On home, after the card of 今日の練習 and the row 今日言えた (when there is one), before the tiles. The section is shown whenever the card of today is (some pattern is on); with no pattern on there is no card and no section, since a scene then changes nothing. Nothing leaves home: the four tiles stay until spec 181 makes them the steps of the scene screen, after which the order is that of the mock (card, scenes, この7日間).
- **A card** (`home-scene-<id>`): a button read as 「仕事、0 / 4 ステップ」, with the 2-point border of what is tapped (spec 093), the one corner radius, no shadow, `flex: 1` and at least 76 high (the tiles of spec 136). In it, in a row: the drawn icon of the scene (`icon` of `PATH_SCENES`: the calendar for 仕事, the bubble for 日常生活, as on the card of 今日の練習) on a disc of the ground colour (`home-scene-<id>-picture`, hidden from VoiceOver); the name (`home-scene-<id>-name`, heavy 15 / 20) and under it one short line (`home-scene-<id>-line`, soft 12 / 16): 「N / 4 ステップ」, the steps of the scene practised (`sceneProgress` of spec 177); a chevron at the end. Name and line are on one line each and stop at MAX_FONT_SCALE.
- **The chosen scene** is the one 今日の練習 follows (`currentScene` of spec 176: the scene saved, or the recommended one). Its card has the pale green face (`leafPale`, as a chosen chip of 型をえらぶ) and is read as selected; the others are white. No badge, no check mark.
- **A press** keeps the scene (`settings.setPathScene` through the gateway, spec 176) and home shows it at once: the chosen card moves, and the card of 今日の練習 takes its pattern and step from that scene (spec 178). If the save fails, home reads back what is kept, so the card shown is never a scene that was not saved. The choice is kept after a restart.
- **The photo slot.** `PathScene` gains `photo?: ImageSourcePropType`, empty for every scene. When a later spec sets one (a file under `assets/` and `photo: require(...)` in `PATH_SCENES`), the photo fills the card (`home-scene-<id>-photo`), the drawn icon goes, and the name, line and chevron sit at the bottom on a band of the ground colour (the photo version of a bottom shade, in a palette colour, as the line of the day sits on a box of the ground colour over a photo in spec 173), so they read on any picture. Nothing else needs to change then.
- No shadow, no sticker, palette colours only.

New tests (6):

- in `src/App.test.tsx`, group "練習する場面 on home (spec 180)":
  - "練習する場面 comes after today's card: the scenes of PATH_SCENES two to a row, each with its drawn icon, its name and the steps practised; the scene 今日の練習 follows is chosen, and there is no すべて見る (spec 180)"
  - "a press on a scene card keeps it, and today's card follows it at once and after a restart (spec 180)"
  - "a failed save of the scene leaves the scene that is kept (spec 180)"
  - "with no pattern on there is no card of today and no 練習する場面 (spec 180)"
- in `src/HomeScenes.test.tsx`, group "the cards of 練習する場面 (spec 180)":
  - "a third scene starts a second row and keeps half the width, with an empty place beside it"
  - "with a photo, the picture fills the card, the drawn icon goes, and the name and line sit at the bottom on a band of the ground colour"

### Changed existing tests (3), all in `src/App.test.tsx`

Each checked that the tiles come right after the card of today or the row 今日言えた; each now checks that 練習する場面 comes there and the tiles right after it. Nothing else in them changes, and none is renamed or removed.

- "the row sits under today's card": `home-scenes` after `last-said`, `home-tiles` after `home-scenes`
- "home has the 3-second challenge": the same, after `today-card` (nothing said) and after `last-said`
- in "the shape of home (spec 130)": "four tiles in the order of the mock open the screens of the entrances they replace (spec 130)": the first children of home are `home-hero`, `today-card`, `home-scenes`, `home-tiles`

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/180-home-scene-cards.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src` piped to `git patch-id --stable` prints the same id as `git patch-id --stable < work-items/180-home-scene-cards.patch` (`2ff287cf4c936c3c21d1d8c6a5295c3dd4472536` when this spec was written) |
| AC-2 | The new tests pass | The commands of "The tests (AC-2)": `ac2.txt` counts `6 passed` and no `failed` |
| AC-3 | Only the files in Scope change, and the existing tests change only as listed | `git diff --name-only origin/main...HEAD` prints only `src/App.tsx`, `src/App.test.tsx`, `src/HomeScenes.tsx`, `src/HomeScenes.test.tsx`, `src/paths.ts`, `specs/180-home-scene-cards.md`, `work-items/180-home-scene-cards.md`, `work-items/180-home-scene-cards.patch` and files under `.koba/evidence/180/`; no `src/storage/`, no `src/Icon.tsx`, no `e2e/`, no `assets/`, no `package.json` or `package-lock.json`. `git diff origin/main...HEAD -- ':(glob)src/**/*.test.ts*'` removes no line that starts with `test(`, `it(` or `describe(` (after its indent). `git diff origin/main...HEAD -- src/App.test.tsx` removes 4 lines (lines that start with `-` and not `---`), each in one of the 3 tests listed above |
| AC-4 | The tests catch a press that does not save, a press that does not show at once, a failed save not read back, the chosen card taken from the saved value only, a line that does not count the steps, the section shown with no card, the chosen card not marked, one icon for every scene, a card lower than a tile, an odd card that takes the whole row, and a photo with no band | The steps of "Breaking the app (AC-4)" |
| AC-5 | The checks pass, and the tests are 6 more | `.koba/verify.sh` passes, and its `Tests:` line counts 6 tests more than the `Tests:` line of `.koba/evidence/180/baseline.txt`, the summary `koba-run` keeps of its run on the branch before the change (do not write that file by hand) (1011 against 1005 when this spec was written: 6 added, 3 changed as listed above, none renamed or removed) |

## The tests (AC-2)

```sh
mkdir -p .koba/evidence/180
E=.koba/evidence/180
npx jest src/App.test.tsx src/HomeScenes.test.tsx -t "spec 180|the cards of 練習する場面" > $E/ac2-full.txt 2>&1
grep -e '● ' -e 'Tests:' $E/ac2-full.txt | grep -v '● Console' > $E/ac2.txt
command rm $E/ac2-full.txt
```

## Breaking the app (AC-4)

Run the steps after the change is committed on the branch, in zsh on macOS (the `sed -i ''` lines are for its BSD sed, `perl` is the one macOS ships, and `${=F}` splits the list in zsh), from the root of the repository. Each break is for the run only. A line `● Console` in the output is a message a test printed, not a failure; `run` leaves it out.

1. Keep a copy of the files the steps change (temporary), and set the helpers:

```sh
mkdir -p .bak/s180 .koba/evidence/180
: > .koba/evidence/180/ac4.txt
F="App.tsx HomeScenes.tsx"
for f in ${=F}; do command cp -f "src/$f" ".bak/s180/$f.orig"; done
put_back() { for f in ${=F}; do command cp -f ".bak/s180/$f.orig" "src/$f"; done; }
run() { echo "== $1" >> .koba/evidence/180/ac4.txt; npx jest src/App.test.tsx src/HomeScenes.test.tsx 2>&1 | grep -e '  ● ' -e 'Tests:' | grep -v '● Console' | tee -a .koba/evidence/180/ac4.txt; }
st() { git diff --no-index --numstat ".bak/s180/$1.orig" "src/$1" | cut -f1,2 | tee -a .koba/evidence/180/ac4.txt; }
```

2. **A press does not save the scene:**

```sh
sed -i '' 's/      await g.settings.setPathScene(sceneId);/      await Promise.resolve();/' src/App.tsx
st App.tsx; run 2; put_back
```

3. **A press is not shown until something else reads the settings:**

```sh
sed -i '' 's/^    setSavedScene(sceneId);$/    void 0;/' src/App.tsx
st App.tsx; run 3; put_back
```

4. **A failed save is not read back:**

```sh
perl -0pi -e 's/\} catch \{\n      void reload\(\);/} catch {\n      return;/' src/App.tsx
st App.tsx; run 4; put_back
```

5. **The chosen card is the saved scene only, not the recommended one:**

```sh
sed -i '' 's/chosen: s.id === scene.id }/chosen: s.id === savedScene }/' src/App.tsx
st App.tsx; run 5; put_back
```

6. **The line does not count the steps practised:**

```sh
sed -i '' 's/line: `${progress.practised} \/ ${progress.total} ステップ`/line: `0 \/ ${progress.total} ステップ`/' src/App.tsx
st App.tsx; run 6; put_back
```

7. **The section is shown with no card of today:**

```sh
sed -i '' 's/              scenes={today ? homeScenes : undefined}/              scenes={homeScenes}/' src/App.tsx
st App.tsx; run 7; put_back
```

8. **The chosen card is not marked:**

```sh
sed -i '' "s/scene.chosen ? palette.leafPale : palette.card/scene.chosen ? palette.card : palette.card/" src/HomeScenes.tsx
st HomeScenes.tsx; run 8; put_back
```

9. **Every card has the same icon:**

```sh
sed -i '' "s/<Icon name={scene.icon ?? 'bubble'} size={20}/<Icon name=\"bubble\" size={20}/" src/HomeScenes.tsx
st HomeScenes.tsx; run 9; put_back
```

10. **A card is lower than a tile of spec 136:**

```sh
sed -i '' 's/minHeight: SCENE_CARD_HEIGHT,/minHeight: 44,/' src/HomeScenes.tsx
st HomeScenes.tsx; run 10; put_back
```

11. **An odd last card takes the whole row:**

```sh
sed -i '' "s/{row.length === 1 ? <View testID=\"home-scenes-gap\" style={styles.gap} \/> : null}/{null}/" src/HomeScenes.tsx
st HomeScenes.tsx; run 11; put_back
```

12. **On a photo, the name and line have no band:**

```sh
sed -i '' 's/style={\[styles.body, scene.photo ? styles.onPhoto : null\]}/style={[styles.body, null]}/' src/HomeScenes.tsx
st HomeScenes.tsx; run 12; put_back
```

`st` must print 1 and 1 in every step. Each run has 377 tests. The runs must report:

- step 2, 2 failed and 375 passed: "a press on a scene card keeps it, …" and "a failed save of the scene leaves the scene that is kept (spec 180)";
- step 3, 1 failed ("a press on a scene card keeps it, …") and 376 passed;
- step 4, 1 failed ("a failed save of the scene leaves the scene that is kept (spec 180)") and 376 passed;
- step 5, 2 failed and 375 passed: "練習する場面 comes after today's card: …" and "a failed save of the scene leaves the scene that is kept (spec 180)";
- step 6, 1 failed ("練習する場面 comes after today's card: …") and 376 passed;
- step 7, 1 failed ("with no pattern on there is no card of today and no 練習する場面 (spec 180)") and 376 passed;
- steps 8, 9 and 10, each 1 failed ("練習する場面 comes after today's card: …") and 376 passed;
- step 11, 1 failed ("a third scene starts a second row and keeps half the width, …") and 376 passed;
- step 12, 1 failed ("with a photo, the picture fills the card, …") and 376 passed.

13. Remove the copy and check that nothing is left changed:

```sh
git diff origin/main...HEAD -- src | git patch-id --stable | tee -a .koba/evidence/180/ac4.txt
command rm .bak/s180/*.orig && rmdir .bak/s180 .bak
git status --short -- . ':!.koba'
```

The patch id must be the id of AC-1, and `git status` must print nothing. `.bak/` is never committed.

## Seen when this spec was written

On `origin/main` (33c1538) with spec 178 (`origin/koba/178-today-follows-the-scene`, 00cfd7f) and the change of spec 179 committed on a local branch: `npm run verify` passed with 1005 tests before the change and 1011 with it. The breaks of steps 2 to 12 gave the counts written under step 12. The six new tests took well under 1 s each on a Mac; no test needs a longer timeout.

## Decisions for a human

- **Two scenes are one row of two halves** (assistant's choice). The mock shows four (仕事, 日常生活, 雑談, 旅行); spec 175 made two, with 雑談 and 旅行 inside 日常生活. No empty or "coming soon" cards are drawn. When scenes are added to `PATH_SCENES`, they fill the grid by themselves (an odd last one keeps half the width). Should 雑談 and 旅行 become scenes of their own (plan, item 3 for the owner)?
- **No 「すべて見る」 yet** (assistant's choice). It would open the scene screen of spec 181, which does not exist, and with two scenes every scene is on home. Spec 181 adds it. Is hiding it right, or should it already be there doing what a press on the chosen card does?
- **The line is 「N / 4 ステップ」**, the steps of the scene practised (spec 177), rather than the count of patterns (27 and 10, which never move). Spec 182 may change it to 「○場面で使えた」. Which words?
- **The heading has no icon.** The mock has a compass before 練習する場面; there is no compass in `src/Icon.tsx`, and the heading of この7日間 has none either. Add one?
- **The icons are those of spec 175** (the calendar for 仕事, the bubble for 日常生活), not the mock's briefcase and house, so the card of today and the scene cards agree. Add a briefcase and a house to `src/Icon.tsx` in a later spec?
- **The chosen card is pale green and read as selected**, with no check mark, as a chosen chip of 型をえらぶ. Is the chosen scene clear enough?
- **Every scene of `PATH_SCENES` is shown, also one with no pattern on** (when its sets are off). Choosing it then gives a card of today from every pattern on, with no scene and no step (spec 179). Hide such a scene instead?
- **The photo slot is in the data, with no file** (assistant's choice: implemented, so the spec of the owner's photos only adds files and `photo` entries). On a photo, the "bottom shade" is a band of the ground colour, not a dark gradient: a gradient needs a colour outside the palette or a new dependency. Is a band right, or should the shade be a translucent palette colour?
- **Placement: after the card and the row 今日言えた, before the tiles.** The mock puts the scenes right under the card; the row 今日言えた is not in the mock, and it belongs to the card. The tiles stay until spec 181.
- **Home runs further past one screen** (spec 136): the section adds the heading and one row of cards (about 110 points). Jest cannot measure it; this is the first item of `human_check`. Spec 181 takes the tiles off home (about 84 points back).
- **The E2E flows** are not changed: none presses a scene card, and the section only moves the tiles lower; a flow that scrolls to a tile by position (none found) would need a follow-up.
