---
id: 177
title: Step progress is recorded — per scene and step of src/paths.ts, how many practices of it ended with at least one mark and when the last one did, in a new table through the gateway, with a pure helper for the progress of a scene (steps practised out of 4) — never locking a step, and with no change on any screen; the practices are hooked up when steps are started (specs 178 and 181)
status: done                      # draft / approved / done (only a human can set approved)
work_item: work-items/177-step-progress-recorded.md
irreversible:
  - "Database schema version 14 adds the table step_progress (sceneId, stepId, count, lastAt; key sceneId and stepId). Once shipped, every device has it: dropping or reshaping it needs another version step, and its rows name the ids of PATH_SCENES (work, daily) and STEPS (basic, widen, talk, use), so renaming one needs a mapping or the progress of that step reads as not practised"
issues: [730]
human_check: []
---

## Purpose

The owner wants every step of a scene open from the start, with the progress recorded and nothing locked (#730, ①). This spec keeps that record: a step counts as practised when a practice of it ends with at least one mark, and the gateway (`src/storage/`) keeps, per scene and step, how many such practices there were and when the last one ended. A small pure function says the progress of a scene (steps practised out of 4). No screen reads or writes it yet: no practice runs "as a step" until spec 178 (今日の練習 starts at the first step not yet practised) and spec 181 (the scene screen starts a step).

Refs #730.

## Before this spec

The patch was made on 9ab7402 (`origin/main`). Before applying it, check, from the root of the repository:

```sh
git fetch origin
grep -c '^export const STEPS' src/paths.ts
grep -c '^export const SCHEMA_VERSION = 13;' src/storage/database.ts
grep -c 'step_progress' src/storage/database.ts
git apply --check work-items/177-step-progress-recorded.patch
```

The first `grep -c` must print `1` (spec 175 is in), the second `1` (no other spec has taken version 14), the third `0` (no table of this name yet), and `git apply --check` must succeed. If `git apply --check` fails, or another spec has taken version 14, do not change the patch by hand and do not apply it with `--3way` or `--reject`: stop, write a record that names the hunks that failed (the output of `git apply --check -v work-items/177-step-progress-recorded.patch`), and leave the patch to be made again on the new `origin/main`. The id of AC-1, the counts of AC-4 and AC-5, and the list of changed tests are then written again from the new patch.

The patch touches no file that specs 173 (`src/heroMessage.ts`, `src/HomeHero.tsx`, `src/App.tsx`, `src/App.test.tsx`) and 176 (`src/paths.ts`, `src/paths.test.ts`, `src/storage/settingsRepository.ts`, `src/storage/settingsRepository.test.ts`) change, so it applies before or after them. It imports from `src/paths.ts` only `STEPS` and the type `Step`, both on `origin/main` since spec 175.

## Scope

- In scope: `src/storage/database.ts` (version 14), `src/storage/stepProgressRepository.ts` (new: the repository), `src/storage/index.ts` (the gateway exposes it), `src/stepProgress.ts` (new: the progress of a scene), and the tests `src/storage/database.test.ts`, `src/storage/stepProgressRepository.test.ts` (new) and `src/stepProgress.test.ts` (new)
- Out of scope: every other file. No screen changes: `src/App.tsx`, `src/Practice.tsx`, `src/ContinueIt.tsx`, `src/SceneSay.tsx`, `src/Challenge.tsx` and their tests are not touched, and nothing in the app calls the new repository or helper yet. Not touched either: `src/paths.ts`, `src/paths.test.ts`, `src/storage/settingsRepository.ts`, `src/storage/phraseSets.ts`, `src/storage/testDatabase.ts`, `e2e/`, `docs/`, `store-listing/`. No new dependency

## The change

The change is exactly what `work-items/177-step-progress-recorded.patch` makes: apply it with `git apply work-items/177-step-progress-recorded.patch` and change nothing else.

- **Version 14.** `SCHEMA_VERSION` is 14 and `migrate` runs, after version 13, `CREATE TABLE IF NOT EXISTS step_progress (sceneId TEXT NOT NULL, stepId TEXT NOT NULL, count INTEGER NOT NULL, lastAt TEXT NOT NULL, PRIMARY KEY (sceneId, stepId))` and `PRAGMA user_version = 14;`. `IF NOT EXISTS`, as version 11 checks its column first, so the step can run again on a database that already has the table (the tests that set an older `user_version` on a migrated database do this). `prepareDatabase` (`src/storage/phraseSets.ts`) is not changed: no phrase, set or tag is added.
- **The repository.** `stepProgressRepository(db)`, on the gateway as `stepProgress`: `list(): Promise<StepRecord[]>` gives every row, ordered by scene and step; `record(sceneId, stepId, at = new Date())` adds a row with `count` 1 and `lastAt` the time (ISO, as `at` of an attempt) for a step not practised before, adds 1 to `count` and moves `lastAt` for one practised before, and gives the row. As for the scenes of the settings (specs 163 and 176), only the shape of an id is checked (`/^[a-z][a-z-]*$/`): a scene or step that is not an id is refused and writes nothing; whether it is still a scene of `PATH_SCENES` or a step of `STEPS` is for the caller, so the storage does not import them. `StepRecord` is `{ sceneId, stepId, count, lastAt }`, exported by `src/storage/index.ts`.
- **When a step is recorded.** The caller calls `record` once when a practice started as a step ends with at least one mark (言えた or 言えなかった); a practice left with no mark is not recorded. Nothing is locked or hidden by the record: every step stays open.
- **The progress of a scene.** `sceneProgress(sceneId, records)` in `src/stepProgress.ts` lists every step of `STEPS`, in its order, with its `count` and `lastAt` (0 and `null` when not practised), and gives `practised` (the steps with a count above 0) and `total` (4). A record of another scene, of a step that is not in `STEPS` or with a count of 0 does not count.
- **No hook in the practices yet** (see "Decisions for a human"): the four steps are run by four screens, and three of them (`ContinueIt`, `SceneSay`, `Challenge`) keep their marks to themselves and end with `onClose()` only, so recording from the end of a practice needs a change in each; specs 178 and 181, which start a practice as a step, add it where the step is known.

New tests (7):

- In `src/storage/database.test.ts`, group "the steps practised (spec 177)":
  - "a new database has the table step_progress, empty, keyed by scene and step (spec 177)"
  - "version 13 to 14 adds step_progress and keeps every row (spec 177)"
- In `src/storage/stepProgressRepository.test.ts`, group "the steps practised (spec 177)":
  - "a step practised for the first time gets one row with a count of 1 and its time; each later practice adds 1 and moves the time (spec 177)"
  - "each scene and step is counted on its own, and the list is in the order of scene and step (spec 177)"
  - "a scene or step that is not an id is refused and writes nothing (spec 177)"
- In `src/stepProgress.test.ts`, group "the progress of a scene (spec 177)":
  - "with no step practised a scene is 0 of 4, with every step listed in the order of STEPS, no count and no time (spec 177)"
  - "a scene counts its own steps practised; a record of another scene, of a step not in STEPS or with no count does not count (spec 177)"

Changed existing tests (32; names kept), all in `src/storage/database.test.ts`. The only change is the version they expect after `migrate` or `prepareDatabase`: `expect(await version(…)).toBe(13)` becomes `toBe(14)`, and in the first test also `expect(SCHEMA_VERSION).toBe(13)` (35 lines in all): in "database", "a new database gets the default set", "a new database gets the chunk set and the default set", "an existing database keeps its phrases and gets the chunk set", "version 4 adds settings", "version 3 to 4 keeps rows and adds no set", "version 5 adds set tags", "version 4 to 5 keeps rows", "the chunk set is added once", "the phrases of the set are ordinary phrases", "version 5 to 6 with the set out adds nothing", "a second prepare at version 6 adds nothing", "version 7 adds set_off", "version 6 to 7 keeps rows", "version 8 adds phrase_sets", "version 7 to 8 keeps rows"; in "the sets of spec 094", "a new database gets the eight sets, off, with their tags", "version 8 to 9 adds the eight sets, off, and keeps every row", "a new database that skips the default set gets none of them"; in "the sets of spec 096", "a new database gets 体調が悪いとき, off, with its tag", "version 9 to 10 adds 体調が悪いとき, off, and keeps every row", "a new database that skips the default set does not get it"; in "the time of a card (R-31)", "a new database has the column durationMs on attempts, which may be NULL", "version 10 to 11 adds durationMs, and every attempt saved before keeps its row with no time", "version 11 can run again on a database that already has the column"; in "the sets of spec 145", "a new database gets the seven sets, off, with their tags (spec 145)", "version 11 to 12 adds the seven sets, off, and keeps every row (spec 145)", "a new database that skips the default set gets none of the seven (spec 145)"; in "the patterns of spec 157", "a new database gets the 37 patterns once, the five of spec 157 last (spec 157)", "version 12 to 13 adds the five patterns to a device with the chunk set in, on or off, and keeps every row (spec 157)", "version 3 to 13 adds the patterns of versions 6 and 13, each once (spec 157)", "version 12 to 13 with the chunk set out adds nothing; putting it back adds the 37 (spec 157)", "adding the five patterns is all or none, and a second prepare at version 13 adds nothing (spec 157)".

No test is renamed or removed.

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/177-step-progress-recorded.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src` piped to `git patch-id --stable` prints the same id as `git patch-id --stable < work-items/177-step-progress-recorded.patch` (`41f133af8c622d0442c1fd7d533b11bd84cceef7` when this spec was written) |
| AC-2 | The new tests pass | The commands of "The tests (AC-2)": `ac2.txt` counts `7 passed` and no `failed` |
| AC-3 | Only the files in Scope change, and the existing tests change only in the version they expect | `git diff --name-only origin/main...HEAD` prints only `src/storage/database.ts`, `src/storage/database.test.ts`, `src/storage/index.ts`, `src/storage/stepProgressRepository.ts`, `src/storage/stepProgressRepository.test.ts`, `src/stepProgress.ts`, `src/stepProgress.test.ts`, `specs/177-step-progress-recorded.md`, `work-items/177-step-progress-recorded.md`, `work-items/177-step-progress-recorded.patch` and files under `.koba/evidence/177/`; no `src/App.tsx`, no `src/Practice.tsx`, no `src/paths.ts`, no `package.json` or `package-lock.json`. `git diff origin/main...HEAD -- ':(glob)src/**/*.test.ts*'` removes no line that starts with `test(`, `it(` or `describe(` (no test renamed or removed). `git diff origin/main...HEAD -- src/storage/database.test.ts` removes 35 lines (lines that start with `-` and not `---`), each ending in `toBe(13);` (every line removed from an existing test is a version it expects). `git grep -l "from './stepProgress'" -- src` prints only `src/stepProgress.test.ts` and `git grep -l 'stepProgress' -- src/App.tsx src/Practice.tsx` prints nothing (no screen uses it yet) |
| AC-4 | The tests catch a count that does not add up, a time that does not move, an id that is not checked, a version step that cannot run again, a version step that existing devices do not get, another scene's record counted, a record with no count counted, and a step not practised left out | The steps of "Breaking the app (AC-4)" |
| AC-5 | The checks pass, and the tests are 7 more | `.koba/verify.sh` passes, and its `Tests:` line counts 7 tests more than the `Tests:` line of `.koba/evidence/177/baseline.txt`, the summary `koba-run` keeps of its run on the branch before the change (do not write that file by hand) (983 against 976 when this spec was written: 7 added, 32 changed as listed above, none renamed or removed) |

## The tests (AC-2)

```sh
mkdir -p .koba/evidence/177
E=.koba/evidence/177
npx jest src/storage/database.test.ts src/storage/stepProgressRepository.test.ts src/stepProgress.test.ts -t "spec 177" > $E/ac2-full.txt 2>&1
grep -e '● ' -e 'Tests:' $E/ac2-full.txt > $E/ac2.txt
command rm $E/ac2-full.txt
```

## Breaking the app (AC-4)

Run the steps after the change is committed on the branch, in zsh on macOS (the `sed -i ''` lines are for its BSD sed, and `${=F}` splits the list in zsh), from the root of the repository. Each break is for the run only.

1. Keep copies of the files the steps change (all temporary), and set the helpers:

```sh
mkdir -p .bak/s177 .koba/evidence/177
: > .koba/evidence/177/ac4.txt
F="storage/database.ts storage/stepProgressRepository.ts stepProgress.ts"
for f in ${=F}; do command cp -f "src/$f" ".bak/s177/${f//\//_}.orig"; done
put_back() { for f in ${=F}; do command cp -f ".bak/s177/${f//\//_}.orig" "src/$f"; done; }
run() { echo "== $1" >> .koba/evidence/177/ac4.txt; npx jest src/storage/database.test.ts src/storage/stepProgressRepository.test.ts src/stepProgress.test.ts 2>&1 | grep -e '  ● ' -e 'Tests:' | tee -a .koba/evidence/177/ac4.txt; }
st() { git diff --no-index --numstat ".bak/s177/${1//\//_}.orig" "src/$1" | cut -f1,2 | tee -a .koba/evidence/177/ac4.txt; }
```

2. **A second practice does not add to the count:**

```sh
sed -i '' 's/DO UPDATE SET count = count + 1,/DO UPDATE SET count = 1,/' src/storage/stepProgressRepository.ts
st storage/stepProgressRepository.ts; run 2; put_back
```

3. **The time of the last practice does not move:**

```sh
sed -i '' 's/lastAt = excluded.lastAt/lastAt = lastAt/' src/storage/stepProgressRepository.ts
st storage/stepProgressRepository.ts; run 3; put_back
```

4. **A scene that is not an id is saved when the step is one:**

```sh
sed -i '' 's/if (!isId(sceneId) || !isId(stepId)) throw/if (!isId(sceneId) \&\& !isId(stepId)) throw/' src/storage/stepProgressRepository.ts
st storage/stepProgressRepository.ts; run 4; put_back
```

5. **Version 14 cannot run again on a database that has the table:**

```sh
sed -i '' 's/CREATE TABLE IF NOT EXISTS step_progress (/CREATE TABLE step_progress (/' src/storage/database.ts
st storage/database.ts; run 5; put_back
```

6. **Version 14 runs only for a new database, so existing devices do not get it:**

```sh
sed -i '' 's/  if (current < 14) {/  if (current < 1) {/' src/storage/database.ts
st storage/database.ts; run 6; put_back
```

7. **A record of another scene counts:**

```sh
sed -i '' 's/r.sceneId === sceneId \&\& r.stepId === step.id/r.stepId === step.id/' src/stepProgress.ts
st stepProgress.ts; run 7; put_back
```

8. **A record with a count of 0 counts as practised:**

```sh
sed -i '' 's/ \&\& r.count > 0);/);/' src/stepProgress.ts
st stepProgress.ts; run 8; put_back
```

9. **A step not practised is left out of the progress:**

```sh
sed -i '' 's/total: STEPS.length, steps };/total: STEPS.length, steps: steps.filter((s) => s.count > 0) };/' src/stepProgress.ts
st stepProgress.ts; run 9; put_back
```

`st` must print 1 and 1 in every step. Each run has 58 tests. The runs must report:

- step 2, 2 failed ("a step practised for the first time gets one row with a count of 1 and its time; …" and "each scene and step is counted on its own, …") and 56 passed;
- step 3, the same 2 failed and 56 passed;
- step 4, 1 failed ("a scene or step that is not an id is refused and writes nothing (spec 177)") and 57 passed;
- step 5, 3 failed (the existing tests "version 7 to 8 keeps rows", "version 8 to 9 adds the eight sets, off, and keeps every row" and "version 11 can run again on a database that already has the column", which set an older `user_version` on a migrated database) and 55 passed;
- step 6, 21 failed (the 20 existing tests that bring a database below version 13 up to the last version: in "database", "an existing database keeps its phrases and gets the chunk set", "version 3 to 4 keeps rows and adds no set", "version 4 to 5 keeps rows", "the chunk set is added once", "version 5 to 6 adds the new patterns", "version 4 to 6 adds the new patterns", "version 3 to 6 adds the new patterns once", "version 5 to 6 with the set out adds nothing", "a second prepare at version 6 adds nothing", "version 6 to 7 keeps rows", "version 7 to 8 keeps rows"; in "the sets of spec 094", "version 8 to 9 adds the eight sets, off, and keeps every row"; in "the sets of spec 096", "version 9 to 10 adds 体調が悪いとき, off, and keeps every row"; in "the time of a card (R-31)", "version 10 to 11 adds durationMs, and every attempt saved before keeps its row with no time", "version 11 can run again on a database that already has the column"; in "the sets of spec 145", "version 11 to 12 adds the seven sets, off, and keeps every row (spec 145)"; in "the patterns of spec 157", "version 12 to 13 adds the five patterns to a device with the chunk set in, on or off, and keeps every row (spec 157)", "version 3 to 13 adds the patterns of versions 6 and 13, each once (spec 157)", "version 12 to 13 with the chunk set out adds nothing; putting it back adds the 37 (spec 157)", "adding the five patterns is all or none, and a second prepare at version 13 adds nothing (spec 157)"; and the new "version 13 to 14 adds step_progress and keeps every row (spec 177)") and 37 passed;
- step 7, 1 failed ("a scene counts its own steps practised; …") and 57 passed;
- step 8, the same 1 failed and 57 passed;
- step 9, 2 failed ("with no step practised a scene is 0 of 4, …" and "a scene counts its own steps practised; …") and 56 passed.

10. Remove the copies and check that nothing is left changed:

```sh
git diff origin/main...HEAD -- src | git patch-id --stable | tee -a .koba/evidence/177/ac4.txt
command rm .bak/s177/*.orig && rmdir .bak/s177 .bak
git status --short -- . ':!.koba'
```

The patch id must be the id of AC-1, and `git status` must print nothing. `.bak/` is never committed.

## Seen when this spec was written

On 9ab7402: `.koba/verify.sh` passed with 976 tests before the change and 983 with it (committed on a local branch). The breaks of steps 2 to 9 gave the counts written under step 9. The three test files run in about a second; no test needs a longer timeout.

`git apply --check work-items/177-step-progress-recorded.patch` also succeeded on `origin/koba/176-chosen-scene-kept` (spec 176, 1c9d2ba), on `origin/koba/173-line-of-the-day` (spec 173, 2cbe824) and on the two merged together; with the patch applied on the two merged together, `tsc --noEmit` passed and the tests of `src/storage/`, `src/stepProgress.test.ts` and `src/paths.test.ts` passed (134).

## Decisions for a human

- **No hook in the practices in this spec** (assistant's choice). The plan named an end of a step saved from `src/Practice.tsx`. But only 基本のひとこと (型で言う) and 表現を広げる (替えて言う) run in `Practice`; 会話で使う runs in `ContinueIt` and `SceneSay`, and 実践 in `Challenge`, and those three keep their 言えた／言えなかった to themselves and end with `onClose()` only. An optional `step` prop on `Practice` alone would record two of the four steps and would be passed by nobody until spec 181. Specs 178 and 181, which start a practice as a step, add the call where the step is known (each of the four screens tells its caller how many marks it took). Should the hook instead come first in a spec of its own, before 178?
- **What counts as a mark.** Here: a practice counts when at least one 言えた or 言えなかった was taken. In `Practice` the cards of 替えて言う are marked but not saved as attempts; in the three other screens nothing is saved. Should a step of 表現を広げる count from its marks on the swap cards (not saved anywhere else), or only from the saved marks of its sentences?
- **The record is a count and the last time, not a list of practices.** It answers "practised or not", "how many times" and "when last"; it cannot say on which days a step was practised. A table of one row per practice would allow that later but grows with use. Is a count enough for the scene screen (spec 181) and 「○場面で使えた」 (spec 182)?
- **The time is saved as an ISO time (UTC), as attempts are**, not as a local date: the day it falls on is worked out where it is shown, as the calendar does for attempts.
- **The ids are saved as they are** (`work`, `daily`; `basic`, `widen`, `talk`, `use`): this makes the ids of spec 175 harder to change, which the frontmatter lists as irreversible. A record of an id that is no longer a scene or a step is not an error; `sceneProgress` ignores it.
- **The version step changes 32 existing tests** of `src/storage/database.test.ts`, only in the version they expect (13 to 14), as spec 157 did for version 13. Saving the progress in the `settings` table (one key per scene and step) would have needed no version step and changed no test, but would put counts and times in a table of settings; the plan asked for a table of its own.
- **Spec 176's AC-3 and this spec.** Spec 176 checks that `git grep -l "from './paths'" -- src` prints only `src/paths.test.ts`. Once this spec is merged, `src/stepProgress.ts` and `src/stepProgress.test.ts` also import from `./paths`, so if spec 176 is verified again after this spec is merged, that line of its AC-3 lists them too. The patches do not conflict.
- **No screen change here**: nothing shows or records the progress until specs 178 (今日の練習 starts at the first step not yet practised) and 181 (the scene screen shows each step with its progress and starts it).
