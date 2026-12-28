---
id: 176
title: The chosen scene is kept — the scene of 今日の練習 saved as an id of PATH_SCENES through the gateway, with the recommended scene (the one with the most patterns not yet said) when nothing or an unknown id is saved — with no change on any screen; and the example of a scene is checked to be none of the sentences practised (#736)
status: done                      # draft / approved / done (only a human can set approved)
work_item: work-items/176-chosen-scene-kept.md
irreversible:
  - "A new settings key, pathScene, holding an id of PATH_SCENES (work, daily): once saved on a device, renaming a scene id needs a mapping or the choice falls back to the recommended scene"
issues: [730, 736]
human_check: []
---

## Purpose

The owner wants a recommended scene shown and the learner free to choose another, with the chosen scene remembered for 今日の練習 (#730, ②). This spec keeps that choice: the scene id is saved through the gateway (`src/storage/`), and small pure functions in `src/paths.ts` say which scene is recommended and which scene is current. No screen reads or sets it yet; spec 178 makes 今日の練習 follow it and spec 180 lets the learner choose it.

It also adds the check that follow-up #736 asks for: the example of a scene is none of the sentences practised of its pattern, as spec 175 says.

Refs #730. Closes #736.

## Before this spec

The patch was made on bd15914 (`origin/main`). Before applying it, check, from the root of the repository:

```sh
git fetch origin
grep -c '^export const PATH_SCENES' src/paths.ts
grep -c 'pathScene' src/storage/settingsRepository.ts
git apply --check work-items/176-chosen-scene-kept.patch
```

The first `grep -c` must print `1` (spec 175 is in), the second must print `0` (no key of this name yet), and `git apply --check` must succeed. If `git apply --check` fails, do not change the patch by hand and do not apply it with `--3way` or `--reject`: stop, write a record that names the hunks that failed (the output of `git apply --check -v work-items/176-chosen-scene-kept.patch`), and leave the patch to be made again on the new `origin/main`. The id of AC-1 and the counts of AC-5 are then written again from the new patch.

The patch touches no file that specs 173 (`src/heroMessage.ts`, `src/HomeHero.tsx`, `src/App.tsx`, `src/App.test.tsx`) and 174 (the tabs) change, so it applies before or after them.

## Scope

- In scope: `src/paths.ts` and `src/paths.test.ts` (the pure functions and their tests, and the test of #736), `src/storage/settingsRepository.ts` and `src/storage/settingsRepository.test.ts` (the saved scene)
- Out of scope: every other file. No screen changes: `src/App.tsx`, `src/App.test.tsx` and every other screen are not touched, and nothing in the app calls the new functions or the new settings yet. No migration: `src/storage/database.ts` and `src/storage/database.test.ts` are not touched, because settings are rows of the `settings` table (version 4, spec 040) and a new setting is a new key, as for the scene of 型をえらぶ (spec 163). Not touched either: `src/storage/index.ts` (the gateway already exposes `settings`), `src/scenes.ts`, `src/phraseSets/`, `e2e/`, `docs/`, `store-listing/`. No new dependency

## The change

The change is exactly what `work-items/176-chosen-scene-kept.patch` makes: apply it with `git apply work-items/176-chosen-scene-kept.patch` and change nothing else.

- **Said.** A pattern counts as said once one of its sentences has a saved attempt marked 言えた (`ok`), as 言えた回数 (`saidCount` in `src/App.tsx`) and 最近言えた (`src/lastSaid.ts`) count it; a miss alone does not count, and a try of a phrase that belongs to no pattern does not count. `saidPatterns({ entries, attempts })` gives the ids of the patterns said; `entries` are the sentences of the chunk set as the gateway gives them (`chunkPhrases`, `{ chunkId, phrase }`), because attempts name a phrase id, not a pattern.
- **The recommended scene.** `recommendedScene({ entries, attempts })` is the scene of `PATH_SCENES` with the most patterns not yet said (patterns counted from the scene's `chunkIds`); at equal counts, the first scene in `PATH_SCENES`. With nothing said it is 仕事 (27 patterns against 10). With the chunk set off there are no entries, so nothing is said and it is 仕事.
- **The current scene.** `currentScene(saved, { entries, attempts })` is the scene whose id is `saved`; with nothing saved (`null`) or an id that is not a scene of `PATH_SCENES`, the recommended scene.
- **Saving.** The gateway's `settings` gets `pathScene(): Promise<string | null>` and `setPathScene(id: string)`, in the row `pathScene` of the `settings` table. As for `patternScene` (spec 163), only the shape of an id (`/^[a-z][a-z-]*$/`) is checked there: reading gives `null` for no row, an empty value or a value that is not an id, and saving a value that is not an id is refused and writes nothing. Whether the id is still a scene is for `currentScene`, so the storage does not import the scenes.

New tests (5):

- In `src/paths.test.ts`, group "the chosen scene, and the example of a scene (spec 176)":
  - "a pattern counts as said once one of its sentences has a saved 言えた; a miss, or a try of a phrase of no pattern, does not count"
  - "the recommended scene has the most patterns not yet said; at equal counts it is the first scene"
  - "the current scene is the saved one when it is a scene; with nothing saved or an id that is not a scene, the recommended one"
  - "the example of a scene is none of the sentences practised of its pattern (#736)"
- In `src/storage/settingsRepository.test.ts`, group "the scene of 今日の練習 (spec 176)":
  - "is null with no row, for an empty value and for a value that is not an id; a chosen scene is kept in one row of its own, beside the scene of 型をえらぶ, and a value that is not an id is refused (spec 176)"

No existing test changes, none is renamed and none is removed. The test of #736 is added as a test of its own rather than as a line in the spec 175 test "the example of a scene is the sentence of CHUNK_EXAMPLES of one of its own patterns", so that test stays as it is.

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/176-chosen-scene-kept.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src` piped to `git patch-id --stable` prints the same id as `git patch-id --stable < work-items/176-chosen-scene-kept.patch` (`a3fc10ed548eba5e5a73933842677da53b2553ff` when this spec was written) |
| AC-2 | The new tests pass | The commands of "The tests (AC-2)": `ac2.txt` counts `5 passed` and no `failed` |
| AC-3 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` prints only `src/paths.ts`, `src/paths.test.ts`, `src/storage/settingsRepository.ts`, `src/storage/settingsRepository.test.ts`, `specs/176-chosen-scene-kept.md`, `work-items/176-chosen-scene-kept.md`, `work-items/176-chosen-scene-kept.patch` and files under `.koba/evidence/176/`; no `src/App.tsx`, no `src/App.test.tsx`, no `src/storage/database.ts`, no `package.json` or `package-lock.json`. `git diff origin/main...HEAD -- ':(glob)src/**/*.test.ts*'` removes no line that starts with `test(` or `describe(` (no test renamed or removed). `git grep -l "from './paths'" -- src` prints only `src/paths.test.ts` (no screen uses it yet) |
| AC-4 | The tests catch a miss counted as said, a tie given to the last scene, the saved scene ignored, an unknown id not falling back, the scene saved under the wrong key, and an example that is a sentence practised | The steps of "Breaking the app (AC-4)" |
| AC-5 | The checks pass, and the tests are 5 more | `.koba/verify.sh` passes, and its `Tests:` line counts 5 tests more than the `Tests:` line of `.koba/evidence/176/baseline.txt`, the summary `koba-run` keeps of its run on the branch before the change (do not write that file by hand) (981 against 976 when this spec was written: 5 added, none changed, renamed or removed) |

## The tests (AC-2)

```sh
mkdir -p .koba/evidence/176
E=.koba/evidence/176
npx jest src/paths.test.ts src/storage/settingsRepository.test.ts -t "spec 176" > $E/ac2-full.txt 2>&1
grep -e '● ' -e 'Tests:' $E/ac2-full.txt > $E/ac2.txt
command rm $E/ac2-full.txt
```

## Breaking the app (AC-4)

Run the steps after the change is committed on the branch, in zsh on macOS (the `sed -i ''` lines are for its BSD sed, and `${=F}` splits the list in zsh), from the root of the repository. Each break is for the run only.

1. Keep copies of the files the steps change (all temporary), and set the helpers:

```sh
mkdir -p .bak/s176 .koba/evidence/176
: > .koba/evidence/176/ac4.txt
F="paths.ts storage/settingsRepository.ts phraseSets/chunkExamples.ts"
for f in ${=F}; do command cp -f "src/$f" ".bak/s176/${f//\//_}.orig"; done
put_back() { for f in ${=F}; do command cp -f ".bak/s176/${f//\//_}.orig" "src/$f"; done; }
run() { echo "== $1" >> .koba/evidence/176/ac4.txt; npx jest src/paths.test.ts src/storage/settingsRepository.test.ts 2>&1 | grep -e '  ● ' -e 'Tests:' | tee -a .koba/evidence/176/ac4.txt; }
st() { git diff --no-index --numstat ".bak/s176/${1//\//_}.orig" "src/$1" | cut -f1,2 | tee -a .koba/evidence/176/ac4.txt; }
```

2. **A miss counts as said:**

```sh
sed -i '' "s/const ok = new Set(attempts.filter((a) => a.result === 'ok').map/const ok = new Set(attempts.map/" src/paths.ts
st paths.ts; run 2; put_back
```

3. **At equal counts the last scene is recommended:**

```sh
sed -i '' 's/(left(scene) > left(best) ? scene : best)/(left(scene) >= left(best) ? scene : best)/' src/paths.ts
st paths.ts; run 3; put_back
```

4. **The saved scene is ignored:**

```sh
sed -i '' 's/return PATH_SCENES.find((s) => s.id === saved) ?? recommendedScene(said);/return recommendedScene(said);/' src/paths.ts
st paths.ts; run 4; put_back
```

5. **An unknown saved id gives the first scene, not the recommended one:**

```sh
sed -i '' 's/return PATH_SCENES.find((s) => s.id === saved) ?? recommendedScene(said);/return PATH_SCENES.find((s) => s.id === saved) ?? (saved === null ? recommendedScene(said) : PATH_SCENES[0]);/' src/paths.ts
st paths.ts; run 5; put_back
```

6. **The scene is saved under the key of 型をえらぶ:**

```sh
sed -i '' 's/\[PATH_SCENE_KEY, id\]/[PATTERN_SCENE_KEY, id]/' src/storage/settingsRepository.ts
st storage/settingsRepository.ts; run 6; put_back
```

7. **The example of 仕事 is one of the sentences practised of its pattern:**

```sh
sed -i '' "s/target: \"I'll walk you through the plan.\"/target: \"I'll walk you through the steps.\"/" src/phraseSets/chunkExamples.ts
st phraseSets/chunkExamples.ts; run 7; put_back
```

`st` must print 1 and 1 in every step. Each run has 23 tests. The runs must report: step 2, 2 failed ("a pattern counts as said once one of its sentences has a saved 言えた; …" and "the recommended scene has the most patterns not yet said; …") and 21 passed; step 3, 1 failed ("the recommended scene has the most patterns not yet said; …") and 22 passed; step 4, 1 failed ("the current scene is the saved one when it is a scene; …") and 22 passed; step 5, 1 failed ("the current scene is the saved one when it is a scene; …") and 22 passed; step 6, 1 failed ("is null with no row, for an empty value and for a value that is not an id; …") and 22 passed; step 7, 2 failed ("the example of a scene is none of the sentences practised of its pattern (#736)" and the spec 175 test "the example of a scene is the sentence of CHUNK_EXAMPLES of one of its own patterns", whose last line names the sentence) and 21 passed.

8. Remove the copies and check that nothing is left changed:

```sh
git diff origin/main...HEAD -- src | git patch-id --stable | tee -a .koba/evidence/176/ac4.txt
command rm .bak/s176/*.orig && rmdir .bak/s176 .bak
git status --short -- . ':!.koba'
```

The patch id must be the id of AC-1, and `git status` must print nothing. `.bak/` is never committed.

## Seen when this spec was written

On bd15914: `.koba/verify.sh` passed with 976 tests before the change and 981 with it (committed on a local branch). The breaks of steps 2 to 7 gave the counts written under step 7. The two test files run in under a second; no test needs a longer timeout.

## Decisions for a human

- **"Said" is one 言えた on any sentence of the pattern**, as 言えた回数 and 最近言えた count it (assistant's choice). 今日のひとこと目 (`src/todayPattern.ts`) instead counts a pattern as done only when every sentence's leaf has turned (言えた on two days in a row). Should the recommended scene follow the leaf instead, so that a scene stays recommended until its patterns are well kept?
- **The recommendation counts patterns left, not the share left**, so 仕事 (27 patterns) is recommended until 18 of its patterns are said. Should it be the share of a scene's patterns not yet said, so that 日常生活 comes up sooner?
- **The recommended scene is worked out, not saved.** With nothing saved it can change as patterns are said; once the learner chooses a scene (spec 180) it stays. Should the first recommended scene be saved so that it does not change by itself?
- **The id is saved as is** (`work`, `daily`): this makes the ids of spec 175 hard to change, which the frontmatter lists as irreversible. An unknown id is not an error: it falls back to the recommended scene.
- **No screen change here**: nothing shows or chooses the scene until specs 178 (今日の練習 follows it) and 180 (scene cards choose it).
