# Work item 127: one corner for boxes, fully round pills, and solid lines only on what is pressed

## Request

Decision 011 (ladder), item 8, its first half: 「四角の角は16ptにそろえ、ピルは完全な丸にする。実線は押せるものだけに付ける。」 The owner's mock `design/redesign2/ladder/` (commit 8db885d on `design/redesign-2026-12`) shows it: every box at 16, everything with round ends a half circle, and no black line on what is not pressed. The look of R-18 (the light ground, faces of colour with a 2-point black border, the system typeface) stays. The cards of home (the example, the stairs, the tiles) are a later spec.

## Decisions

1. Before this spec the corners were written as numbers in each file: 8, 12, 13, 14, 15, 16, 18, 20, 24, 28, 30, 32, 36 and 48 (found in the `StyleSheet.create` of `src/`). There was no shared constant; `TAPPABLE` in `src/theme.ts` was the only shared look.
2. `RADIUS = 16` and `PILL = 999` go in `src/theme.ts`, beside `TAPPABLE`, and every corner of `src/` uses one of them (assistant's choice: one number to change later; 999 because React Native cuts a radius to half the shorter side, so one value fits every height).
3. A box is what is wider and taller than its text: cards, panels, the last-said row, the calendar's cells, the fields of more than one line, the sheet and the dialog. What has round ends (buttons, chips, tags, tracks, switches, the one-line rows of the settings) or is round (the ▶ marks, the badge, the disc and dots of 場面で言う) is PILL (assistant's choice, after the mock's README).
4. Solid lines: spec 093 already keeps the 2-point border to what is pressed, and its helper `expectOneFlatLook` checks it on every screen. The one line left on something not pressed was the bar icon of 3秒で言える？ (`challenge-entry-bar`); it goes, as the mock took the line off the icon circles of its tiles. The other lines are on what is pressed, on fields, on the calendar's key (a sample of a cell, an exception in the mock too), or the coloured ring of 場面で言う (not black) (found in `src/`).
5. The calendar's key stays at radius 3: at 12 points RADIUS would make it round (assistant's choice; a question for the owner).
6. The ▶ marks inside the entries keep their border: they read as the button of the card and spec 093 checks them as pressed (assistant's choice; a question for the owner).
7. The widths of the calendar's lines (1.5, and 3 for today) stay: the mock changed them, but decision 011 does not name them (assistant's choice).
8. The helper of spec 093 took a radius of 14 or more as the mark of a card or panel; with PILL, tags and the badge would be taken for cards, so it leaves PILL out (assistant's choice: what it says of boxes is unchanged).
9. The change is kept as `work-items/127-radius-and-lines.patch`, made on main 0cf1fe2 with the patches of specs 123, 124 and 125 applied (so those specs must be done first); it touches only style values and imports in `src/Practice.tsx` and `src/App.tsx`, to keep clear of later changes to those files (assistant's choice).
