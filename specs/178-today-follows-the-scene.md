---
id: 178
title: 今日の練習 follows the chosen scene — today's pattern (on the card, in 練習する and in the daily notifications) is one of the current scene of spec 176 while any of its patterns is on, and the practice started on the card counts, when it ends with at least one mark, for the first step of the scene not yet practised among 基本のひとこと, 表現を広げる and 会話で使う (spec 177) — with no visible change on home
status: done                      # draft / approved / done (only a human can set approved)
work_item: work-items/178-today-follows-the-scene.md
irreversible: []
issues: [730]
human_check: []
---

## Purpose

The owner wants the chosen scene remembered and followed by 今日の練習 (#730, ②), each step open with its progress recorded (①), and home never leaving the learner wondering where to start. This spec makes 今日の練習 follow the current scene (spec 176: the saved scene, or the recommended one): its pattern of the day is one of that scene, and a practice started on its card counts for the scene's first step not yet practised, recorded through the gateway (spec 177). The card keeps its look; spec 179 redraws it with the scene and the step.

Refs #730.

## Before this spec

The patch was made on `origin/main` (ce45476) with spec 173 merged (PR #732, `origin/koba/173-line-of-the-day`, 2cbe824): it changes lines of `src/App.tsx` and `src/App.test.tsx` that spec 173 changed, so it applies only once spec 173 is in. Before applying it, check, from the root of the repository:

```sh
git fetch origin
grep -c "HomeHero" src/App.tsx
grep -c '^export function currentScene' src/paths.ts
grep -c '^export function sceneProgress' src/stepProgress.ts
grep -c 'todayStep\|entriesOfScene' src/App.tsx
git apply --check work-items/178-today-follows-the-scene.patch
```

The first `grep -c` must print `2` (spec 173 is in), the second and third `1` (specs 176 and 177 are in), the fourth `0` (not applied yet), and `git apply --check` must succeed. If `git apply --check` fails, do not change the patch by hand and do not apply it with `--3way` or `--reject`: stop, write a record that names the hunks that failed (the output of `git apply --check -v work-items/178-today-follows-the-scene.patch`), and leave the patch to be made again on the new `origin/main`. The id of AC-1, the counts of AC-4 and AC-5, and the list of changed tests are then written again from the new patch.

## Scope

- In scope: `src/App.tsx` (today's pattern from the scene, the daily notifications from the same patterns, the step recorded at the end of the practice of the card), `src/paths.ts` (`entriesOfScene`), `src/stepProgress.ts` (`TODAY_STEPS`, `todayStep`), and the tests `src/App.test.tsx`, `src/paths.test.ts`, `src/stepProgress.test.ts`
- Out of scope: every other file. No change to the look of home or of any screen: the card of 今日のひとこと目 keeps its title, words, example and 練習する (spec 179 redraws it). Not touched: `src/Practice.tsx`, `src/todayPattern.ts`, `src/practiceSelection.ts`, `src/noticePlan.ts`, `src/storage/` (the gateway already has `settings.pathScene()` and `stepProgress`), `src/ContinueIt.tsx`, `src/SceneSay.tsx`, `src/Challenge.tsx`, `e2e/`, `docs/`, `store-listing/`. No migration, no new dependency

## The change

The change is exactly what `work-items/178-today-follows-the-scene.patch` makes: apply it with `git apply work-items/178-today-follows-the-scene.patch` and change nothing else.

- **What home reads.** The read of home (`reload`) also reads the saved scene (`settings.pathScene()`, spec 176) and the steps practised (`stepProgress.list()`, spec 177). The current scene is `currentScene(saved, { entries, attempts })` over the patterns on.
- **Today's pattern.** `entriesOfScene(scene, entries)` (new, `src/paths.ts`) gives the entries of the patterns of the scene while any of them is on, and every entry on when none is. Today's pattern is `todayPattern` over those entries, chosen as before (one a day among the patterns not yet turned). So the card, 練習する (and もう少し練習する on the card once today's amount is done) and today's amount (R-33, which counts the sentences of today's pattern first, spec 125) follow the scene. With every pattern on and nothing said, the scene is 仕事 (the recommended one) and the pattern of 1 July 2026 is `walk-you-through` (「I'll walk you through ~」) in place of `looking-forward-to`.
- **The daily notifications** (R-35) are planned over the same entries, so a notification still names the pattern the card shows on its day.
- **Today's step.** `todayStep(sceneId, records)` (new, `src/stepProgress.ts`) gives the first step of `TODAY_STEPS` (基本のひとこと, 表現を広げる, 会話で使う, in the order of `STEPS`) not yet practised in the scene; once each is practised, the one whose last practice is the oldest (the first in `STEPS` at the same time). 実践 (3秒で言える？) runs on its own screen and is never today's step. A record of another scene or of 実践 does not change it.
- **The record.** 練習する on the card of 今日の練習 takes the scene and today's step when it starts. When that practice, with any もう少し練習する that follow it, ends (ホームに戻る or やめる) after at least one 言えた or 言えなかった, `stepProgress.record(scene, step)` is called once and home reads the steps again. A practice with no mark records nothing. When today's pattern is not one of the scene (no pattern of the scene on) the practice records nothing. Practices started anywhere else (型をえらぶ, the tiles, a notification) record nothing. A failed save of the step shows nothing: the marks themselves are saved as before.
- **Unchanged:** what the ladder runs (the pattern card and the sentences, three cards of 替えて言う, one question of 続きを言う and one of 質問に答える, then today's share up to PRACTICE_SIZE sentences, specs 124, 128, 129, 161); the rest of the ten, which is today's share of R-33 over every phrase on, not only those of the scene; もう少し練習する, which climbs the next pattern of `selectPatterns` over every pattern on.

New tests (6):

- In `src/App.test.tsx`, group "今日の練習 follows the chosen scene (spec 178)":
  - "today's pattern is one of the scene saved, here 日常生活, and 練習する climbs it (spec 178)"
  - "a practice of 練習する that ends with a mark counts for the first step of the scene not yet practised; one with no mark counts for nothing (spec 178)"
  - "a practice started anywhere else than 今日の練習 counts for no step (spec 178)"
- In `src/stepProgress.test.ts`, group "today's step (spec 178)":
  - "today's step is the first of 基本のひとこと, 表現を広げる and 会話で使う not yet practised in the scene; 実践 and other scenes do not count (spec 178)"
  - "once the three are practised, today's step is the one practised longest ago, the first in STEPS at the same time (spec 178)"
- In `src/paths.test.ts`, group "the patterns of 今日の練習 (spec 178)":
  - "the patterns of today are those of the scene while any of them is on; with none on, every pattern on (spec 178)"

Changed existing tests (11; names kept), all in `src/App.test.tsx`. On their fixed day (WEDNESDAY, 1 July 2026, every pattern on, nothing said) today's pattern is now `walk-you-through` of 仕事 in place of `looking-forward-to`, so each expects the words, gloss, example, swaps or questions of that pattern in place of the old one; nothing else in them changes:

- "home opens with today's first words"
- "the card practises today's pattern"
- "the look of today's card"
- in "the daily notification (R-35, #294)": "turned on and allowed: it is on, stored, and the next 7 days are scheduled with the English chunk at 8:00" (the first notification is 「I'll walk you through ~」)
- in "after a practice ends by itself (spec 132)": "もう少し練習する shows the swaps of the next pattern after its two sentences (spec 132)" (the next pattern is not `walk-you-through`)
- in "続きを言う and 場面で言う after 替えて言う (spec 129)": "練習する shows the opening of 続きを言う and the question of 場面で言う of today's pattern after its swaps; they are not saved, do not move N / T, and are not among the ten (spec 129)" (「I'll walk you through...」 and 「Can you show us how it works?」)
- in "the shape of home (spec 130)": "the card of 今日のひとこと目 shows the first words, the meaning, an example with the pattern words in the colour of the pattern, and 練習する with no count (spec 130)" and "聞く reads the example in English and starts no practice (spec 130)"
- in "the hero of home: … (spec 146)": "once today's amount is done, the same card has a mark at its top right in place of 「できた！」 (spec 167), keeps today's first words, meaning and example with 聞く, and drops 「10問・約3分」 (spec 146)" and "once done, the way to more practice on the card is the quiet outline 「もう少し練習する」, and it climbs today's pattern as 練習する does (spec 146)"
- in "疑問形 and the question patterns (spec 157)": "練習する shows the 疑問形 card of today's pattern second among its swaps, labelled 替えて言う・疑問形 with the 型 chip, and saves nothing (spec 157)" (the swaps of `walk-you-through`: 時, 疑問形 「手順を順に説明してもらえますか」, 目的語)

Two helpers of `src/App.test.tsx` change with them: `lookingForward` becomes `walkYouThrough`, with its comment, and `missedYesterday` (used by "もう少し練習する climbs the next pattern, then today's share goes on (spec 125)", whose body is not changed) leaves out `walk-you-through`, today's pattern, in place of `looking-forward-to`, so that it still misses no sentence of today's pattern. No test is renamed or removed.

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/178-today-follows-the-scene.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src` piped to `git patch-id --stable` prints the same id as `git patch-id --stable < work-items/178-today-follows-the-scene.patch` (`725a0bb3f95e5897482ad3e8bbd00f658bef2fa5` when this spec was written) |
| AC-2 | The new tests pass | The commands of "The tests (AC-2)": `ac2.txt` counts `6 passed` and no `failed` |
| AC-3 | Only the files in Scope change, and the existing tests change only where today's pattern is named | `git diff --name-only origin/main...HEAD` prints only `src/App.tsx`, `src/App.test.tsx`, `src/paths.ts`, `src/paths.test.ts`, `src/stepProgress.ts`, `src/stepProgress.test.ts`, `specs/178-today-follows-the-scene.md`, `work-items/178-today-follows-the-scene.md`, `work-items/178-today-follows-the-scene.patch` and files under `.koba/evidence/178/`; no `src/Practice.tsx`, no `src/storage/`, no `package.json` or `package-lock.json`. `git diff origin/main...HEAD -- ':(glob)src/**/*.test.ts*'` removes no line that starts with `test(`, `it(` or `describe(` (no test renamed or removed). `git diff origin/main...HEAD -- src/App.test.tsx` removes 33 lines (lines that start with `-` and not `---`), each in one of the tests or helpers listed above. `git grep -n 'pathScene\|stepProgress\.' -- src/App.tsx` prints only the two reads of `reload` and the call of `record` |
| AC-4 | The tests catch today's pattern taken from every pattern, notifications that do not follow the card, the saved scene ignored, a practice with no mark recorded, every practice recorded as 基本のひとこと, the steps not read again, a practice of 型をえらぶ recorded, 実践 taken as today's step, the newest step taken in place of the oldest, and no fallback when the scene has no pattern on | The steps of "Breaking the app (AC-4)" |
| AC-5 | The checks pass, and the tests are 6 more | `.koba/verify.sh` passes, and its `Tests:` line counts 6 tests more than the `Tests:` line of `.koba/evidence/178/baseline.txt`, the summary `koba-run` keeps of its run on the branch before the change (do not write that file by hand) (1000 against 994 when this spec was written: 6 added, 11 changed as listed above, none renamed or removed) |

## The tests (AC-2)

```sh
mkdir -p .koba/evidence/178
E=.koba/evidence/178
npx jest src/App.test.tsx src/paths.test.ts src/stepProgress.test.ts -t "spec 178" > $E/ac2-full.txt 2>&1
grep -e '● ' -e 'Tests:' $E/ac2-full.txt > $E/ac2.txt
command rm $E/ac2-full.txt
```

## Breaking the app (AC-4)

Run the steps after the change is committed on the branch, in zsh on macOS (the `sed -i ''` lines are for its BSD sed, and `${=F}` splits the list in zsh), from the root of the repository. Each break is for the run only.

1. Keep copies of the files the steps change (all temporary), and set the helpers:

```sh
mkdir -p .bak/s178 .koba/evidence/178
: > .koba/evidence/178/ac4.txt
F="App.tsx paths.ts stepProgress.ts"
for f in ${=F}; do command cp -f "src/$f" ".bak/s178/$f.orig"; done
put_back() { for f in ${=F}; do command cp -f ".bak/s178/$f.orig" "src/$f"; done; }
run() { echo "== $1" >> .koba/evidence/178/ac4.txt; npx jest src/App.test.tsx src/paths.test.ts src/stepProgress.test.ts 2>&1 | grep -e '  ● ' -e 'Tests:' | tee -a .koba/evidence/178/ac4.txt; }
st() { git diff --no-index --numstat ".bak/s178/$1.orig" "src/$1" | cut -f1,2 | tee -a .koba/evidence/178/ac4.txt; }
```

2. **Today's pattern is taken from every pattern on, not from the scene:**

```sh
sed -i '' 's/const today = todayPattern({ entries: todayEntries, attempts, now });/const today = todayPattern({ entries: onChunkEntries, attempts, now });/' src/App.tsx
st App.tsx; run 2; put_back
```

3. **The notifications are planned over every pattern on, so they name another pattern than the card:**

```sh
sed -i '' 's/return planNotices({ entries: entriesOfScene(currentScene(savedScene, { entries: on, attempts }), on),/return planNotices({ entries: on,/' src/App.tsx
st App.tsx; run 3; put_back
```

4. **The saved scene is ignored (the recommended one is always taken):**

```sh
sed -i '' 's/const scene = currentScene(savedScene, { entries: onChunkEntries, attempts });/const scene = currentScene(null, { entries: onChunkEntries, attempts });/' src/App.tsx
st App.tsx; run 4; put_back
```

5. **A practice with no mark is recorded:**

```sh
sed -i '' 's/if (!run || run.marks === 0) return;/if (!run) return;/' src/App.tsx
st App.tsx; run 5; put_back
```

6. **Every practice is recorded as 基本のひとこと:**

```sh
sed -i '' "s/stepId: todayStep(scene.id, stepRecords).id, marks: 0/stepId: 'basic', marks: 0/" src/App.tsx
st App.tsx; run 6; put_back
```

7. **The steps practised are not read again, so the step does not move:**

```sh
sed -i '' 's/    setStepRecords(steps);/    void steps;/' src/App.tsx
st App.tsx; run 7; put_back
```

8. **A practice of 型をえらぶ counts as 今日の練習:**

```sh
sed -i '' 's/    setFromPick(true);/    setFromPick(true); todayRun.current = { sceneId: scene.id, stepId: todayStep(scene.id, stepRecords).id, marks: 0 };/' src/App.tsx
st App.tsx; run 8; put_back
```

9. **実践 is one of the steps of 今日の練習:**

```sh
sed -i '' "s/export const TODAY_STEPS: StepId\[\] = \['basic', 'widen', 'talk'\];/export const TODAY_STEPS: StepId[] = ['basic', 'widen', 'talk', 'use'];/" src/stepProgress.ts
st stepProgress.ts; run 9; put_back
```

10. **Once the three are practised, the newest is taken in place of the oldest:**

```sh
sed -i '' 's/(s.lastAt! < oldest.lastAt! ? s : oldest)/(s.lastAt! > oldest.lastAt! ? s : oldest)/' src/stepProgress.ts
st stepProgress.ts; run 10; put_back
```

11. **A scene with no pattern on gives no pattern of the day:**

```sh
sed -i '' 's/return mine.length > 0 ? mine : entries;/return mine;/' src/paths.ts
st paths.ts; run 11; put_back
```

`st` must print 1 and 1 in every step. Each run has 380 tests. The runs must report:

- step 2, 12 failed and 368 passed: the 10 existing tests of `src/App.test.tsx` that name today's pattern ("home opens with today's first words", "the card practises today's pattern", "the look of today's card", "turned on and allowed: it is on, stored, and the next 7 days are scheduled with the English chunk at 8:00", the test of spec 129, the two tests of spec 130, the two tests of spec 146 and the test of spec 157 listed above) and the new "today's pattern is one of the scene saved, here 日常生活, …" and "a practice of 練習する that ends with a mark counts for the first step …" (today's pattern is no longer of the scene, so nothing is recorded);
- step 3, 1 failed ("turned on and allowed: it is on, stored, and the next 7 days are scheduled with the English chunk at 8:00") and 379 passed;
- step 4, 1 failed ("today's pattern is one of the scene saved, here 日常生活, …") and 379 passed;
- step 5, 1 failed ("a practice of 練習する that ends with a mark counts for the first step …") and 379 passed;
- step 6, the same 1 failed and 379 passed;
- step 7, the same 1 failed and 379 passed;
- step 8, 1 failed ("a practice started anywhere else than 今日の練習 counts for no step (spec 178)") and 379 passed;
- step 9, 1 failed ("once the three are practised, today's step is the one practised longest ago, …") and 379 passed;
- step 10, the same 1 failed and 379 passed;
- step 11, 1 failed ("the patterns of today are those of the scene while any of them is on; …") and 379 passed.

12. Remove the copies and check that nothing is left changed:

```sh
git diff origin/main...HEAD -- src | git patch-id --stable | tee -a .koba/evidence/178/ac4.txt
command rm .bak/s178/*.orig && rmdir .bak/s178 .bak
git status --short -- . ':!.koba'
```

The patch id must be the id of AC-1, and `git status` must print nothing. `.bak/` is never committed.

## Seen when this spec was written

On `origin/main` (ce45476) with `origin/koba/173-line-of-the-day` merged into it: `npm run verify` passed with 994 tests before the change and 1000 with it (committed on a local branch). The breaks of steps 2 to 11 gave the counts written under step 11. The three new tests of `src/App.test.tsx` took 0.1 to 0.2 s each on a Mac; no test needs a longer timeout. The patch does not apply on `origin/main` without spec 173 (`src/App.test.tsx` fails).

## Decisions for a human

- **The ladder does not change with the step** (assistant's choice). The plan says 今日の練習 starts "at its first step not yet practised". The ladder of 練習する already runs, for its pattern, 型で言う (the card and the sentences), 替えて言う (three cards) and 続きを言う and 質問に答える (one each), so here the step only says what the practice counts for, and the card can show it (spec 179). A ladder that starts at the step (a 表現を広げる day opening with the swap cards, a 会話で使う day with the questions) would change what every existing test of 練習する goes through, and the sentences of today's pattern are counted in today's amount (spec 125). Should a later spec make the ladder start at its step, and how should 表現を広げる and 会話で使う days run?
- **実践 is never today's step.** 3秒で言える？ runs on its own screen (`Challenge`), which keeps its marks to itself; it stays on its tile and on the scene screen of spec 181. Is that right, or should 今日の練習 open 3秒で言える？ once the other three are practised?
- **Once the three steps are practised, the one practised longest ago comes back.** The other choice was to stay on 会話で使う, or to go back to 基本のひとこと. Is a rotation what the owner wants?
- **The ten are not all of the scene.** Today's pattern and its sentences are of the scene; the rest of the ten is today's share of R-33 (due and new phrases of every set on, the learner's own phrases included), as before. Narrowing it to the scene would leave the learner's own phrases and the other sets out of 今日の練習 and change today's amount. Should the rest of the ten also be of the scene, and what becomes of the phrases of no scene?
- **もう少し練習する is not narrowed to the scene.** It climbs the next pattern of all the patterns on, as spec 125 has it, and its practice counts with the first one (one record when the sitting ends). Should it take the next pattern of the scene?
- **The notifications follow the scene** so that a notification still names the pattern the card shows that day (R-35). A practice started from a notification records no step.
- **A scene with no pattern on.** When none of the patterns of the scene is on, today's pattern is taken from every pattern on, as before, and the practice records nothing.
- **When a practice counts.** At least one 言えた or 言えなかった on a sentence (a mark that is saved as an attempt); marks on the cards of 替えて言う and the questions of 続きを言う and 質問に答える are not passed to home and do not count by themselves. In practice the first sentence of the ladder comes before them, so a practice left before any sentence is marked counts for nothing.
- **Spec 177's AC-3 and this spec.** Spec 177 checks that `git grep -l "from './stepProgress'" -- src` prints only `src/stepProgress.test.ts` and that `git grep -l 'stepProgress' -- src/App.tsx src/Practice.tsx` prints nothing. Once this spec is merged, `src/App.tsx` imports `todayStep` from `./stepProgress` and calls `stepProgress`, so if spec 177 is verified again those lines list it. Spec 176's AC-3 (`git grep -l "from './paths'"`) likewise lists `src/App.tsx`.
- **No visible change.** The card shows no scene or step until spec 179; until then the owner sees only that today's pattern is one of 仕事 (or of 日常生活 once it can be chosen, spec 180). Since nothing yet sets the saved scene, every device follows the recommended scene: 仕事 until fewer of its patterns are left unsaid than of 日常生活.
