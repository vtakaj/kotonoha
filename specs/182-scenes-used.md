---
id: 182
title: Progress as the scenes the patterns said were used in — 「この場面で使えた型 N / M」 on the scene screen and 「N場面で使えました」 in この7日間 on home; no points
status: done                      # draft / approved / done (only a human can set approved)
work_item: work-items/182-scenes-used.md
irreversible: []
issues: [755]
human_check:
  - "The words 「この場面で使えた型 N / M」 under the line of the scene screen and 「N場面で使えました」 at the end of この7日間 (plan of #730, point 4 the owner decides)"
---

## Purpose

A learner sees progress as where what they said can be used, not as points: the scene screen says how many patterns of the scene were said, and この7日間 on home in how many scenes a pattern was said this week. No XP, no points, no level, no streak. The two test points of follow-up #755 (tests of spec 185) are covered too.

Refs #730.

## Before this spec

The patch was made on `origin/main` with spec 186 merged (the tiles left home; its implementation is commit `e1dfc3e` of the branch it was made on). It adds a line under the line of the scene screen of spec 181, a line at the end of この7日間, and changes tests of spec 185, so it applies only once spec 186 is in. Before applying it, check, from the root of the repository:

```sh
git fetch origin
grep -c 'spec 186' src/App.test.tsx
grep -c 'home-tiles' src/App.tsx
grep -c 'spec 185' src/App.test.tsx
grep -c 'spec 182' src/App.test.tsx
test -e src/sceneUse.ts; echo $?
git apply --check work-items/182-scenes-used.patch
```

The first `grep -c` must print `25` (spec 186 is in), the second `0` (no tiles), the third `6` (spec 185 is in), the fourth `0` and `test -e` `1` (not applied yet), and `git apply --check` must succeed. If `git apply --check` fails, do not change the patch by hand and do not apply it with `--3way` or `--reject`: stop, write a record that names the hunks that failed (the output of `git apply --check -v work-items/182-scenes-used.patch`), and leave the patch to be made again on the new `origin/main`. The id of AC-1, the counts of AC-3, AC-4 and AC-5, and the lists of changed tests are then written again from the new patch.

## Scope

- In scope: a new `src/sceneUse.ts` (one pure module) with its test `src/sceneUse.test.ts`; `src/SceneSteps.tsx` (an optional line `used` under the line of the head); `src/App.tsx` (passes both lines); tests in `src/App.test.tsx`
- Out of scope: every other file. Not touched: `src/paths.ts` (`saidPatterns` of spec 176 is used as it is), `src/stepProgress.ts`, `src/studyTime.ts`, `src/storage/` (nothing new is saved: both lines are counted from the tries already saved), `e2e/`, `docs/`, `store-listing/`. No new dependency, no migration, no new table
- Left for later: the rest of この7日間の成長 of the mock (plan row 183: title, 学習時間, 練習したフレーズ数, circles of the days)

## The change

The change is exactly what `work-items/182-scenes-used.patch` makes: apply it with `git apply work-items/182-scenes-used.patch` and change nothing else.

**What "used in a scene" means.** A pattern is said as in spec 176 (`saidPatterns`: one of its sentences has a saved 言えた; a miss alone does not count, and a second 言えた does not count again). A pattern said counts for every scene it sits in (spec 175 lets a pattern sit in more than one). Only patterns with a sentence on count, as the steps of the scene take them (`onChunkEntries`).

- **`src/sceneUse.ts`**: `sceneUse({ entries, attempts }, scenes = PATH_SCENES)` gives, for each scene, `total` (its patterns with a sentence on) and `used` (those of them said). `sceneUseText(use)` is 「この場面で使えた型 N / M」, or nothing when `total` is 0. `scenesUsedInLastSevenDays({ entries, attempts, now })` counts the scenes with `used` above 0 over the tries of today and the six local days before (the days of `lastSevenDays`, R-31). `scenesUsedText(count)` is 「N場面で使えました」, or nothing at 0.
- **The scene screen** (spec 181): under 「N / 4 ステップを練習しました」, a line `scene-screen-used`, 「この場面で使えた型 N / M」, counted over every try saved (not only this week): it is the progress of the scene. Same look as the line above it: soft words, 14 / 20, capped at MAX_FONT_SCALE, no border, no shadow (spec 093). The head keeps the disc and puts the two lines in a column.
- **この7日間 on home**: at the end of the panel, a line `week-scenes`, 「N場面で使えました」, read 「この7日間、N場面で使えました」, counted over the last 7 days only, as every other figure of the panel. It has the look of 今週○日 (spec 147: soft words, 13 / 20, capped) and, as 今週○日, it is not shown at 0, so a week with nothing said shows no loss. Nothing else of the panel changes.

New tests (8):

In `src/sceneUse.test.ts`, group "the scenes the patterns said are used in (spec 182)":

- "with nothing said each scene counts 0 of its patterns on, and its line says so (spec 182)"
- "a pattern counts once one of its sentences has a 言えた; a miss alone, or a second 言えた, does not count again (spec 182)"
- "a pattern said counts for every scene it sits in (spec 182)" (with a scene list where one pattern sits in both scenes; PATH_SCENES has none shared today)
- "only the patterns with a sentence on count, and a scene with none on has no line (spec 182)"
- "この7日間 counts the scenes with a pattern said today or in the six days before; at 0 it shows nothing (spec 182)"

In `src/App.test.tsx`, group "progress as the scenes the patterns said were used in (spec 182)":

- "the scene screen says how many of the patterns of the scene were said, 「この場面で使えた型 N / M」, in the soft words of its line; a miss alone does not count (spec 182)"
- "この7日間 on home says in how many scenes a pattern was said in the last 7 days, read with この7日間, and says nothing at 0 (spec 182)"
- "with no pattern said in the last 7 days, この7日間 has no line of the scenes (spec 182)"

### Changed existing tests, not renamed (3), all in `src/App.test.tsx`

- "a mark in practice saves the time from the card being shown to the mark, and home counts it" (group "study time (R-31)"): the one 言えた it makes is of a pattern of 仕事, so the texts of `dash-week` end with 「1場面で使えました」
- "a step that cannot be saved shows nothing: the practice closes to home and its mark stays saved (spec 185)" (#755, point 1): also no element with the role `alert`, no element whose testID has `error` or `fail`, and no call of `Alert.alert`
- "the daily notifications follow the scene saved, here 日常生活, as the card does (spec 185)" (#755, point 2): also the chunk of the first notification is the one chunk whose gloss is the gloss of the card, so "as the card does" is checked and the name stays

No existing test is removed or renamed. The other tests that read the texts of `dash-week` save no 言えた of a pattern on in the last 7 days, so the line is not there and they hold as they are.

The points of #755, and what covers each:

| Point | Covered by |
|---|---|
| 1: the step-save-failure test rules out only text with できません or 失敗; it should check that no error or alert element appears | Changed: "a step that cannot be saved shows nothing: …" (no `alert` role, no testID with `error` / `fail`, no `Alert.alert`) |
| 2: the notification test does not compare the notification's chunk with the card's chunk | Changed: "the daily notifications follow the scene saved, here 日常生活, as the card does (spec 185)" compares them |

`issues` is [755]: every point of #755 is covered. #730 stays open (Refs #730).

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/182-scenes-used.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src` piped to `git patch-id --stable` prints the same id as `git patch-id --stable < work-items/182-scenes-used.patch` (`c427249c40224190966b87f6aaba8025b7d3b856` when this spec was written) |
| AC-2 | The new tests pass | The commands of "The tests (AC-2)": `ac2.txt` counts `8 passed` and no `failed` |
| AC-3 | Only the files in Scope change, and the existing tests change only as listed | `git diff --name-only origin/main...HEAD` prints only `src/sceneUse.ts`, `src/sceneUse.test.ts`, `src/SceneSteps.tsx`, `src/App.tsx`, `src/App.test.tsx`, `specs/182-scenes-used.md`, `work-items/182-scenes-used.md`, `work-items/182-scenes-used.patch` and files under `.koba/evidence/182/`. `git diff origin/main...HEAD -- ':(glob)src/**/*.test.ts*'` removes no line that starts with `test(`, `it(` or `describe(` (after its indent), and adds 10: the 8 new tests and their 2 groups. `git diff origin/main...HEAD -- src/App.test.tsx` removes 2 lines, `src/App.tsx` 0 and `src/SceneSteps.tsx` 4 (lines that start with `-` and not `---`) |
| AC-4 | The tests catch a shared pattern counted in one scene only, a miss counted as said, patterns with no sentence on counted, この7日間 counted over all time, a line shown at 0, a scene screen with no line, and notifications that do not follow the scene of the card | The steps of "Breaking the app (AC-4)" |
| AC-5 | The checks pass, and the tests are 8 more | `.koba/verify.sh` passes, and its `Tests:` line counts 8 tests more than the `Tests:` line of `.koba/evidence/182/baseline.txt`, the summary `koba-run` keeps of its run on the branch before the change (do not write that file by hand) (1028 against 1020 when this spec was written: 8 added, 3 changed as listed above) |

## The tests (AC-2)

```sh
mkdir -p .koba/evidence/182
E=.koba/evidence/182
npx jest src/sceneUse.test.ts src/App.test.tsx -t "spec 182\)" > $E/ac2-full.txt 2>&1
grep -e '● ' -e 'Tests:' $E/ac2-full.txt | grep -v '● Console' > $E/ac2.txt
command rm $E/ac2-full.txt
```

The pattern `spec 182\)` matches the 8 new tests only (every one ends its name with it; no other test does).

## Breaking the app (AC-4)

Run the steps after the change is committed on the branch, in zsh on macOS (the `sed -i ''` lines are for its BSD sed, and `${=F}` splits the list in zsh), from the root of the repository. Each break changes one line of `src/sceneUse.ts` or `src/App.tsx` and is for the run only. A line `● Console` in the output is a message a test printed, not a failure; `run` leaves it out.

1. Keep a copy of the files the steps change (temporary), and set the helpers:

```sh
mkdir -p .bak/s182 .koba/evidence/182
: > .koba/evidence/182/ac4.txt
F="sceneUse.ts App.tsx"
for f in ${=F}; do command cp -f "src/$f" ".bak/s182/$f.orig"; done
put_back() { for f in ${=F}; do command cp -f ".bak/s182/$f.orig" "src/$f"; done; }
run() { echo "== $1" >> .koba/evidence/182/ac4.txt; npx jest src/sceneUse.test.ts src/App.test.tsx 2>&1 | grep -e '  ● ' -e 'Tests:' | grep -v '● Console' | tee -a .koba/evidence/182/ac4.txt; }
st() { git diff --no-index --numstat ".bak/s182/$1.orig" "src/$1" | cut -f1,2 | tee -a .koba/evidence/182/ac4.txt; }
```

2. **A pattern said counts only for the first scene it sits in:**

```sh
sed -i '' 's/    return { sceneId: scene.id, used: mine.filter((id) => said.has(id)).length, total: mine.length };/    return { sceneId: scene.id, used: mine.filter((id) => said.has(id) \&\& scenes.find((s) => s.chunkIds.includes(id)) === scene).length, total: mine.length };/' src/sceneUse.ts
st sceneUse.ts; run 2; put_back
```

3. **A miss counts as said:**

```sh
sed -i '' 's/  const said = saidPatterns({ entries, attempts });/  const said = new Set(entries.filter((e) => attempts.some((a) => a.phraseId === e.phrase.id)).map((e) => e.chunkId));/' src/sceneUse.ts
st sceneUse.ts; run 3; put_back
```

4. **Every pattern of the scene counts, with a sentence on or not:**

```sh
sed -i '' 's/    const mine = scene.chunkIds.filter((id) => on.has(id));/    const mine = scene.chunkIds;/' src/sceneUse.ts
st sceneUse.ts; run 4; put_back
```

5. **この7日間 counts the scenes over every try ever saved:**

```sh
sed -i '' 's/    return n > today - 7 \&\& n <= today;/    return n <= today;/' src/sceneUse.ts
st sceneUse.ts; run 5; put_back
```

6. **The line of この7日間 is shown at 0 (「0場面で使えました」):**

```sh
sed -i '' 's/(count > 0 ? `${count}場面で使えました` : undefined)/(count >= 0 ? `${count}場面で使えました` : undefined)/' src/sceneUse.ts
st sceneUse.ts; run 6; put_back
```

7. **The scene screen has no line of the patterns used:**

```sh
sed -i '' 's/^          used={sceneUseText(sceneUse({ entries: onChunkEntries, attempts }, \[openPath\])\[0\])}$/          used={undefined}/' src/App.tsx
st App.tsx; run 7; put_back
```

8. **The daily notifications take every pattern on, not those of the scene of the card (#755, point 2):**

```sh
sed -i '' 's/    return planNotices({ entries: entriesOfScene(currentScene(savedScene, { entries: on, attempts }), on), attempts, now, minutes: noticeMinutes });/    return planNotices({ entries: on, attempts, now, minutes: noticeMinutes });/' src/App.tsx
st App.tsx; run 8; put_back
```

`st` must print 1 and 1 in every step. Each run has 392 tests (5 in `src/sceneUse.test.ts`, 387 in `src/App.test.tsx`). The runs must report:

- step 2, 1 failed and 391 passed: "a pattern said counts for every scene it sits in (spec 182)";
- step 3, 4 failed and 388 passed: "a pattern counts once one of its sentences has a 言えた; a miss alone, …"; "この7日間 counts the scenes with a pattern said today or in the six days before; …"; "the scene screen says how many of the patterns of the scene were said, …"; "with no pattern said in the last 7 days, この7日間 has no line of the scenes (spec 182)";
- step 4, 1 failed and 391 passed: "only the patterns with a sentence on count, and a scene with none on has no line (spec 182)";
- step 5, 3 failed and 389 passed: "この7日間 counts the scenes with a pattern said today or in the six days before; …"; "この7日間 on home says in how many scenes a pattern was said in the last 7 days, …"; "with no pattern said in the last 7 days, この7日間 has no line of the scenes (spec 182)";
- step 6, 7 failed and 385 passed: "この7日間 counts the scenes with a pattern said today or in the six days before; …"; the four tests of group "study time (R-31)" "home shows the last 7 days in the place of the old leaves panel: …", "home shows 記録なし, not 0分, when no try in the 7 days has a time, …", "home counts the time of the tries that have one, …", "home with nothing in the last 7 days shows 0分 and 0, with no note"; "on home, the app name, the title, date and first words of 今日のひとこと目, 練習する, この7日間 and the tab names stop at MAX_FONT_SCALE, … (spec 139; spec 186: no tiles)"; "with no pattern said in the last 7 days, この7日間 has no line of the scenes (spec 182)";
- step 7, 1 failed and 391 passed: "the scene screen says how many of the patterns of the scene were said, …";
- step 8, 2 failed and 390 passed: "turned on and allowed: it is on, stored, and the next 7 days are scheduled with the English chunk at 8:00" (group "the daily notification (R-35, #294)") and "the daily notifications follow the scene saved, here 日常生活, as the card does (spec 185)".

9. Remove the copy and check that nothing is left changed:

```sh
git diff origin/main...HEAD -- src | git patch-id --stable | tee -a .koba/evidence/182/ac4.txt
command rm .bak/s182/*.orig && rmdir .bak/s182 .bak
git status --short -- . ':!.koba'
```

The patch id must be the id of AC-1, and `git status` must print nothing. `.bak/` is never committed.

## Seen when this spec was written

On a local branch with spec 186 committed on `origin/main` (e1dfc3e): `npm run verify` passed with 1020 tests before the change and 1028 with it. The breaks of steps 2 to 8 gave the counts written under step 8. The three new tests of `src/App.test.tsx` take about 0.03 s, 0.02 s and 0.01 s on a Mac, the five of `src/sceneUse.test.ts` under 0.01 s each, and the changed tests of spec 185 0.2 s and 0.03 s; no test needs a longer timeout.

## Decisions for a human

- **Two figures, one meaning.** On the scene screen, 「この場面で使えた型 N / M」 counts every try ever saved (the progress of that scene); on home, 「N場面で使えました」 counts the last 7 days, because every figure of この7日間 is of those 7 days. Is this split right, or should home count over all time (it would then sit outside この7日間)?
- **The words** (point 4 of the plan, the owner decides): 「この場面で使えた型 N / M」 and 「N場面で使えました」. "使えた" follows the plan; the app says 言えた elsewhere. With two scenes today, home says at most 「2場面で使えました」; naming the scenes (「仕事・日常生活で使えました」) is another choice (assistant's suggestion, not in the plan).
- **At 0**: home shows no line (as 今週○日); the scene screen shows 「この場面で使えた型 0 / M」, since the steps beside it already say まだ練習していません. Should the scene screen also hide its line at 0?
- **Where on home**: at the end of この7日間, in the look of 今週○日. Plan row 183 replaces the panel with この7日間の成長 of the mock (学習時間, 練習したフレーズ数, circles), which has no place for this line; 183 then has to keep it or move it.
