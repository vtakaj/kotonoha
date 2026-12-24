---
id: 134
title: Accessibility — 3秒で言える？ is named by its words, the figures of home and the calendar are read with their units, and the scene chips and the filters of フレーズ集 can be pressed over 44
status: done                  # draft / approved / done (only a human can set approved)
work_item: work-items/134-a11y-names-targets.md
irreversible: []
issues: [509, 510, 511]
human_check: [on a real iPhone with VoiceOver on (or, for (1) and (2), with Accessibility Inspector on the simulator), the owner (1) moves over home and hears 「3秒で言える？」 on the tile that shows it, 「この7日間、勉強時間 N分」 and 「この7日間、口に出したフレーズ Nフレーズ」 each as one stop, (2) opens the calendar and hears 「今日 N回練習」 and 「続けて N日」 each as one stop, (3) on a real iPhone with Voice Control on says 「3秒で言える？をタップ」 and the challenge opens; with VoiceOver off, on the simulator or the iPhone, (4) taps just above and just below a scene chip of 場面からえらぶ (within 3 pt) and the scene opens, and taps just above and just below a filter of フレーズ集 (within 2 pt) and the filter changes; (5) the chips, the filters and what is around them sit where they were before (the operator attaches screenshots of home and フレーズ集 before and after the change in a comment on the pull request)]
---

## Purpose

The UI/UX review of 2026-12-23 found three accessibility points, all of low or middle weight:

- #509: places to press under 44 pt (Apple's Human Interface Guidelines): 場面で言う, the scene chips on home, and the filters of フレーズ集 (すべて, ビジネス, 会議, 日常).
- #510: the tile that shows 「3秒で言える？」 has the accessibility label 「3秒チャレンジ」, so Voice Control does not press it by the words on the screen and VoiceOver reads a name that is not there.
- #511: the numbers of home (この7日間) and of the calendar (今日, 続けて) are read apart from their units, so VoiceOver stops on 「1」 alone.

This spec fixes the three without changing how anything looks.

Refs #509, #510, #511.

## Before this spec

Nothing. The patch is made on main fb68b66 (specs 123 to 132 merged).

## Scope

- In scope: `src/App.tsx`, `src/PhraseSets.tsx`, `src/App.test.tsx`
- Out of scope: every other file. `src/Practice.tsx` (being changed by spec 133 at the same time), `src/ui.tsx`, the screens of practice, 3秒で言える？ itself, 続きを言う and 場面で言う, the tag chips of the sheet that makes a set (`src/PhraseSets.tsx`, not filters), the day cells of the calendar (already 44 high with a label), `e2e/`, `docs/requirements*.md`. No new dependency

## The change

The change is exactly what `work-items/134-a11y-names-targets.patch` makes: apply it with `git apply work-items/134-a11y-names-targets.patch` and change nothing else. Do not run `npm ci` or `npm install`. If the patch does not apply, stop and write a record instead of changing it. In words:

1. **#510, `src/App.tsx`**: the tile `challenge-entry` has the accessibility label 「3秒で言える？」 (was 「3秒チャレンジ」), the words it shows, as the other tiles 場面で言う and 続きを言う already do. The name of the mode, 3秒チャレンジ, is not on the screen and stays out of `src/` code.
2. **#511, `src/App.tsx`**: each figure is one accessible element (`accessible`) whose label reads as one phrase, in the words of the issue:
   - home, この7日間: `week-phrases` reads 「この7日間、口に出したフレーズ Nフレーズ」; `week-time` reads 「この7日間、勉強時間 」 and the time as shown (for example 「0分」)
   - calendar: `dash-today` reads 「今日 N回練習」, `dash-streak` reads 「続けて N日」

   What is shown does not change.
3. **#509, home**: 場面で言う has been a tile of `minHeight: 84` since spec 130, so it is over 44 already; no change, a test keeps every tile at 44 or more. A scene chip is 38 high with a hit slop of 3 above and below (`CHIP_SLOP`), 44 on paper; but a hit slop never reaches past the view that holds it, and the chips sit in a horizontal `ScrollView` exactly as high as they are, which cuts the slop. The content of that scroll view (`home-scene-chips`) gets `paddingVertical: CHIP_SLOP.top`, and the scroll view `marginVertical: -CHIP_SLOP.top`, so the chips stay where they were and the slop is inside the scroll view.
4. **#509, `src/PhraseSets.tsx`**: a filter (`Chip`) stays 40 high and gets a hit slop of 2 above and below (`FILTER_SLOP`), 44 in all; its row (`tag-filters`, new style `filters`) gets `paddingVertical: 2` and `marginVertical: -2` for the same reason as 3. The style `chips`, used by the sheet that makes a set, is unchanged.
5. **Tests**: see the lists below.

New tests (5), in `src/App.test.tsx`, in the new group "names and places to press (spec 134)":

- "3秒で言える？ is read and pressed by the words it shows; the tiles name what they show (spec 134)" (#510)
- "on home, each figure of この7日間 is one element read with its unit (spec 134)" (#511)
- "on the calendar, 今日 and 続けて are each one element read with the number and its unit (spec 134)" (#511)
- "on home, the tiles are at least 44 high, and each scene chip is pressed over 44 inside a row as high as its slop (spec 134)" (#509)
- "on フレーズ集, each filter is pressed over 44 inside a row as high as its slop, and looks as before (spec 134)" (#509)

Changed existing tests (1; no test is renamed or removed):

| File | Test | What changes | Issue |
|---|---|---|---|
| `src/App.test.tsx` | "home has the 3-second challenge" | finds the tile by the name 「3秒で言える？」 (was 「3秒チャレンジ」) | #510 |

The tests that read the texts of `dash-today`, `dash-streak` and the scene chips (for example "the dashboard leaves out sets that are off", "home has the scenes", "on home, the small things that can be tapped have a 2-point border and no edge below: the chips") are unchanged and still pass: the texts, the heights (38, 40) and the slop of the chips stay as they were.

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/134-a11y-names-targets.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src \| git patch-id --stable` prints the same id as `git patch-id --stable < work-items/134-a11y-names-targets.patch` (`27e81d2cef4b959d707f04753c2f395fbfc75a40` when this spec was written) |
| AC-2 | The new tests pass | `npx jest -t "spec 134"` exits 0 with 5 tests passed; record its `Tests:` line in `.koba/evidence/134/ac2.txt` |
| AC-3 | The changed test passes | `npx jest src/App.test.tsx -t "home has the 3-second challenge"` exits 0 with 1 test passed; record its `Tests:` line in `.koba/evidence/134/ac3.txt` |
| AC-4 | The new tests fail without the change | Save copies with `mkdir -p .bak/s134`, `command cp -f src/App.tsx .bak/s134/App.tsx.orig` and `command cp -f src/PhraseSets.tsx .bak/s134/PhraseSets.tsx.orig`, set `B="$(git merge-base origin/main HEAD)"` and run `git show "$B":src/App.tsx > src/App.tsx` and `git show "$B":src/PhraseSets.tsx > src/PhraseSets.tsx`, then `npx jest -t "spec 134"`; record the output in `.koba/evidence/134/ac4.txt`; it must show 5 tests failed (all of them). Then put the copies back with `command cp -f .bak/s134/App.tsx.orig src/App.tsx` and `command cp -f .bak/s134/PhraseSets.tsx.orig src/PhraseSets.tsx`; `git diff "$B" -- src \| git patch-id --stable` must print the id of AC-1 again; record that line in `ac4.txt` too. `.bak/` is not committed |
| AC-5 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` prints only the files in Scope, `specs/134-a11y-names-targets.md`, `work-items/134-a11y-names-targets.md`, `work-items/134-a11y-names-targets.patch`, and files under `.koba/evidence/134/` |
| AC-6 | The checks pass, and no test is removed | `.koba/verify.sh` passes, and its `Tests:` line counts 5 tests more than the same run on `origin/main` (822 against 817 on main fb68b66 when this spec was written: 5 added, 1 changed, none removed or renamed) |

(A prototype was made on main fb68b66: lint, the type check and `npx jest` pass, 822 tests against 817; with `src/App.tsx` and `src/PhraseSets.tsx` put back to main, all 5 "(spec 134)" tests fail, and "home has the 3-second challenge" fails too. The screen was not looked at on a simulator.)

## Decisions for a human

- **The slop, not a bigger chip** (#509). The issue asks for the place to press to grow without changing how things look; the chips and the filters keep their heights (38, 40) and get a slop that reaches 44. The other way is `minHeight: 44`, which needs no slop and is sure on every platform, but makes the chips and the filters taller.
- **Why the rows get padding.** The issue measured the chips at about 41 with their slop although 38 + 3 + 3 is 44. React Native's documentation of `hitSlop` says the touch area never extends past the parent view's bounds; the chips sit in a horizontal scroll view as high as they are, and the filters in a row as high as they are, so the slop was cut. That this is the reason for the issue's figure is not checked on a device (unconfirmed); the human check (4) is where it shows. The padding is taken back by a negative margin, so nothing moves; the scroll view of the chips reaches 3 pt below its row, inside the gap of 8 to この7日間.
- **場面で言う needs no change.** The review was made before spec 130, when 場面で言う was a small link (about 24 high, `SAY_SLOP`); spec 130 made it a tile of 84. The issue's point about the slop of 場面で言う and of the chips overlapping no longer applies. A test keeps the tiles at 44 or more.
- **The words read** (#511). 「この7日間、口に出したフレーズ Nフレーズ」, 「今日 N回練習」 and 「続けて N日」 are the issue's own. The issue named no words for the time of この7日間 (it said 「0分」 is already one element); this spec groups it the same way, 「この7日間、勉強時間 0分」, so that both figures of the panel read alike (assistant's choice). The title 「この7日間」 is still read on its own too.
- **3秒チャレンジ leaves the code.** It was the only place in `src/` (apart from tests) with that word. Spec 120's AC-3, done, greps `src` for it as a feature named in the store listing; a re-run of that check would now print nothing for 3秒チャレンジ. The store listing (`docs/store-listing.ja.md`) is not changed.
- **型をえらぶ keeps its label 「すべての型を練習する」** (spec 130). It has the same mismatch #510 describes (the review was made before spec 130, so the issue does not name it). Left as it is to keep to the issues; if the owner wants it, its label would become 「型をえらぶ」 and the existing test that checks it by 「すべての型を練習する」 ("the 型の練習 chip comes first in the scenes, and starts pattern practice") would change.
