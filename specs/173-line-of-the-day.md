---
id: 173
title: Home opens with a large calm area holding a quiet line of the day that follows yesterday — 「おかえりなさい」 after a break, encouragement after a day of 言えなかった, small praise with the days of a run — drawn with no photo (the flat ground and two pale leaves of the logo), with a place for the owner's photos later; the card of today and 練習する stay under it
status: approved                  # draft / approved / done (only a human can set approved)
work_item: work-items/173-line-of-the-day.md
irreversible: []
issues: [730]
human_check: [on an iPhone with a development or Release build and the chunk set on (the iOS simulator is enough), the owner (1) opens home and sees, between the header (Hitokotome and the gear) and the card of 今日のひとこと目, a calm area of about a sixth of the screen in the flat colour with two large pale leaves at its right and one line in large dark text, as in the mock of #730 but with no photo; (2) says whether the lines of heroMessage.ts read as a quiet word and not as a push, and whether any should change; (3) on a 375 x 812 screen sees 練習する of the card without scrolling; (4) with VoiceOver on, hears the line once and nothing for the leaves; (5) at the largest text size, sees the line wrap inside the area, which grows with it]
---

## Purpose

The owner wants home rebuilt for adults (#730); its first piece is the large area at the top of the mock, a place for a different quiet line every day that follows how yesterday went: after a day of 言えなかった a word of encouragement, during a run a small praise, after a break 「おかえりなさい」 with no reproach. This spec adds that area, drawn with no photo, with a place where photos the owner adds later will go. The card of today, its 練習する and the rest of home stay as they are; they are rebuilt in the next specs of #730.

Refs #730.

## Before this spec

The patch was made on 7086bf1 (`origin/main`, release 0.26.0). Before applying it, check, from the root of the repository:

```sh
git fetch origin
grep -c 'testID="today-card"' src/App.tsx
git apply --check work-items/173-line-of-the-day.patch
```

`grep -c` must print `1`, and `git apply --check` must succeed. If `git apply --check` fails, do not change the patch by hand and do not apply it with `--3way` or `--reject`: stop, write a record that names the hunks that failed (the output of `git apply --check -v work-items/173-line-of-the-day.patch`), and leave the patch to be made again on the new `origin/main`. The id of AC-1 and the counts of AC-5 are then written again from the new patch.

## Scope

- In scope: `src/heroMessage.ts` (new), `src/HomeHero.tsx` (new), `src/App.tsx`, and the tests `src/heroMessage.test.ts` (new), `src/HomeHero.test.tsx` (new), `src/App.test.tsx`
- Out of scope: every other file, including `src/dashboard.ts` (its `dayNumber` is read, not changed), `src/Leaf.tsx` (its `LEAF_BODY` is read), `src/theme.ts` (no colour is added), `src/practiceSelection.ts`, `src/scenes.ts`, `src/storage/` (nothing new is saved: the line is worked out from the tries already saved), `assets/` (no photo), `e2e/`, `design/`, `docs/` and `store-listing/`. No new dependency: the leaves are drawn with `react-native-svg`, already used

## The change

The change is exactly what `work-items/173-line-of-the-day.patch` makes: apply it with `git apply work-items/173-line-of-the-day.patch` and change nothing else.

- **The line** (`src/heroMessage.ts`, new). `heroMessage(attempts, now)` gives `{ kind, text }` from the tries saved before today (local days, `dayNumber` of `src/dashboard.ts`), so practising today does not change it and it changes at local midnight. The kinds, the first that fits: `first` (no try before today), `back` (tries before, none yesterday), `missed` (yesterday at least half the tries were 言えなかった), `streak` (yesterday and the day before were practised; the line says the days of the run that ends yesterday), `steady` (yesterday only, mostly said). `HERO_LINES` has three lines a kind; the day number picks one, so the line changes from day to day. No line greets the hour (おはよう and the like, kept off home by spec 130), has an exclamation mark, or speaks of a score; each is at most 24 characters.
- **The area** (`src/HomeHero.tsx`, new). `HomeHero({ message, photo })` (`home-hero`) is a box of `RADIUS`, at least `HERO_HEIGHT` (136, about a sixth of a 375 × 812 screen, as the mock) high, with no line (it is not pressed), read by VoiceOver as the line (`accessible`, label = the line). With no `photo` its ground is `palette.flat` with two large leaves of `LEAF_BODY` in `palette.leafPale` at the right (`home-hero-drawing`, hidden from VoiceOver, no touch); the line (`home-hero-message`) is 22 points, bold, in `palette.text`, centred in the height. With `photo` (not given by the app yet) the photo fills the area in place of the drawing and the line sits on a box of `palette.ground`.
- **Home** (`src/App.tsx`). `Dashboard` takes `hero` and shows `HomeHero` as the first thing of the list, above the card of 今日のひとこと目 (or above the row of the last phrase said when there is no card). The calendar and the other screens have no line.

New tests (6):

- `src/heroMessage.test.ts`, group "the line of the day at the top of home (spec 173)": "it follows yesterday: …", "the line stays the same all day whatever is practised today, …", "every line is a quiet word: …".
- `src/HomeHero.test.tsx`, group "the area at the top of home (spec 173)": "with no photo it is a calm drawn ground: …", "a photo the owner adds fills the area in place of the drawing, …".
- `src/App.test.tsx`, group "the line of the day at the top of home (spec 173)": "home opens with the line of the day above the card: …".

Changed existing tests (3), none renamed and none removed. Each keeps what it checked, with the area counted first:

| File | Test | What changes |
|---|---|---|
| `src/App.test.tsx` | "home opens with today's first words" | The card is the second child of the list (was the first); the first is `home-hero` |
| `src/App.test.tsx` | "the row sits under today's card" | With no card, the row of the last phrase said is the second child (was the first); the first is `home-hero` |
| `src/App.test.tsx` | "the shape of home (spec 130) › four tiles in the order of the mock open the screens of the entrances they replace (spec 130)" | The first children are `home-hero`, `today-card`, `home-tiles` (were `today-card`, `home-tiles`) |

The other tests pass unchanged, among them "no greeting and no ▶ of its own on home; …" (spec 130), "nothing on home is removed", and the tests of spec 136 that read the sizes of home.

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/173-line-of-the-day.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src` piped to `git patch-id --stable` prints the same id as `git patch-id --stable < work-items/173-line-of-the-day.patch` (`479d7d8a6d70b3ee12a1a9b3737d2e8f79c185d7` when this spec was written) |
| AC-2 | The new tests and the changed ones pass | The commands of "The tests (AC-2)": `ac2.txt` counts `9 passed` and no `failed` |
| AC-3 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` prints only the files in Scope, `specs/173-line-of-the-day.md`, `work-items/173-line-of-the-day.md`, `work-items/173-line-of-the-day.patch` and files under `.koba/evidence/173/`; no file under `assets/` and no `package.json` or `package-lock.json` |
| AC-4 | The tests catch a line that follows today, a missed day not encouraged, a home with no area, leaves read by VoiceOver, and a ground outside the calm colour | The steps of "Breaking the app (AC-4)" |
| AC-5 | The checks pass, and the tests are 6 more | `.koba/verify.sh` passes, and its `Tests:` line counts 6 tests more than the `Tests:` line of `.koba/evidence/173/baseline.txt`, the summary `koba-run` keeps of its run on the branch before the change (do not write that file by hand) (977 against 971 when this spec was written: 6 added, 3 changed, none renamed or removed) |

## The tests (AC-2)

```sh
mkdir -p .koba/evidence/173
E=.koba/evidence/173
T="spec 173|home opens with today's first words|the row sits under today's card|four tiles in the order of the mock"
npx jest src/heroMessage.test.ts src/HomeHero.test.tsx src/App.test.tsx -t "$T" > $E/ac2-full.txt 2>&1
grep -e '● ' -e 'Tests:' $E/ac2-full.txt > $E/ac2.txt
command rm $E/ac2-full.txt
```

## Breaking the app (AC-4)

Run the steps after the change is committed on the branch, in one shell (zsh or bash) on macOS (the `sed -i ''` lines are for its BSD sed), from the root of the repository. Each break is for the run only.

1. Keep copies of the files the steps change (all temporary), and set the helpers:

```sh
mkdir -p .bak/s173 .koba/evidence/173
: > .koba/evidence/173/ac4.txt
for f in heroMessage.ts HomeHero.tsx App.tsx; do command cp -f "src/$f" ".bak/s173/$f.orig"; done
put_back() { for f in heroMessage.ts HomeHero.tsx App.tsx; do command cp -f ".bak/s173/$f.orig" "src/$f"; done; }
T="spec 173|home opens with today's first words|the row sits under today's card|four tiles in the order of the mock"
run() { echo "== $1" >> .koba/evidence/173/ac4.txt; npx jest src/heroMessage.test.ts src/HomeHero.test.tsx src/App.test.tsx -t "$T" 2>&1 | grep -e '  ● ' -e 'Tests:' | tee -a .koba/evidence/173/ac4.txt; }
st() { git diff --no-index --numstat ".bak/s173/$1.orig" "src/$1" | cut -f1,2 | tee -a .koba/evidence/173/ac4.txt; }
```

2. **The line follows today** (today's tries count as before today):

```sh
sed -i '' 's/    if (n >= today) continue;/    if (n > today) continue;/' src/heroMessage.ts
st heroMessage.ts; run 2; put_back
```

3. **A missed day is not encouraged:**

```sh
sed -i '' 's/missedYesterday \* 2 >= triedYesterday/missedYesterday > triedYesterday/' src/heroMessage.ts
st heroMessage.ts; run 3; put_back
```

4. **Home has no area:**

```sh
sed -i '' 's/{hero ? <HomeHero message={hero} \/> : null}/{null}/' src/App.tsx
st App.tsx; run 4; put_back
```

5. **VoiceOver reads the leaves:**

```sh
sed -i '' 's/^          accessibilityElementsHidden$/          accessibilityElementsHidden={false}/' src/HomeHero.tsx
st HomeHero.tsx; run 5; put_back
```

6. **A sticker colour as the ground:**

```sh
sed -i '' 's/backgroundColor: palette.flat,/backgroundColor: palette.sticker3,/' src/HomeHero.tsx
st HomeHero.tsx; run 6; put_back
```

`st` must print 1 and 1 in every step. The runs must report: step 2, 1 failed ("it follows yesterday: …") and 8 passed; step 3, 2 failed ("it follows yesterday: …" and "home opens with the line of the day above the card: …") and 7 passed; step 4, 4 failed (the new test of `src/App.test.tsx` and the three changed ones) and 5 passed; steps 5 and 6, 1 failed ("with no photo it is a calm drawn ground: …") and 8 passed.

7. Remove the copies and check that nothing is left changed:

```sh
git diff origin/main...HEAD -- src | git patch-id --stable | tee -a .koba/evidence/173/ac4.txt
command rm .bak/s173/*.orig && rmdir .bak/s173 .bak
git status --short -- . ':!.koba'
```

The patch id must be the id of AC-1, and `git status` must print nothing. `.bak/` is never committed.

## Seen when this spec was written

On 7086bf1: `.koba/verify.sh` passed with 971 tests before the change and 977 with it (committed on a local branch). The breaks of steps 2 to 6 gave the counts written under step 6. The new test of `src/App.test.tsx` runs in well under a second; no test needs a longer timeout.

## Decisions for a human

- **A line on home goes against "no greeting" of decision 011, item 8, and needs the requirements to say it.** #730 asks for it and the owner confirmed the direction there; the line is not a greeting of the hour (the test of spec 130 still holds). Writing it into `docs/requirements.md` and decision 011 is for the owner's pull request (assistant's choice not to touch them).
- **The words of the fifteen lines** are the assistant's (`HERO_LINES`); the owner may change any of them without changing a test, as long as each stays at most 24 characters with no exclamation mark and おかえり only after a break.
- **"A day of 言えなかった" is read as at least half of yesterday's tries missed** (assistant's choice). A day of mostly 言えた in a run gets the praise instead.
- **No photo.** The app cannot ship a photo the project has no licence for; the area is drawn in the palette and takes a photo when the owner adds one under `assets/` (a later spec of #730 passes it, with the lines by time of day).
- **The area is 136 points high** (about a sixth of the screen, as the mock), so 練習する stays on the first screen; the tests of spec 136 read sizes, not the height of home, so none of them changes.
