# Evidence: spec 089 what can be tapped is raised, what is only shown is flat; 3秒で言える？ ends with ▶

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (risk in result.json: `human_review` false, no reasons)
- koba version: v0.11.0
- Date and time: 2026-12-20T22:21:26Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | `palette.flat` is `#E6E9F0`; the palette has 20 roles | `palette.flat` is `#E6E9F0` and the palette has 20 roles | met | `src/theme.ts` adds `flat: '#E6E9F0'`. `src/theme.test.ts` "the all-season palette" checks the exact object and length 20. The new test "a new palette colour…" checks the value, the 20 keys, that it is darker than `ground`, and that it differs from `leafPale` and `leafOff`. All pass. |
| AC-2 | `today-card` and `challenge-entry` raised; `today-play` 60; 3秒で言える？ ends in a ▶ mark | Raised `today-card` and `challenge-entry`; `today-play` at 60; `challenge-entry-mark` | met | `expectRaised` checks edges 3 and 6, `line`, radius 24 and the sticker background. `today-play` is checked for 60 x 60, radius 30, `accent`, `accentEdge` edges 3 and 6, and an icon of 28. The test confirms the last child is `challenge-entry-mark` (36, radius 18, edge 2 `line`, `card`) with `icon-play` 16, a `text` stroke and no `icon-chevron`. The source matches (`src/App.tsx` RAISED, challengeMark). |
| AC-3 | Chips, 復習する and ？ have a 2-point edge and a 4-point bottom edge | Chips, 復習する and ？ | met | All 6 chips are checked for edges 2 and 4, `line`, radius 18, minHeight 38 and slop 3/3. `almost-review` is checked for the same edges on `card`, minHeight 24, slop `toEqual` {10,10,4,4}, heavy 13 `text`, `icon-play` 12 and no chevron. `leaf-rules-mark` is checked for 2 and 4. |
| AC-4 | `last-said` and `dash-leaves` flat; only 復習する and ？ can be pressed in them | Flat `last-said` and `dash-leaves`, the buttons inside them, and the bar | met | `expectFlat` checks all 10 border keys are undefined. `last-said` has 0 buttons. The `dash-leaves` buttons equal `['almost-review','leaf-rules-button']` exactly. The bar is 8, radius 4, margin 6, with no edge keys. |
| AC-5 | The calendar panels are flat and keep their paddings; today's cell unchanged | Calendar panels flat with the same paddings; today's cell unchanged | met | The 6 panels are checked flat on the stated colours, with paddings 10/14 and 10/16. `dash-patterns-bar` keeps its edge. Today's cell is checked for 44, radius 8 and a 3-point `accent` frame. |
| AC-6 | The gear has no border or fill; the tab bar keeps its 2-point top line on `card` | The gear and the tab bar | met | The gear has no edge or background keys. The tab bar is `card` with top 2 `line` and no other edge keys. The diff does not touch either. |
| AC-7 | The sizes of change 6; every text is themed | The sizes from change 6 | met | The test checks every listed size against the spec values, including root gap 8 (found by walking up to paddingTop 80), list gap 8, and `expectEveryTextThemed()`. The verifier compared the App.tsx diff to change 6 value by value and it matches. Other screens keep `styles.container` (gap 16). Only the shared root gets `styles.screen`. |
| AC-8 | Nothing on home is removed, in order | Nothing removed and the order kept | met | `treeOrder()` index check over all 15 parts: none missing, ascending order. The order line text is also checked. |
| AC-9 | #371: `f-notdue` said last still comes after `e-due`; the comments above `TabBar` and `PracticeTarget` | #371 | met | The test now seeds `f-notdue` on June 15–19 and still expects `n-f-notdue` last. `grep -B1 "^function TabBar"` shows the footer comment (line 1327). `grep -B1 "^function PracticeTarget"` shows the new spec-088 comment, not the footer one. |
| AC-10 | #369: the ？ sheet test checks body 15 `text` for all three rule bodies and body 12 `text` for every day tag | #369 | met | All three rule bodies (the もうちょい body included) are checked as `fonts.body` 15 `text`. Every ok and ng day tag text is checked as `fonts.body` 12 `text`. |
| AC-11 | Only the listed existing tests change; the new describe is added at the end | Test diff hunks | met | `git diff -U0 origin/main...HEAD -- src/App.test.tsx src/theme.test.ts`: every hunk is inside a listed test (lines 3945, 4439, 4592, 4751, 4863, 4986, 5590, 5868, 6023, 6227, the ？-sheet test and the order-line test). The new describe is appended at the end of the file (lines 6594–6846). Only look values changed, plus the #369 and #371 changes. |
| AC-12 | Nothing else changes | Files changed | met | `git diff --name-only origin/main...HEAD` lists only `src/App.tsx`, `src/App.test.tsx`, `src/theme.ts` and `src/theme.test.ts`. The spec and work item are already on the base. |
| AC-13 | The checks pass | Checks pass | met | `verify.log` shows lint, type check and unit tests: 35 suites, 564 tests passed. `result.json` has ok true and exit 0 at HEAD 5a7e06c. The verifier re-ran `npm run lint`, `npm run typecheck` and `npx jest`: all clean, 564/564. |

## Files touched

- Changed: `src/App.tsx`, `src/App.test.tsx`, `src/theme.ts`, `src/theme.test.ts`
- Changes not in the spec: no. The new describe has one test the spec does not name, "the screen of the 3-second challenge has the gap of home too"; it checks part of change 6 (the shared root), sits inside the new describe, and is allowed by AC-11 (9 new tests, 564 in total).
- Changes to tests or verification settings: no weakening. `.koba/`, `package.json`, the lint, tsc and jest configs are unchanged; no `.skip`, `.only` or `x`. The old ">= 44 high" checks in "the look of the scenes" and "the look of 復習する" are replaced by height plus hit slop, as the spec decides (38/24 plus slop); the new describe checks the exact values.

## Screenshots

None. E2E is off the gate (project CLAUDE.md); what the screens show is checked in unit tests.

## Verifier's findings

- Weak tests:
  - "the look of the scenes" now asserts `minHeight + 2 × hitSlop.top >= 44`, a looser form. It is covered by the exact checks (38, slop 3/3) in the new describe.
  - Chip `hitSlop` uses `toMatchObject({top:3,bottom:3})`, so extra side slop would go unnoticed. This does not matter for any criterion.
- Points that could not be checked from the evidence: the unit tests cannot measure layout height, so "fits on one screen" depends on the device check.
- Conditional instructions in the spec: none. No record in `.koba/log/` is expected.
- Conflicts with the project's testing rules: none.

## Things for a human to check

- The spec's `human_check`, on a 375 x 812 iPhone:
  - Home fits down to the bar of the leaves panel, with nothing cut or wrapped (the criteria and the last-said row on one line each).
  - The raised cards and chips read as things to press and the flat panels as things to read; the flat grey shows against the ground.
  - The ▶ of 3秒で言える？ and of 復習する read well.
  - The chips and 復習する are easy to press.
- The Maestro flows (`e2e/*.yaml`) were not run (off the gate). Changing ＞ to ▶ and the chip and 復習する sizes could affect a flow that looks for `icon-chevron` or taps by position. Unverified.

## Follow-ups

- In `src/App.test.tsx`, "the look of the scenes" checks the place to press as a sum (`minHeight + 2 × hitSlop.top >= 44`). It could assert `minHeight` 38 and `hitSlop` `toEqual({top:3,bottom:3})` exactly, as "the look of 復習する" does.
