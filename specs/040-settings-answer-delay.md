---
id: 040
title: Settings — the seconds before the answer, and the time bar in the accent
status: done               # draft / approved / done (only a human can set approved)
work_item: work-items/040-settings-answer-delay.md
irreversible: [database schema version 4 adds a table `settings`; a database brought to version 4 is not opened by an older build]
issues: [159, 161]
human_check: [on the simulator, the home screen with the gear, the settings screen with 3秒 chosen, and the practice screen while the bar runs (the operator attaches screenshots in a comment on the pull request), the points under Decisions for a human]
---

## Purpose

A learner can choose how long the native sentence stands alone before the answer flows in: 1, 2, 3 or 5 seconds, from a new settings screen reached by a gear on the home screen. The bar that shows the time left is in the accent colour instead of black.

## Scope

- In scope: `src/Practice.tsx` (the delay as a prop, the colour of the bars); a new `src/Settings.tsx`; `src/App.tsx` (the gear, opening and closing the settings screen, reading and saving the delay, passing it to practice); `src/Icon.tsx` (icons `gear` and `back`); `src/storage` (schema version 4, a `settings` gateway); the unit tests of these
- Out of scope: the phrase sets screen and the フレーズ集 row of the settings screen in `design/settings.html` (spec 041); the 240 ms per word and the 3 seconds of the pattern card; any other setting; a new dependency; the E2E flows

## The changes

1. **The bar colour (#159).** The fill of `time-left` (`time-left-fill`) and of `say-time` (`say-time-fill`) has `backgroundColor` `palette.accent` (was `palette.text`). The tracks do not change
2. **The delay in practice.** `Practice` takes an optional prop `answerDelayMs` (default 2000). Where it used `REVEAL_MS` (the first word's timer, the step timers after it, and the duration of the `time-left` bar), it uses `answerDelayMs`. Steps after the first stay 240 ms apart. A value given while a phrase is shown takes effect from the next phrase shown, or not at all; it is never changed during a practice by this spec
3. **Storing the delay.** Schema version 4 runs `CREATE TABLE settings (key TEXT PRIMARY KEY NOT NULL, value TEXT NOT NULL); PRAGMA user_version = 4;` after version 3 (`SCHEMA_VERSION` is 4). `prepareDatabase` is otherwise unchanged (no phrase set is added by version 4). `openGateway()` returns also `settings: { answerDelayMs(): Promise<number>; setAnswerDelayMs(ms: number): Promise<void> }`:
   - `answerDelayMs` reads the row with key `answerDelayMs` and returns its number when it is one of 1000, 2000, 3000, 5000, else 2000 (no row, or anything else)
   - `setAnswerDelayMs` throws for a value not among the four, and otherwise writes the row (`INSERT OR REPLACE`)
4. **The icons.** `IconName` gains `gear` and `back` with the paths of `design/kit.js` (the gear: the toothed path and `circle cx 12 cy 12 r 3`, stroke 2; back: `M15 5l-7 7 7 7`, stroke 2.4), drawn like the other line icons (round caps and joins, no fill)
5. **The gear.** On the home screen (the list, not while practising, registering, pasting or editing) the header row holds, at its right end (absolute, right 0, top 0), a `Pressable` with testID `settings-button`, `accessibilityRole` `button`, `accessibilityLabel` 「設定」, 44 × 44, centring `Icon` `gear` at size 24 in `palette.textSoft`. The leaf and 「kotonoha」 stay centred in the row
6. **The settings screen.** Pressing the gear shows `Settings` (`src/Settings.tsx`) instead of the list, within the app's container, without the header row:
   - A top row: at the left a `Pressable` with testID `back-button`, role `button`, label 「戻る」, 44 × 44, `Icon` `back` size 24 in `palette.text`; in the middle 「設定」 (`accessibilityRole` `header`, heavy, `fontSize` 20)
   - The label 「答えが出るまでの時間」 (heavy, 16), then a white panel (`palette.card`, radius 24, padding 16) holding four choices in a row, 「1秒」「2秒」「3秒」「5秒」, each a `Pressable` with testID `delay-<ms>` (`delay-1000` …), `accessibilityRole` `radio`, `accessibilityState` `{ checked }` true for the current value only, height 48, radius 24, equal widths. The chosen one has `backgroundColor` `palette.accent`, a border of `palette.accentEdge` and heavy text; the others are transparent with a 2-wide border of `palette.line` and `palette.textSoft` text. Under the choices, in `type.soft`: 「日本語が出てから、英語が流れはじめるまで。」
   - Pressing a choice shows it chosen at once and saves it with `setAnswerDelayMs`. If the save fails, 「保存できませんでした」 shows in `type.soft` under the hint, and the choice shown goes back to the stored value; a later successful save hides the message
   - 「戻る」 and the Android back key go back to the list
7. **Using the delay.** The app reads the stored delay when it loads (with the phrases) and keeps it up to date after each successful save; a practice started afterwards gets it as `answerDelayMs`. Until it is read, 2000 is used

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | `time-left-fill` and `say-time-fill` have `backgroundColor` `palette.accent` | `src/Practice.test.tsx`: in the existing tests "the look before the answer" and "the time bar keeps its place" the assertion of `time-left-fill` changes from `palette.text` to `palette.accent`; a new test "the pattern card bar is in the accent" checks `say-time-fill` |
| AC-2 | With `answerDelayMs` 3000, no answer word is shown at 2999 ms, the first word is fresh at 3000 ms and the next at 3240 ms; the `time-left` bar animates over 3000 ms. Without the prop, the existing timing tests (2000 ms) pass unchanged | `src/Practice.test.tsx`: "the answer waits for the delay given"; the existing tests |
| AC-3 | A new database migrates to `user_version` 4 with a table `settings(key, value)`; a database at version 3 migrates to 4, keeps its rows, and gets no phrase set added | `src/storage/database.test.ts`: every existing assertion of version 3 (`SCHEMA_VERSION` and `user_version` after a migration, today at lines 83, 84, 102, 133, 151 and 158) becomes 4; new tests "version 4 adds settings" and "version 3 to 4 keeps rows and adds no set" |
| AC-4 | `answerDelayMs()` returns 2000 with no row and for a stored value outside the four (for example `'4000'` or `'x'`), and the stored value for each of the four; `setAnswerDelayMs(3000)` then `answerDelayMs()` returns 3000; `setAnswerDelayMs(4000)` rejects and writes nothing | a new `src/storage/settingsRepository.test.ts` |
| AC-5 | `Icon` draws `gear` and `back` with the paths of `design/kit.js` and the stroke widths of change 4, with testIDs `icon-gear` and `icon-back` | `src/Icon.test.tsx`: "gear and back" |
| AC-6 | On the list the header row holds `settings-button` as change 5 says (role, label 「設定」, 44 × 44, `icon-gear` at 24 in `textSoft`, absolute at right 0 and top 0) and keeps `justifyContent` `center`; it is absent while practising, registering, pasting and editing | `src/App.test.tsx`: "the gear opens the settings" |
| AC-7 | Pressing `settings-button` shows the top row (「戻る」 with `icon-back`, 「設定」 as a header), the label, the four choices with role `radio` and only the stored one checked, and the hint in `type.soft`; the panel has `palette.card`, radius 24 and padding 16, each choice height 48 and radius 24; the list's cards and 練習する are not shown. `back-button` and the Android back key bring the list back | `src/App.test.tsx`: "the settings screen"; "back from the settings" |
| AC-8 | Pressing 「3秒」 checks it at once, saves 3000, and a practice started afterwards does not show an answer word at 2999 ms and shows one at 3000 ms. After a reload of the app (a new `App` on the same database) 「3秒」 is the checked choice. A practice started before the stored value is read uses 2000 | `src/App.test.tsx`: "the chosen delay is used and kept" |
| AC-9 | When the save fails, 「保存できませんでした」 shows in `type.soft` and the previously stored choice is checked again; a later successful save removes the message | `src/App.test.tsx`: "a failed save of the delay" |
| AC-10 | The chosen choice has `palette.accent` background and `palette.accentEdge` border; the others are transparent with `palette.line` border and `palette.textSoft` text; every text uses the palette and the typeface (Check A of spec 013 prints nothing) | `src/App.test.tsx` or `src/Settings.test.tsx`: "the look of the choices" |
| AC-11 | The tests of earlier specs still pass. Existing tests change only as AC-1 and AC-3 say | `npm run test` passes; `git diff --name-only origin/main...HEAD -- 'src/*.test.ts*' 'src/**/*.test.ts*'` prints only names among `src/Practice.test.tsx`, `src/App.test.tsx`, `src/Icon.test.tsx`, `src/storage/database.test.ts`, new test files |
| AC-12 | Nothing else changes | `git diff --stat origin/main...HEAD -- src/leafState.ts src/theme.ts src/ui.tsx src/Leaf.tsx app.json package.json package-lock.json assets docs e2e` prints nothing |

## Notes

- **The mock.** `design/settings.html` (the first two screens) and `design/timer-bar.html`. The mock's hint ends with 「いまは2秒。」; the spec leaves that out because the chosen choice already shows it. The フレーズ集 row of the mock is spec 041. Where the mock and a criterion differ, the criterion wins
- The four values are fixed in code; the stored value is text so the table can hold other settings later
- E2E is outside the gate and not a criterion. The flows wait for 聞く, so they keep working with the default of 2 seconds

## Decisions for a human

- **The bar is in the accent,** the colour of 言えた; the owner chose it over purple and green (#159)
- **The choices are 1, 2, 3 and 5 seconds, default 2** (today's value). A slider was not chosen: four taps are easier to hit and to test
- **The settings screen is reached by a gear at the right of the header**
- **A new table `settings`** (schema version 4) instead of a new dependency for key–value storage
