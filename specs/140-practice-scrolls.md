---
id: 140
title: Large text sizes — the middle of practice (and of 3秒で言える？, 続きを言う, 場面で言う) scrolls, so the pill and やめる stay at the top and the buttons at the bottom
status: done                  # draft / approved / done (only a human can set approved)
work_item: work-items/140-practice-scrolls.md
irreversible: []
issues: [576]
human_check: [on the iOS simulator (an iPhone of 6.1", 390 x 844, for example iPhone 14), with the chunk set on, the owner sets the text size (Settings > Accessibility > Display & Text Size > Larger Text, or `xcrun simctl ui <device> content_size <size>`) and reopens the app each time; (1) at the standard size (large), practice (before and after 答えを見る), the pattern card, a step of 続きを言う and 3秒で言える？ look as before this spec, with nothing to scroll; (2) at accessibility-extra-extra-extra-large, on a card of practice, the pill (今日 N / M or 残り N) and やめる are on the screen at the top and 答えを見る at the bottom; the card scrolls between them, and やめる closes practice; (3) at the same size, after 答えを見る, 言えなかった and 言えた stay at the bottom and the answer and 聞く are reached by scrolling; (4) at the same size, 3秒で言える？, 続きを言う and 場面で言う also keep 残り and やめる at the top and their marks at the bottom; (5) the owner says whether what Decisions for a human leaves as it is is acceptable for now]
---

## Purpose

At the largest accessibility text size (`accessibility-extra-extra-extra-large`) the Japanese sentence of practice is drawn two or three characters to a line, and the card pushes the pill at the top (今日 N / M, 残り N) and やめる off the top of the screen (#576, middle weight). Practice does not scroll, so practice cannot be left; only 答えを見る at the bottom is still there. Spec 139 capped the text of what has a fixed size and left the sentence and the answer free, and recorded this break as a later spec.

This spec makes the middle of the screen, between the row at the top and the buttons at the bottom, a scroll view. When it fits, it is centred as before; when it does not, only the middle scrolls, and the row at the top and the buttons at the bottom stay on the screen. 3秒で言える？, 続きを言う and 場面で言う have the same structure and the same break, and are in the same change.

Refs #576.

## Before this spec

**Spec 139 must be done (merged into main) first.** The patch is made on main f202cce (specs 133 to 138 merged) with the patch of spec 139 applied, as main will be once spec 139 is merged: the lines of `src/Practice.tsx` it touches hold the cap of spec 139 (`maxFontSizeMultiplier={MAX_FONT_SCALE}`), and the new tests of `src/Practice.test.tsx` and `src/ui.test.tsx` are added after the tests of spec 139. On a main without spec 139 the patch does not apply.

## Scope

- In scope: `src/ui.tsx`, `src/Practice.tsx`, `src/Challenge.tsx`, `src/ContinueIt.tsx`, `src/SceneSay.tsx`, `src/ui.test.tsx`, `src/Practice.test.tsx`, `src/Challenge.test.tsx`, `src/ContinueIt.test.tsx`, `src/SceneSay.test.tsx`
- Out of scope: every other file. The sizes, colours and words of every text; the cap of spec 139 (no text gets a new cap, none loses one); the row at the top and the buttons at the bottom; the end screens (practice already scrolls there; the end of the three other screens is left, see Decisions for a human); home, the calendar, フレーズ集 and the other screens; `e2e/`, `docs/` (also `docs/requirements*.md`). No new dependency

## The change

The change is exactly what `work-items/140-practice-scrolls.patch` makes: apply it with `git apply work-items/140-practice-scrolls.patch` and change nothing else. Do not run `npm ci` or `npm install`. If the patch does not apply, stop and write a record instead of changing it. In words:

1. **`src/ui.tsx`**: a new component `PracticeMiddle` (testID `practice-middle`): a vertical `ScrollView` with the style `{ flex: 1 }` (the room the plain view had), the content style `{ flexGrow: 1, justifyContent: 'center', gap: 16 }` (the content takes the whole room and is centred, as the plain view `{ flex: 1, justifyContent: 'center', gap: 16 }` was, and only what is taller than the room scrolls), and `alwaysBounceVertical={false}` (on iOS a vertical scroll view bounces even when it fits; a middle that fits does not move when dragged, as before).
2. **`src/Practice.tsx`**: the middle of the card (the chip of the pattern, the label of 替えて言う, the hint, the card with the sentence, the bar and the answer, 聞く or its place), of the pattern card (この型を1回、声に出そう and the card) and of a step of 続きを言う or 場面で言う (the label, the heading, the card, 例を見る or the examples) is a `PracticeMiddle` in place of `<View style={styles.middle}>`; the style `middle` goes. The row at the top (the pill and やめる) and the bottom (答えを見る, the marks, the retry, the bar of the pattern card) stay where they were, outside the scroll view. The end of practice keeps its own `ScrollView` and is not changed.
3. **`src/Challenge.tsx`, `src/ContinueIt.tsx`, `src/SceneSay.tsx`**: the middle of a question is a `PracticeMiddle` in the same way; 残り and やめる at the top and 言えなかった / 言えた at the bottom stay outside. Their end screens (おつかれさま) are not changed and still use their style `middle`.
4. **Tests**: see the list below.

New tests (6):

- `src/ui.test.tsx`, in the new group "the middle of practice scrolls (spec 140)":
  - "PracticeMiddle is a vertical scroll view that takes the room left and centres what fits, without a bounce (spec 140)"
- `src/Practice.test.tsx`, in the new group "the middle of practice scrolls at large text sizes (spec 140)":
  - "on a card the chip, the sentence, the answer and 聞く scroll; the pill, やめる, 答えを見る and the marks stay (spec 140)"
  - "on the pattern card and on a step of 続きを言う or 場面で言う the middle scrolls too; 残り, やめる, the bar and the marks stay (spec 140)"
- `src/Challenge.test.tsx`:
  - "the heading, the card and 聞く scroll; 残り and やめる stay above them and the marks below; the end has no scroll (spec 140)"
- `src/ContinueIt.test.tsx` and `src/SceneSay.test.tsx`, one in each (the same name):
  - "the card and the examples scroll; 残り and やめる stay above them and the marks below; the end has no scroll (spec 140)"

Changed existing tests: none. Removed existing tests: none. Renamed: none. No existing test reads the style `middle` or the parent of the card; the tests that look for a scroll view around the end list of practice ("the end list scrolls ...", and `insideScroll` of the end of practice) look only at the end screen, which does not change.

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/140-practice-scrolls.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src \| git patch-id --stable` prints the same id as `git patch-id --stable < work-items/140-practice-scrolls.patch` (`53a24cf32d0af1ac11c89100f7af375d8aa77b22` when this spec was written) |
| AC-2 | The new tests pass | `npx jest -t "spec 140"` exits 0 with 6 tests passed; record its `Tests:` line in `.koba/evidence/140/ac2.txt` |
| AC-3 | The new tests fail without the change | Save copies with `mkdir -p .bak/s140` and `command cp -f src/<f> .bak/s140/<f>.orig` for each of `ui.tsx`, `Practice.tsx`, `Challenge.tsx`, `ContinueIt.tsx` and `SceneSay.tsx`, set `B="$(git merge-base origin/main HEAD)"` and run `git show "$B":src/<f> > src/<f>` for the same five, then `npx jest -t "spec 140"`; record the output in `.koba/evidence/140/ac3.txt`; it must show 6 tests failed (all of them). Then put the copies back with `command cp -f .bak/s140/<f>.orig src/<f>` for the five; `git diff "$B" -- src \| git patch-id --stable` must print the id of AC-1 again; record that line in `ac3.txt` too. Then remove the copies with `command rm .bak/s140/*.orig && rmdir .bak/s140 .bak`; `git status --short -- . ':!.koba'` must print nothing (after the evidence is committed); `.bak/` is never committed |
| AC-4 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` prints only the files in Scope, `specs/140-practice-scrolls.md`, `work-items/140-practice-scrolls.md`, `work-items/140-practice-scrolls.patch`, and files under `.koba/evidence/140/` |
| AC-5 | The checks pass, and no test is changed or removed | `.koba/verify.sh` passes, and its `Tests:` line counts 6 tests more than the same run on `origin/main` (841 against 835 on main f202cce with spec 139 when this spec was written: 6 added, none changed, removed or renamed) |

(A prototype was made on main f202cce with the patch of spec 139: lint, the type check and `npx jest` pass, 841 tests against 835; with the five source files put back, all 6 "(spec 140)" tests fail. It was built in Release and looked at on the simulator (iPhone 14, 390 x 844) at large and accessibility-extra-extra-extra-large: at large, practice before and after 答えを見る and 3秒で言える？ are centred with nothing to scroll; at the largest size, on practice before and after 答えを見る, 今日 0 / 7 and やめる stay at the top and 答えを見る or the marks at the bottom, the card scrolls between them (with the scroll bar while scrolling), and やめる closes practice; 3秒で言える？ keeps 残り and やめる at the top and the marks at the bottom, and やめる closes it. The pattern card, 続きを言う and 場面で言う were not looked at on the simulator.)

## Decisions for a human

- **A scroll view, not a cap on the sentence.** The issue gave two ways. A larger cap on the sentence and the answer (for example 2.0) would keep practice on one screen at most sizes, but it takes back part of what the largest sizes are for, and a long sentence at 2.0 can still be taller than the screen, so やめる could still be lost. The scroll view keeps the sentence at the size the person chose and keeps やめる and the buttons on the screen at every size (assistant's choice). The cap can still be added later on top of this.
- **The look at the standard sizes.** The content of the scroll view grows to the whole room and is centred, so what fits is drawn where it was; the scroll view does not bounce when it fits. jest lays nothing out: the tests check where the scroll view is and what is inside and outside it; whether nothing moves at the standard size is seen only on a device (the human check (1)).
- **3秒で言える？, 続きを言う and 場面で言う are in the same change.** They have the same column (a row with 残り and やめる, a middle of `{ flex: 1, justifyContent: 'center' }`, the marks at the bottom), and their card holds a text of 30 to 36 pt with no cap, so the same break is expected at the largest size (by the structure; 3秒で言える？ was looked at on the simulator and showed it, see the note above; 続きを言う and 場面で言う were not). One shared component keeps the four screens alike (assistant's choice). The owner may take them out into a spec of their own; the change then keeps `src/ui.tsx` and `src/Practice.tsx` with their tests.
- **Left as it is, for the owner to decide:**
  - **The pill 残り of the three other screens** has no cap (spec 139 left these screens to a later spec); at the largest size it is drawn large next to やめる. It no longer hides やめる, which is now always in the row at the top.
  - **The end of the three other screens** (the leaf, おつかれさま and the score, centred) does not scroll. At the largest size they may cover or push off やめる at the top as on practice (not looked at), but ホームへ at the bottom stays and closes the screen too, so the screen can always be left.
  - **Seen at the largest size, not changed here:** the answer (36 pt, not capped) breaks inside a word (Ideal / ly,), as the first words of home did before spec 139; 言えなかった (capped at 1.4 by spec 139) wraps into two lines in its half of the row of marks, inside the pill.
  - **The scroll bar** shows only while scrolling, as everywhere in the app; nothing tells that the card goes on below (spec 136 left the same point open for home: `flashScrollIndicators` or a fade at the bottom).
