---
id: 051
title: Home becomes a dashboard — the leaves, today, the streak, four weeks and the patterns, with 「練習する」 and a book button
status: approved           # draft / approved / done (only a human can set approved)
work_item: work-items/051-home-dashboard.md
irreversible: []
issues: [200]
human_check: [on the simulator, home with some practice behind it (the operator attaches a screenshot in a comment on the pull request), the points under Decisions for a human]
---

## Purpose

Home shows how far the learner has come, not the list of phrases (decision 008). The list is seen in the contents of a set (spec 048); a book button beside 「練習する」 opens the phrase sets.

## Scope

- In: `src/dashboard.ts` (new), `src/App.tsx`, `src/Settings.tsx`, `src/Practice.tsx`, `src/Icon.tsx`, the tests named below, decision 008 (both languages).
- Out: storage (`src/storage/**`); the phrase sets screen, the contents and the sheet of specs 047–049; practice itself; the e2e flows (a follow-up); a daily goal.

## The changes

1. **`src/dashboard.ts`** exports `dashboardOf({ phrases, attempts, patterns, now })` where `phrases` are the phrases of sets that are on, `attempts` every saved attempt (`{ phraseId, result, at }`), `patterns` the `{ chunkId, phraseId }` of the pattern set when it is on (else `[]`), and `now` a `Date`. Days are local calendar days; a week starts on Monday at 0:00. It gives:
   - `leaves: { said, almost, notYet }`: how many of `phrases` have `leafState` `turned`, `turning`, `pale`, from each phrase's own attempts
   - `gainThisWeek`: how many of `phrases` are `turned` now and were not `turned` from their attempts before the start of this week
   - `today: { tries, said }`: the attempts of today, and those with `ok`
   - `streak: { current, longest }`: `current` counts the days in a row with at least one attempt that end today, or end yesterday when today has none (else 0); `longest` is the longest such run ever (at least `current`)
   - `days`: 28 entries `{ date: 'YYYY-MM-DD', tries, future }`, Monday of the week three weeks before this one to the Sunday of this week; `future` is true after today
   - `patterns: { said, total }`: `total` the distinct `chunkId`s, `said` those with at least one phrase whose leaf is `turned`
2. **Home** (when not practising) keeps the brand row (the leaf, 「Hitokotome」, the gear). Under it, a `ScrollView` (testID `dashboard`, content gap 10) holds the panels below; every panel has `palette.card`, a border 3 of `palette.line`, radius 24, padding 10 by 16, and no title.
   - **Leaves** (testID `dash-leaves`): three columns (flex 1 each, gap 8). Each has a row (gap 4) of a `Leaf` of size 22 (`decorative`, no label) and its name (heavy 14) — 言えた (`turned`), もうちょい (`turning`), まだ (`pale`) — and under it the count (heavy 30; testIDs `dash-said`, `dash-almost`, `dash-not-yet`). Under 言えた, 「今週 +N」 (heavy 14, `palette.leafTurned`, testID `dash-gain`) when `gainThisWeek` > 0. Under the columns, a bar (height 12, radius 6, border 2 of `palette.line`, top margin 8) split in three in the ratio of the counts: `palette.leafTurned`, `palette.leafTurning`, `palette.leafPale` (empty segments are not drawn; with no phrase the bar is `palette.leafPale`)
   - **Today and streak** side by side (row, gap 12, each flex 1, padding 10 by 14): today (testID `dash-today`, background `palette.sticker1`): 「今日」 (body 14, `palette.textSoft`), the number of tries (heavy 30) and 「回練習」 (heavy 16), and 「言えた N回」 (body 14, `palette.textSoft`); streak (testID `dash-streak`, background `palette.sticker2`): 「続けて」, the number (heavy 30) and 「日」 (heavy 16), and 「いちばん長く N日」, in the same styles
   - **Four weeks** (testID `dash-weeks`): a grid of 7 columns by 4 rows (gap 5), one cell (testID `dash-day`, height 26, radius 6, border 1.5) per entry of `days` in order, with `accessibilityLabel` 「M月D日 N回」 (no label when `future`). Fill: 0 tries `palette.card` with a border of `palette.leafOff`; 1–4 `palette.leafPale`; 5–9 `palette.leafTurning`; 10 or more `palette.leafTurned`; the border is `palette.line` when tries > 0. Today's cell has a border 3 of `palette.accent`. A `future` cell is transparent with no border. Under the grid, a row of 月 火 水 木 金 土 日 (body 11, `palette.textSoft`, centred, same columns)
   - **Patterns** (testID `dash-patterns`), only while the pattern set is on and has phrases: the said count (heavy 16) and 「 / total の型が言えた」 (body 16, `palette.textSoft`), a bar (height 12, radius 6, border 2 of `palette.line`, `palette.card`, top margin 8) filled with `palette.pattern` to said/total, and under it the secondary button 「型の練習」 (the one now under the list, same handler)
   - The list of phrases, 「最初の1枚から。」, 「書き出す」 and its message leave home. `exportText.ts` and its test stay (unused)
3. **The bottom row** keeps its layout: the primary 「練習する」 (width 200, shown while there are phrases on, as now) and, in the place of the ＋ button and with its look (secondary, 56 × 56, radius 28), a book button (testID `sets-button`, role `button`, label 「フレーズ集」, `Icon` `book` 26). It opens the phrase sets screen; back from there returns home. `add-button` is gone.
4. **`Icon`** gets `book`, the path of `design/kit.js` (stroke 2, round caps and joins, no fill): `M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5z` and `M12 6.5v13`.
5. **Settings** loses the row 「フレーズ集」 (`phrase-sets-row`) and the props `setCount` and `onOpenSets`; the rest of the settings screen does not change. The phrase sets screen is opened only from home.
6. **The end of practice**: the button 「一覧に戻る」 says 「ホームに戻る」 and returns home, as now.
7. **Decision 008**, both languages: 「書き出す」 is dropped and 「型の練習」 sits in the patterns panel (spec 051); those two items leave "Not decided here".

## Existing tests this spec changes

Every change below is mechanical; nothing else in an existing test changes.

- **Helpers in `src/App.test.tsx`**:
  - new `openMine()` presses `sets-button` then `set-open-mine`; new `openSet(id)` presses `sets-button` then `set-open-<id>`; new `goHome()` presses `back-button` until `dashboard` shows
  - `addPhrase`: when `dashboard` shows, it first calls `openMine()`; the rest is as now, so it ends on the contents of 「自分のフレーズ」
  - `startPractice`, `startPracticeOfTwo`, `addPhraseAndPractice`: `goHome()` before pressing 「練習する」; `twoPhrases`, `onePhrase`: wait for `dashboard` in place of 「最初の1枚から。」
  - `expectAddButton()` becomes `expectBookButton()`: the same checks on `sets-button`, with the label 「フレーズ集」 and the icon `book`
  - `openSets` presses `sets-button` in place of the gear and `phrase-sets-row`
- **Removed whole** from `src/App.test.tsx`: 「書き出す ends the list」, 「書き出す hands the text to the share sheet」, 「the look of 書き出す」, 「the phrase sets row」, 「the phrase sets row counts the sets that have phrases」, 「the phrase sets row with no set」, 「the settings row counts the sets of the app」
- **More helpers**: `openPaste()` calls `openMine()` when `dashboard` shows, then presses 「フレーズを足す」 as now; `previewOf()` waits for `dashboard`; `appWith()` waits for `dashboard` and then calls `openMine()`; `openedSets`, `openedOwn`, `openedMine`, `withOwn` and `onlyChunksAndOwn` wait for `dashboard` in place of a phrase on home
- **The general rule** for the tests below: a wait for a phrase or for 「最初の1枚から。」 on home becomes a wait for `dashboard`, followed by `openMine()` or `openSet(id)` where the test then reads that list; a press of 「練習する」 or 「型の練習」 made off home gets `goHome()` before it
- **Changed tests** (in "describe › test" form; a test not listed is unchanged):
  - "a new install shows the default set": calls `goHome()` before 「練習する」 or 「型の練習」 when not on home
  - "the top screen has no form": waits for `dashboard` in place of 「最初の1枚から。」
  - "フレーズを足す is always on the top screen": waits for `dashboard`; calls `expectBookButton()` in place of `expectAddButton()`, the second time after `goHome()`
  - "練習する in the middle, フレーズを足す as a + button": waits for `dashboard`; calls `goHome()` after `addPhrase`; the order check is against `#sets-button` in place of `#add-button`; `expectBookButton()` in place of `expectAddButton()`; the last press is `sets-button`, expecting the header 「フレーズ集」
  - "the + button with no phrase": waits for `dashboard`; `sets-button` in place of `add-button`, expecting the header 「フレーズ集」
  - "the home screen has no tagline": waits for `dashboard` in place of 「最初の1枚から。」
  - "the empty top screen": waits for `dashboard`, then `openMine()` before expecting 「最初の1枚から。」
  - "the registration screen": waits for `dashboard` in place of 「最初の1枚から。」; opens 「自分のフレーズ」 with `openMine()` before opening the registration from home (in the contents 「フレーズを足す」 is `set-add-phrase`), and checks `sets-button` where it checked `add-button`; calls `goHome()` before 「練習する」 or 「型の練習」 when not on home
  - "a phrase is registered and the screen stays open": waits for `dashboard` in place of 「最初の1枚から。」; opens 「自分のフレーズ」 with `openMine()` before opening the registration from home (in the contents 「フレーズを足す」 is `set-add-phrase`), and checks `sets-button` where it checked `add-button`
  - "the registration screen hides the list": waits for `dashboard` in place of 「最初の1枚から。」; opens 「自分のフレーズ」 with `openMine()` before opening the registration from home (in the contents 「フレーズを足す」 is `set-add-phrase`), and checks `sets-button` where it checked `add-button`
  - "several phrases in a row": waits for `dashboard` in place of 「最初の1枚から。」; opens 「自分のフレーズ」 with `openMine()` before opening the registration from home (in the contents 「フレーズを足す」 is `set-add-phrase`), and checks `sets-button` where it checked `add-button`; calls `openMine()` or `openSet(id)` before reading cards, leaves, 「直す」 or `said-count`
  - "nothing is registered when a field is empty": waits for `dashboard` in place of 「最初の1枚から。」; opens 「自分のフレーズ」 with `openMine()` before opening the registration from home (in the contents 「フレーズを足す」 is `set-add-phrase`), and checks `sets-button` where it checked `add-button`; calls `goHome()` before 「練習する」 or 「型の練習」 when not on home
  - "the registration screen starts clean": waits for `dashboard` in place of 「最初の1枚から。」; opens 「自分のフレーズ」 with `openMine()` before opening the registration from home (in the contents 「フレーズを足す」 is `set-add-phrase`), and checks `sets-button` where it checked `add-button`
  - "newer phrases appear at the top": waits for `dashboard` in place of 「最初の1枚から。」
  - "a registered phrase is listed with both sentences and the fields are emptied": waits for `dashboard` in place of 「最初の1枚から。」; opens 「自分のフレーズ」 with `openMine()` before opening the registration from home (in the contents 「フレーズを足す」 is `set-add-phrase`), and checks `sets-button` where it checked `add-button`; calls `goHome()` before 「練習する」 or 「型の練習」 when not on home
  - "the title is hidden during practice": calls `goHome()` before 「練習する」 or 「型の練習」 when not on home
  - "the list shows the leaf of each phrase": waits for `dashboard` in place of 「最初の1枚から。」; calls `openMine()` or `openSet(id)` before reading cards, leaves, 「直す」 or `said-count`; calls `goHome()` before 「練習する」 or 「型の練習」 when not on home
  - "the end of practice lists the leaves that turned": calls `openMine()` or `openSet(id)` before reading cards, leaves, 「直す」 or `said-count`
  - "practice starts with ten phrases, the oldest new one first": waits for `dashboard` in place of 「最初の1枚から。」; calls `goHome()` before 「練習する」 or 「型の練習」 when not on home
  - "what was missed comes first next time": waits for `dashboard` in place of 「最初の1枚から。」; calls `goHome()` before 「練習する」 or 「型の練習」 when not on home; 「一覧に戻る」 becomes 「ホームに戻る」
  - "the end of practice with no leaf turned": calls `openMine()` or `openSet(id)` before reading cards, leaves, 「直す」 or `said-count`
  - "a failed save does not turn a leaf": calls `openMine()` or `openSet(id)` before reading cards, leaves, 「直す」 or `said-count`; 「一覧に戻る」 becomes 「ホームに戻る」
  - "the list shows the new state after practice": calls `openMine()` or `openSet(id)` before reading cards, leaves, 「直す」 or `said-count`; calls `goHome()` before 「練習する」 or 「型の練習」 when not on home; 「一覧に戻る」 becomes 「ホームに戻る」
  - "a phrase that could not be said stays pale": calls `openMine()` or `openSet(id)` before reading cards, leaves, 「直す」 or `said-count`; calls `goHome()` before 「練習する」 or 「型の練習」 when not on home
  - "no mark, pale leaf": calls `openMine()` or `openSet(id)` before reading cards, leaves, 「直す」 or `said-count`
  - "the list shows a result whose save finished after practice ended": calls `openMine()` or `openSet(id)` before reading cards, leaves, 「直す」 or `said-count`; calls `goHome()` before 「練習する」 or 「型の練習」 when not on home
  - "the registration screen offers pasting": waits for `dashboard` in place of 「最初の1枚から。」; opens 「自分のフレーズ」 with `openMine()` before opening the registration from home (in the contents 「フレーズを足す」 is `set-add-phrase`), and checks `sets-button` where it checked `add-button`
  - "the paste screen": waits for `dashboard` in place of 「最初の1枚から。」
  - "the pairs are shown before saving": waits for `dashboard` in place of 「最初の1枚から。」
  - "no count line without a count": unchanged in its body; runs through the changed helpers
  - "the register button is outside the scrolling list": unchanged in its body; runs through the changed helpers
  - "a pair can be removed": unchanged in its body; runs through the changed helpers
  - "the pairs are registered in pasted order": waits for `dashboard` in place of 「最初の1枚から。」; calls `openMine()` or `openSet(id)` before reading cards, leaves, 「直す」 or `said-count`; calls `goHome()` before 「練習する」 or 「型の練習」 when not on home
  - "asks for one save of the batch": unchanged in its body; runs through the changed helpers
  - "a failed save of the batch can be tried again": unchanged in its body; runs through the changed helpers
  - "a failed save of the batch saves nothing": waits for `dashboard` in place of 「最初の1枚から。」
  - "back to the text, and closing": waits for `dashboard` in place of 「最初の1枚から。」
  - "a failed save leaves the leaf pale": calls `openMine()` or `openSet(id)` before reading cards, leaves, 「直す」 or `said-count`; calls `goHome()` before 「練習する」 or 「型の練習」 when not on home
  - "the top screen has the new look": waits for `dashboard` in place of 「最初の1枚から。」
  - "the header is small and centred": waits for `dashboard` in place of 「最初の1枚から。」
  - "a phrase is a card": waits for `dashboard` in place of 「最初の1枚から。」; calls `openMine()` or `openSet(id)` before reading cards, leaves, 「直す」 or `said-count`
  - "the registration screen has the new look": waits for `dashboard` in place of 「最初の1枚から。」; opens 「自分のフレーズ」 with `openMine()` before opening the registration from home (in the contents 「フレーズを足す」 is `set-add-phrase`), and checks `sets-button` where it checked `add-button`
  - "the paste screen has the new look": waits for `dashboard` in place of 「最初の1枚から。」
  - "a pair is a card": calls `openMine()` or `openSet(id)` before reading cards, leaves, 「直す」 or `said-count`
  - "buttons of the top, registration and paste screens": waits for `dashboard` in place of 「最初の1枚から。」; opens 「自分のフレーズ」 with `openMine()` before opening the registration from home (in the contents 「フレーズを足す」 is `set-add-phrase`), and checks `sets-button` where it checked `add-button`; calls `goHome()` before 「練習する」 or 「型の練習」 when not on home
  - "every text has a palette colour and the typeface": waits for `dashboard` in place of 「最初の1枚から。」; opens 「自分のフレーズ」 with `openMine()` before opening the registration from home (in the contents 「フレーズを足す」 is `set-add-phrase`), and checks `sets-button` where it checked `add-button`; calls `goHome()` before 「練習する」 or 「型の練習」 when not on home
  - "the status bar is dark": waits for `dashboard` in place of 「最初の1枚から。」; opens 「自分のフレーズ」 with `openMine()` before opening the registration from home (in the contents 「フレーズを足す」 is `set-add-phrase`), and checks `sets-button` where it checked `add-button`
  - "phrases are stickers": waits for `dashboard` in place of 「最初の1枚から。」; calls `openMine()` or `openSet(id)` before reading cards, leaves, 「直す」 or `said-count`
  - "pairs are stickers": unchanged in its body; runs through the changed helpers
  - "the fields": waits for `dashboard` in place of 「最初の1枚から。」; opens 「自分のフレーズ」 with `openMine()` before opening the registration from home (in the contents 「フレーズを足す」 is `set-add-phrase`), and checks `sets-button` where it checked `add-button`; calls `openMine()` or `openSet(id)` before reading cards, leaves, 「直す」 or `said-count`
  - "a card is corrected with the pencil": calls `openMine()` or `openSet(id)` before reading cards, leaves, 「直す」 or `said-count`
  - "the pencil at the top, the count at the bottom": calls `openMine()` or `openSet(id)` before reading cards, leaves, 「直す」 or `said-count`
  - "the times said, as a number": calls `openMine()` or `openSet(id)` before reading cards, leaves, 「直す」 or `said-count`
  - "the count follows a practice": calls `openMine()` or `openSet(id)` before reading cards, leaves, 「直す」 or `said-count`; 「一覧に戻る」 becomes 「ホームに戻る」
  - "直す opens the phrase": calls `openMine()` or `openSet(id)` before reading cards, leaves, 「直す」 or `said-count`; calls `goHome()` before 「練習する」 or 「型の練習」 when not on home
  - "a corrected phrase keeps its place and its leaf": calls `openMine()` or `openSet(id)` before reading cards, leaves, 「直す」 or `said-count`; calls `goHome()` before 「練習する」 or 「型の練習」 when not on home
  - "both fields are needed to save": unchanged in its body; runs through the changed helpers
  - "closing saves nothing": unchanged in its body; runs through the changed helpers
  - "removing asks first": unchanged in its body; runs through the changed helpers
  - "a removed phrase leaves the list": calls `goHome()` before 「練習する」 or 「型の練習」 when not on home
  - "removing the last phrase": waits for `dashboard` in place of 「最初の1枚から。」; calls `openMine()` or `openSet(id)` before reading cards, leaves, 「直す」 or `said-count`; calls `goHome()` before 「練習する」 or 「型の練習」 when not on home
  - "a failed save of a correction": unchanged in its body; runs through the changed helpers
  - "a failed removal": calls `openMine()` or `openSet(id)` before reading cards, leaves, 「直す」 or `said-count`
  - "two presses save once": unchanged in its body; runs through the changed helpers
  - "two presses remove once": waits for `dashboard` in place of 「最初の1枚から。」
  - "the look of フレーズを直す": unchanged in its body; runs through the changed helpers
  - "a failed share": drops its assertions on 「書き出す」
  - "the system back on Android › back on フレーズを足す shows the list": waits for `dashboard` in place of 「最初の1枚から。」; opens 「自分のフレーズ」 with `openMine()` before opening the registration from home (in the contents 「フレーズを足す」 is `set-add-phrase`), and checks `sets-button` where it checked `add-button`
  - "the system back on Android › back on まとめて足す, the text step, shows the list": waits for `dashboard` in place of 「最初の1枚から。」; calls `openMine()` or `openSet(id)` before reading cards, leaves, 「直す」 or `said-count`
  - "the system back on Android › back on まとめて足す, the preview step, shows the list": calls `openMine()` or `openSet(id)` before reading cards, leaves, 「直す」 or `said-count`
  - "the system back on Android › back on フレーズを直す shows the list with the phrase as before": unchanged in its body; runs through the changed helpers
  - "the system back on Android › back on the question about removal closes the question": unchanged in its body; runs through the changed helpers
  - "the system back on Android › back during practice shows the list and keeps the marked result": calls `openMine()` or `openSet(id)` before reading cards, leaves, 「直す」 or `said-count`; calls `goHome()` before 「練習する」 or 「型の練習」 when not on home
  - "the system back on Android › back at the end of practice shows the list": calls `goHome()` before 「練習する」 or 「型の練習」 when not on home
  - "the system back on Android › back on the list is not handled": unchanged in its body; runs through the changed helpers
  - "pattern practice starts from the home screen": opens 「自分のフレーズ」 with `openMine()` before opening the registration from home (in the contents 「フレーズを足す」 is `set-add-phrase`), and checks `sets-button` where it checked `add-button`; calls `goHome()` before 「練習する」 or 「型の練習」 when not on home; drops order checks against `#add-button` or the cards on home
  - "no pattern practice without the chunk set": waits for `dashboard` in place of 「最初の1枚から。」; calls `goHome()` before 「練習する」 or 「型の練習」 when not on home
  - "pattern practice ends with the end screen": calls `openMine()` or `openSet(id)` before reading cards, leaves, 「直す」 or `said-count`; calls `goHome()` before 「練習する」 or 「型の練習」 when not on home; 「一覧に戻る」 becomes 「ホームに戻る」
  - "the gear opens the settings": waits for `dashboard` in place of 「最初の1枚から。」; opens 「自分のフレーズ」 with `openMine()` before opening the registration from home (in the contents 「フレーズを足す」 is `set-add-phrase`), and checks `sets-button` where it checked `add-button`; calls `openMine()` or `openSet(id)` before reading cards, leaves, 「直す」 or `said-count`; calls `goHome()` before 「練習する」 or 「型の練習」 when not on home
  - "the settings screen": waits for `dashboard` in place of 「最初の1枚から。」; calls `openMine()` or `openSet(id)` before reading cards, leaves, 「直す」 or `said-count`; calls `goHome()` before 「練習する」 or 「型の練習」 when not on home
  - "back from the settings": waits for `dashboard` in place of 「最初の1枚から。」; calls `goHome()` before 「練習する」 or 「型の練習」 when not on home
  - "the chosen delay is used and kept": waits for `dashboard` in place of 「最初の1枚から。」; calls `goHome()` before 「練習する」 or 「型の練習」 when not on home
  - "a practice started before the stored delay is read uses 2000": calls `goHome()` before 「練習する」 or 「型の練習」 when not on home
  - "a failed save of the delay": waits for `dashboard` in place of 「最初の1枚から。」
  - "the look of the choices": waits for `dashboard` in place of 「最初の1枚から。」
  - "the phrase sets screen › back from the phrase sets": waits for `dashboard` in place of `DEFAULT_FIRST`, then `openSet('default')` where it reads that set; reaches the phrase sets through `sets-button`; drops assertions on `phrase-sets-row`; back from the sets expects `dashboard`
  - "the phrase sets screen › the tag row": unchanged in its body; runs through the changed helpers
  - "the phrase sets screen › the sets in the app": unchanged in its body; runs through the changed helpers
  - "the phrase sets screen › the tags on the cards": unchanged in its body; runs through the changed helpers
  - "the phrase sets screen › narrowing by a tag": unchanged in its body; runs through the changed helpers
  - "the phrase sets screen › no set": waits for `dashboard` in place of 「最初の1枚から。」; reaches the phrase sets through `sets-button`; drops assertions on `phrase-sets-row`; back from the sets expects `dashboard`
  - "the phrase sets screen › turning a set off and on": waits for `dashboard` in place of `DEFAULT_FIRST`, then `openSet('default')` where it reads that set; calls `openMine()` or `openSet(id)` before reading cards, leaves, 「直す」 or `said-count`; reaches the phrase sets through `sets-button`; drops assertions on `phrase-sets-row`; back from the sets expects `dashboard`
  - "the phrase sets screen › a masked leaf keeps its count": waits for `dashboard` in place of `DEFAULT_FIRST`, then `openSet('default')` where it reads that set; calls `openMine()` or `openSet(id)` before reading cards, leaves, 「直す」 or `said-count`
  - "the phrase sets screen › a failed switch": unchanged in its body; runs through the changed helpers
  - "the phrase sets screen › practice › practice leaves out a set that is off": calls `openMine()` or `openSet(id)` before reading cards, leaves, 「直す」 or `said-count`; calls `goHome()` before 「練習する」 or 「型の練習」 when not on home
  - "the phrase sets screen › practice › practice with the set on has both": calls `goHome()` before 「練習する」 or 「型の練習」 when not on home
  - "the phrase sets screen › practice › nothing to practise with every set off": waits for `dashboard` in place of `DEFAULT_FIRST`, then `openSet('default')` where it reads that set; calls `openMine()` or `openSet(id)` before reading cards, leaves, 「直す」 or `said-count`; calls `goHome()` before 「練習する」 or 「型の練習」 when not on home; reaches the phrase sets through `sets-button`; drops assertions on `phrase-sets-row`; back from the sets expects `dashboard`
  - "the phrase sets screen › practice › a phrase of one's own keeps 練習する with every set off": calls `goHome()` before 「練習する」 or 「型の練習」 when not on home
  - "the phrase sets screen › 自分のフレーズ on the sets screen": calls `openMine()` or `openSet(id)` before reading cards, leaves, 「直す」 or `said-count`; reaches the phrase sets through `sets-button`; drops assertions on `phrase-sets-row`; back from the sets expects `dashboard`
  - "the phrase sets screen › the contents of a set of the app": calls `openMine()` or `openSet(id)` before reading cards, leaves, 「直す」 or `said-count`; reaches the phrase sets through `sets-button`; drops assertions on `phrase-sets-row`; back from the sets expects `dashboard`; drops its assertions on 「書き出す」
  - "the phrase sets screen › the contents of 自分のフレーズ": calls `openMine()` or `openSet(id)` before reading cards, leaves, 「直す」 or `said-count`; drops its assertions on 「書き出す」
  - "the phrase sets screen › adding, editing and deleting from 自分のフレーズ": calls `openMine()` or `openSet(id)` before reading cards, leaves, 「直す」 or `said-count`
  - "the phrase sets screen › adding several from 自分のフレーズ": unchanged in its body; runs through the changed helpers
  - "the phrase sets screen › an empty 自分のフレーズ": waits for `dashboard` in place of `DEFAULT_FIRST`, then `openSet('default')` where it reads that set; calls `openMine()` or `openSet(id)` before reading cards, leaves, 「直す」 or `said-count`; reaches the phrase sets through `sets-button`; drops assertions on `phrase-sets-row`; back from the sets expects `dashboard`
  - "the phrase sets screen › the contents of a set that is off": calls `openMine()` or `openSet(id)` before reading cards, leaves, 「直す」 or `said-count`; reaches the phrase sets through `sets-button`; drops assertions on `phrase-sets-row`; back from the sets expects `dashboard`
  - "the phrase sets screen › back from the contents": reaches the phrase sets through `sets-button`; drops assertions on `phrase-sets-row`; back from the sets expects `dashboard`
  - "the phrase sets screen › back to the contents": calls `openMine()` or `openSet(id)` before reading cards, leaves, 「直す」 or `said-count`
  - "the phrase sets screen › 自分のフレーズ off": calls `goHome()` before 「練習する」 or 「型の練習」 when not on home; reaches the phrase sets through `sets-button`; drops assertions on `phrase-sets-row`; back from the sets expects `dashboard`
  - "the phrase sets screen › the contents look themed": unchanged in its body; runs through the changed helpers
  - "the phrase sets screen › the switches look themed": unchanged in its body; runs through the changed helpers
  - "the phrase sets screen › making a set": calls `openMine()` or `openSet(id)` before reading cards, leaves, 「直す」 or `said-count`
  - "the phrase sets screen › a set of one's own on the sets screen": waits for `dashboard` in place of `DEFAULT_FIRST`, then `openSet('default')` where it reads that set; reaches the phrase sets through `sets-button`; drops assertions on `phrase-sets-row`; back from the sets expects `dashboard`
  - "the phrase sets screen › turning a set of one's own off": calls `openMine()` or `openSet(id)` before reading cards, leaves, 「直す」 or `said-count`; calls `goHome()` before 「練習する」 or 「型の練習」 when not on home; reaches the phrase sets through `sets-button`; drops assertions on `phrase-sets-row`; back from the sets expects `dashboard`
  - "the phrase sets screen › adding into a set of one's own": calls `openMine()` or `openSet(id)` before reading cards, leaves, 「直す」 or `said-count`
  - "the phrase sets screen › editing a set": calls `openMine()` or `openSet(id)` before reading cards, leaves, 「直す」 or `said-count`
  - "the phrase sets screen › a failed edit of a set": unchanged in its body; runs through the changed helpers
  - "the phrase sets screen › deleting a set": unchanged in its body; runs through the changed helpers
  - "the phrase sets screen › a failed delete of a set": unchanged in its body; runs through the changed helpers
  - "the phrase sets screen › back from the sheet": unchanged in its body; runs through the changed helpers
  - "the phrase sets screen › no pencil on the sets of the app": reaches the phrase sets through `sets-button`; drops assertions on `phrase-sets-row`; back from the sets expects `dashboard`
  - "the phrase sets screen › the sheet looks themed": unchanged in its body; runs through the changed helpers
  - "no screen shows kotonoha": opens 「自分のフレーズ」 with `openMine()` before opening the registration from home (in the contents 「フレーズを足す」 is `set-add-phrase`), and checks `sets-button` where it checked `add-button`; calls `goHome()` before 「練習する」 or 「型の練習」 when not on home; reaches the phrase sets through `sets-button`; drops assertions on `phrase-sets-row`; back from the sets expects `dashboard`
- In `src/Practice.test.tsx`:
  - "practice ends when the queue is empty": 「一覧に戻る」 becomes 「ホームに戻る」
  - "buttons of practice": 「一覧に戻る」 becomes 「ホームに戻る」
  - "ten leaves on the end screen": 「一覧に戻る」 becomes 「ホームに戻る」
  - "every text has a palette colour and the typeface": 「一覧に戻る」 becomes 「ホームに戻る」
  - "every text on the end screen with no leaf": 「一覧に戻る」 becomes 「ホームに戻る」
  - "nothing is spoken by itself": 「一覧に戻る」 becomes 「ホームに戻る」
  - "speech stops when the showing changes › やめる and 一覧に戻る": 「一覧に戻る」 becomes 「ホームに戻る」
  - "a phrase of a pattern that comes back": 「一覧に戻る」 becomes 「ホームに戻る」

- `src/Icon.test.tsx`: unchanged (a new test is added for `book`)

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | (In `src/dashboard.test.ts` every time is built as a local date, such as `new Date(2026, 6, 1, 12)`.) `dashboardOf` counts the leaves of the given phrases only, and `gainThisWeek` counts a phrase turned this week but not one turned before Monday | `src/dashboard.test.ts`: "leaves"; "gain this week" (now a Wednesday; one phrase `ok` on Monday and Tuesday, one `ok` the Thursday and Friday before) |
| AC-2 | `today` counts today's attempts and those `ok`, not yesterday's | `src/dashboard.test.ts`: "today" |
| AC-3 | `streak.current` is 3 for attempts on the three days up to today, still 3 when the last of them is yesterday, 0 when the last is two days ago; `longest` is the longest run (5 for a run of 5 ten days ago) | `src/dashboard.test.ts`: "streak" |
| AC-4 | `days` has 28 entries from the Monday three weeks back to this Sunday, with the tries per day and `future` after today, also across a month end | `src/dashboard.test.ts`: "four weeks" (now 2026-07-01, a Wednesday: first `2026-06-08`, last `2026-07-05`, four `future`) |
| AC-5 | `patterns` gives the distinct `chunkId`s and those with a `turned` phrase | `src/dashboard.test.ts`: "patterns" |
| AC-6 | Home shows `dashboard` with the panels in order (`dash-leaves`, `dash-today`, `dash-streak`, `dash-weeks`, `dash-patterns`), no `phrase-card`, no 「書き出す」, no `add-button`, and no panel title (inside each `dash-*` panel the only texts are those The changes lists for it); the counts follow the seeded attempts (言えた, もうちょい, まだ, 「今週 +1」, 「12」「回練習」「言えた 9回」, 「続けて」 with the seeded current run and 「いちばん長く N日」 with the seeded longest, which differ); with no phrase turned this week `dash-gain` is not shown | `src/App.test.tsx`: "the dashboard" (seeded through the repositories, clock set) |
| AC-7 | A set that is off leaves its phrases out of the leaf counts and the patterns panel goes while the pattern set is off; its attempts still count in 「今日」, in the streak number and in the label of today's `dash-day` | `src/App.test.tsx`: "the dashboard leaves out sets that are off" (clock set with Jest fake timers to a Wednesday; attempts seeded at local times such as `new Date(2026, 6, 1, 12)`) |
| AC-8 | The panels, cells and bars have the look in "The changes" (colours, borders, radii, the leaf bar segments, the cell fills for 0, 1, 4, 5, 9 and 10 tries, today's border, future cells, the patterns bar width, the leaf bar all `palette.leafPale` with no phrase); `dash-patterns` is not shown while the pattern set is on with no phrase | `src/App.test.tsx`: "the look of the dashboard" (clock set as in AC-7) |
| AC-9 | The cells carry 「M月D日 N回」 labels (none on a future cell), and the leaves in `dash-leaves` are decorative so that only the names 言えた, もうちょい and まだ are read | `src/App.test.tsx`: "the dashboard reads aloud" (clock set as in AC-7) |
| AC-10 | `sets-button` (role, label 「フレーズ集」, `book` icon, 56 × 56) opens the phrase sets; back returns to `dashboard`; the Android back does the same | `src/App.test.tsx`: "the book opens the phrase sets" |
| AC-11 | 「型の練習」 sits in `dash-patterns` and starts the pattern practice as before | `src/App.test.tsx`: "型の練習 in the patterns panel"; the pattern practice tests listed above pass |
| AC-12 | Settings has no `phrase-sets-row`; the rest of it is unchanged | `src/App.test.tsx`: "the settings screen" passes; `git grep -n "phrase-sets-row" -- src` prints nothing |
| AC-13 | The end of practice says 「ホームに戻る」 and returns to `dashboard` | `src/Practice.test.tsx` and `src/App.test.tsx`, changed as above |
| AC-14 | `Icon` draws `book` | `src/Icon.test.tsx`: "book" |
| AC-15 | Every text uses the palette and the typeface on home | `src/App.test.tsx`: "the dashboard looks themed" calls `expectEveryTextThemed()`; Check A of spec 013 prints nothing |
| AC-16 | The tests change only as "Existing tests this spec changes" says, and pass | `npm run test` passes; `git diff --name-only origin/main...HEAD -- ':(glob)src/**/*.test.ts*'` prints only `src/App.test.tsx`, `src/Practice.test.tsx`, `src/Icon.test.tsx` and `src/dashboard.test.ts`; the `test('…'` names in `src/App.test.tsx` on `origin/main` that are missing on `HEAD` are exactly the seven listed as removed; the verifier reads the diff and finds, besides added tests and helpers, only the changes that section lists |
| AC-17 | Nothing outside the scope changes | `git diff --name-only origin/main...HEAD` prints only `src/dashboard.ts`, `src/App.tsx`, `src/Settings.tsx`, `src/Practice.tsx`, `src/Icon.tsx`, the test files of AC-16, `docs/decisions/008-home-dashboard-and-phrase-sets.md`, `docs/decisions/008-home-dashboard-and-phrase-sets.ja.md`, `specs/051-home-dashboard.md` and files under `.koba/` |
| AC-18 | Decision 008 records the two decisions | `git grep -n "spec 051" -- docs/decisions/008-home-dashboard-and-phrase-sets.md` prints lines naming 「書き出す」 and 「型の練習」, and `git grep -n "仕様 051" -- docs/decisions/008-home-dashboard-and-phrase-sets.ja.md` the same; `sed -n '/^## Not decided here/,$p' docs/decisions/008-home-dashboard-and-phrase-sets.md` and `sed -n '/^## この決定で決めないこと/,$p' docs/decisions/008-home-dashboard-and-phrase-sets.ja.md` print neither 「書き出す」 nor 「型の練習」 |

## Notes

- **The mock.** `design/dashboard.html`, the screen 「ホーム（ダッシュボード）」. Where the mock and a criterion differ, the criterion wins.
- **Removed tests.** The seven tests removed whole test what this spec takes away (「書き出す」 and the settings row).
- **e2e** is outside the gate; the flows that use the list on home break and are fixed in a follow-up.

## Decisions for a human

- **Which figures count sets that are off.** The leaves and the patterns leave them out (decision 008); 「今日」, the streak and the four weeks count every attempt, since they are a record of practice
- **「今週 +N」** counts phrases that reached 言えた since Monday; it is not shown when N is 0
- **The streak** still counts through yesterday until the day ends, so it does not drop to 0 in the morning
- **The calendar levels** are 1–4, 5–9 and 10 or more tries a day (the assistant's proposal)
- **「書き出す」 is dropped** (the owner on #200), and 「型の練習」 moves into the patterns panel (the assistant's proposal; the mock does not draw it)
- **「一覧に戻る」 becomes 「ホームに戻る」**
