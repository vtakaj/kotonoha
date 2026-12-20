---
id: 089
title: What can be tapped is raised and what is only shown is flat, on home and the calendar, and 3秒で言える？ ends with ▶
status: done                 # draft / approved / done (only a human can set approved)
work_item: work-items/089-raised-and-flat.md
irreversible: []
issues: [340, 369, 371]
human_check: [the owner checks on a 375 x 812 iPhone that home fits on one screen down to the bar of the leaves panel with nothing cut or wrapped (the criteria and the last-said row on one line each), that the raised cards and chips read as things to press and the flat panels as things to read (the flat grey is seen against the ground), that the ▶ of 3秒で言える？ and of 復習する read well, and that the chips and 復習する are easy to press]
---

## Purpose

On home it is not clear what can be pressed (#340): the panels that only show numbers look like the cards that start practice, and the marks differ. The owner decided on #344 to follow the rule of `design/home-nav.html` (section 「押せるものと表示だけのもののルール」, CSS `.t-card`, `.t-small`, `.flat`, `.mark`): what can be tapped is raised, what is only shown is flat, and the tab bar and the gear are the exceptions; and (#10) 3秒で言える？ ends with ▶. Home also takes the mock's smaller sizes, so that it fits on one screen again: since spec 088, the leaves panel is below the screen on a 375 x 812 iPhone. Two follow-ups of 087 and 088 (#369, #371) are folded in.

This spec applies after the implementation of spec 088 (PR #370) is merged: it changes the home and the calendar that specs 085 to 088 leave.

## Scope

- In scope: `src/App.tsx`; `src/App.test.tsx`; `src/theme.ts`; `src/theme.test.ts`
- Out of scope: `src/ui.tsx` (the buttons already have the raised look), `src/LeafRules.tsx` (the ？ already has the small raised look, spec 087), `src/Leaf.tsx`, `src/Icon.tsx`, `src/practiceSelection.ts`, `src/dashboard.ts` and every other file under `src/`; the storage; `docs/`; `design/` (the palette of `design/kit.css` is not updated); `e2e/`. Not in this spec: the screens other than home and the calendar (the phrase sets, the settings, practice, the 3-second challenge), the tab bar and the gear, the day cells and the month arrows of the calendar (086), the ？ sheet (087) beyond the tests of #369

## The changes

1. **A palette colour for what is only shown.** `src/theme.ts` gets `flat: '#E6E9F0'`, the colour of the mock's `.flat`, a little darker than `ground` (`#F3F5F9`). No colour of the palette is close enough: `leafPale` (`#E4E2F7`) is lavender and is the colour of まだ, and `leafOff` (`#D6D6E0`) is the colour of a set turned off.
2. **Raised** (a 3-point edge and a 6-point bottom edge in `line`, radius 24, as the buttons of `src/ui.tsx`):
   - 今日のひとこと目 (`today-card`, `sticker1`). Its ▶ (`today-play`, new testID) becomes 60 x 60, radius 30, the accent with the edge of a primary button, icon 28 (it was 56 and 24).
   - 3秒で言える？ (`challenge-entry`, `sticker4`). Decision #10: the ＞ at the end becomes a mark (`challenge-entry-mark`): a circle of 36 with a 2-point edge in `line` on `card`, holding ▶ of 16 in `text`.
3. **Small raised** (a 2-point edge and a 4-point bottom edge in `line`, radius 18):
   - The scene chips, 型の練習 first (`scene-patterns`, `scene-<id>`): 38 high, the name and the count on one line (gap 4, side padding 14). Each has a hit slop of 3 above and below, so the place to press stays 44.
   - 復習する (`almost-review`): on `card`, 24 high, padding 1 and 8, 3 below the criterion; its text is heavy 13 in `text` (it was 14 in `textSoft`) and its mark is ▶ of 12 in `text` (it was ＞ of 16 in `textSoft`): it starts practice. A hit slop of 10 above and below and 4 at the sides keeps the place to press at 44.
   - The ？ (`leaf-rules-mark`) already has this look and does not change.
4. **Flat** (`flat` or the sticker it has, radius 18, no edge of any side):
   - Home: the last-said row (`last-said`) and the leaves panel (`dash-leaves`). The bar of the panel (`dash-leaves-bar`) loses its edge too: 8 high, radius 4, 6 below the columns (it was 12, radius 6, a 2-point edge, 8).
   - The calendar: `dash-today` (`sticker1`), `dash-streak` (`sticker2`), `dash-month`, `day-said`, `dash-gain-row`, `dash-patterns`. Their paddings do not change. The day cells, the month arrows and the bar of the patterns stay as they are.
   - Inside the flat panels only 復習する and the ？ can be pressed (as before).
5. **The exceptions.** The tab bar and the gear do not change.
6. **Home fits on one screen.** Where the mock is smaller than home today, home takes the mock's size. Before → after:
   - The screen of home and the calendar (the root view, also the root of practice and the 3-second challenge, which have one child there): gap 16 → 8, as the mock's screens. The list of home: gap 10 → 8.
   - 今日のひとこと目: padding 12 → 8 and 12, gap 10 → 6; the leaf of the head 36 → 28, the gap of the head 8 → 6; the bubble padding 14 and 16 → 6 above, 8 below and 14, its gap 6 → 2; the phrase 32 → 28 with line height 32; the cheer line height 18; the ▶ as in change 2.
   - The last-said row: padding 10 and 16 → 6 and 14, gap 10 → 8, leaf 30 → 24; the label and the phrase on one line (gap 8, on the baseline): the label 13 with line height 17, the phrase 20 → 18 with line height 24, one line, cut at the end.
   - 3秒で言える？: padding 10 and 16 → 4, 14 on the left and 10 on the right; the title 18 → 17 with line height 22; the line under it 13 with line height 17.
   - 場面からえらぶ: gap 8 → 4, the heading 15 with line height 20; the chips as in change 3.
   - The leaves panel: padding 10 and 16 → 8 and 12; the columns gap 8 → 6; the leaves 22 → 18, the names 14 → 13 with line height 17 (gap 4 → 3); the counts 30 → 22 with line height 24; the criteria 11 with line height 14; 復習する and the bar as in changes 3 and 4.
7. **Follow-ups.** #371: the comment "// The footer (spec 085): three tabs…" goes back above `TabBar`, and `PracticeTarget` gets its own one-line comment; in the 088 test "the order line follows the selection of 練習する", `f-notdue` is said on 15 to 19 June (a run of 5 days, due again on 19 July) so its last attempt is earlier than that of `e-due` (21 June). #369: in the 087 test "the ？ opens the sheet 葉の色の決まり over home…", all three rule bodies are body 15 in `text`, and the text of every day tag is body 12 in `text`.

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | `palette.flat` is `#E6E9F0`; the palette has 20 roles | `src/App.test.tsx`, describe "what can be tapped is raised, what is only shown is flat": "a new palette colour for what is only shown, a little darker than the ground"; `src/theme.test.ts`: "the all-season palette" |
| AC-2 | `today-card` and `challenge-entry` have borderWidth 3, borderBottomWidth 6, both colours `line`, radius 24, on `sticker1` / `sticker4`; `today-play` is 60 x 60, radius 30, `accent`, edges 3 and 6 in `accentEdge`, an `icon-play` of width 28; the last child of `challenge-entry` is `challenge-entry-mark` (36, radius 18, edge 2 `line`, `card`) with an `icon-play` of width 16 in `text`, and there is no `icon-chevron` under `challenge-entry` | same describe: "on home, the entries are raised cards: 今日のひとこと目 with a big ▶ of 60, and 3秒で言える？ ending in a ▶ mark" |
| AC-3 | Every chip of `scene-row` (型の練習 first) has borderWidth 2, borderBottomWidth 4, `line`, radius 18, minHeight 38, hit slop 3 above and below; `almost-review` has the same edges on `card`, minHeight 24, hit slop 10, 10, 4, 4, its text heavy 13 `text`, an `icon-play` of width 12, and no `icon-chevron` under `almost-review`; `leaf-rules-mark` keeps edges 2 and 4 | same describe: "on home, the small things that can be tapped have a 2-point edge and a 4-point bottom edge: the chips, 復習する and ？" |
| AC-4 | `last-said` and `dash-leaves` are on `flat`, radius 18, with no border width or colour on any side; `last-said` holds no button; the buttons in `dash-leaves` are exactly `almost-review` and `leaf-rules-button`; `dash-leaves-bar` is 8 high, radius 4, 6 below, with no border | same describe: "on home, the last-said row and the leaves panel are flat, and only 復習する and ？ in them can be pressed" |
| AC-5 | On the calendar, `dash-today` (`sticker1`), `dash-streak` (`sticker2`), `dash-month`, `day-said`, `dash-gain-row`, `dash-patterns` (`flat`) are flat as in AC-4 and keep their paddings; today's cell keeps height 44, radius 8 and its 3-point accent frame | same describe: "the panels of the calendar are flat; the days stay as they were" |
| AC-6 | The gear has no border or fill; the tab bar keeps its 2-point top line on `card` and has no bottom edge | same describe: "the tab bar and the gear are the exceptions: neither raised nor flat" |
| AC-7 | The sizes of change 6: the root gap 8, the list gap 8, and each size of 今日のひとこと目, the last-said row, 3秒で言える？, 場面からえらぶ and the leaves panel; every text is themed | same describe: "home takes the sizes of the mock, so it fits on one screen of a 375 x 812 iPhone" |
| AC-8 | Nothing on home is removed: the gear, 今日のひとこと目, the last-said row, 3秒で言える？ (both lines), 場面からえらぶ, the leaves panel with 復習する, the two lines of 088, 練習する and the tab bar are there, in this order | same describe: "nothing on home is removed" |
| AC-9 | #371: in "the order line follows the selection of 練習する", `f-notdue` is said last on 19 June, before `e-due` (21 June), and still comes after it; `grep -B1 -n "^function TabBar" src/App.tsx` shows the comment "// The footer (spec 085): three tabs…" and `grep -B1 -n "^function PracticeTarget" src/App.tsx` does not | describe "what 練習する practises": "the order line follows the selection of 練習する"; the two greps |
| AC-10 | #369: the test of the ？ sheet checks body 15 `text` for all three rule bodies (the もうちょい body included) and body 12 `text` for the text of every day tag | describe "the leaf criteria and the rules sheet": "the ？ opens the sheet 葉の色の決まり over home, with the three rules, the order of 練習する and 閉じる" |
| AC-11 | Only the existing tests listed below change, and only in their look values (and, for AC-9 and AC-10, as described there); the new describe is added at the end | The verifier reads `git diff -U0 origin/main...HEAD -- src/App.test.tsx src/theme.test.ts` and checks that every changed hunk lies in a test named in the list below or in the new describe at the end |
| AC-12 | Nothing else changes | `git diff --name-only origin/main...HEAD` prints only the files in Scope, `specs/089-raised-and-flat.md`, `work-items/089-raised-and-flat.md`, and files under `.koba/evidence/089/` |
| AC-13 | The checks pass | `.koba/verify.sh` passes |

Existing tests that change (the look values of the changes above; nothing they check about behaviour changes):

- `src/theme.test.ts`: "the all-season palette" (`flat`, 20 roles)
- `src/App.test.tsx`: "the look of the dashboard" (the flat panels, the list gap, the leaves, the counts, the bar); "the look of today's card" (28 with line height 32, the leaf 28); "the look of the row" (`flat`, 18, the leaf 24); "the look of the entry" (17, ▶ instead of ＞); "the look of the scenes" (38 plus the slop instead of a height of 44); "the look of 復習する" (24 plus the slop, heavy 13 `text`, ▶ of 12); "the footer and the calendar" › "the calendar shows what moved off home, in order, and only the days and the months can be pressed" (the gain row flat); "the month view of the calendar" › "the month: its title, the weekdays, the days filled by tries, today framed, the key and the total" and › "today is chosen when the calendar opens, and its list shows the phrases said, each once, the last said first" (the month panel and the day list flat); "the leaf criteria and the rules sheet" › "the ？ is a small raised button at the top right of the leaves panel, with a hit area of 44" (the leaves panel flat)
- For the follow-ups: "the leaf criteria and the rules sheet" › "the ？ opens the sheet 葉の色の決まり over home, with the three rules, the order of 練習する and 閉じる" (#369); "what 練習する practises" › "the order line follows the selection of 練習する" (#371)

(A prototype on the implementation of spec 088 was tried before writing this spec: all 563 tests pass (555 there, 8 new), and typecheck and lint pass. 6 of the 8 new tests fail with `src/App.tsx` and `src/theme.ts` of spec 088; the other two pass there by design, as they guard what must not change (the exceptions, and nothing removed). The two follow-up tests pass with either source; they only check more. The height was measured on an HTML replica of home at 375 x 812 with M PLUS Rounded 1c and the sizes above: the list is about 504 high and the leaves panel ends about 4 points above its bottom. The mock itself does not fit there: its home is about 541 high against 528 in its own 390 x 844 frame, and about 562 at 375 points wide, where the line under 3秒で言える？ wraps at 14.)

## Decisions for a human

- The leaf in the head of 今日のひとこと目 is 28, smaller than the mock's 32: with 32, home fits a 375 x 812 iPhone by about half a point in the replica, too close for a device; 28 leaves about 4 points. 復習する is also a little lower than the mock's (24, the mock 27). Everything else on home is the mock's size or larger.
- Home fits only with the gap of the screen at 8, as in the mock (`.phone { gap: 8px }` of `home-nav.html`); the other screens keep 16. With 16 the bottom of the leaves panel is cut by about 11 points.
- Some sizes stay larger than the mock, as they are today: the line under 3秒で言える？ (13, the mock has 14, which wraps at 375), the label of the last-said row (13, the mock 14), the chip counts (13, the mock 12), the bubble radius (24, the mock 22).
- The chips are 38 high and 復習する 24 high, as in the mock, which is under the 44 of a place to press; a hit slop keeps the place to press at 44 without taking room. A one-line change to keep 44 high instead, at the cost of about 6 points on home.
- 復習する ends with ▶ instead of ＞, as in the mock: by its rule, ▶ starts practice and ＞ opens something, and 復習する starts practice. Decision #10 names only 3秒で言える？.
- The month arrows of the calendar (＜ ＞) and the day cells keep the look of spec 086, neither raised nor flat, as the tab bar and the gear. The mock's calendar has neither.
- 今日 and 続けて on the calendar keep their sticker colours, flat, as in the mock's calendar frame.
- The new colour is a palette role, `flat`, not a value in `App.tsx`, so every surface keeps coming from the palette; `design/kit.css` does not have it yet.
