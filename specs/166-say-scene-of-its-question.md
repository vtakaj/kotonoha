---
id: 166
title: The test of spec 164 checks that the scene name over each question of 質問に答える is the name of that question's own scene
status: done                      # draft / approved / done (only a human can set approved)
work_item: work-items/166-say-scene-of-its-question.md
irreversible: []
issues: [692]
human_check: []                   # tests only; the machine checks are enough
---

## Purpose

The test of spec 164 in `src/App.test.tsx` only checked that the scene name shown over a question of 質問に答える is the name of some chip of 型をえらぶ, and that the ring has the colour of that chip. A screen that showed a question under another scene, name and ring together, passed it (point 2 of #692). This spec makes the test look up each question it is shown in `SCENE_QUESTIONS` and check that the name is the name of that question's own scene. It is a change of a test only: the app does not change.

Refs #692.

## Before this spec

The patch was made on 36593b8 (`origin/main`) with the patch of spec 165 applied. Spec 165 is merged first. Before applying this patch, check, from the root of the repository:

```sh
git fetch origin
grep -c "practise-button" e2e/practice.yaml
git apply --check work-items/166-say-scene-of-its-question.patch
```

`grep -c` must print `2` (spec 165 is merged; it prints `0` before) and `git apply --check` must succeed. If `grep -c` prints `0`, stop and wait for spec 165. If `git apply --check` fails, do not change the patch by hand and do not apply it with `--3way` or `--reject`: stop, write a record that names the hunks that failed (the output of `git apply --check -v work-items/166-say-scene-of-its-question.patch`), and leave the patch to be made again on the new `origin/main`. The id of AC-1 is then written again from the new patch.

## Scope

- In scope: `src/App.test.tsx`, four lines added to the test of spec 164
- Out of scope: every other file, including the app (`src/SceneSay.tsx`, `src/sceneQuestions.ts`, `src/scenes.ts` and the rest), `e2e/`, `.koba/verify.sh`, `package.json` and `docs/`. No test is added, removed or renamed; no new dependency. Point 1 of #692 (the files of the evidence that do not remain) is fixed in koba, not here

## The change

The change is exactly what `work-items/166-say-scene-of-its-question.patch` makes: apply it with `git apply work-items/166-say-scene-of-its-question.patch` and change nothing else.

In "質問に答える names a scene as 型をえらぶ does, and says what to do (spec 164)", for each of the ten questions the test goes through, the question on the screen (`say-question`) is looked up in `SCENE_QUESTIONS`, and the name on the screen (`say-scene-label`) must be the name in `SCENES` of that entry's `sceneId`. The checks that were there stay, so the ring (`say-scene-mark`) is now also tied to the question's own scene: it must have the colour of the chip of that name. The check covers the ten questions the test is shown, not all the entries of `SCENE_QUESTIONS`.

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/166-say-scene-of-its-question.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src` piped to `git patch-id --stable` prints the same id as `git patch-id --stable < work-items/166-say-scene-of-its-question.patch` (`c508432b3e3ba78c33eadeb27cf237a1bedd0d52` when this spec was written) |
| AC-2 | The test of spec 164 passes with the new check | The commands of "The test (AC-2)": `ac2.txt` counts `1 passed` and no `failed`, and `grep -c` prints `1` |
| AC-3 | Only the test file changes outside the files of the spec | `git diff --name-only origin/main...HEAD` prints only `src/App.test.tsx`, `specs/166-say-scene-of-its-question.md`, `work-items/166-say-scene-of-its-question.md`, `work-items/166-say-scene-of-its-question.patch` and files under `.koba/evidence/166/`; and `git diff origin/main...HEAD --numstat -- src` prints `4	0	src/App.test.tsx` |
| AC-4 | The new check catches a question shown under another scene, which the test did not catch without it | The steps of "Breaking the screen (AC-4)" |
| AC-5 | The checks pass, and the tests are as many as before | `.koba/verify.sh` passes, and its `Tests:` line counts as many tests as the `Tests:` line of `.koba/evidence/166/baseline.txt`, the summary `koba-run` keeps of its run on the branch before the change (do not write that file by hand) (960 and 960 when this spec was written) |

## The test (AC-2)

The `-t` pattern is the full name of the one test (its group and the start of its name).

```sh
mkdir -p .koba/evidence/166
E=.koba/evidence/166
T='質問に答える names a scene as 型をえらぶ does, and says what to do \(spec 164\) each question of 質問に答える is under the name of its scene'
npx jest src/App.test.tsx -t "$T" > $E/ac2-full.txt 2>&1
grep -e '● ' -e 'Tests:' $E/ac2-full.txt > $E/ac2.txt
command rm $E/ac2-full.txt
grep -c 'expect(name).toBe(SCENES.find((s) => s.id === own.sceneId)!.name);' src/App.test.tsx
```

## Breaking the screen (AC-4)

The break makes the screen draw each question with the name, icon and ring of the next scene. Name and ring move together, so both are still those of one chip. Run the steps after the change is committed on the branch, in one shell (zsh or bash) on macOS (the `sed -i ''` line is for its BSD sed), from the root of the repository.

1. Keep copies of the two files the steps change (both temporary):

```sh
mkdir -p .bak/s166 .koba/evidence/166
for f in SceneSay.tsx App.test.tsx; do command cp -f "src/$f" ".bak/s166/$f.orig"; done
put_back() { for f in SceneSay.tsx App.test.tsx; do command cp -f ".bak/s166/$f.orig" "src/$f"; done; }
run() { echo "== $1" >> .koba/evidence/166/ac4.txt; npx jest src/App.test.tsx -t "$T" 2>&1 | grep -e '  ● ' -e 'Expected' -e 'Received' -e 'Tests:' | tee -a .koba/evidence/166/ac4.txt; }
T='質問に答える names a scene as 型をえらぶ does, and says what to do \(spec 164\) each question of 質問に答える is under the name of its scene'
```

2. **The screen shows the next scene:**

```sh
sed -i '' 's/^  const { sceneId, question, examples } = list\[index\];$/  const { sceneId: own, question, examples } = list[index]; const sceneId = Object.keys(SCENE_LOOKS)[(Object.keys(SCENE_LOOKS).indexOf(own) + 1) % 5];/' src/SceneSay.tsx
git diff --numstat -- src/SceneSay.tsx | tee -a .koba/evidence/166/ac4.txt
run "next scene, with the new check"
```

`git diff --numstat` must show 1 and 1. The run must report 1 failed, at `expect(name).toBe(SCENES.find(...)!.name)`, with `Expected` and `Received` two different scene names.

3. **The same screen, the test as it was before this spec:**

```sh
git apply -R work-items/166-say-scene-of-its-question.patch
git diff --numstat -- src/App.test.tsx | tee -a .koba/evidence/166/ac4.txt
run "next scene, without the new check"
put_back
```

`git diff --numstat` must show 0 and 4. The run must report 1 passed.

4. Remove the copies and check that nothing is left changed:

```sh
git diff origin/main...HEAD -- src | git patch-id --stable | tee -a .koba/evidence/166/ac4.txt
command rm .bak/s166/*.orig && rmdir .bak/s166 .bak
git status --short -- . ':!.koba'
```

The patch id must be the id of AC-1, and `git status` must print nothing. `.bak/` is never committed.

## Seen when this spec was written

On 36593b8 with the patch of spec 165 committed locally and this patch applied (not committed): `.koba/verify.sh` passes with 960 tests, 960 before. The run of AC-2 reported 1 passed and the `grep -c` printed 1. The steps of AC-4 were run on the uncommitted change (step 4 with `git diff HEAD`): the run of step 2 reported 1 failed with `Expected: "進み具合を伝える"` and `Received: "考えを伝える"`; the run of step 3 reported 1 passed; step 4 printed the id of AC-1. With the name alone moved to the next scene, the test as it was before already failed, at the colour of the ring. With the break of step 2 and the tests as they were before this spec, the whole of `npx jest` reported 5 other tests failed and 955 passed, the test of spec 164 not among the failed. The patch also applies to 36593b8 without spec 165.

## Decisions for a human

- **The check of "some chip" stays.** `expect(chips.has(name)).toBe(true)` is now implied by the new check; it is kept so that the change only adds lines (assistant's choice).
- **What already catches this.** The break of AC-4 already fails 5 other tests (see above): the gap is in the test of spec 164, which #692 names, not in the tests as a whole. The new check makes that test say by itself what its name says (assistant's choice to do what the issue asks).
- **The break moves name and ring together.** Moving the name alone already failed the test before this spec, at the colour of the ring, so it would not show what the new check adds (assistant's choice).
- **Ten of the entries.** The test goes through one round of ten questions. Checking every entry of `SCENE_QUESTIONS` on the screen would need a test of its own; it is not part of this spec (assistant's choice).
