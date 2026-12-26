---
id: 162
title: While a first-run note shows, the timer under it waits — the answer of the first sentence flows in once the two lines go (閉じる), 答えを見る still shows it at once, and the three seconds of 3秒チャレンジ start once the tile's line goes; without a note nothing changes
status: approved                  # draft / approved / done (only a human can set approved)
work_item: work-items/162-first-note-holds-timer.md
irreversible: []
issues: [667]
human_check: [on the iOS simulator or an iPhone with a development or Release build, the owner (1) deletes the app, installs this build, presses 練習する, and after the pattern card sees the two lines 「日本語を見て、英語を声に出そう」 「間違えても大丈夫」 over the first sentence with the time bar full and still, and no word of the answer however long they wait; (2) presses 閉じる and sees the bar drain and the answer come about 7 seconds later; (3) on another new install, presses 答えを見る under the two lines instead and sees the whole answer at once, with the two lines still there until 言えた or 言えなかった; (4) sees the second sentence and every later practice run as before; (5) taps 3秒で言える？ for the first time and sees its line 「日本語を見て、3秒で出だしを言います」 with the bar full and still, presses 閉じる and sees the three seconds start; the second tap starts them at once; (6) says whether what Decisions for a human leaves to the owner is acceptable]
---

## Purpose

#667: on a new install, the timer of the answer (7 seconds by default) started together with the two lines of spec 153, so the answer came while they were being read, before the first sentence was tried; the three seconds of 3秒チャレンジ ran the same way under its tile's line. The owner decided (2026-12-27) that while a first-run note shows the timer waits, and starts when the note is closed or at the first operation; the line of the 3秒チャレンジ tile is treated the same. This is the one exception to "Nothing waits for a note" of spec 153. The other half of #667, a name of its own for each 閉じる, was done by spec 159.

Refs #667.

## Before this spec

Specs up to 160 are in main. The patch was made on main 0791b2a. Spec 161 (#669 and #677) is being made at the same time and is to be merged first; it changes the count at the top of practice and the tests of specs 159 and 160, which this patch does not touch. Before applying the patch, from the root of the repository:

```sh
git fetch origin
git apply --check work-items/162-first-note-holds-timer.patch
```

If `git apply --check` fails (for example after spec 161 is merged), stop and write a record instead of changing the patch.

## Scope

- In scope: `src/Practice.tsx`, `src/Challenge.tsx`, `src/App.tsx`, `src/Practice.test.tsx`, `src/App.test.tsx`, `src/firstRunWait.test.tsx` (new)
- Out of scope: every other file, including `src/Hint.tsx`, `src/onboarding.ts`, `src/storage/`, `src/ContinueIt.tsx`, `src/SceneSay.tsx`, `e2e/` and `docs/`. The count at the top of practice (「今日 N / M」, spec 161). The words of the notes, when a note counts as seen, and when the lines and the bubble go (spec 153). The pattern card (3 seconds, before the lines). No new dependency

## The change

The change is exactly what `work-items/162-first-note-holds-timer.patch` makes: apply it with `git apply work-items/162-first-note-holds-timer.patch` and change nothing else. The patch adds no dependency, so nothing is installed. If the patch does not apply, stop and write a record instead of changing it. In words:

1. **Practice (`src/Practice.tsx`).** While the two lines are shown (`linesShown` of spec 153: given, not closed, not yet marked, over a sentence card), the answer is held: the steps of the answer are not scheduled and the time bar is set full and not animated. When the lines go by 閉じる, the 7 seconds (or the delay of the settings, shortened as before for a sentence said before) start from that moment. 答えを見る under the lines shows the whole answer at once, as before; it is the first operation, and after it there is no timer to start. The lines still go at the first mark or 閉じる, as in spec 153. The bubble holds nothing: it comes after the answer, when no timer of the answer runs. A sentence without the lines (the second one, every later practice, an install that gets no notes) runs as before.
2. **3秒チャレンジ (`src/Challenge.tsx`, `src/App.tsx`).** `Challenge` takes `held` (default `false`). While it is true, the three seconds do not run and the bar is set full and not animated; when it becomes false, they start from that moment. The App gives `held={tileHint === 'tile-challenge'}`, so the challenge is held while the tile's line is shown over it, and starts when 閉じる takes the line away. The marks stay disabled until the three seconds are over, as before, so 閉じる is the only operation that starts them (see Decisions for a human). The second tap shows no line and starts at once, as before.
3. **What "the first operation" is.** Read from the source: on a sentence card before the answer, the controls are 答えを見る, 閉じる of the lines and やめる; on 3秒チャレンジ before the three seconds are over, 閉じる of the line and やめる (言えた and 言えなかった are disabled). やめる leaves the screen. So the first operation is 答えを見る in practice, and there is none besides 閉じる in 3秒チャレンジ.

New tests (7):

In the new file `src/firstRunWait.test.tsx`:

- In the group "the answer waits while the two lines of the first practice show (spec 162)":
  - "with the two lines over the first sentence, no word of the answer comes and the bar does not drain; 閉じる starts the 7 seconds from then (spec 162)": after 60 seconds no word shows, `Animated.timing` was never called and the fill of the bar is 100% wide; after 案内を閉じる one animation of 7000 ms starts, no word at 6900 ms, the first word fresh at 7000 ms, and the marks after the whole answer.
  - "答えを見る under the lines shows the whole answer at once; the lines stay to the first mark, and the next sentence waits 7 seconds as before (spec 162)"
  - "without the lines (none given, seen, or only the bubble due) the answer comes after 7 seconds as before (spec 162)" (a guard: it passes without the change too)
- In the group "the three seconds of 3秒チャレンジ wait while the tile's line shows (spec 162)":
  - "held, the three seconds do not pass and the bar does not drain; let go, they start from then (spec 162)": after 60 seconds the heading is still 「3秒で、出だしを言ってみよう」, 言えた is disabled, no animation was started and the bar is 100% wide; with `held` false one animation of 3000 ms starts, and 「出だしはこれ」 comes at 3000 ms, not at 2900 ms
  - "not held, the three seconds start at once as before (spec 162)" (a guard: it passes without the change too)

In the new group "a new install: the answer and the three seconds wait while a first-run note shows (spec 162)" of `src/App.test.tsx` (placed after the group of spec 153, away from the parts of specs 159 and 160):

- "the first sentence of 練習する keeps its answer back under the two lines until 閉じる, and the next sentence waits 7 seconds as before (spec 162)"
- "the first tap on 3秒で言える？ keeps the three seconds back under its line until 閉じる; the second tap starts them at once (spec 162)"

Changed existing tests (3):

| File | Test | What changes |
|---|---|---|
| `src/Practice.test.tsx` | "the two lines sit over the first sentence after its pattern card, are told once as shown, and go at the first mark; 閉じる takes them away at once (spec 153)" | Under the lines, presses 答えを見る and then 言えた (and settles the save) in place of `markAndSave`, which waited for the answer to flow in; the comment "Nothing waits for them" becomes that the answer waits while they show. The second half (閉じる, then `reveal()`) is unchanged apart from its comment |
| `src/Practice.test.tsx` | "with the two lines and the bubble both on the screen, their buttons are 案内を閉じる and 吹き出しを閉じる, each reading 閉じる, and each closes its own (spec 159)" | Presses 答えを見る in place of `reveal()` to bring the bubble while the lines show; what it checks does not change |
| `src/App.test.tsx` | "a new install starts from the hero as before (10問・約3分), gets the two lines over its first sentence and the bubble over its first marks, and neither again, after a restart included (spec 153)" | The first `reveal()`, under the lines, becomes a press of 答えを見る; what it checks does not change |

Renamed existing tests: none. Removed existing tests: none.

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/162-first-note-holds-timer.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src` piped to `git patch-id --stable` prints the same id as `git patch-id --stable < work-items/162-first-note-holds-timer.patch` (`7b87654b6f057dd6728342974579a912112adc15` when this spec was written) |
| AC-2 | The new and the changed tests pass | The commands of "The tests (AC-2)" below: the run exits 0, and the `Tests:` line in `ac2.txt` counts `10 passed` (the 7 new and the 3 changed tests named in "The change", picked by their names) and no `failed`. The other tests of specs 153 and 159 are not run here, as spec 161 may change them |
| AC-3 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` prints only the files in Scope, `specs/162-first-note-holds-timer.md`, `work-items/162-first-note-holds-timer.md`, `work-items/162-first-note-holds-timer.patch`, and files under `.koba/evidence/162/` |
| AC-4 | The new tests catch the app put back or broken, and the evidence names them | The steps of "Breaking the app (AC-4)" below |
| AC-5 | The checks pass, and the tests are 7 more | `.koba/verify.sh` passes, and its `Tests:` line counts 7 tests more than the `Tests:` line in `.koba/evidence/162/baseline.txt` (the same run on the branch before the change; 948 against 941 when this spec was written: 7 added, 3 changed, none renamed or removed) |

## The tests (AC-2)

```sh
mkdir -p .koba/evidence/162
npx jest src/App.test.tsx src/Practice.test.tsx src/firstRunWait.test.tsx -t "\(spec 162\)|the two lines sit over the first sentence|the two lines and the bubble both on the screen|a new install starts from the hero as before" > .koba/evidence/162/ac2-full.txt 2>&1
grep -e '● ' -e 'Tests:' .koba/evidence/162/ac2-full.txt > .koba/evidence/162/ac2.txt
```

## Breaking the app (AC-4)

Run the steps after the change of `src` is committed on the branch, in one shell (zsh or bash) on macOS (the `sed -i ''` lines are for its BSD sed), from the root of the repository. Every run goes through `run`, which keeps the lines that count in `.koba/evidence/162/ac4.txt`.

1. Keep copies of the files the steps change (all temporary), and set the names of the runs:

```sh
mkdir -p .bak/s162 .koba/evidence/162
for f in App.tsx Practice.tsx Challenge.tsx App.test.tsx Practice.test.tsx; do command cp -f "src/$f" ".bak/s162/$f.orig"; done
B="$(git merge-base origin/main HEAD)"
put_back() { for f in App.tsx Practice.tsx Challenge.tsx App.test.tsx Practice.test.tsx; do command cp -f ".bak/s162/$f.orig" "src/$f"; done; }
run() { echo "== $*" >> .koba/evidence/162/ac4.txt; npx jest "$@" 2>&1 | grep -e '  ● ' -e 'Tests:' | tee -a .koba/evidence/162/ac4.txt; }
T='spec 153|spec 159|spec 162'
```

2. **The app of main.** Put back the three source files of main, keep the new test files, and run the tests of AC-2:

```sh
for f in App.tsx Practice.tsx Challenge.tsx; do git show "${B}:src/$f" > "src/$f"; done
run src/App.test.tsx src/Practice.test.tsx src/firstRunWait.test.tsx -t "$T"
put_back
```

It must report 5 failed, the failed ones being the 5 new tests other than the two guards ("without the lines (none given, seen, or only the bubble due) …" and "not held, the three seconds start at once as before …"), each named on a line of its own, and no other test failed. The 3 changed tests pass on the app of main too: pressing 答えを見る works with or without the change.

3. **Practice schedules the answer under the lines again.** Remove only `|| held` from the effect that schedules the steps of the answer:

```sh
sed -i '' 's/if (finished || carding || talking || answered || held) return;/if (finished || carding || talking || answered) return;/' src/Practice.tsx
git diff "$B" --stat -- src/Practice.tsx | tee -a .koba/evidence/162/ac4.txt
run src/App.test.tsx src/Practice.test.tsx src/firstRunWait.test.tsx -t "$T"
put_back
```

It must report 3 failed, and no other test failed, the failed ones being the two first tests of "the answer waits while the two lines of the first practice show (spec 162)" and "the first sentence of 練習する keeps its answer back under the two lines until 閉じる, and the next sentence waits 7 seconds as before (spec 162)".

4. **The App stops holding 3秒チャレンジ.** Remove only `held={tileHint === 'tile-challenge'}` from the App:

```sh
sed -i '' "s/ held={tileHint === 'tile-challenge'}//" src/App.tsx
run src/App.test.tsx src/Practice.test.tsx src/firstRunWait.test.tsx -t "$T"
put_back
```

It must report 1 failed, and no other test failed, the failed one being "a new install: the answer and the three seconds wait while a first-run note shows (spec 162) › the first tap on 3秒で言える？ keeps the three seconds back under its line until 閉じる; the second tap starts them at once (spec 162)". (`Challenge` alone is caught by "held, the three seconds do not pass …" in step 2.)

5. **The old test files with the change.** Put back the test files of main, keep the change of the app, and run them:

```sh
for f in App.test.tsx Practice.test.tsx; do git show "${B}:src/$f" > "src/$f"; done
run src/App.test.tsx src/Practice.test.tsx
put_back
```

It must report 3 failed, the 3 changed tests named in "The change", each on a line of its own, and every other test passing: those 3 are the only existing tests that assumed the answer flows in under the lines.

6. Remove the copies and check that nothing is left changed:

```sh
git diff "$B" -- src | git patch-id --stable | tee -a .koba/evidence/162/ac4.txt
command rm .bak/s162/*.orig && rmdir .bak/s162 .bak
git status --short -- . ':!.koba'
```

The patch id must be the id of AC-1, and `git status` must print nothing (after the change is committed). `.bak/` is never committed.

## Seen when this spec was written

On 0791b2a with the patch applied (not committed): lint, the type check and `npx jest` pass, 948 tests (941 before, `.koba/evidence/162/baseline.txt`). The run of AC-2 reported 10 passed and none failed. Step 2 reported 5 failed and 10 passed, step 3 3 failed and 12 passed, step 4 1 failed and 14 passed, and step 5 3 failed and 513 passed, each failed test named as above (`.koba/evidence/162/ac4.txt`); the passed counts are those of main 0791b2a and may differ once spec 161 is merged. The patch id printed in step 6 before the commit differs from AC-1, because the new test file was not yet tracked; it was checked by `git apply --check -R` instead. The patch also applies after the work in progress of spec 161 as it stood then (its change of `src/App.tsx` and `src/Practice.tsx`); that is no promise for spec 161 as merged. Nothing was looked at on a simulator or a device: that is the human check.

## Decisions for a human

- **The first operation in practice is 答えを見る** (read from the source: before the answer, the sentence card has only 答えを見る, 閉じる and やめる). It shows the whole answer at once, as before, so after it no timer is started. The lines stay until the first mark, as in spec 153; making 答えを見る also take them away is the other choice (assistant's choice).
- **3秒チャレンジ starts only at 閉じる.** Before the three seconds are over, 言えた and 言えなかった are disabled and the only other control is やめる, so there is no first operation besides 閉じる; a user who never presses 閉じる waits with a full, still bar. Other choices, each a change of its own: a tap on the card starts the three seconds, or the line goes by itself after some seconds (assistant's choice; the owner may prefer one of these).
- **The bar is full and still while held**, not hidden, so the screen looks as it will when the time starts (assistant's choice).
- **Only the two lines and the 3秒チャレンジ tile hold a timer.** The bubble comes after the answer, when no timer of the answer runs (in first-words mode the 1.5 seconds of the whole answer come after the mark, which answers the bubble). The tiles of 型をえらぶ, 続きを言う and 質問に答える open screens with no timer (`src/ContinueIt.tsx` and `src/SceneSay.tsx` have no `setTimeout`). The pattern card (3 seconds) comes before the lines and is not held.
- **The time saved with a mark (R-31) is unchanged**: it is counted from when the sentence was shown, so for the first sentence it includes the time the lines were read. Counting it from 閉じる is the other choice (assistant's choice: R-31 and the saved data stay as they are).
- **E2E (not run, not changed).** The Maestro flows start with `clearState`, so a run by hand of this build gets the notes. The flows that register a phrase, press 練習する and wait for the answer to come by itself (`extendedWaitUntil` of 聞く or of the answer) on the first sentence will now wait in vain: by reading them, `e2e/practice.yaml`, `e2e/attempts.yaml`, `e2e/hint.yaml` and `e2e/look.yaml` (unverified: not run). A step `- tapOn: '案内を閉じる'` before the first wait would fit them; that is a change of `e2e/` for the owner to decide (E2E is off the gate).
- **Docs** (not changed here; for the owner's docs pull request): the exception to "Nothing waits for a note" of spec 153 (item 5 of its change) for the two lines and the 3秒チャレンジ tile, in the row of the first-run notes in `docs/requirements.md` and `docs/requirements.ja.md`, and a line for #667 and spec 162 under "Later changes" of `docs/decisions/011-redesign-practice-first.md` and its `.ja.md`, next to the line of spec 153 if the owner's docs pull request for it adds one. `docs/store-listing` needs no change.
