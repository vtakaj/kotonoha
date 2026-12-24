---
id: 127
title: One corner for boxes (RADIUS 16) and fully round pills (PILL); the bar icon of 3秒で言える？ loses its line, since only what is pressed has one
status: done                    # draft / approved / done (only a human can set approved)
work_item: work-items/127-radius-and-lines.md
irreversible: []
issues: []
human_check: [on the simulator, the owner looks at home, the calendar, practice, the 3-second challenge, 場面で言う, 続きを言う, the phrase sets (with the sheet and the dialog) and the settings, and checks that every card, panel, cell, field and dialog has the same corner of 16, that buttons, chips, tags, tracks and switches are fully round, that the bar at the left of 3秒で言える？ has no black line, and that nothing else looks changed (colours, the 2-point border of what is pressed, the system typeface of R-18); the calendar's key keeps its small corner (the operator attaches screenshots of these screens in a comment on the pull request)]
---

## Purpose

Decision 011 (ladder), item 8, its first half: 「四角の角は16ptにそろえ、ピルは完全な丸にする。実線は押せるものだけに付ける。」 The corners of the app were 8 to 36 points, each screen its own; this spec gives every box one radius and every round-ended thing a full half circle, as the owner's mock `design/redesign2/ladder/` (commit 8db885d) has it. The cards of home (the example, the stairs, the tiles) are a later spec.

## Scope

- In scope: `src/theme.ts`, `src/App.tsx`, `src/Practice.tsx`, `src/Challenge.tsx`, `src/SceneSay.tsx`, `src/ContinueIt.tsx`, `src/About.tsx`, `src/PhraseSets.tsx`, `src/SetContents.tsx`, `src/Settings.tsx`, `src/ui.tsx`, `src/lookHelpers.testutil.ts`, `src/App.test.tsx`, `src/Practice.test.tsx`, `src/SceneSay.test.tsx`, `src/ContinueIt.test.tsx`, `src/ui.test.tsx`, `src/radiusAndLines.test.ts` (new)
- Out of scope: every other file; the colours, the border width of what is pressed (TAPPABLE), the widths of the calendar's cells (1.5 and 3), the layout, and the cards of home

## The change

The change is exactly what `work-items/127-radius-and-lines.patch` makes: apply it with `git apply work-items/127-radius-and-lines.patch` and change nothing else. Do not run `npm ci` or `npm install`. If the patch does not apply, stop and write a record instead of changing it. In words:

1. **`src/theme.ts`**: `RADIUS = 16` and `PILL = 999` (React Native cuts a radius to half the shorter side, so PILL is a half circle at any height).
2. **Boxes take RADIUS** (22 corners in 21 styles): the cards of practice, the challenge, 場面で言う and 続きを言う (36), their example panels (24), the cards of home's entries (`CARD`, 24) and 今日のひとこと目's bubble (24), the panels and the last-said row of home and the calendar (18), the calendar's cells (8), the phrase cards (28), the fields of adding, editing and pasting phrases (16), the cards of the phrase sets and a set's contents (28), the sheet's top corners and the dialog (32), the settings' panels (24), the items of このアプリについて (16).
3. **What has round ends or is round takes PILL** (30 styles): the button of `ui.tsx` (28), the top pills of the practices (20), the progress tracks (12), the chip of the pattern card (18), the marks of the end screen (12), the tab's pill (15), the small things of home (`SMALL`: 場面で言う and the scene chips, 18), the bar and the pill of the two entries (7), the ▶ marks (18, 30), the chosen day's badge (13), the disc and the dots of 場面で言う, the chips and tags of the phrase sets (20, 10), the sheet's name field (24, 48 high), the switches' tracks and knobs (14, 10), the choices, steppers and rows of the settings and このアプリについて (24, 48 high).
4. **Lines**: the bar at the left of 3秒で言える？ (`challenge-entry-bar`) loses its 2-point line: it is a picture inside what is pressed, as the icon circles of the mock's tiles. Nothing else changes: every other solid line is on something pressed (TAPPABLE, the calendar's cells, the switches), on a field, on the calendar's key (a sample of a cell), or is the coloured ring of 場面で言う.
5. **The one exception** is the calendar's key (`month-key-swatch`, 12 points, radius 3): RADIUS would turn it round.
6. **`src/lookHelpers.testutil.ts`**: the rule "a card or panel not tapped itself is white, flat or on the ground" took a radius of 14 or more as the mark of a card or panel; a fully round thing (PILL: a tag, a badge) is not one, so the rule leaves PILL out. What it says of boxes is unchanged.
7. **Tests**: see the lists below.

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/127-radius-and-lines.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src \| git patch-id --stable` prints the same id as `git patch-id --stable < work-items/127-radius-and-lines.patch` |
| AC-2 | RADIUS is 16, PILL is fully round, and every corner in the source is one of them, the calendar's key aside | `npx jest src/radiusAndLines.test.ts -t "spec 127"` exits 0 with 2 tests passed; record its `Tests:` line in `.koba/evidence/127/ac2.txt` |
| AC-3 | The entry of 3秒で言える？ is a box of RADIUS with the border; its bar is round with no line; its ▶ is round with the border | `npx jest src/App.test.tsx -t "spec 127"` exits 0 with 1 test passed; record its `Tests:` line in `.koba/evidence/127/ac3.txt` |
| AC-4 | Every kind of button is fully round and keeps the 2-point border | `npx jest src/ui.test.tsx -t "spec 127"` exits 0 with 1 test passed |
| AC-5 | The new tests fail without the change | Save copies of the eleven source files in Scope (`src/theme.ts`, `src/App.tsx`, `src/Practice.tsx`, `src/Challenge.tsx`, `src/SceneSay.tsx`, `src/ContinueIt.tsx`, `src/About.tsx`, `src/PhraseSets.tsx`, `src/SetContents.tsx`, `src/Settings.tsx`, `src/ui.tsx`) with `command cp -f` into `$TMPDIR`, set `B="$(git merge-base origin/main HEAD)"` and put each back to `git show "$B":<file>`, then `npx jest -t "spec 127"` (the four tests whose names end in "(spec 127)"); record the output in `.koba/evidence/127/ac5.txt`; it must show 4 tests failed and none passed. Then put the copies back with `command cp -f` from `$TMPDIR`; `git diff "$(git merge-base origin/main HEAD)" -- src \| git patch-id --stable` must print the id of AC-1 again |
| AC-6 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` prints only the files in Scope, `specs/127-radius-and-lines.md`, `work-items/127-radius-and-lines.md`, `work-items/127-radius-and-lines.patch`, and files under `.koba/evidence/127/` |
| AC-7 | The checks pass, and no test is removed | `.koba/verify.sh` passes, and its `Tests:` line counts 4 tests more than the same run on `origin/main` (776 on main with specs 123 to 125 done when this draft was written: 4 added, none removed) |

New tests (4):

- `src/radiusAndLines.test.ts` (new): "RADIUS is 16 and PILL is fully round (spec 127)"; "every corner in the source is RADIUS or PILL, the key of the calendar aside (spec 127)" (it reads the source files of `src/`, no tests, and lists every `border…Radius:`).
- `src/App.test.tsx`: "the entry is a box of RADIUS with the border; its bar is round with no line, its ▶ round with the border (spec 127)".
- `src/ui.test.tsx`: "every kind of button is fully round and keeps the 2-point border (spec 127)".

Changed in place, same name: the assertions of an exact corner now say `RADIUS` or `PILL` in place of the old number (43 lines in `src/App.test.tsx`, 2 in `src/SceneSay.test.tsx`, 1 each in `src/ContinueIt.test.tsx` and `src/Practice.test.tsx`); the four that said "at least 24" or "at least 18" of a card now say `RADIUS`. No other assertion is dropped.

(A prototype was made on main 0cf1fe2 with the patches of specs 123, 124 and 125 applied: lint, the type check and `npx jest` pass, 780 tests against 776; without the change, the 4 "(spec 127)" tests fail.)

**Specs 123, 124 and 125 must be done first.** The patch is made on top of their changes (they touch the same style lines of `src/Practice.tsx`); on main without them it does not apply.

## Decisions for a human

- **The calendar's key keeps radius 3.** At 12 points, RADIUS would make it a circle unlike the cells it stands for; the mock made it 5 at 14 points. Should it follow the cells some other way (4, or a larger swatch)?
- **The ▶ marks inside the entries keep their border** (`today-play`, `challenge-entry-mark`): they are not pressed themselves (the whole card is), but they read as the button of the card, and spec 093 checks them as pressed. The mock removed the line from the icon circles of its tiles only. Keep, or remove as well?
- **The sheet's name field is a pill** (it was 24 at 48 high), while the fields of adding, editing and pasting phrases stay boxes (RADIUS; they were 16, and the paste field is several lines high).
- **The widths of lines stay as they are.** The mock also made the calendar's cells 2 points (from 1.5) and today's cell 2 in the accent colour (from 3); decision 011 does not say so, so this spec leaves them.
- **The rule of spec 093's helper changes**: a fully round thing with a colour (a tag, a badge) is no longer taken for a card. Before, the 12- and 13-point tags and badge were left out by their small radius; now they are left out by PILL.
