---
id: 149
title: Haptics and the larger end of a milestone — 言えた is a light tap, a practice that finishes today's amount ends with the success tap, and the first completion, 今週5日 and 100 phrases said add a short mark and one line under 「今日の分は終わり」; no sound, no switch in the app
status: done                  # draft / approved / done (only a human can set approved)
work_item: work-items/149-haptics-and-milestones.md
irreversible: [a new dependency, expo-haptics ~58.0.8 (it adds the Android permission VIBRATE to the build); removing it later is a change of package.json and package-lock.json again]
issues: [608]
human_check: [on an iPhone (the iOS simulator gives no haptics) with a development or Release build and the chunk set on, the owner (1) in 練習する presses 言えた and feels one light tap each time, on a sentence, a card of 替えて言う and a step of 質問に答える, and nothing on 言えなかった or 答えを見る; (2) practises until today's amount is done and feels one success tap as the end screen comes; a practice after that (もう少し練習する) ends with no tap; (3) on the first day of use (a new install), finishing today's amount shows under 「今日の分は終わり」 a short yellow bar and 「はじめて、今日の分が終わった」; (4) with System Haptics off in the iOS settings, feels nothing in (1) and (2); (5) with VoiceOver on, hears the line of (3) and nothing for the bar; (6) says whether what Decisions for a human leaves to the owner is acceptable (no switch in the app, the three lines, the yellow bar until spec 148 lands, the first completion counted on the first day only, the milestones on the end screen only)]
---

## Purpose

#608 (the owner's decisions after a review with three votes): practice gives a small physical answer. 言えた is felt as a light tap, finishing today's amount as the success pattern of the system, and only the milestones (the first completion, 今週5日, 100 phrases said) make the end a little larger, with a short mark and one line. There is no sound.

This is the last of the specs of #608 (146 hero, 147 この7日間 and 今週○日, 148 the colours, 149 the haptics and the celebration).

Refs #608.

## Before this spec

Spec 147 (#628). The patch is made on `koba/147-week-grows` e0ec75b, whose tree is the same as main 3ba7c2f (the merge of #628). Spec 148 (#630, the colours) changes `src/Practice.test.tsx`, `src/App.tsx` and the palette in other places; the two patches apply together in either order, and with both, lint, the type check and all tests pass (913 tests; see "Overlap with spec 148").

## Scope

- In scope: `package.json`, `package-lock.json`, `src/licenses.json`, `src/haptics.ts` (new), `src/milestones.ts` (new), `src/Practice.tsx`, `src/haptics.test.ts` (new), `src/milestones.test.ts` (new), `src/Practice.test.tsx`
- Out of scope: every other file. Sound and any audio file; a switch for haptics in the settings; home and 「できた！」 (spec 146) and its gold mark (spec 148); the palette and `src/theme.ts` (spec 148); 3秒チャレンジ, 続きを言う and 質問に答える opened from home (`src/Challenge.tsx`, `src/ContinueIt.tsx`, `src/SceneSay.tsx`); `src/App.tsx`; `app.json`; `e2e/`, `docs/`, `design/`

## The change

The change is exactly what `work-items/149-haptics-and-milestones.patch` makes: apply it with `git apply work-items/149-haptics-and-milestones.patch` and change nothing else. The patch adds a dependency, so after it is applied run `npm ci` once (the `node_modules` made by `.koba/setup.sh` from main does not have `expo-haptics`); do not run `npm install`, which may rewrite `package-lock.json`. If the patch does not apply, stop and write a record instead of changing it. In words:

1. **The dependency**: `expo-haptics` `~58.0.8` (the version `expo` 58 names in its `bundledNativeModules.json`) in `dependencies` of `package.json` and in `package-lock.json` (58.0.8, MIT, no dependencies of its own). `src/licenses.json` gets its entry from `npm run licenses`, so the test of the license list keeps passing. No config plugin and no change of `app.json`; on Android the library adds the permission `VIBRATE`.
2. **`src/haptics.ts`** is the only file that imports `expo-haptics` (as `src/speech.ts` is for `expo-speech`). `saidTap()` calls `impactAsync(ImpactFeedbackStyle.Light)`; `doneTap()` calls `notificationAsync(NotificationFeedbackType.Success)`. An error of the library, thrown or rejected, is swallowed. There is no switch in the app: whether a tap is felt is left to the system (on iOS, System Haptics).
3. **`src/milestones.ts`**: `milestoneOf({ before, said, todayDone, now })` gives `'first'`, `'phrases'`, `'week'` or `null`, from the tries saved before this practice, the phrases whose mark this practice saved, whether this practice finished today's amount, and the time of the last save:
   - `'first'`: today's amount is finished and no try was saved before today (local days);
   - `'phrases'`: the phrases with a try, each counted once as 口に出したフレーズ is, go from under 100 to 100 or more;
   - `'week'`: the days with a try from Monday of this week (`daysThisWeek` of spec 147) go from under 5 to 5;
   - with none saved in this practice, `null`; when two are reached together, the first in this order wins.
   The lines are `MILESTONE_LINES`: 「はじめて、今日の分が終わった」, 「口に出したフレーズが100になった」, 「今週5日目」.
4. **`src/Practice.tsx`, the taps**: 言えた calls `saidTap()` once per mark, on a sentence or phrase (before its save; a second press before the next render is no second mark and no second tap), on a card of 替えて言う, and on a step of 続きを言う or 質問に答える. 言えなかった and 答えを見る give no tap.
5. **`src/Practice.tsx`, the end**: when the end screen comes, `doneTap()` is called once if this practice finished today's amount (`todayLeft` was given, was not empty, and every phrase of it has a saved mark of this practice) or reached a milestone. A practice started after today's amount was done (`todayLeft` empty), one that leaves some of it, or one with no amount gives no tap, unless it reaches a milestone. 「今日の分は終わり」 is shown as before.
6. **`src/Practice.tsx`, the milestone**: with a milestone, under 「今日の分は終わり」 (or under the counts when the amount is not part of it) and above 練習したフレーズ, a view `end-milestone` (gap 8, at the start) holds a bar `end-milestone-mark` (64 x 8, `PILL`, `palette.sticker1`; not accessible, `importantForAccessibility="no"`) and the line `end-milestone-line` (heavy, 18, `palette.text`, as 「今日の分は終わり」). Without a milestone neither is shown.
7. **Tests**: see the lists below. `src/Practice.test.tsx` mocks `./haptics` at the top (`jest.mock('./haptics')`, as it mocks `./speech`); `src/haptics.test.ts` mocks `expo-haptics`.

New tests (9):

In the new group "haptics (spec 149)" of `src/haptics.test.ts`:

- "言えた is a light impact and today done the success notification, one each, and only this module uses expo-haptics (spec 149)"
- "a failure of the library, thrown or rejected, never reaches the screen (spec 149)"

In the new group "milestones (spec 149)" of `src/milestones.test.ts`:

- "the first completion of today’s amount is a milestone when no try was saved before today (spec 149)"
- "累計100フレーズ is reached in the practice that brings the phrases said to 100, each phrase counted once (spec 149)"
- "今週5日 is reached in the practice that makes today the fifth day with a try since Monday (spec 149)"
- "one milestone at a time, the first completion before 100 phrases before 今週5日, and none when nothing was saved (spec 149)"

In the new group "haptics and the end of a milestone (spec 149)" of `src/Practice.test.tsx`:

- "言えた gives one light tap on a sentence, a card of 替えて言う and a step of 続きを言う or 質問に答える; 答えを見る and 言えなかった give none (spec 149)"
- "a practice that finishes today’s amount ends with one success tap; one after it was done, one that leaves some of it, or one with no amount gives none (spec 149)"
- "a milestone makes the end bigger: under 今日の分は終わり a short mark, drawn and not read, and one line; with no milestone neither (spec 149)"

Renamed existing tests: none.

Changed existing tests: none. (The new `jest.mock('./haptics')` at the top of `src/Practice.test.tsx` applies to every test of the file; none of them asserts on haptics, and all pass with it. `src/App.test.tsx` is not changed: it uses the real `src/haptics.ts`, whose calls into the library jest-expo answers.)

Removed existing tests: none.

## Overlap with spec 148

- **The gold.** Spec 148 adds the role `gold` (`#B8892B`) to the palette and a gold bar `today-done-mark` under 「できた！」 on home. Its source change is not on main when this patch is made, so the bar of a milestone here is `palette.sticker1` (the yellow; 148 makes it a soft yellow `#F7DC86`). Once 148 is on main, a one-line follow-up makes `milestoneMark` take `palette.gold`, with the colour in the third new test of `src/Practice.test.tsx`; this spec does not do it, so that neither patch waits for the other.
- **The files.** Both patches change `src/Practice.test.tsx` (148: the colours of the labels of the primary buttons; 149: the mock at the top and a new group at the end), in different places. 149 does not touch `src/App.tsx`, `src/theme.ts` or `src/lookHelpers.testutil.ts`.
- **Checked.** On main 8b7c49b (the merge of the spec PR #630), `git apply` of the 148 patch then this one, and of this one then the 148 patch, both succeed; with both applied, lint, the type check and `npx jest` pass, 913 tests (899 + 5 + 9).

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/149-haptics-and-milestones.patch` succeeds on the branch, and `git diff origin/main...HEAD -- package.json package-lock.json src` piped to `git patch-id --stable` prints the same id as `git patch-id --stable < work-items/149-haptics-and-milestones.patch` (`c0c0e46ffd1c3b14306b286ab74ea836c3d77c20` when this spec was written) |
| AC-2 | The new tests pass | `npx jest -t "spec 149" > .koba/evidence/149/ac2-full.txt 2>&1` exits 0, then `grep -e '● .*›' -e 'Tests:' .koba/evidence/149/ac2-full.txt > .koba/evidence/149/ac2.txt`; its `Tests:` line shows 9 passed and no `●` line |
| AC-3 | The new tests of the screen fail without the change of the screen, and the evidence names them | Save a copy with `mkdir -p .bak/s149` and `command cp -f src/Practice.tsx .bak/s149/Practice.tsx.orig`; set `B="$(git merge-base origin/main HEAD)"` and run `git show "$B":src/Practice.tsx > src/Practice.tsx`. The two new modules stay, so that the test files still load. Then `npx jest -t "spec 149" > .koba/evidence/149/ac3-full.txt 2>&1` and `grep -e '● .*›' -e 'Tests:' .koba/evidence/149/ac3-full.txt > .koba/evidence/149/ac3.txt`. It must show 3 failed and 6 passed, and name each of the 3 new tests of `src/Practice.test.tsx` on a line of its own. Then put the copy back with `command cp -f .bak/s149/Practice.tsx.orig src/Practice.tsx`; `git diff "$B" -- package.json package-lock.json src` piped to `git patch-id --stable` must print the id of AC-1 again; append that line to `ac3.txt`. Then remove the copy with `command rm .bak/s149/Practice.tsx.orig && rmdir .bak/s149 .bak`; `git status --short -- . ':!.koba'` must print nothing (after the evidence is committed); `.bak/` is never committed |
| AC-4 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` prints only the files in Scope, `specs/149-haptics-and-milestones.md`, `work-items/149-haptics-and-milestones.md`, `work-items/149-haptics-and-milestones.patch`, and files under `.koba/evidence/149/` |
| AC-5 | The dependency is the one named, and the license list follows it | `node -p "require('./package.json').dependencies['expo-haptics']"` prints `~58.0.8`; `node -p "require('./package-lock.json').packages['node_modules/expo-haptics'].version"` prints `58.0.8`; `npm ls expo-haptics` exits 0; `npx jest src/licenses` passes |
| AC-6 | The checks pass | `.koba/verify.sh` passes, and its `Tests:` line counts 9 tests more than the same run on `origin/main` (908 against 899 on main 3ba7c2f when this spec was written: 9 added, none changed, renamed or removed) |

(A prototype was made on `koba/147-week-grows` e0ec75b: lint, the type check and `npx jest` pass, 908 tests against 899; with `src/Practice.tsx` put back, the 3 "(spec 149)" tests of the screen fail and the 6 of the modules pass. Nothing was felt on a device: that is the human check.)

## Decisions for a human

- **No switch for haptics in the app** (the smallest change): the system setting decides (on iOS, System Haptics in Settings > Sounds & Haptics; that it also stops these taps was not checked on a device, which is point (4) of the human check). Whether Android's touch feedback setting stops the taps of `expo-haptics` (it uses the vibrator for these two calls) was not checked. A switch in the settings would add a key to the settings, a row to the settings screen and its tests; one spec if the owner wants it.
- **When the taps come**: 言えた at the press (not after the save), so the tap answers the finger; the success tap when the end screen comes. On the last card the two come close together (the light one at the press, the success one once the save is done, 1.5 seconds later in ひと言目 mode); they are not merged (assistant's choice).
- **The success tap is for a practice that finishes today's amount** in itself. A practice of もう少し練習する after the amount was done gives none, so the tap keeps its meaning; 「今日の分は終わり」 still shows there, as before (assistant's choice).
- **The milestones make only the end screen larger**, and only by a short bar (64 x 8, wider and thicker than the 40 x 4 of spec 148 on home) and one line; the haptic stays the same success tap. No animation, confetti, sound or extra screen (assistant's choice, conservative).
- **The three lines**: 「はじめて、今日の分が終わった」, 「口に出したフレーズが100になった」, 「今週5日目」 (assistant's wording; the owner may change any).
- **The first completion is counted on the first day with a try only.** Nothing records whether today's amount was done on an earlier day, so a user who did not finish it on their first day does not get this milestone later. Recording the first completion (a key in the settings) is the other choice; it needs a change of `src/storage/` (owner's review path).
- **今週5日** uses the days of 今週○日 (spec 147): local days with a try, from Monday 0:00 to today. It is reached in the practice that saves the first try of the fifth day, whether or not today's amount is finished then. It can come again the next week.
- **100 phrases said** count the phrases with a try (said or not, as 口に出したフレーズ of この7日間), each once, over all time; the cards of 替えて言う and the steps of 続きを言う and 質問に答える are not saved and do not count. Only 100 is a milestone (no 200, 500).
- **One milestone at a time**: the first completion, then 100 phrases, then 今週5日.
- **The milestones are seen on the end screen of 練習する only**, not on home: home and 「できた！」 are specs 146 and 148, and the gold mark under 「できた！」 stays the mark of every finished day.
- **The bar is yellow (`sticker1`) until spec 148 lands**, then gold in a one-line follow-up (see "Overlap with spec 148").
- **3秒チャレンジ, 続きを言う and 質問に答える opened from home** (their own screens, which save nothing) give no tap: #608 names 言えた of practice and today's amount. They take the same `saidTap()` in one line each if the owner wants it.
- **Docs** (not changed here; for the owner's docs pull request): `docs/requirements.md` and `docs/requirements.ja.md`, row R-33 (the end screen when today's amount is done: the success tap, and the milestones with their lines) and a line on 言えた as a light tap (R-32 or a new row); a line for #608 and spec 149 under "Later changes" of `docs/decisions/011-redesign-practice-first.md` and its `.ja.md` (haptics, no sound); `docs/decisions/005-read-aloud.md` and `.ja.md` if the owner wants "no sound effects" written next to the read-aloud. `docs/store-privacy.md` needs no change (the permission VIBRATE collects no data).
- **What jest can and cannot show.** jest feels nothing: the tests check which call is made, how often and when, the milestone of each case, and the mark and line of the end screen. Whether the taps feel right, and the end of a milestone reads as larger but quiet, is seen only on a device: the human check.
