---
id: 163
title: 型をえらぶ chooses a pattern (a pattern pressed starts the practice from it), its note counts patterns and sentences (「5つの型（10問）」), やめる goes back to it and the scene last chosen is kept; 型をえらぶ and 質問に答える get icons of their own, and the pills of the steps take the colours of their practices
status: approved                  # draft / approved / done (only a human can set approved)
work_item: work-items/163-pick-a-pattern.md
irreversible: [a new row of the settings table, key `patternScene` (the id of the scene last chosen on 型をえらぶ, or empty for すべて); no change of the schema and no migration]
issues: [604]
human_check: [on the iOS simulator or an iPhone with a development or Release build and the chunk set on, the owner (1) opens 型をえらぶ and sees each pattern as a card with a border and a ＞ that looks pressable, with the note 「次の5つの型（10問）を練習します」; (2) chooses 雑談で, presses its third pattern, and sees the practice start on the card of that pattern with 「残り 10」, then the other four patterns in the order of the list; (3) presses やめる and is back on 型をえらぶ with 雑談で still chosen; presses 戻る and is home; opens 型をえらぶ again and sees 雑談で chosen; quits the app completely (from the app switcher), starts it again, and sees 雑談で chosen on 型をえらぶ; (4) on Android (if at hand) uses the system back during a practice of 型をえらぶ and is back on 型をえらぶ; (5) says the practice of 型をえらぶ to the end and sees ホームに戻る go home; (6) sees on home the tag icon on 型をえらぶ and the speech bubble on 質問に答える, readable at 20 points and not mistaken for フレーズ集 of the footer; (7) in 練習する sees the pill of 続きを言う green and the pill of 質問に答える pink, while 替えて言う stays yellow; (8) with VoiceOver on, hears a pattern read as 「<pattern>、<meaning>。この型から練習する」 as a button; (9) at the largest accessibility text size, sees a pattern card grow with its text and the ＞ stay at its right; (10) says whether the wording, the icons, the colours and what Decisions for a human leaves to the owner are acceptable]
---

## Purpose

The screen is called 型をえらぶ, but a pattern on it could not be pressed; only the scene could be chosen. Its note said 「次の4つの型」 while the practice counted sentences (「残り 8」); やめる went home and forgot the scene; the tile of 型をえらぶ had the book of フレーズ集 and 質問に答える had refresh; and the pills of the steps in a ladder were all yellow (#604). The owner decided on 2026-12-27 to take every recommendation: a pattern pressed starts the practice from it; the note gives the number of patterns and of sentences; やめる goes back to 型をえらぶ, which keeps the scene last chosen; 型をえらぶ and 質問に答える get other icons; the pills of the steps take the colours of their practices.

Refs #604.

## Before this spec

The patch was made on 75ae509 (`origin/main`, with spec 161 merged). Before applying it, check, from the root of the repository:

```sh
git fetch origin
grep -c 'つの型を練習します`}' src/App.tsx
git apply --check work-items/163-pick-a-pattern.patch
```

`grep -c` must print `1` and `git apply --check` must succeed.

Spec 162 (#667, the timer stops while a first-run note is shown) changes `src/Practice.tsx`, `src/Challenge.tsx`, `src/App.tsx` and their tests, and is expected to be merged first. If `git apply --check` then fails, do not change the patch by hand and do not apply it with `--3way` or `--reject`: stop, write a record that names the hunks that failed (the output of `git apply --check -v work-items/163-pick-a-pattern.patch`), and leave the patch to be made again on the new `origin/main` (the change of this spec does not touch the timers or the first-run notes; the hunks most likely to meet spec 162 are the props and the signature of `Practice`, the element `<Practice …>` and the system back in `src/App.tsx`). The id of AC-1, the counts of AC-5 and `baseline.txt` are then written again from the new patch. If `git apply --check` succeeds after spec 162, go on as written; only the counts of AC-5 are taken from the new baseline.

## Scope

- In scope: `src/App.tsx`, `src/Practice.tsx`, `src/Icon.tsx`, `src/theme.ts`, `src/storage/settingsRepository.ts`, `design/kit.js` (the reference drawing of the new icon), and the tests `src/App.test.tsx`, `src/Practice.test.tsx`, `src/Icon.test.tsx`, `src/storage/settingsRepository.test.ts`
- Out of scope: every other file, including `src/practiceSelection.ts` (which patterns and in which order do not change), the timers and the first-run notes (`tileHint`, the hints of spec 153, spec 162), the names and words of 質問に答える and its screen (`src/SceneSay.tsx`, `src/sceneQuestions.ts`; #603 is another spec), the database schema and `src/storage/database.ts`, `e2e/` (no flow opens 型をえらぶ) and `docs/`. No new dependency

## The change

The change is exactly what `work-items/163-pick-a-pattern.patch` makes: apply it with `git apply work-items/163-pick-a-pattern.patch` and change nothing else. The patch adds no dependency, so nothing is installed. If the patch does not apply, stop as written under "Before this spec".

- **A pattern is pressed** (`src/App.tsx`, `PatternPick`). Each pattern of the list is a `Pressable` (testID `pattern-<chunkId>` as before) with `accessibilityRole="button"` and the label `` `${pattern}、${gloss}。この型から練習する` ``; it is a card with the border of what is tapped (`CARD`, the card colour) and a ＞ (`chevron`, 22, soft) at its right. Pressing it starts the practice with that pattern first and the other patterns shown after it, in their order (`startPatternPractice(sceneId, first)`); the number of patterns does not change. 練習する at the bottom still starts them in the order shown. The pattern and its meaning keep their styles and, as before, no `maxFontSizeMultiplier`.
- **The note** reads `` `次の${N}つの型（${M}問）を練習します` ``: N the patterns shown, M the sum of their sentences, which is the 残り the practice starts with. It keeps `maxFontSizeMultiplier={MAX_FONT_SCALE}`.
- **やめる goes back to 型をえらぶ.** `Practice` takes `onQuit` (optional): given, やめる calls it in place of `onClose`; ホームに戻る of the end screen still calls `onClose`. The app keeps `fromPick` (the practice was started on 型をえらぶ) and passes `onQuit={() => void closePractice(true)}`; `closePractice(quit)` opens 型をえらぶ again when `quit` and `fromPick`. The system back during a practice is `closePractice(true)`, so it does the same. A practice of 練習する, the notice or もう少し練習する is not started on 型をえらぶ, so its やめる and back still go home.
- **The scene is kept.** The app keeps the scene last chosen (`pickScene`, null for すべて) and gives it to `PatternPick` (`scene`, `onScene`), which no longer keeps its own. It is read from the settings when the app starts (`settings.patternScene()`) and saved when a chip is pressed (`settings.setPatternScene(id)`; a failed save is ignored, as the first-run notes are). A scene chosen before the read finishes wins over what is read. A kept id that is not among the scenes with patterns on (`sceneChips`) shows すべて, and the row is left as it is until a chip is pressed. Two of these points have no test: that a scene chosen before the read finishes wins, and that a failed save is ignored (both are written as the delay and first-words mode already are; a test would need the read or the save held back in the mock of the settings, which this spec does not add).
- **The settings** (`src/storage/settingsRepository.ts`): `patternScene()` returns the id kept under the key `patternScene`, or null with no row, an empty value or a value that is not an id (`/^[a-z][a-z-]*$/`); `setPatternScene(id | null)` writes the id, or an empty value for すべて, with `INSERT OR REPLACE` as the other settings, and refuses a value that is not an id. The settings table is a table of keys and values, so there is no change of the schema and no migration.
- **The icons.** On home, 型をえらぶ has `tag` (it had `book`, the icon of フレーズ集 in the footer) and 質問に答える has `bubble` (it had `refresh`). `bubble` is a new line icon of `src/Icon.tsx`, a speech bubble on the 24 × 24 view box with stroke 2 and round caps and joins, one path; its drawing is added to the icons of `design/kit.js`, which `src/Icon.tsx` names as its reference. `SCENE_LOOKS` (the icon of 進み具合を伝える is `refresh`) is not touched.
- **The colours of the steps.** `src/theme.ts` gets `PRACTICE_COLOURS = { continue: palette.sticker2, say: palette.sticker3 }`, the sticker colours the tiles of 続きを言う and 質問に答える had until spec 146 made the tiles step back. In a ladder, the pill `talk-label` of a step of 続きを言う is `sticker2` (green) and that of 質問に答える `sticker3` (pink); the pill `swap-label` of 替えて言う stays `sticker1` (yellow). The tiles of home are not changed (their discs stay the ground colour of spec 146).

New tests (7):

- `src/App.test.tsx`, group "型をえらぶ: a pattern pressed, the count of the sentences, the way back and the scene kept (spec 163)", placed after the group of spec 143 (away from the end of the file and from the parts spec 162 changes):
  - "a pattern pressed on 型をえらぶ starts the practice from that pattern, and the others shown follow it in their order; the note counts the patterns and the sentences practice starts with (spec 163)". 雑談で: the note `次の5つの型（10問）を練習します`; the third pattern is a button with its label and a ＞; pressed, the practice shows 残り 10 and the patterns in the order third, first, second, fourth, fifth; ホームに戻る at the end goes home.
  - "やめる on a practice of 型をえらぶ, and the system back, go back to 型をえらぶ with the scene still chosen; やめる of 練習する still goes home (spec 163)".
  - "the scene last chosen is chosen again when 型をえらぶ opens, from home and after the app starts again; すべて is kept too, and a kept id that is no scene shows すべて (spec 163)". The row `patternScene` is checked in the database; the app is rendered again on the same database; a kept id that is no scene shows すべて and the row still holds it.
- `src/Practice.test.tsx`, group "onQuit and the colours of the steps of a ladder (spec 163)", at the end of the file:
  - "given onQuit, やめる calls it and not onClose; ホームに戻る of the end screen still calls onClose; without it やめる calls onClose (spec 163)".
  - "the pill of a step takes the colour of its practice: 続きを言う sticker2, 質問に答える sticker3; 替えて言う keeps sticker1 (spec 163)".
- `src/storage/settingsRepository.test.ts`, group "the scene last chosen on 型をえらぶ (spec 163)": "is すべて (null) with no row, for an empty value and for a value that is not an id; a chosen scene is kept in one row and read back, and すべて is kept as an empty value (spec 163)".
- `src/Icon.test.tsx`: "the speech bubble of the tile 質問に答える is one line path, in the colour given (spec 163)".

Changed existing tests (9), none renamed or removed:

| File | Test | What changes |
|---|---|---|
| `src/App.test.tsx` | "pattern practice starts from the home screen" | After やめる it waits for `pattern-list`, presses 戻る, then checks home as before |
| `src/App.test.tsx` | "what can be tapped is raised, what is only shown is flat › on home, the entries are cards that can be tapped: …" | The icons of the tiles: `scene-patterns` `book` → `tag`, `say-entry` `refresh` → `bubble` |
| `src/App.test.tsx` | "one flat look on every screen › home, 型をえらぶ, the calendar and the settings: …" | The pattern rows of 型をえらぶ are tapped (`expectTapped`), no longer flat |
| `src/App.test.tsx` | "場面で言う › the look of the button: the look of 復習する on the heading line, …" | `icon-refresh` → `icon-bubble` in the tile 質問に答える |
| `src/App.test.tsx` | "after a practice ends by itself (spec 132) › pattern practice and scene practice after the practice of a notice has ended …" | After やめる it waits for `pattern-list` and presses 戻る before it waits for home |
| `src/App.test.tsx` | "the shape of home (spec 130) › four tiles in the order of the mock open the screens of the entrances they replace (spec 130)" | After やめる of the practice of 型をえらぶ it waits for `pattern-list` and presses 戻る |
| `src/App.test.tsx` | "型をえらぶ with the scenes, and 質問に答える (spec 143) › 型をえらぶ opens its screen: …" | The note `次の5つの型（10問）を練習します`; やめる goes back to `pattern-list` (no dashboard), and 戻る goes home |
| `src/App.test.tsx` | "型をえらぶ with the scenes, and 質問に答える (spec 143) › a scene on 型をえらぶ narrows the patterns to its own, …" | The note `次の5つの型（10問）を練習します` (2 places) |
| `src/App.test.tsx` | "型をえらぶ and この7日間 at large text, … (spec 144) › on 型をえらぶ, the note 次のNつの型を練習します stops at MAX_FONT_SCALE, …" | The note `次の5つの型（10問）を練習します` (the name of the test is not changed) |

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/163-pick-a-pattern.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src design` piped to `git patch-id --stable` prints the same id as `git patch-id --stable < work-items/163-pick-a-pattern.patch` (`f2b403e3cf865d91d4ee93ae4bff191298676731` when this spec was written) |
| AC-2 | The seven new tests pass | The commands of "The tests (AC-2)" below: the run exits 0, the `Tests:` line in `ac2.txt` counts no `failed`, and each of the seven tests listed there is `passed` in `ac2-names.txt` (7 passed when this spec was written; a test added later whose name has spec 163 only adds to the count) |
| AC-3 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` prints only the files in Scope, `specs/163-pick-a-pattern.md`, `work-items/163-pick-a-pattern.md`, `work-items/163-pick-a-pattern.patch`, and files under `.koba/evidence/163/` |
| AC-4 | The tests catch (the new ones, and for the icons the two existing tests this spec changes) a pattern pressed that is not taken first, a やめる that goes home, a scene that is not read back, a note without the sentences, the old icons, the yellow pills, and a やめる that does not call `onQuit` | The steps of "Breaking the app (AC-4)" below |
| AC-5 | The checks pass, and the tests are 7 more | `.koba/verify.sh` passes, and its `Tests:` line counts 7 tests more than the `Tests:` line in `.koba/evidence/163/baseline.txt` (the same run on the branch before the change; 949 against 942 when this spec was written: 7 added, 9 changed, none removed) |

## The tests (AC-2)

```sh
mkdir -p .koba/evidence/163
E=.koba/evidence/163
npx jest src/App.test.tsx src/Practice.test.tsx src/Icon.test.tsx src/storage/settingsRepository.test.ts -t "spec 163" --json --outputFile=$E/ac2.json > $E/ac2-full.txt 2>&1
grep -e '● ' -e 'Tests:' $E/ac2-full.txt > $E/ac2.txt
node -e 'for (const f of require("./.koba/evidence/163/ac2.json").testResults) for (const a of f.assertionResults) if (a.status !== "pending") console.log(a.status + " | " + a.fullName)' > $E/ac2-names.txt
command rm $E/ac2.json
```

`ac2.json` holds the absolute paths of the test files, so it is removed once the names are read; it is never committed.

The seven tests (each must be `passed` in `ac2-names.txt`):

1. `src/App.test.tsx` "型をえらぶ: a pattern pressed, the count of the sentences, the way back and the scene kept (spec 163) a pattern pressed on 型をえらぶ starts the practice from that pattern, …"
2. `src/App.test.tsx` "… (spec 163) やめる on a practice of 型をえらぶ, and the system back, go back to 型をえらぶ with the scene still chosen; …"
3. `src/App.test.tsx` "… (spec 163) the scene last chosen is chosen again when 型をえらぶ opens, …"
4. `src/Practice.test.tsx` "onQuit and the colours of the steps of a ladder (spec 163) given onQuit, やめる calls it and not onClose; …"
5. `src/Practice.test.tsx` "onQuit and the colours of the steps of a ladder (spec 163) the pill of a step takes the colour of its practice: …"
6. `src/storage/settingsRepository.test.ts` "the scene last chosen on 型をえらぶ (spec 163) is すべて (null) with no row, …"
7. `src/Icon.test.tsx` "the speech bubble of the tile 質問に答える is one line path, in the colour given (spec 163)"

## Breaking the app (AC-4)

Run the steps after the change is committed on the branch, in one shell (zsh or bash) on macOS (the `sed -i ''` lines are for its BSD sed), from the root of the repository. Every run goes through `run`, which keeps the lines that count in `.koba/evidence/163/ac4.txt`.

1. Keep copies of the files the steps change (all temporary), and set the names of the runs:

```sh
mkdir -p .bak/s163 .koba/evidence/163
for f in App.tsx Practice.tsx; do command cp -f "src/$f" ".bak/s163/$f.orig"; done
B="$(git merge-base origin/main HEAD)"
put_back() { for f in App.tsx Practice.tsx; do command cp -f ".bak/s163/$f.orig" "src/$f"; done; }
run() { echo "== $*" >> .koba/evidence/163/ac4.txt; npx jest "$@" 2>&1 | grep -e '  ● ' -e 'Tests:' | tee -a .koba/evidence/163/ac4.txt; }
T='spec 163'
F='src/App.test.tsx src/Practice.test.tsx src/Icon.test.tsx src/storage/settingsRepository.test.ts'
```

2. **A pattern pressed is not taken first** (the practice starts in the order of the list):

```sh
sed -i '' 's/onPress={() => onStart(scene, p.chunkId)}/onPress={() => onStart(scene)}/' src/App.tsx
git diff --stat -- src/App.tsx | tee -a .koba/evidence/163/ac4.txt
run $F -t "$T"
put_back
```

`git diff --stat` must show 1 insertion and 1 deletion. The run must report 1 failed and 6 passed, the failed one test 1 of AC-2.

3. **やめる goes home:**

```sh
sed -i '' 's/if (quit \&\& fromPick) setChoosing(true);/if (quit \&\& fromPick) setChoosing(false);/' src/App.tsx
git diff --stat -- src/App.tsx | tee -a .koba/evidence/163/ac4.txt
run $F -t "$T"
put_back
```

1 insertion and 1 deletion; 1 failed (test 2) and 6 passed.

4. **The scene kept is not read back when the app starts:**

```sh
sed -i '' 's/if (!pickSceneChosen.current) setPickScene(id);/if (!pickSceneChosen.current) setPickScene(null);/' src/App.tsx
git diff --stat -- src/App.tsx | tee -a .koba/evidence/163/ac4.txt
run $F -t "$T"
put_back
```

1 insertion and 1 deletion; 1 failed (test 3) and 6 passed.

5. **The note counts the patterns only** (as before):

```sh
sed -i '' 's/つの型（${sentences}問）を練習します/つの型を練習します/' src/App.tsx
git diff --stat -- src/App.tsx | tee -a .koba/evidence/163/ac4.txt
run $F -t "$T"
put_back
```

1 insertion and 1 deletion; 2 failed (tests 1 and 3) and 5 passed.

6. **The old icons of the tiles:**

```sh
sed -i '' "s/icon: 'bubble' as const/icon: 'refresh' as const/; s/icon: 'tag' as const/icon: 'book' as const/" src/App.tsx
git diff --stat -- src/App.tsx | tee -a .koba/evidence/163/ac4.txt
run src/App.test.tsx -t "on home, the entries are cards|the look of the button: the look of 復習する"
put_back
```

2 insertions and 2 deletions; 2 failed and none passed: "what can be tapped is raised, … › on home, the entries are cards that can be tapped: …" and "場面で言う › the look of the button: …" (both changed by this spec).

7. **The pills of the steps yellow again:**

```sh
sed -i '' 's/PRACTICE_COLOURS.continue : PRACTICE_COLOURS.say/palette.sticker1 : palette.sticker1/' src/Practice.tsx
git diff --stat -- src/Practice.tsx | tee -a .koba/evidence/163/ac4.txt
run $F -t "$T"
put_back
```

1 insertion and 1 deletion; 1 failed (test 5) and 6 passed.

8. **やめる does not call `onQuit`:**

```sh
sed -i '' 's/    (onQuit ?? onClose)();/    onClose();/' src/Practice.tsx
git diff --stat -- src/Practice.tsx | tee -a .koba/evidence/163/ac4.txt
run $F -t "$T"
put_back
```

1 insertion and 1 deletion; 2 failed (tests 2 and 4) and 5 passed.

9. Remove the copies and check that nothing is left changed:

```sh
git diff "$B" -- src design | git patch-id --stable | tee -a .koba/evidence/163/ac4.txt
command rm .bak/s163/*.orig && rmdir .bak/s163 .bak
git status --short -- . ':!.koba'
```

The patch id must be the id of AC-1, and `git status` must print nothing (after the change is committed). `.bak/` is never committed.

## Seen when this spec was written

On 75ae509 with the patch applied (not committed): lint, the type check and `npx jest` pass, 949 tests (942 before, `baseline.txt`). The run of AC-2 reported 7 passed. Steps 2 to 8, run on the uncommitted change (so `git diff --stat` showed the whole change against 75ae509 and not the one line), reported: step 2 1 failed (test 1), step 3 1 failed (test 2), step 4 1 failed (test 3), step 5 2 failed (tests 1 and 3), step 6 2 failed (the two changed tests), step 7 1 failed (test 5), step 8 2 failed (tests 2 and 4), each named as above; step 9 printed the id of AC-1.

## Decisions for a human

- **What a pattern pressed does.** It starts the practice with that pattern first and the other patterns shown after it, in their order, so the practice is as long as the note says (「5つの型（10問）」) and the screen keeps one meaning: these patterns, starting where you chose. Practising the pattern pressed alone (2 sentences) was the other way; it would make the note and the practice disagree again (assistant's choice).
- **The look of a pattern.** A pattern can now be pressed, so it has the border of what is tapped (spec 093) on the card colour and a ＞ at its right, as a set on フレーズ集 has; VoiceOver reads it as one button, 「<pattern>、<meaning>。この型から練習する」 (assistant's choice of the label).
- **The wording of the note** is 「次の5つの型（10問）を練習します」, the owner's example (「4つの型（8問）」) inside the sentence the screen had. 問 is the unit of 「10問・約3分」 on home and of 「N / 10」 (spec 161).
- **Where the scene is kept.** In the settings table, as the other settings (`patternScene`: the id, or empty for すべて), so it is kept when the app is quit and started again; no change of the schema and no migration. It is saved when a chip is pressed, not only when a practice starts, because what the user chose last is the chip. Keeping it only while the app is open (no row) was the other way. A kept scene that no longer has patterns on (its set switched off) shows すべて and is kept for when it has some again.
- **What goes back to 型をえらぶ.** やめる and the system back of a practice started on 型をえらぶ, whether started with 練習する or with a pattern. ホームに戻る at the end of the practice goes home, as its name says. A practice of 練習する, the notice or もう少し練習する goes home as before.
- **The first-run line of 型をえらぶ** (spec 153, `tileHint`) is not touched here, because spec 162 changes that part. If a user starts a practice without closing that line, it shows again over 型をえらぶ after やめる (it is not saved twice). A later spec may clear it when practice starts.
- **The icons.** 型をえらぶ: `tag`, already in `src/Icon.tsx` and not used on any screen, a label for a kind (型). 質問に答える: a speech bubble (`bubble`), drawn in `src/Icon.tsx` the way the other line icons are and added to `design/kit.js`, its reference; no icon in the set said "answer" (`speaker` is 聞く, `pencil` is 直す, `refresh` reads as again), and no dependency is added. If the owner wants only icons that were already drawn, 質問に答える would have to keep one that says something else (assistant's choice).
- **The colours of the steps.** Since spec 146 the tiles of home have no colour (the discs are the ground colour), so there is no colour on home to match today. The pills take the colours those tiles had when #604 was seen (続きを言う `sticker2`, green; 質問に答える `sticker3`, pink), kept as `PRACTICE_COLOURS` in `src/theme.ts` so that a later spec (#603, which matches 質問に答える with the scenes of 型をえらぶ) can use the same; 替えて言う keeps `sticker1`. Giving the tiles their colours again would undo spec 146; making the pills the plain colour of the tiles was the other way, but it would no longer tell the steps from 替えて言う (assistant's choice).
- **Docs (not changed here)**: `docs/decisions/011-redesign-practice-first.md` and `.ja.md` (the line of 2026-12-25, #594) say 型をえらぶ is where the scenes are; a human may add that a pattern pressed there starts the practice from it, and that やめる goes back to it. `docs/requirements.md` and `docs/store-listing.ja.md` do not mention 型をえらぶ, its icon or the colours of the steps, so nothing there is affected.
