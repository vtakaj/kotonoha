---
id: 159
title: Today's amount is taken when practice begins, so the first completion shows its milestone and the success tap; and two small fixes of the first-run notes — their lines stop at MAX_FONT_SCALE, and each 閉じる has a name of its own
status: approved                  # draft / approved / done (only a human can set approved)
work_item: work-items/159-today-amount-at-start.md
irreversible: []
issues: [668]
human_check: [on an iPhone (the iOS simulator gives no haptics) with a development or Release build, the owner (1) deletes the app, installs this build, presses 練習する and says 言えた to the end; under 「今日の分は終わり」 sees the short yellow bar and 「はじめて、今日の分が終わった」, and feels one success tap as the end screen comes; (2) with VoiceOver on, in the first practice once the answer shows, hears the button of the two lines as 「案内を閉じる」 and the one of the bubble as 「吹き出しを閉じる」, and on the first tap of a tile hears 「説明を閉じる」; on the screen each still reads 閉じる; (3) at the largest accessibility text size, sees the two lines, the bubble and a tile's line stop growing where the other capped texts of the app stop (where the bubble sits is not changed here); (4) says whether what Decisions for a human leaves to the owner is acceptable]
---

## Purpose

#668: a new install that finishes today's amount in its first practice does not get the milestone 「はじめて、今日の分が終わった」 nor the success tap of spec 149, because the App hands practice what is left of today's amount as it is at each render, and the marks of that practice empty it. This spec takes what is left once, when practice begins, as the comment of `todayLeft` in `src/Practice.tsx` already says.

It also takes the parts of #666 and #667 that need no decision: the lines of a first-run note stop growing at `MAX_FONT_SCALE`, and the button 閉じる of each note is named for what it closes (案内を閉じる, 吹き出しを閉じる, 説明を閉じる), so VoiceOver tells them apart. The rest of #666 (where the bubble sits at a large text size) and of #667 (stopping the timer while a note shows) is the owner's decision and is not in this spec; neither issue is closed by it.

Refs #668. Part of #666 and #667.

## Before this spec

Specs up to 158 are in main. The patch was made on main c30579b.

## Scope

- In scope: `src/App.tsx`, `src/Practice.tsx`, `src/Hint.tsx`, `src/onboarding.ts`, `src/App.test.tsx`, `src/Practice.test.tsx`, `src/Hint.test.tsx`
- Out of scope: every other file, including `src/milestones.ts`, `src/haptics.ts`, `src/textStyles.ts`, `src/storage/`, `e2e/` and `docs/`. Where the bubble sits at a large text size (#666) and whether the timer of the answer waits while a note shows (#667). No new dependency

## The change

The change is exactly what `work-items/159-today-amount-at-start.patch` makes: apply it with `git apply work-items/159-today-amount-at-start.patch` and change nothing else. The patch adds no dependency, so nothing is installed. If the patch does not apply, stop and write a record instead of changing it. In words:

1. **What is left of today's amount, taken once (`src/App.tsx`, #668).** A new state `practiceLeft` holds the ids of `amount.left` as they are when a practice starts: `startLadder` (練習する, もう少し練習する and the practice of a notice) and `startPatternPractice` (型をえらぶ) set it, next to the other things a practice is started with. `Practice` gets `todayLeft={practiceLeft}` in place of `todayLeft={amount.left.map((p) => p.id)}`. Nothing else of `Practice` changes: `todayDone` (spec 149) and 「今日の分は終わり」 read `todayLeft` as before, now the list of when practice began.
   - Why it failed: each 言えた is saved and read back (`reload`), so `attempts` grows and `amount.left` empties during the practice. At the end, `todayLeft` was `[]`; `todayDone` needs `todayLeft.length > 0`, so it was false, and with it the milestone `'first'` (which needs `todayDone`) and `doneTap()`. 「今日の分は終わり」 still showed, because `[].every(...)` is true.
   - The other props of `Practice` were checked for the same fault: `phrases`, `patterns`, `noCard`, `attempts` (kept as `before`), `answerDelayMs`, `firstWordsOnly` and `hints` are each taken once in a `useState` of `Practice`; `swapCards`, `talkSteps` and `onMore` do not change during a practice; `todayCount` is meant to move with the marks (spec 125: 「今日 N / M」). Only `todayLeft` was affected.
2. **The lines stop at `MAX_FONT_SCALE` (`src/Hint.tsx`, part of #666).** Each line of a note (`<testID>-line`) gets `maxFontSizeMultiplier={MAX_FONT_SCALE}`, as its 閉じる already has and as the line of encouragement (spec 150) has. Where the bubble sits is not changed.
3. **Each 閉じる is named for what it closes (part of #667).** `Hint` takes a required `closeLabel`, given to its button as `accessibilityLabel`; the word on the button stays 閉じる. `src/onboarding.ts` gets `CLOSE_LABELS`: `lines` 「案内を閉じる」 (the two lines over the first sentence, `src/Practice.tsx`), `bubble` 「吹き出しを閉じる」 (the bubble over 言えた and 言えなかった, `src/Practice.tsx`), `tile` 「説明を閉じる」 (a tile's line, `src/App.tsx`).
4. **Tests**: see the lists below.

New tests (3):

- In the new group "the end of the first practice of a new install (spec 159)" of `src/App.test.tsx`: "a new install that finishes today's amount in its first 練習する ends with 今日の分は終わり, the mark and line of はじめて、今日の分が終わった, and one success tap (spec 159)". It runs the App on an empty database (a new install, on WEDNESDAY), presses 練習する and says 言えた to the end, each mark saved and read back; at the end it checks 「今日の分は終わり」, `end-milestone-line` 「はじめて、今日の分が終わった」, `end-milestone-mark`, and that `doneTap` of `src/haptics.ts` (spied with `jest.spyOn`) was called once.
- In the new group "the two notes of the first practice are told apart (spec 159)" of `src/Practice.test.tsx`: "with the two lines and the bubble both on the screen, their buttons are 案内を閉じる and 吹き出しを閉じる, each reading 閉じる, and each closes its own (spec 159)".
- In the group "Hint" of `src/Hint.test.tsx`: "the lines stop growing at MAX_FONT_SCALE, as 閉じる does, and 閉じる is named by closeLabel while it reads 閉じる (spec 159)".

Changed existing tests (5):

| File | Test | What changes |
|---|---|---|
| `src/Hint.test.tsx` | "閉じる is a pill on the card with the 2-point border, its label soft at 14, on the flat lines and on the bubble (spec 155)" | Gives `closeLabel="案内を閉じる"` and finds the button by that name in place of 閉じる; the word on it is still checked as 閉じる |
| `src/Hint.test.tsx` | "the flat lines have no border, only the flat ground; the bubble has none either (spec 155)" | Gives `closeLabel="案内を閉じる"` (now required); nothing it checks changes |
| `src/Practice.test.tsx` | "the two lines sit over the first sentence after its pattern card, are told once as shown, and go at the first mark; 閉じる takes them away at once (spec 153)" | Finds the button of the lines by the name 案内を閉じる in place of 閉じる |
| `src/Practice.test.tsx` | "the bubble sits over 言えた and 言えなかった once the answer shows; 言えた, 言えなかった or 閉じる answers it once and it does not come back (spec 153)" | Presses the button of the bubble found by the name 吹き出しを閉じる in place of 閉じる |
| `src/App.test.tsx` | "the first tap on each tile opens its screen with its one line over it, once; 閉じる takes the line away, and the second tap shows none, after the first practice too (spec 153)" | Finds the button of a tile's line by the name 説明を閉じる in place of 閉じる |

Also, `src/App.test.tsx` imports `./haptics` as a namespace (`import * as haptics from './haptics'`) for the spy of the new test; the spy is restored at its end.

Renamed existing tests: none. Removed existing tests: none.

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/159-today-amount-at-start.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src` piped to `git patch-id --stable` prints the same id as `git patch-id --stable < work-items/159-today-amount-at-start.patch` (`5ea40b123959e9b93675ac60903c921056bc80a8` when this spec was written) |
| AC-2 | The new tests pass | The commands of "The new tests (AC-2)" below: the run exits 0, and the `Tests:` line in `ac2.txt` counts `3 passed` and no `failed` |
| AC-3 | The new and the changed tests fail without the change of the source, and the evidence names them | The steps of "Without the change (AC-3)" below |
| AC-4 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` prints only the files in Scope, `specs/159-today-amount-at-start.md`, `work-items/159-today-amount-at-start.md`, `work-items/159-today-amount-at-start.patch`, and files under `.koba/evidence/159/` |
| AC-5 | The checks pass, and the tests are 3 more | `.koba/verify.sh` passes, and its `Tests:` line counts 3 tests more than the `Tests:` line in `.koba/evidence/159/baseline.txt` (the same run on the branch before the change; 940 against 937 when this spec was written: 3 added, 5 changed, none renamed or removed) |

## The new tests (AC-2)

```sh
mkdir -p .koba/evidence/159
npx jest src/App.test.tsx src/Practice.test.tsx src/Hint.test.tsx -t "spec 159" > .koba/evidence/159/ac2-full.txt 2>&1
grep -e '● ' -e 'Tests:' .koba/evidence/159/ac2-full.txt > .koba/evidence/159/ac2.txt
```

## Without the change (AC-3)

Run the steps after the change of `src` is committed on the branch, in one shell (zsh or bash) on macOS (the `sed -i ''` line is for its BSD sed), from the root of the repository. Every run goes through `run`, which keeps the lines that count in `.koba/evidence/159/ac3.txt`.

1. Keep copies of the four source files (all temporary), and set the names of the runs:

```sh
mkdir -p .bak/s159 .koba/evidence/159
for f in App.tsx Practice.tsx Hint.tsx onboarding.ts; do command cp -f "src/$f" ".bak/s159/$f.orig"; done
B="$(git merge-base origin/main HEAD)"
put_back() { for f in App.tsx Practice.tsx Hint.tsx onboarding.ts; do command cp -f ".bak/s159/$f.orig" "src/$f"; done; }
run() { echo "== $*" >> .koba/evidence/159/ac3.txt; npx jest "$@" 2>&1 | grep -e '  ● ' -e 'Tests:' | tee -a .koba/evidence/159/ac3.txt; }
TESTS='src/App.test.tsx src/Practice.test.tsx src/Hint.test.tsx'
CHANGED='is a pill on the card with the 2-point border|the flat lines have no border|the two lines sit over the first sentence|the bubble sits over 言えた|the first tap on each tile opens its screen'
```

2. **#668 alone.** Put back only the line that hands practice what is left of today's amount at each render, and run the new test of the App:

```sh
sed -i '' 's/todayLeft={practiceLeft}/todayLeft={amount.left.map((p) => p.id)}/' src/App.tsx
run src/App.test.tsx -t "spec 159"
put_back
```

It must report 1 failed ("the end of the first practice of a new install (spec 159) › a new install that finishes today's amount in its first 練習する ends with 今日の分は終わり, the mark and line of はじめて、今日の分が終わった, and one success tap (spec 159)").

3. **The four source files as on main.** The test files stay, so they still load (the `closeLabel` they give is ignored by the old `Hint`):

```sh
for f in App.tsx Practice.tsx Hint.tsx onboarding.ts; do git show "$B:src/$f" > "src/$f"; done
run $TESTS -t "spec 159"
run $TESTS -t "$CHANGED"
put_back
```

The first run must report 3 failed and none passed, naming each of the 3 new tests on a line of its own. The second must report 4 failed and 1 passed: the 4 changed tests that look for a button by its new name fail, each named on a line of its own ("閉じる is a pill on the card …", "the two lines sit over the first sentence …", "the bubble sits over 言えた …", "the first tap on each tile opens its screen …"), and "the flat lines have no border …", whose only change is the prop it gives, passes.

4. Remove the copies and check that nothing is left changed:

```sh
git diff "$B" -- src | git patch-id --stable | tee -a .koba/evidence/159/ac3.txt
command rm .bak/s159/*.orig && rmdir .bak/s159 .bak
git status --short -- . ':!.koba'
```

The patch id must be the id of AC-1, and `git status` must print nothing (after the change is committed). `.bak/` is never committed.

## Seen when this spec was written

On main c30579b with the patch applied: lint, the type check and `npx jest` pass, 940 tests (937 on main). The run of AC-2 reported 3 passed. In step 2 the new test of the App reported 1 failed; in step 3 the first run reported 3 failed, the second 4 failed and 1 passed, each named as above. Nothing was looked at on a simulator or a device: that is the human check.

## Decisions for a human

- **What is left is taken in the App**, as #668 proposes, in a state set where a practice is started (`startLadder`, `startPatternPractice`), not by `Practice` keeping the first `todayLeft` it gets in a `useState`. Either fixes #668; the App is where the other things a practice starts with are set, and `todayLeft` then means what its comment says for every caller (assistant's choice). Keeping it once inside `Practice` as well, as it does for `attempts`, is a one-line follow-up if wanted.
- **The practice of 型をえらぶ also gets the list of when it began.** It was given `amount.left` at each render too; with this spec it is taken at its start, so a pattern practice that finishes today's amount now also gets the success tap and the milestone (assistant's choice, the same rule for every practice).
- **The test of the tap spies on `doneTap`** of `src/haptics.ts` in the App test, not on `expo-haptics`; spec 149 tests that `doneTap` calls the library. Whether the tap is felt is seen only on an iPhone: the human check.
- **The lines of a note are capped as labels are**, at `MAX_FONT_SCALE` (1.4), like the line of encouragement (spec 150). `src/textStyles.ts` leaves "what is read (sentences, meanings, examples …)" uncapped; the notes are short guidance, not content to practise, so they are capped (assistant's choice, as #666 proposes). At the largest sizes the bubble may still cover part of the middle of the screen: where it sits is the owner's decision in #666, not taken here.
- **The names**: 「案内を閉じる」 for the two lines, 「吹き出しを閉じる」 for the bubble (#667's words), and 「説明を閉じる」 for a tile's line (assistant's word; the owner may change any). The word shown stays 閉じる (spec 153).
- **`closeLabel` is required**, so that a later note cannot be added without a name of its own (assistant's choice).
- **Not taken from #666 and #667**: moving the bubble into the scroll area or under the buttons at large sizes, and stopping the timer of the answer (or of 3秒チャレンジ) while a note shows. Both wait for the owner; #666 and #667 stay open.
- **Docs**: none needed (`docs/` is not changed; the behaviour is the one spec 149 and spec 153 already describe).
