---
id: 153
title: First-run onboarding by doing — a new install starts from the hero into the first question of ordinary practice, with two lines over its first sentence and one bubble over 言えた and 言えなかった; each tile says one line at its first tap; all can be closed, none comes back, and an install that already has tries gets none
status: done                  # draft / approved / done (only a human can set approved)
work_item: work-items/153-first-run-onboarding.md
irreversible: [two kinds of new rows in the settings table on the device, `onboarding` (1 or 0) and `hintSeen.<name>` (1) for six names; a later change of their meaning has to read the rows already written]
issues: [631]
human_check: [on the iOS simulator or an iPhone with a development or Release build, the owner (1) deletes the app, installs this build, opens it and sees home as before, with 「10問・約3分」 and 「10問で終わります」 on the hero and no screen or tour before it; (2) presses 練習する, and after the pattern card sees over the first sentence the two lines 「日本語を見て、英語を声に出そう」 and 「間違えても大丈夫」 with 閉じる, and can go on without reading them; (3) once the answer shows, sees over 言えなかった and 言えた the yellow bubble 「噛んでも小さな声でも、言えたら「言えた」でOK」 with its point down, presses 言えた, and sees neither again in that practice, the next one, or after quitting and reopening the app; (4) taps each of the four tiles once and sees its one line over the screen it opened, and nothing at the second tap; (5) installs this build over a build of main that has tries saved and sees no line, bubble or tile line; (6) with VoiceOver on, hears the lines, the bubble and 閉じる, and nothing for the point of the bubble; (7) says whether the wording and what Decisions for a human leaves to the owner are acceptable]
---

## Purpose

#631: a first-time user learns what this app is for by practising one question, not by reading. There is no screen of explanations and no tour that darkens the screen. Three things are told, each where it matters: say the English for the Japanese, mistakes are fine (two lines over the first sentence), and one press is 10 questions in about 3 minutes (the hero's own words, already there). One bubble, once, tells that a stumble or a small voice still counts as 言えた. The four tiles each say one line at their first tap.

Refs #631.

## Before this spec

Spec 149 (#637, not merged when this was written). The patch is made on `koba/149-haptics-and-milestones` fa22a61 (main aebe9ea, with specs up to 152 and the colours of 148, plus spec 149). It changes `src/Practice.tsx` and `src/Practice.test.tsx` next to the lines spec 149 adds, so it does not apply to main before #637 is merged; once #637 is merged as it is, it applies to main unchanged. Before the run, check that it is merged: `git merge-base --is-ancestor fa22a61 origin/main` must succeed (or `src/haptics.ts` must be on `origin/main`); if not, stop and write a record instead of applying the patch.

## Scope

- In scope: `src/onboarding.ts` (new), `src/Hint.tsx` (new), `src/App.tsx`, `src/Practice.tsx`, `src/storage/settingsRepository.ts`, `src/storage/index.ts`, `src/App.test.tsx`, `src/Practice.test.tsx`, `src/storage/settingsRepository.test.ts`
- Out of scope: every other file. A screen or carousel of explanations, a tour, and a question made for the first run; the hero's words and the four tiles themselves (spec 146); a way to see the notes again (in the settings, for example); the screens of 3秒チャレンジ, 続きを言う and 質問に答える (`src/Challenge.tsx`, `src/ContinueIt.tsx`, `src/SceneSay.tsx`), `src/ui.tsx`, `src/theme.ts`; `app.json`, `e2e/`, `docs/`, `design/`. No new dependency

## The change

The change is exactly what `work-items/153-first-run-onboarding.patch` makes: apply it with `git apply work-items/153-first-run-onboarding.patch` and change nothing else. The patch adds no dependency, so nothing is installed. If the patch does not apply, stop and write a record instead of changing it. In words:

1. **The settings (`src/storage/settingsRepository.ts`)**, in the table `settings` as the other settings, through the gateway (`src/storage/`):
   - `onboarding()` gives `true` for the value `1`, `false` for `0`, and `null` with no row or any other value; `setOnboarding(on)` stores `1` or `0` under the key `onboarding`.
   - `HINTS` are the six notes: `practice-lines`, `said-bubble`, `tile-patterns`, `tile-say`, `tile-continue`, `tile-challenge` (type `HintName`). `setHintSeen(name)` stores `1` under `hintSeen.<name>`, one row per note, so two saves never overwrite each other; an unknown name is refused and nothing is written. `hintsSeen()` gives the notes with the value `1`, in the order of `HINTS`, and ignores any other row.
   - `src/storage/index.ts` also exports `HINTS` and the type `HintName`.
2. **Who gets the notes (`src/App.tsx`)**: at the start, the App reads `onboarding()`, `hintsSeen()` and the tries. With `onboarding()` `null` (the first start of this version), it decides once and stores it: `true` when no try is saved (a new install), `false` otherwise (an update with tries). After that the stored value decides, whatever the tries become. Until the read is done, no note shows. A note is due when the install gets the notes and the note is not seen.
3. **The words (`src/onboarding.ts`)**:
   - `PRACTICE_LINES`: 「日本語を見て、英語を声に出そう」 and 「間違えても大丈夫」.
   - `SAID_BUBBLE`: 「噛んでも小さな声でも、言えたら「言えた」でOK」.
   - `TILE_LINES`: 型をえらぶ 「場面で型をしぼって、その型を練習します」; 質問に答える 「場面の質問に、自分の言葉で答えます」; 続きを言う 「文の出だしに続けて、自分の言葉で言います」; 3秒で言える？ 「日本語を見て、3秒で出だしを言います」.
   - 「1日10問・約3分で終わります」 of #631 is told by the hero as it is (「10問・約3分」 and 「10問で終わります」, spec 146); no line repeats it.
4. **The note (`src/Hint.tsx`)**: a row with the lines (body text, `palette.text`) and a button 閉じる (accessible as a button named 閉じる; `TAPPABLE`, `PILL`, `palette.card`, soft text 14). As lines it is only shown: `palette.flat`, `RADIUS`, no line around it. As a bubble it is `palette.sticker1` with a point under it (a 14 x 14 square turned 45 degrees, not accessible) that points at the buttons below. Text on these fills reads at 13.41:1 (flat) and 11.90:1 (sticker1).
5. **Practice (`src/Practice.tsx`)** takes `hints` (`{ lines, bubble }`, read once) and `onHint(name)`:
   - The lines (`first-lines`) sit at the top of the middle of the screen, over the sentence, on a sentence card only (not the pattern card, not a step of 続きを言う or 質問に答える). From the hero, the first card is the pattern card of today's pattern; the lines come with the first sentence after it. `onHint('practice-lines')` is called once, when they are first shown. They go at the first mark (言えた or 言えなかった) or at 閉じる.
   - The bubble (`said-bubble`) sits over the row of 言えなかった and 言えた, once the answer shows (not before 答えを見る). 言えた or 言えなかった marks as before and also answers the bubble; 閉じる answers it without a mark. Answered, it goes and `onHint('said-bubble')` is called once.
   - Nothing waits for a note: the timers, the marks and the saves are as before.
   - The App gives `hints` from the notes due, and `onHint` keeps the note as seen: at once in the App and with `setHintSeen` (a failed save is ignored; the note may then show once more at the next start).
6. **The tiles (`src/App.tsx`)**: a tap on a tile opens its screen as before. When its note is due, its line (`tile-hint`) is shown at the top of that screen (under the back row on 型をえらぶ; above the row of やめる on 3秒チャレンジ, 続きを言う and 質問に答える) and the note is kept as seen at that tap. 閉じる takes the line away; the screen stays. The next tap shows none.
7. **Tests**: see the lists below. `src/App.test.tsx` answers `onboarding()` with `false` unless a test sets `mockOnboarding`, because every App of that file starts on an empty database, which is a new install; so its other tests keep what they see. It is reset after each test.

New tests (8):

In the new group "first-run notes (spec 153)" of `src/storage/settingsRepository.test.ts`:

- "whether this install gets the notes is undecided with no row and for any value but 1 or 0, and is stored as 1 or 0 (spec 153)"
- "a note seen is kept in a row of its own, once however often it is saved; only the six notes are read back, and an unknown one is refused (spec 153)"

In the new group "the first practice: two lines over the first sentence and one bubble over the marks (spec 153)" of `src/Practice.test.tsx`:

- "the two lines sit over the first sentence after its pattern card, are told once as shown, and go at the first mark; 閉じる takes them away at once (spec 153)"
- "the bubble sits over 言えた and 言えなかった once the answer shows; 言えた, 言えなかった or 閉じる answers it once and it does not come back (spec 153)"
- "with no notes given, or both seen, practice shows neither the lines nor the bubble and calls nothing (spec 153)" (a guard: it passes without the change too)

In the new group "first-run onboarding: one practised question with two lines, one bubble, and a line at the first tap of a tile (spec 153)" of `src/App.test.tsx`:

- "a new install starts from the hero as before (10問・約3分), gets the two lines over its first sentence and the bubble over its first marks, and neither again, after a restart included (spec 153)"
- "the first tap on each tile opens its screen with its one line over it, once; 閉じる takes the line away, and the second tap shows none, after the first practice too (spec 153)"
- "an install with tries saved before the notes came (an update) is decided once to get none: no lines, no bubble, no line on a tile (spec 153)"

Renamed existing tests: none.

Changed existing tests: none. (The stand-in of the settings repository at the top of `src/App.test.tsx` gains `onboarding`, which answers `false` unless `mockOnboarding` is set, and `mockOnboarding` is reset in its `afterEach`; no test body changes, and all its tests pass with it.)

Removed existing tests: none.

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/153-first-run-onboarding.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src` piped to `git patch-id --stable` prints the same id as `git patch-id --stable < work-items/153-first-run-onboarding.patch` (`7e49962429f831d4da665cd80d753d1455ab23ad` when this spec was written) |
| AC-2 | The new tests pass | `npx jest -t "spec 153" > .koba/evidence/153/ac2-full.txt 2>&1` exits 0, then `grep -e '● .*›' -e 'Tests:' .koba/evidence/153/ac2-full.txt > .koba/evidence/153/ac2.txt`; its `Tests:` line shows 8 passed and no `●` line |
| AC-3 | The new tests fail without the change of the source, and the evidence names them | Save copies with `mkdir -p .bak/s153` and `for f in App.tsx Practice.tsx storage/settingsRepository.ts storage/index.ts; do command cp -f "src/$f" ".bak/s153/$(basename "$f").orig"; done`; set `B="$(git merge-base origin/main HEAD)"` and run `for f in App.tsx Practice.tsx storage/settingsRepository.ts storage/index.ts; do git show "$B:src/$f" > "src/$f"; done`. The two new files stay, so that the test files still load. Then `npx jest -t "spec 153" > .koba/evidence/153/ac3-full.txt 2>&1` and `grep -e '● .*›' -e 'Tests:' .koba/evidence/153/ac3-full.txt > .koba/evidence/153/ac3.txt`. It must show 7 failed and 1 passed, and name each of the 7 new tests other than the guard ("with no notes given, or both seen, …") on a line of its own. Then put the copies back with `for f in App.tsx Practice.tsx storage/settingsRepository.ts storage/index.ts; do command cp -f ".bak/s153/$(basename "$f").orig" "src/$f"; done`; `git diff "$B" -- src` piped to `git patch-id --stable` must print the id of AC-1 again; append that line to `ac3.txt`. Then remove the copies with `command rm .bak/s153/*.orig && rmdir .bak/s153 .bak`; `git status --short -- . ':!.koba'` must print nothing (after the evidence is committed); `.bak/` is never committed |
| AC-4 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` prints only the files in Scope, `specs/153-first-run-onboarding.md`, `work-items/153-first-run-onboarding.md`, `work-items/153-first-run-onboarding.patch`, and files under `.koba/evidence/153/` |
| AC-5 | The checks pass | `.koba/verify.sh` passes, and its `Tests:` line counts 8 tests more than the same run on `origin/main` (921 against 913 on `koba/149-haptics-and-milestones` fa22a61 when this spec was written: 8 added, none changed, renamed or removed) |

(A prototype was made on `koba/149-haptics-and-milestones` fa22a61: lint, the type check and `npx jest` pass, 921 tests against 913; with the four source files put back, 7 of the 8 "(spec 153)" tests fail and the guard passes. Nothing was looked at on a simulator or a device: that is the human check.)

## Decisions for a human

- **Who gets the notes** is decided once per install, at the first start of this version: an install with no try saved gets them, one with tries (an update) does not, and the stored decision stands after that. An updated install that has phrases but never practised counts as new and gets them (assistant's choice: it has not practised yet).
- **When a note counts as seen** (#631: 「出した／押した」): the two lines when they are first shown; the bubble when 言えた, 言えなかった or 閉じる is pressed under it; a tile's line at the tap that shows it. A save that fails is ignored, so the note may show once more at the next start.
- **The lines go at the first mark**, not after the whole first question with its comebacks; 閉じる takes them away before that (assistant's choice).
- **The lines come after the pattern card.** The practice of the hero starts with the card 「この型を1回、声に出そう」 for 3 seconds; the lines are over the first sentence, where the Japanese is to be said in English. Showing them on the card too is the other choice.
- **The bubble is over sentence cards only**: it comes at the first answer, which is a sentence in every practice; a card of 替えて言う or a step of 続きを言う or 質問に答える, which come later, never shows it while it is due (in practice, it is answered before).
- **閉じる** is the word on every note (#631 comment: 「スキップ」（閉じる）); one word for all, as nothing is skipped.
- **A tile's line is over the screen it opened**, not a popup before it: the tap still opens at once, and the line goes with 閉じる or with the screen.
- **The words** are the assistant's (owner may change any): the two lines, the bubble, and the four tile lines in "The change", item 3. 「1日10問・約3分で終わります」 is not added; the hero already says 「10問・約3分」 and 「10問で終わります」.
- **The look**: the lines on the flat fill (only shown, decision 011, item 8); the bubble in the soft yellow `sticker1` of spec 148 with a point down; 閉じる with the 2-point line of what can be tapped (assistant's choice).
- **No way to see the notes again** (a row in the settings, for instance): not asked in #631; one spec if wanted.
- **E2E**: the Maestro flows (`e2e/*.yaml`) start with `clearState`, so a run by hand of this build shows the notes in them. No flow was changed or run; whether one of them now fails (for example where it looks for a text or taps near the bubble) is not checked.
- **What jest can and cannot show.** The tests check what is shown, where in the tree, when it goes, what is stored and that it is not shown again. Three points of "The change" have no test of their own and rest on the code as written: no note before the start-up read is done (item 2), a failed save of a note is ignored (item 5), and no lines on a step of 続きを言う or 質問に答える (item 5; no practice starts with such a step). How the notes look and read on a screen, and that a first-time user is not slowed down, is seen only on a device: the human check.
- **Docs** (not changed here; for the owner's docs pull request): `docs/requirements.md` and `docs/requirements.ja.md`, a new row for the first-run notes (#631, spec 153: who gets them, the six notes, once each, closable); a line for #631 and spec 153 under "Later changes" of `docs/decisions/011-redesign-practice-first.md` and its `.ja.md` (onboarding by doing, no tour). `docs/privacy-policy.md` and `docs/store-privacy.md` need no change (the rows are settings, kept on the device).
