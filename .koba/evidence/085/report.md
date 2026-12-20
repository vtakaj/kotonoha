# Evidence: spec 085 home gets a footer with ホーム, カレンダー and フレーズ集, and what looks back moves to a calendar screen

- Verification: passed (koba-verify exit code 0)
- Verifier's verdict: pass
- Human approval: not required (`risk.human_review` is false in result.json, no reasons)
- koba version: v0.11.0
- Date and time: 2026-12-20T15:29:06.074Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The house and calendar icons have the paths of the mock, stroke 2, round, no fill, `G` and `Path` only | Icon paths, `G` attributes, no `Rect`; `src/Icon.test.tsx` "the home icon of the footer", "the calendar icon of the footer" | met | Paths in `src/Icon.tsx` match `design/home-nav.html` lines 226 (house) and 227 (calendar); the rounded rect as a path (x 4, y 5.5, 16 × 15, rx 2.5) is correct. `expectLineIcon` checks the exact `d` list, one `G` with stroke 2, round caps and joins, fill none, no stroke or fill on any path; a `Rect` would fail the exact path list. Both tests pass |
| AC-2 | Home has the footer under 練習する, three tabs, ホーム selected with the filled pill, the bar's look | "the footer has ホーム, カレンダー and フレーズ集, with ホーム shown" | met | Checks the bar's role and exact style (card background, 2-point `line` top border, `marginHorizontal: -24`, padding 4 / 12 / 18), the tab order and labels, `flex: 1`, min height ≥ 44, icons at 22. `expectTabShown` checks the 56 × 30 pill, radius 15, sticker1 fill with 2-point `line` border, no fill or border on the others, icon stroke colours, label font, colour and size 12; the footer comes after 練習する |
| AC-3 | Home keeps the ways into practice and the leaves, loses what moved | "home keeps the ways into practice and the leaves, and loses what moved to the calendar" | met | Today's card, last-said, the challenge, the scenes, the leaves, 復習する, 練習する, the gear and the header are there; none of the moved IDs (including `dash-day` and `sets-button`); no text matches `/今週/` |
| AC-4 | 練習する is full width and alone, no margin under its row, 56 points with no phrase on, no `sets-button` | "練習する is full width, with no book beside it" | met | `flex: 1` with no width, one child in the row, bottom margin 0; with no phrase on, min height 56 and an empty row; no `sets-button` |
| AC-5 | カレンダー shows the calendar with its title, no back arrow, no gear, カレンダー selected; ホーム brings home back | "the カレンダー tab opens the calendar, and ホーム brings home back" | met | Header heavy, size 22, centred, in a parent of height 44 with centred content; no back arrow, no gear; カレンダー is the tab shown; ホーム brings back the Hitokotome header and the gear |
| AC-6 | The calendar shows 今日, 続けて, the 28 days, 言えた 今週 +N and N / M の型が言えた in order; no button, no leaves panel | "the calendar shows what moved off home, in order, and nothing on it can be pressed" | met | Order today → streak → weeks → gain row → patterns → tab bar, exact figures, 28 day cells, gain row leaf + 言えた + `今週 +1` in `leafTurned`, ` / 32 の型が言えた`, zero buttons, no leaves panel |
| AC-7 | No gain row and no patterns panel without gain or chunk set | "the calendar has no gain line and no patterns when there are none" | met | With only the default set and no gain, `dash-gain-row`, `dash-gain` and `dash-patterns` are absent |
| AC-8 | The 型の練習 chip is first, reads 型の練習 / すべて 32, role button, label, look, starts 型の練習 | "the 型の練習 chip comes first in the scenes, and starts pattern practice" | met | Chip IDs start with `#scene-patterns`; texts `['型の練習','すべて 32']`; role, label, card background; border, radius and min height match a scene chip; text styles; pressing it shows `pattern-card` |
| AC-9 | The chip counts patterns on; absent without them; alone in the row when no scene chip | "the 型の練習 chip counts the patterns on, and is not there without them" | met | すべて 6; with `SCENES` emptied the row holds the chip alone; with the chunk set off or missing, no chip and no row |
| AC-10 | No footer in the challenge, practice, settings, phrase sets, a set's contents | "the footer is not shown in practice, in the 3-second challenge, or on the screens opened over home" | met | No `tabbar` on each of these, and the footer comes back after each |
| AC-11 | フレーズ集 opens the phrase sets from the calendar; back arrow and Android back return to the calendar | "フレーズ集 opens the phrase sets from the calendar too, and its back arrow comes back to the calendar" | met | Back arrow, then Android back, including set contents → sets → calendar, with カレンダー still shown; from home, back returns to home |
| AC-12 | The Android back on the calendar shows home; on home not handled | "the Android back on the calendar goes to home, and on home is left to the system" | met | `pressBack()` false on home, true on the calendar then home shown, false again on home; the `tab === 'calendar'` branch is at the end of the back handler in `App.tsx` |
| AC-13 | Existing tests change only as listed | `git diff -U0 origin/main...HEAD -- src/App.test.tsx` | met | Every hunk outside the new describe is inside a listed test or helper (hunks at lines 2380, 2399 and 4357 map to "back from the phrase sets", "the book opens the phrase sets", "no card without the chunk set"); the only other change is the `import { SCENES }` used by the new describe |
| AC-14 | Nothing else changes | `git diff --name-only origin/main...HEAD` | met | Only `src/App.tsx`, `src/App.test.tsx`, `src/Icon.tsx`, `src/Icon.test.tsx` (`origin/main` is `3aace3b`) |
| AC-15 | The checks pass | `verify.log`, `result.json`, the verifier's re-run | met | Lint, type check and unit tests ran, 532 of 532 passing; `ok: true`, head `b0d4fd0`; the verifier's re-run gave the same |

## Files touched

- Changed: `src/App.tsx`, `src/App.test.tsx`, `src/Icon.tsx`, `src/Icon.test.tsx`
- Changes not in the spec: no
- Changes to tests or verification settings: tests changed only as the spec lists (AC-13); `.koba/verify.sh`, `.koba/config.json`, `package.json` and the lint configuration are unchanged; no `.skip`, `.only`, `xit` or `xtest`. Assertions removed from existing tests (the order of today, streak and weeks on home, the 型の練習 button in the patterns panel, the 56-point round book) are each re-asserted on the calendar or replaced by a check on the footer tab

## Screenshots

None. E2E is off the gate and no criterion asks for a screenshot.

## Verifier's findings

- Weak test, AC-9: "the 型の練習 chip counts the patterns on…" empties the exported `SCENES` array with `SCENES.splice(0)` and restores it in `finally`. It works, but relies on mutating a shared module variable
- Weak test, AC-6: "with the figures of today's home" is checked against fixed expected values computed from the seeded data; no test compares the calendar's figures directly with home's `now`. Covered indirectly: the "home moves to the new day…" tests now read the figures on the calendar
- `expectTabShown` accepts `null`, but no test uses that (cosmetic)
- Conditional instructions in the spec: none. The conditional displays (gain row when N > 0, patterns when 型の練習 would show) are behaviour covered by AC-6, AC-7 and AC-9
- No conflict with the project's testing rules: no E2E or screenshot asked for; no new test presses an unmounted element; no time-dependent assertions beyond fixed `setNow` dates

## Things for a human to check

On a device (the spec's `human_check`; the look has not been seen):

- The footer sits at the foot of home and of the calendar, above the home indicator
- Each tab is easy to hit
- The tab shown has the yellow pill
- 練習する is full width
- The 型の練習 chip is first in 場面からえらぶ and starts 型の練習
- The calendar shows 今日, 続けて, the four weeks, 今週 +N and the patterns
- The Android back on the calendar goes to home

## Follow-ups

- `src/App.test.tsx`, "the 型の練習 chip counts the patterns on, and is not there without them" (AC-9): it mutates the exported `SCENES` array with `splice` to get a state with no scene chips. Use a seed with no scene phrases or a module mock instead, so a failure between splice and restore cannot affect other tests.
