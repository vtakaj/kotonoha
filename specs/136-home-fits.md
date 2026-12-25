---
id: 136
title: Home fits on one screen — no stairs on the card of 今日のひとこと目, この7日間 whole at the standard text size, and the discs of the four tiles in one line
status: done                  # draft / approved / done (only a human can set approved)
work_item: work-items/136-home-fits.md
irreversible: []
issues: [560, 561, 562]
human_check: [on the iOS simulator (an iPhone of 6.1", 390 x 844, for example iPhone 14, the size of the issues), with the chunk set on, the owner (1) at the standard text size opens home and sees no stairs at the top right of the card of 今日のひとこと目 (the title and the date alone on their line), and sees home from the header to この7日間 whole above the tab bar, with no panel cut at the bottom, also after saying a phrase so that the row 「今日言えた」 shows; (2) sees the discs of the four tiles 型をえらぶ, 場面で言う, 続きを言う and 3秒で言える？ in one line at the top of their tiles, each name on one line under its disc; (3) sets a larger text size (Settings > Accessibility > Display & Text Size > Larger Text, two or three steps up, the app reopened), opens home again and sees the four discs still in one line; home may then be longer than the screen: the owner scrolls and says whether the way この7日間 is cut at the bottom is acceptable (see Decisions for a human); (4) with no chunk on, 練習する stays at the bottom of home above the tab bar; the operator attaches screenshots of home at both text sizes in a comment on the pull request]
---

## Purpose

The owner found three points on home on a real iPhone on 2026-12-24:

- #560 (the owner's decision): the stairs at the top right of the card of 今日のひとこと目 look like progress but never change, and what they would show is hard to define. They go, in line with "do not show what cannot be understood". This reverses the point of spec 130 that the stairs keep their black outline and show no progress of today.
- #561: the panel この7日間 is cut in half at the bottom of the screen; it can be scrolled to, but it looks broken.
- #562: the icons of the four tiles do not sit at one height when one name takes more lines than the others.

This spec takes the stairs away, makes home fit on one screen of an iPhone 6.1" at the standard text size, and pins the disc of each tile to its top.

Refs #560, #561, #562.

## Before this spec

**Spec 135 must be done (merged into main) first.** The patch is made on main 3734ca1 (specs 133 and 134 merged, spec 135 approved) with the patch of spec 135 applied, as main will be once spec 135 is merged: the tile of `src/App.tsx` it changes holds the name of spec 135 (one line, smaller to fit), and the new tests of `src/App.test.tsx` are added after the tests of spec 135. On a main without spec 135 the patch does not apply.

## Scope

- In scope: `src/App.tsx`, `src/App.test.tsx`
- Out of scope: every other file. The words of the tiles and of the card, the sizes of the text (the first words 36 / 42, the meaning, the example, この7日間), 練習する (56 high), the row 「今日言えた」 (spec 060), the chips of 場面からえらぶ, この7日間 itself, the header and its `paddingTop` of 80, the tab bar, the calendar and the other screens, `src/Icon.tsx`, the data of the chunk set (`src/phraseSets/`, also `CHUNK_SWAPS`, changed at the same time by spec 137), `e2e/`, `docs/` (also `docs/requirements*.md`). No new dependency (`react-native-svg` stays, used by `src/Icon.tsx` and `src/Leaf.tsx`)

## The change

The change is exactly what `work-items/136-home-fits.patch` makes: apply it with `git apply work-items/136-home-fits.patch` and change nothing else. Do not run `npm ci` or `npm install`. If the patch does not apply, stop and write a record instead of changing it. In words:

1. **#560, `src/App.tsx`**: the stairs (`Stairs`, `STAIR_COLOURS`, the SVG `today-stairs`) are taken away, with the import of `react-native-svg` in this file. The title and the date of the card stay in their row, alone; nothing takes the place of the stairs.
2. **#561, `src/App.tsx`**, the height of home at the standard text size:
   - the row under home (`home-bottom`) has no height of its own when the card of 今日のひとこと目 is shown (new style `bottomEmpty`, `minHeight: 0`): 練習する is then on the card and the row is empty, but it kept 56 points. With no card (no chunk on) it keeps its 56 points for 練習する, as before;
   - the card of 今日のひとこと目 has `padding: 16` and `gap: 10` (were 20 and 12);
   - a tile is 76 high (`minHeight`, was 84): a disc of 36, a gap of 6, a name of 16 and a padding of 8 above and below make 74.
3. **#562, `src/App.tsx`**: a tile stacks its disc and its name from the top (`justifyContent: 'flex-start'`, was `'center'`). The four tiles of a row are as high as the highest, so the four discs are at the same height whatever the height of a name (one line since spec 135, but a name may still be higher at another text size or on Android).
4. **Tests**: see the lists below.

New tests (3), in `src/App.test.tsx`, in the new group "home fits on one screen (spec 136)":

- "the card of 今日のひとこと目 has no stairs: its title and date stand alone, with no picture and no names of the steps (spec 136)" (#560)
- "with 今日のひとこと目, the empty row under home takes no height, and the card and the tiles are lower, so home fits on one screen (spec 136)" (#561)
- "the disc of every tile sits at the top, with the name under it, whatever the lines of the name (spec 136)" (#562)

Changed existing tests (3; same names), all in `src/App.test.tsx`:

| Test | What changes | Issue |
|---|---|---|
| "home takes the sizes of the mock, so it fits on one screen of a 375 x 812 iPhone" | the card is `padding: 16, gap: 10` (was 20, 12), the tile `minHeight: 76` (was 84), and the line that read the width of the stairs (104) is gone | #560, #561 |
| "the 型の練習 chip comes first in the scenes, and starts pattern practice" | the tile is `minHeight: 76` (was 84) | #561 |
| "the look of the button: the look of 復習する on the heading line, a place to press of 44, and one flat look" | the tile is `minHeight: 76` (was 84) | #561 |

Removed existing tests (1):

| Test | Why | Issue |
|---|---|---|
| "the card has stairs of five steps beside its title, a picture with no names that nothing reads (spec 130)" | the stairs are gone; the new test of #560 checks that there are none, and keeps its check that no names of the steps are on the card (#462) and the order of the card | #560 |

No test is renamed. The tests that check the row `home-bottom` with no phrase on (56 high: "練習する is full width, with no book beside it") and its place right after the dashboard are unchanged and still pass.

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/136-home-fits.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src \| git patch-id --stable` prints the same id as `git patch-id --stable < work-items/136-home-fits.patch` (`40f1fc89d7adde681a23285a8d4a88418180143a` when this spec was written) |
| AC-2 | The new tests pass: no stairs, home lower, the discs at the top | `npx jest src/App.test.tsx -t "spec 136"` exits 0 with 3 tests passed; record its `Tests:` line in `.koba/evidence/136/ac2.txt` |
| AC-3 | The changed tests pass | `npx jest src/App.test.tsx -t "home takes the sizes of the mock\|the 型の練習 chip comes first in the scenes\|the look of the button: the look of 復習する"` exits 0 with 3 tests passed; record its `Tests:` line in `.koba/evidence/136/ac3.txt` |
| AC-4 | The new tests fail without the change | `mkdir -p .bak/s136` and `command cp -f src/App.tsx .bak/s136/App.tsx.orig`, set `B="$(git merge-base origin/main HEAD)"` and run `git show "$B":src/App.tsx > src/App.tsx`, then `npx jest src/App.test.tsx -t "spec 136"`; record the output in `.koba/evidence/136/ac4.txt`; it must show 3 tests failed (all of them). Then put the copy back with `command cp -f .bak/s136/App.tsx.orig src/App.tsx`; `git diff "$B" -- src \| git patch-id --stable` must print the id of AC-1 again; record that line in `ac4.txt` too. Then remove the copy with `command rm .bak/s136/*.orig && rmdir .bak/s136 .bak`; `git status --short` must print nothing (after the evidence is committed); `.bak/` is never committed |
| AC-5 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` prints only the files in Scope, `specs/136-home-fits.md`, `work-items/136-home-fits.md`, `work-items/136-home-fits.patch`, and files under `.koba/evidence/136/` |
| AC-6 | The checks pass, and only the listed test is removed | `.koba/verify.sh` passes, and its `Tests:` line counts 2 tests more than the same run on `origin/main` (824 against 822 on main 3734ca1 with spec 135 when this spec was written: 3 added, 3 changed, 1 removed, none renamed) |

(A prototype was made on main 3734ca1 with the patch of spec 135 applied: lint, the type check and `npx jest` pass, 824 tests against 822; with `src/App.tsx` put back, all 3 "(spec 136)" tests fail. On the simulator (iPhone 14, Release build), home fits at the standard text size and at extra-extra-large, with the four discs in one line; at extra-extra-extra-large この7日間 is cut, see Decisions for a human.)

## Decisions for a human

- **What jest can and cannot show.** jest lays nothing out, so it cannot say whether home fits on a screen. The tests check the sizes this spec changes and the row with no height; whether この7日間 is whole is seen only on a device: the human check (1).
- **How the height was found** (#561). On an iPhone 6.1" (844 pt high) the root has a fixed `paddingTop` of 80, the header about 30, the tab bar about 71, and three gaps of 8, which leave about 583 pt for home and the row under it. Before this spec the empty row under home took 56 of them, and by the layout (not measured) home was about 30 pt (no row 「今日言えた」, an example on one line) to 90 pt too high, which matches the panel cut in half that the owner saw. The row with no height (56), the stairs gone (about 10: the head of the card is then as high as its title and date), the card (8 + 10) and the tiles (8) give about 92 pt. On the simulator (iPhone 14, 390 x 844, the standard text size, the prototype built in Release, a fresh install), この7日間 ends at about 684 pt and the tab bar starts at about 774 pt: about 90 pt are left, enough for the row 「今日言えた」 (about 46 with its gap) and an example on two lines (about 21). Home with the row 「今日言えた」 was not looked at on the simulator.
- **Which sizes to make smaller.** The sizes of the text, 練習する (56) and the place to press (44) stay; only the padding, the gaps, the empty row and the tiles change. The other ways were to take away the row 「今日言えた」 (spec 060, its own decision) or to put この7日間 on one line as the mock does (spec 130 kept it as it was); they are left to the owner if home still does not fit.
- **Larger text sizes** (#561, a point to decide). On the simulator (iPhone 14) home still fits at Larger Text three steps up (extra-extra-large) with about 25 pt to spare, and the discs of the tiles stay in one line. At the largest step before the accessibility sizes (extra-extra-extra-large) この7日間 is cut through its numbers by the tab bar, the same half cut as #561; at the accessibility sizes (accessibility-large) the cut is at 練習する, and the header and the tab bar also overflow. Home scrolls in all of them. This spec does not change that. Ways to make the cut look intended, for the owner to choose in a later spec: (a) flash the scroll bar when home opens and is longer than the screen (`flashScrollIndicators`), (b) a soft fade at the bottom of home, (c) at large sizes, put the tiles in two rows or hide the example, as the mock does at AX5 (spec 130 left the largest size to a later spec). The human check (3) asks the owner to look at it.
- **The disc at the top, not a fixed height for the name** (#562). Since spec 135 the names are one line, so at the standard size the four tiles already look alike; pinning the disc to the top keeps them in one line also when a name is higher (a larger text size, Android). A fixed height for the name would do the same but cuts a name that grows with the text size. The names stay centred under their discs.
- **The stairs go with nothing in their place** (#560, the owner's decision). The title and the date take the width of the card; no progress of today is shown on home.
