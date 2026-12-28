---
id: 175
title: The scenes × steps of #730 as data — scenes 仕事 and 日常生活 made of the patterns of the scenes of 型をえらぶ, each with the four steps 基本のひとこと, 表現を広げる, 会話で使う, 実践 mapped to the practices that exist, an example for the card of 今日の練習 and a drawn icon — with no change on any screen
status: done                      # draft / approved / done (only a human can set approved)
work_item: work-items/175-scene-step-data.md
irreversible: []
issues: [730]
human_check: []
---

## Purpose

The owner wants home rebuilt for adults as scenes × steps (#730). Before any screen can show a scene or start a step, the app needs to know which scenes there are, which patterns each holds, and which practice each step starts. This spec adds that as a pure data module, `src/paths.ts`, checked by its own tests. Nothing in the app imports it yet (only `src/paths.test.ts`); the next specs of #730 keep the chosen scene (176), record the steps (177) and show them (179 to 181).

Refs #730.

## Before this spec

The patch was made on 766b9dd (`origin/main`). Before applying it, check, from the root of the repository:

```sh
git fetch origin
grep -c '^export const SCENES' src/scenes.ts
git apply --check work-items/175-scene-step-data.patch
```

`grep -c` must print `1`, and `git apply --check` must succeed. If `git apply --check` fails, do not change the patch by hand and do not apply it with `--3way` or `--reject`: stop, write a record that names the hunks that failed (the output of `git apply --check -v work-items/175-scene-step-data.patch`), and leave the patch to be made again on the new `origin/main`. The id of AC-1 and the counts of AC-5 are then written again from the new patch.

The patch touches no file that specs 173 (`src/heroMessage.ts`, `src/HomeHero.tsx`, `src/App.tsx`) and 174 (the tabs) change, so it applies before or after them.

## Scope

- In scope: `src/paths.ts` (new) and its test `src/paths.test.ts` (new)
- Out of scope: every other file, including `src/App.tsx` and `src/App.test.tsx` (no screen changes), `src/scenes.ts`, `src/sceneQuestions.ts`, `src/practiceSelection.ts`, `src/swapCards.ts`, `src/talkSteps.ts`, `src/phraseSets/` (all read, none changed: no new sentence, question or swap), `src/Icon.tsx` (no icon added), `src/storage/` (nothing is saved), `e2e/`, `docs/` and `store-listing/`. No new dependency

## The change

The change is exactly what `work-items/175-scene-step-data.patch` makes: apply it with `git apply work-items/175-scene-step-data.patch` and change nothing else.

- **The practices** (`PRACTICE_MODES`). The five practices that exist, by the name the app gives them today: `pattern` 型で言う (the sentences of a pattern, `selectPatterns`), `swap` 替えて言う (`swapCardsOf`), `continue` 続きを言う (`selectContinue`, `continueStepOf`), `say` 質問に答える (`selectSceneSay`, `sceneStepOf`), `challenge` 3秒で言える？ (`selectChallenge`). A comment names the selector of each, so a later spec starts a step with the selector over the patterns of the scene.
- **The steps** (`STEPS`), the same four for every scene, in order, none locked: `basic` 基本のひとこと = 型で言う; `widen` 表現を広げる = 替えて言う; `talk` 会話で使う = 続きを言う + 質問に答える; `use` 実践 = 3秒で言える？.
- **The scenes** (`PATH_SCENES`), each `{ id, name, icon, chunkIds, example }`: `work` 仕事 (icon `calendar`), the patterns of 会議で, 進み具合を伝える and 考えを伝える of `src/scenes.ts` (27); `daily` 日常生活 (icon `bubble`), those of 雑談で and 旅行で (10). `chunkIds` is a plain list, so a pattern may sit in more than one scene; today none does. `example` names the pattern whose sentence of `CHUNK_EXAMPLES` the card of 今日の練習 will show, read with `exampleOf(scene)`: 「I'll walk you through the plan.」 for 仕事, 「I'm looking forward to the holidays.」 for 日常生活. These are sentences that exist (the ones the card of 今日のひとこと目 shows, spec 130), not new content, and none of them is a sentence practised.

New tests (5), in `src/paths.test.ts`, group "scenes × steps (spec 175)":

- "two scenes, 仕事 and 日常生活, with unique ids and the patterns of the scenes of 型をえらぶ"
- "every pattern of the chunk set sits in at least one scene; a scene holds each of its patterns once"
- "the four steps, in order, are made of the practices that exist, each practice in one step"
- "every step of every scene has questions with the data the app has" (each practice of each step, run with its selector over the patterns of the scene and nothing tried, gives at least one question)
- "the example of a scene is the sentence of CHUNK_EXAMPLES of one of its own patterns"

No existing test changes, none is renamed and none is removed.

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/175-scene-step-data.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src` piped to `git patch-id --stable` prints the same id as `git patch-id --stable < work-items/175-scene-step-data.patch` (`70f08ebbd1df83bbdc4fd9287f70b58a3adfd7e4` when this spec was written) |
| AC-2 | The new tests pass | The commands of "The tests (AC-2)": `ac2.txt` counts `5 passed` and no `failed` |
| AC-3 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` prints only `src/paths.ts`, `src/paths.test.ts`, `specs/175-scene-step-data.md`, `work-items/175-scene-step-data.md`, `work-items/175-scene-step-data.patch` and files under `.koba/evidence/175/`; no `src/App.tsx`, no `src/App.test.tsx`, no `package.json` or `package-lock.json`. `git grep -l "from './paths'" -- src` prints only `src/paths.test.ts` |
| AC-4 | The tests catch a pattern left out of every scene, a step missing a practice, a step with nothing to practise, an example from another scene, and two scenes with one id | The steps of "Breaking the app (AC-4)" |
| AC-5 | The checks pass, and the tests are 5 more | `.koba/verify.sh` passes, and its `Tests:` line counts 5 tests more than the `Tests:` line of `.koba/evidence/175/baseline.txt`, the summary `koba-run` keeps of its run on the branch before the change (do not write that file by hand) (976 against 971 when this spec was written: 5 added, none changed, renamed or removed) |

## The tests (AC-2)

```sh
mkdir -p .koba/evidence/175
E=.koba/evidence/175
npx jest src/paths.test.ts -t "spec 175" > $E/ac2-full.txt 2>&1
grep -e '● ' -e 'Tests:' $E/ac2-full.txt > $E/ac2.txt
command rm $E/ac2-full.txt
```

## Breaking the app (AC-4)

Run the steps after the change is committed on the branch, in one shell (zsh or bash) on macOS (the `sed -i ''` lines are for its BSD sed), from the root of the repository. Each break is for the run only.

1. Keep copies of the files the steps change (all temporary), and set the helpers:

```sh
mkdir -p .bak/s175 .koba/evidence/175
: > .koba/evidence/175/ac4.txt
for f in paths.ts swapCards.ts; do command cp -f "src/$f" ".bak/s175/$f.orig"; done
put_back() { for f in paths.ts swapCards.ts; do command cp -f ".bak/s175/$f.orig" "src/$f"; done; }
run() { echo "== $1" >> .koba/evidence/175/ac4.txt; npx jest src/paths.test.ts 2>&1 | grep -e '  ● ' -e 'Tests:' | tee -a .koba/evidence/175/ac4.txt; }
st() { git diff --no-index --numstat ".bak/s175/$1.orig" "src/$1" | cut -f1,2 | tee -a .koba/evidence/175/ac4.txt; }
```

2. **The patterns of 旅行で are in no scene:**

```sh
sed -i '' "s/chunkIds: chunksOf('chat', 'travel')/chunkIds: chunksOf('chat')/" src/paths.ts
st paths.ts; run 2; put_back
```

3. **会話で使う has no 質問に答える:**

```sh
sed -i '' "s/modes: \['continue', 'say'\]/modes: ['continue']/" src/paths.ts
st paths.ts; run 3; put_back
```

4. **表現を広げる has nothing to practise** (no card of 替えて言う):

```sh
sed -i '' 's/^export const SWAP_CARDS = 3;$/export const SWAP_CARDS = 0;/' src/swapCards.ts
st swapCards.ts; run 4; put_back
```

5. **The example of 仕事 is a pattern of 日常生活:**

```sh
sed -i '' "s/example: 'walk-you-through'/example: 'looking-forward-to'/" src/paths.ts
st paths.ts; run 5; put_back
```

6. **Two scenes with one id:**

```sh
sed -i '' "s/{ id: 'daily', name: '日常生活'/{ id: 'work', name: '日常生活'/" src/paths.ts
st paths.ts; run 6; put_back
```

`st` must print 1 and 1 in every step. The runs must report: step 2, 2 failed ("two scenes, 仕事 and 日常生活, …" and "every pattern of the chunk set sits in at least one scene; …") and 3 passed; step 3, 1 failed ("the four steps, in order, …") and 4 passed; step 4, 1 failed ("every step of every scene has questions with the data the app has") and 4 passed; step 5, 1 failed ("the example of a scene is the sentence of CHUNK_EXAMPLES of one of its own patterns") and 4 passed; step 6, 1 failed ("two scenes, 仕事 and 日常生活, …") and 4 passed.

7. Remove the copies and check that nothing is left changed:

```sh
git diff origin/main...HEAD -- src | git patch-id --stable | tee -a .koba/evidence/175/ac4.txt
command rm .bak/s175/*.orig && rmdir .bak/s175 .bak
git status --short -- . ':!.koba'
```

The patch id must be the id of AC-1, and `git status` must print nothing. `.bak/` is never committed.

## Seen when this spec was written

On 766b9dd: `.koba/verify.sh` passed with 971 tests before the change and 976 with it (committed on a local branch). The breaks of steps 2 to 6 gave the counts written under step 6. `src/paths.test.ts` runs in under a second; no test needs a longer timeout.

## Decisions for a human

- **Two scenes first** (仕事, 日常生活), as #730 allows; 雑談で and 旅行で stay inside 日常生活 until they have more patterns (assistant's choice, from the plan). Whether they should instead wait as scenes of their own is the owner's.
- **The steps reuse the five practices that exist**, so no new sentence, question or swap is needed; 会話で使う is two practices (続きを言う, then 質問に答える). Whether a step should be one practice only is the owner's.
- **The examples of the card are sentences of `CHUNK_EXAMPLES`** (the sentence the card of 今日のひとこと目 shows), not sentences practised, so the card does not show an answer before it is said (assistant's choice). The owner may name another pattern of the scene in `example` without changing a test other than the last line of the example test.
- **The icons** are the drawn `calendar` for 仕事 (the icon of 会議で on 質問に答える) and `bubble` for 日常生活 (assistant's choice; no icon is added). The owner may want others, or photos later (spec 180).
- **The ids** `work`, `daily`, `basic`, `widen`, `talk`, `use` are not saved by this spec; spec 176 will save a scene id, which then becomes hard to change.
