---
id: 183
title: この7日間の成長 — a circle for each of the last 7 days in place of the bars of この7日間, filled for a day practised, today ringed, read by VoiceOver as one sentence
status: done                      # draft / approved / done (only a human can set approved)
work_item: work-items/183-week-circles.md
irreversible: []
issues: []
human_check:
  - "The look of この7日間の成長 on an iPhone (375 x 812): the seven circles under their weekdays between the title and the figures, a day not practised an open ring, today ringed in the accent (home may scroll: the owner, #730, 2026-12-28)"
  - "The words 「この7日間の成長」 and what VoiceOver reads, 「この7日間は木曜、土曜、今日の3日練習しました」 / 「この7日間の練習はこれからです」"
---

## Purpose

A learner sees the week as days they practised, not as amounts to beat: the panel この7日間 on home becomes 「この7日間の成長」 of the owner's mock, with a calm circle for each of the last 7 days, filled for a day practised and with today marked, in place of the bars of spec 147. A day not practised is an open ring, never a failure: no red, no cross, no points, no streak.

Refs #730.

## Before this spec

The patch was made on `origin/main` with spec 182 merged (the line 「N場面で使えました」 at the end of この7日間; its implementation is commit `b37d63f` of the branch it was made on). It changes the panel that spec 182 adds a line to, and its tests read that line, so it applies only once spec 182 is in. Before applying it, check, from the root of the repository:

```sh
git fetch origin
test -e src/sceneUse.ts; echo $?
grep -c 'week-scenes' src/App.tsx
grep -c 'spec 182' src/App.test.tsx
grep -c 'week-bars' src/App.tsx
grep -c 'spec 183' src/App.test.tsx
test -e src/weekCircles.ts; echo $?
git apply --check work-items/183-week-circles.patch
```

The first `test -e` must print `0`, the first `grep -c` `1` and the second `4` (spec 182 is in), the third `1` (the bars are still there), the fourth `0` and the last `test -e` `1` (not applied yet), and `git apply --check` must succeed. If `git apply --check` fails, do not change the patch by hand and do not apply it with `--3way` or `--reject`: stop, write a record that names the hunks that failed (the output of `git apply --check -v work-items/183-week-circles.patch`), and leave the patch to be made again on the new `origin/main`. The id of AC-1, the counts of AC-3, AC-4 and AC-5, and the lists of changed tests are then written again from the new patch.

## Scope

- In scope: a new `src/weekCircles.ts` (one pure module) with its test `src/weekCircles.test.ts`; `src/App.tsx` (the title, the circles in place of the bars, their look; the bars and `weekBarLook` leave); tests in `src/App.test.tsx`
- Out of scope: every other file. Not touched: `src/studyTime.ts` (`eachOfLastSevenDays` of spec 147 is used as it is, and its test "the bars of home: …" stays as it is), `src/sceneUse.ts`, `src/storage/` (nothing new is saved: the circles are counted from the tries already saved), `e2e/` (no flow reads この7日間), `docs/`, `store-listing/`. No new dependency, no migration, no new table
- Left for later (plan row 183, the rest of the mock): the words of the figures 学習時間 and 練習したフレーズ数 (the panel keeps 勉強時間 and 口に出したフレーズ; changing them touches the tests of specs 134, 139 and 144 and the calendar, which says the same words), the figures and the circles side by side in one row, 「もっと見る」. Each is a decision for the owner (see Decisions)

## The change

The change is exactly what `work-items/183-week-circles.patch` makes: apply it with `git apply work-items/183-week-circles.patch` and change nothing else.

**Which 7 days.** The circles are the last 7 days of R-31 (today and the six local days before it, the oldest left and today right), the days of the bars they replace and of every figure of the panel, each under the initial of its weekday (on a Wednesday: 木 金 土 日 月 火 水). The mock shows 月 to 日; that week was not taken because the title says この7日間 and the figures under the circles count the last 7 days, so on a Monday a Monday-to-Sunday row would show one day over figures of seven, and its days after today would be open rings of days that have not come yet. 今週○日 (spec 147) still counts from Monday, as R-31 says, and stays beside the title.

- **`src/weekCircles.ts`**: `weekCircles(attempts, now)` gives the 7 days, oldest first, each `{ weekday, practised, today }`. A day is practised when it has a try (any result, with or without a time: the `tries` of `eachOfLastSevenDays`). `weekCirclesText(circles)` is the one sentence VoiceOver reads: 「この7日間は木曜、土曜、今日の3日練習しました」 (the days practised by name, today as 今日, and how many), or 「この7日間の練習はこれからです」 with none, which says no loss.
- **The panel on home** (`dash-week`, same place, padding and flat look):
  - the title is 「この7日間の成長」; 今週○日 stays beside it as before (soft, 13 / 20, not shown at 0);
  - between the title and the figures, where the bars were, a row `week-circles` of 7 slots `week-day-0` … `week-day-6` sharing the width (gap 6). Each slot has the weekday (11 / 14, soft; today's heavy) above its circle `week-circle-N`: 20 across, fully round (PILL), a ring of 2. A day practised is filled with `leafTurned` and ringed in it; a day not practised has no fill and a ring of `leafOff`, the colour of what is off, as the thin line of a day with no try was; today is ringed in `accent`, practised or not. Palette colours only, nothing inside a circle, no border in the text colour, no shadow (spec 093);
  - the row is one accessible element with the sentence of `weekCirclesText` as its label; the weekdays and circles are not read one by one;
  - the figures (勉強時間, 口に出したフレーズ, their labels and what VoiceOver reads) and the line of spec 182 at the end (「N場面で使えました」) stay as they are. The line of spec 182 stays in the panel, where spec 182 put it: it is the progress of the week told as scenes, and the panel is the growth of the week.
- The bars (`week-bars`, `week-bar-N`), `weekBarLook` and `WEEK_BAR_*` leave `src/App.tsx`.

New tests (6):

In `src/weekCircles.test.ts`, group "the circles of この7日間の成長 (spec 183)":

- "a circle for each of the last 7 days, the oldest first and today last, under the initial of its weekday (spec 183)"
- "a day with a try is practised, whatever its result or time; a try before the 7 days or after today is not counted (spec 183)"
- "VoiceOver reads the week in one sentence: the days practised by name, today as 今日, and how many; with none, no loss is said (spec 183)"

In `src/App.test.tsx`, group "study time (R-31)" › "この7日間の成長: a circle a day (spec 183) and a quiet 今週○日 (spec 147)":

- "この7日間の成長 shows a circle for each of the last 7 days between its title and its figures, under the initial of its weekday, the oldest left and today right: a day practised is filled, a day not is an open ring, never a mark of a miss (spec 183)"
- "today's circle is ringed in the accent and its weekday is heavy, practised or not; the other weekdays are soft (spec 183)"
- "VoiceOver reads the circles as one sentence of the days practised, today as 今日; the figures keep their labels, and 今週○日 is read as it is written (spec 183)"

### Removed existing tests (2), both in `src/App.test.tsx`, group "study time (R-31)" › "この7日間 grows: a bar a day and a quiet 今週○日 (spec 147)"

| Removed test | Where its behaviour is now tested |
|---|---|
| "この7日間 shows 7 bars between its title and its figures, the oldest left and today right, as high as the study time of each day; a day with no try is a thin line (spec 147)" | The bars are gone. Seven slots sharing the width, the oldest left and today right, between the title and the figures that stay, no button: "この7日間の成長 shows a circle for each of the last 7 days …" (spec 183). Which days are practised: "a day with a try is practised, …" (spec 183). The study of each day (`eachOfLastSevenDays`): "the bars of home: the study of each of the last 7 days, …" in `src/studyTime.test.ts`, unchanged |
| "the bars are hidden from VoiceOver; the figures keep their labels, and 今週○日 is read as it is written (spec 147)" | The circles are read, as one sentence: "VoiceOver reads the circles as one sentence of the days practised, …" (spec 183), which also checks the labels of the two figures and 今週○日 read as written; the figures also in "on home, each figure of この7日間 is one element read with its unit (spec 134)" |

### Renamed group (1)

- "この7日間 grows: a bar a day and a quiet 今週○日 (spec 147)" becomes "この7日間の成長: a circle a day (spec 183) and a quiet 今週○日 (spec 147)". Its two tests of 今週○日 stay in it.

### Changed existing tests, not renamed (8), all in `src/App.test.tsx`

The title is 「この7日間の成長」 and the weekdays of the circles are texts of the panel, so every test that reads all the texts of `dash-week` or its title changes:

- Group "study time (R-31)": "home shows the last 7 days in the place of the old leaves panel: the time, cut at 60 seconds a card, and the phrases, each once"; "home shows 記録なし, not 0分, when no try in the 7 days has a time, with no note on it (#462)"; "home counts the time of the tries that have one, with no note for a try without time"; "home with nothing in the last 7 days shows 0分 and 0, with no note"; "a mark in practice saves the time from the card being shown to the mark, and home counts it": the texts of `dash-week` start with 「この7日間の成長」 and have 木 金 土 日 月 火 水 before 勉強時間
- "今週○日 sits beside the title of この7日間, small and soft, counts the days with a try from Monday to today, and is not shown at 0 (spec 147)": the head reads 「この7日間の成長」; the check that the last 7 days still show with nothing this week reads the fill of the circle of Sunday, not the height of its bar
- "今週○日 stops at MAX_FONT_SCALE as the title of この7日間 does, and the calendar keeps 続けて ○日 (spec 147)": the title is 「この7日間の成長」
- Group "text that keeps its place at large text sizes (spec 139)": "on home, the app name, the title, date and first words of 今日のひとこと目, 練習する, この7日間 and the tab names stop at MAX_FONT_SCALE, … (spec 139; spec 186: no tiles)": the texts of `dash-week` have the new title and the weekdays, each capped

No other test changes. The tests of spec 182 read only the last text of `dash-week` and hold as they are.

`issues` is []: #730 stays open (Refs #730). Follow-up #758 (a test of spec 186 whose expected 続きを言う opening comes from `selectContinue`) is another behaviour and is not covered here.

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/183-week-circles.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src` piped to `git patch-id --stable` prints the same id as `git patch-id --stable < work-items/183-week-circles.patch` (`ad103036dd5385c4cdbdfc3518d0b406fbc6cc13` when this spec was written) |
| AC-2 | The new tests pass | The commands of "The tests (AC-2)": `ac2.txt` counts `6 passed` and no `failed` |
| AC-3 | Only the files in Scope change, and the existing tests change only as listed | `git diff --name-only origin/main...HEAD` prints only `src/weekCircles.ts`, `src/weekCircles.test.ts`, `src/App.tsx`, `src/App.test.tsx`, `specs/183-week-circles.md`, `work-items/183-week-circles.md`, `work-items/183-week-circles.patch` and files under `.koba/evidence/183/`. `git diff origin/main...HEAD -- ':(glob)src/**/*.test.ts*'` removes 3 lines that start with `test(`, `it(` or `describe(` (after its indent): the 2 removed tests and the old name of the renamed group, and adds 8: the 6 new tests, the new name of the group and the new group of `src/weekCircles.test.ts`. `git diff origin/main...HEAD -- src/App.test.tsx` removes 39 lines and `src/App.tsx` 24 (lines that start with `-` and not `---`; one of them is a blank line) |
| AC-4 | The tests catch weekdays out of place, a day without time not counted, a missed day drawn in a colour, today not marked, the circles not read as one, today read as a weekday, and the old title | The steps of "Breaking the app (AC-4)" |
| AC-5 | The checks pass, and the tests are 4 more | `.koba/verify.sh` passes, and its `Tests:` line counts 4 tests more than the `Tests:` line of `.koba/evidence/183/baseline.txt`, the summary `koba-run` keeps of its run on the branch before the change (do not write that file by hand) (1032 against 1028 when this spec was written: 6 added, 2 removed, 8 changed as listed above) |

## The tests (AC-2)

```sh
mkdir -p .koba/evidence/183
E=.koba/evidence/183
npx jest src/weekCircles.test.ts src/App.test.tsx -t 'spec 183\)$' > $E/ac2-full.txt 2>&1
grep -e '● ' -e 'Tests:' $E/ac2-full.txt | grep -v '● Console' > $E/ac2.txt
command rm $E/ac2-full.txt
```

The pattern `spec 183\)$` matches the 6 new tests only: every one ends its name with it, and no other test does (the renamed group has `(spec 183)` in its name, but not at the end of the names of its two tests of 今週○日).

## Breaking the app (AC-4)

Run the steps after the change is committed on the branch, in zsh on macOS (the `sed -i ''` lines are for its BSD sed, and `${=F}` splits the list in zsh), from the root of the repository. Each break changes one line of `src/weekCircles.ts` or `src/App.tsx` and is for the run only. A line `● Console` in the output is a message a test printed, not a failure; `run` leaves it out.

1. Keep a copy of the files the steps change (temporary), and set the helpers:

```sh
mkdir -p .bak/s183 .koba/evidence/183
: > .koba/evidence/183/ac4.txt
F="weekCircles.ts App.tsx"
for f in ${=F}; do command cp -f "src/$f" ".bak/s183/$f.orig"; done
put_back() { for f in ${=F}; do command cp -f ".bak/s183/$f.orig" "src/$f"; done; }
run() { echo "== $1" >> .koba/evidence/183/ac4.txt; npx jest src/weekCircles.test.ts src/App.test.tsx 2>&1 | grep -e '  ● ' -e 'Tests:' | grep -v '● Console' | tee -a .koba/evidence/183/ac4.txt; }
st() { git diff --no-index --numstat ".bak/s183/$1.orig" "src/$1" | cut -f1,2 | tee -a .koba/evidence/183/ac4.txt; }
```

2. **The weekdays are one day off (today under yesterday's weekday):**

```sh
sed -i '' 's/    weekday: WEEKDAYS\[(now.getDay() + 1 + i) % 7\],/    weekday: WEEKDAYS[(now.getDay() + i) % 7],/' src/weekCircles.ts
st weekCircles.ts; run 2; put_back
```

3. **A day counts only with study time (a try saved before R-31 leaves its day open):**

```sh
sed -i '' 's/    practised: d.tries > 0,/    practised: d.ms > 0,/' src/weekCircles.ts
st weekCircles.ts; run 3; put_back
```

4. **A day not practised is filled with a colour (a miss shown as something):**

```sh
sed -i '' "s/  return { backgroundColor: day.practised ? palette.leafTurned : 'transparent', borderColor: ring };/  return { backgroundColor: day.practised ? palette.leafTurned : palette.sticker3, borderColor: ring };/" src/App.tsx
st App.tsx; run 4; put_back
```

5. **Today is not marked:**

```sh
sed -i '' 's/  const ring = day.today ? palette.accent : day.practised ? palette.leafTurned : palette.leafOff;/  const ring = day.practised ? palette.leafTurned : palette.leafOff;/' src/App.tsx
st App.tsx; run 5; put_back
```

6. **The circles are not one element for VoiceOver:**

```sh
sed -i '' 's/        <View testID="week-circles" accessible accessibilityLabel={weekCirclesText(weekDays)} style={dash.weekCircles}>/        <View testID="week-circles" style={dash.weekCircles}>/' src/App.tsx
st App.tsx; run 6; put_back
```

7. **VoiceOver reads today as its weekday, not 今日:**

```sh
sed -i '' "s/  const days = circles.filter((c) => c.practised).map((c) => (c.today ? '今日' : \`\${c.weekday}曜\`));/  const days = circles.filter((c) => c.practised).map((c) => \`\${c.weekday}曜\`);/" src/weekCircles.ts
st weekCircles.ts; run 7; put_back
```

8. **The title stays この7日間:**

```sh
sed -i '' 's/style={dash.weekTitle}>この7日間の成長<\/Text>/style={dash.weekTitle}>この7日間<\/Text>/' src/App.tsx
st App.tsx; run 8; put_back
```

`st` must print 1 and 1 in every step. Each run has 391 tests (3 in `src/weekCircles.test.ts`, 388 in `src/App.test.tsx`). The tests of the renamed group are named below by their own names; their group is "study time (R-31)" › "この7日間の成長: a circle a day (spec 183) and a quiet 今週○日 (spec 147)". The runs must report:

- step 2, 11 failed and 380 passed: the five tests of group "study time (R-31)" listed under "Changed existing tests" ("home shows the last 7 days in the place of the old leaves panel: …", "home shows 記録なし, not 0分, …", "home counts the time of the tries that have one, …", "home with nothing in the last 7 days shows 0分 and 0, with no note", "a mark in practice saves the time …"); the three new tests of `src/App.test.tsx`; "on home, the app name, the title, date and first words of 今日のひとこと目, 練習する, この7日間 and the tab names stop at MAX_FONT_SCALE, … (spec 139; spec 186: no tiles)"; "a circle for each of the last 7 days, the oldest first and today last, …" and "VoiceOver reads the week in one sentence: …" of `src/weekCircles.test.ts`;
- step 3, 4 failed and 387 passed: "a day with a try is practised, whatever its result or time; …"; "VoiceOver reads the week in one sentence: …"; "この7日間の成長 shows a circle for each of the last 7 days …"; "VoiceOver reads the circles as one sentence of the days practised, …";
- step 4, 2 failed and 389 passed: "この7日間の成長 shows a circle for each of the last 7 days …"; "today's circle is ringed in the accent and its weekday is heavy, …";
- step 5, 2 failed and 389 passed: "この7日間の成長 shows a circle for each of the last 7 days …"; "today's circle is ringed in the accent and its weekday is heavy, …";
- step 6, 1 failed and 390 passed: "VoiceOver reads the circles as one sentence of the days practised, …";
- step 7, 2 failed and 389 passed: "VoiceOver reads the week in one sentence: …"; "VoiceOver reads the circles as one sentence of the days practised, …";
- step 8, 8 failed and 383 passed: the five tests of group "study time (R-31)" listed under "Changed existing tests"; "今週○日 sits beside the title of この7日間, …"; "今週○日 stops at MAX_FONT_SCALE as the title of この7日間 does, …"; "on home, the app name, the title, … (spec 139; spec 186: no tiles)".

9. Remove the copy and check that nothing is left changed:

```sh
git diff origin/main...HEAD -- src | git patch-id --stable | tee -a .koba/evidence/183/ac4.txt
command rm .bak/s183/*.orig && rmdir .bak/s183 .bak
git status --short -- . ':!.koba'
```

The patch id must be the id of AC-1, and `git status` must print nothing. `.bak/` is never committed.

## Seen when this spec was written

On a local branch with spec 182 committed on `origin/main` (b37d63f): `npm run verify` passed with 1028 tests before the change and 1032 with it. The breaks of steps 2 to 8 gave the counts written under step 8. The three new tests of `src/App.test.tsx` take about 0.17 s, 0.03 s and 0.03 s on a Mac, the three of `src/weekCircles.test.ts` under 0.01 s each, and the two changed tests of 今週○日 0.03 s and 0.02 s; no test needs a longer timeout.

## Decisions for a human

- **R-31 changes** (the owner's PR changes `docs/requirements.md`): "a small bar for each of the 7 days, as high as the day's study time" becomes "a circle for each of the last 7 days under its weekday, filled for a day practised, today ringed; a day not practised is an open ring", and the title is この7日間の成長. The circles show whether a day was practised, not how long: the time of each day is no longer drawn (the total stays). Is that loss right?
- **Which 7 days**: the last 7 days, today at the right, so the circles, the title and the figures agree; the mock shows 月 to 日. Should the row be Monday to Sunday instead (then on a Monday it shows one day over figures of seven, and the days after today are open rings)?
- **The words of VoiceOver**: 「この7日間は木曜、土曜、今日の3日練習しました」 and, with none, 「この7日間の練習はこれからです」.
- **The rest of the mock** (left for later, one spec each if wanted): the figures named 学習時間 and 練習したフレーズ数 (the panel and the calendar say 勉強時間 and 口に出したフレーズ); the figures and the circles in one row; a check mark in each filled circle (the app has no check icon; a mark could read as a pass); 「もっと見る」.
- **今週○日 is shown twice**: on the card (今週は N日 続いています, spec 179) and beside the title of the panel (R-31). The mock has it on the card only. Should the panel drop its 今週○日 (an R-31 change)?
- **The line of spec 182** (「N場面で使えました」) stays at the end of the panel; the mock has no place for it. Keep it there?
- **A stale test name**: "the bars of home: the study of each of the last 7 days, …" (spec 147) in `src/studyTime.test.ts` still holds (`eachOfLastSevenDays` feeds the circles) but names the bars; it is left as it is to keep this spec to its files. Rename it in a later spec?
