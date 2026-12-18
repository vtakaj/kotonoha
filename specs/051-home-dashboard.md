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
- **`expectList()`** in "the system back on Android" checks `set-contents` and `set-add-phrase` (back from the registration, まとめて足す or フレーズを直す returns to the contents they were opened from, spec 048); a new `expectHome()` there checks `dashboard`, the header 「Hitokotome」 and `sets-button`
- **Changed tests** in `src/App.test.tsx` ("describe › test"; a test not listed is unchanged). Each line gives the change; lines in backticks are removed (`-`) or added (`+`) as written:
  - "a new install shows the default set": waits for `dashboard`; adds `goHome()`; and: `+ await openSet('default');`
  - "the top screen has no form": waits for `dashboard` in place of 「最初の1枚から。」
  - "フレーズを足す is always on the top screen": waits for `dashboard` in place of 「最初の1枚から。」; adds `goHome()`; `expectBookButton()` in place of `expectAddButton()`
  - "練習する in the middle, フレーズを足す as a + button": waits for `dashboard` in place of 「最初の1枚から。」; adds `goHome()`; presses `set-add-phrase` in place of the label 「フレーズを足す」; `expectBookButton()` in place of `expectAddButton()`; and: `- expect(order.indexOf('#add-button')).toBeGreaterThan(order.indexOf('練習する'));`; `- expect(screen.getByRole('header', { name: 'フレーズを足す' })).toBeTruthy();`; `+ expect(order.indexOf('#sets-button')).toBeGreaterThan(order.indexOf('練習する'));`; `+ await fireEvent.press(screen.getByTestId('sets-button'));`; `+ expect(screen.getByRole('header', { name: 'フレーズ集' })).toBeTruthy();`
  - "the + button with no phrase": waits for `dashboard` in place of 「最初の1枚から。」; and: `- expect(screen.getByTestId('add-button')).toBeTruthy();`; `- await fireEvent.press(screen.getByTestId('add-button'));`; `- expect(screen.getByRole('header', { name: 'フレーズを足す' })).toBeTruthy();`; `+ expect(screen.getByTestId('sets-button')).toBeTruthy();`; `+ await fireEvent.press(screen.getByTestId('sets-button'));`; `+ expect(screen.getByRole('header', { name: 'フレーズ集' })).toBeTruthy();`
  - "the home screen has no tagline": waits for `dashboard` in place of 「最初の1枚から。」
  - "the empty top screen": waits for `dashboard`; adds `openMine()`
  - "the registration screen": waits for `dashboard` in place of 「最初の1枚から。」; adds `openMine()`; presses `set-add-phrase` in place of the label 「フレーズを足す」; and: `- expect(screen.queryByRole('button', { name: 'フレーズを足す' })).toBeNull();`; `+ expect(screen.queryByTestId('sets-button')).toBeNull();`
  - "a phrase is registered and the screen stays open": waits for `dashboard` in place of 「最初の1枚から。」; adds `openMine()`; presses `set-add-phrase` in place of the label 「フレーズを足す」
  - "the registration screen hides the list": waits for `dashboard` in place of 「最初の1枚から。」; presses `set-add-phrase` in place of the label 「フレーズを足す」
  - "several phrases in a row": waits for `dashboard` in place of 「最初の1枚から。」; adds `openMine()`; presses `set-add-phrase` in place of the label 「フレーズを足す」
  - "nothing is registered when a field is empty": waits for `dashboard` in place of 「最初の1枚から。」; adds `openMine()`; adds `goHome()`; presses `set-add-phrase` in place of the label 「フレーズを足す」; and: `+ expect(screen.queryByTestId('phrase-native')).toBeNull();`; `- expect(screen.queryByTestId('phrase-native')).toBeNull();`
  - "the registration screen starts clean": waits for `dashboard` in place of 「最初の1枚から。」; adds `openMine()`; adds `goHome()`; presses `set-add-phrase` in place of the label 「フレーズを足す」
  - "newer phrases appear at the top": waits for `dashboard` in place of 「最初の1枚から。」
  - "a registered phrase is listed with both sentences and the fields are emptied": waits for `dashboard` in place of 「最初の1枚から。」; adds `openMine()`; adds `goHome()`; presses `set-add-phrase` in place of the label 「フレーズを足す」
  - "the list shows the leaf of each phrase": waits for `dashboard` in place of 「最初の1枚から。」; adds `openMine()`; adds `goHome()`
  - "practice starts with ten phrases, the oldest new one first": waits for `dashboard` in place of 「最初の1枚から。」; adds `goHome()`
  - "what was missed comes first next time": waits for `dashboard` in place of 「最初の1枚から。」; adds `goHome()`; 「一覧に戻る」 becomes 「ホームに戻る」
  - "a failed save does not turn a leaf": adds `openMine()`; 「一覧に戻る」 becomes 「ホームに戻る」
  - "the list shows the new state after practice": adds `openMine()`; 「一覧に戻る」 becomes 「ホームに戻る」
  - "a phrase that could not be said stays pale": adds `openMine()`
  - "no mark, pale leaf": waits for `dashboard`; adds `openMine()`
  - "the list shows a result whose save finished after practice ended": adds `openMine()`
  - "the registration screen offers pasting": waits for `dashboard` in place of 「最初の1枚から。」; adds `openMine()`; presses `set-add-phrase` in place of the label 「フレーズを足す」
  - "the paste screen": waits for `dashboard` in place of 「最初の1枚から。」
  - "the pairs are shown before saving": waits for `dashboard` in place of 「最初の1枚から。」
  - "the pairs are registered in pasted order": waits for `dashboard` in place of 「最初の1枚から。」; adds `goHome()`; and: `- await screen.findByText('練習する');`; `+ await screen.findByText('練習する');`
  - "nothing was read › %s": waits for `dashboard` in place of 「最初の1枚から。」
  - "a failed save leaves the leaf pale": adds `openMine()`
  - "the top screen has the new look": waits for `dashboard` in place of 「最初の1枚から。」; adds `goHome()`; and: `- // One decorative leaf, drawn as 言えた; it is hidden from accessibility.`; `- const marks = screen.getAllByTestId('leaf-mark', { includeHiddenElements: true });`; `- expect(marks).toHaveLength(1);`; `+ // One decorative leaf in the brand row, drawn as 言えた; it is hidden from accessibility. The leaves of the panel are marks too.`; `+ const brandMarks = () => within(screen.getByText('Hitokotome').parent!).getAllByTestId('leaf-mark', { includeHiddenElements: true });`; `+ expect(brandMarks()).toHaveLength(1);`; `+ expect(screen.getAllByTestId('leaf-mark', { includeHiddenElements: true })).toHaveLength(4);`; `- expect(screen.getAllByTestId('leaf-mark', { includeHiddenElements: true })).toHaveLength(1);`; `+ expect(brandMarks()).toHaveLength(1);`
  - "the header is small and centred": waits for `dashboard` in place of 「最初の1枚から。」
  - "a phrase is a card": waits for `dashboard` in place of 「最初の1枚から。」
  - "the registration screen has the new look": waits for `dashboard` in place of 「最初の1枚から。」; adds `openMine()`; presses `set-add-phrase` in place of the label 「フレーズを足す」
  - "the paste screen has the new look": waits for `dashboard` in place of 「最初の1枚から。」
  - "buttons of the top, registration and paste screens": waits for `dashboard` in place of 「最初の1枚から。」; adds `openMine()`; adds `goHome()`; presses `set-add-phrase` in place of the label 「フレーズを足す」; `expectBookButton()` in place of `expectAddButton()`
  - "every text has a palette colour and the typeface": waits for `dashboard` in place of 「最初の1枚から。」; adds `openMine()`; adds `goHome()`; presses `set-add-phrase` in place of the label 「フレーズを足す」
  - "the status bar is dark": waits for `dashboard` in place of 「最初の1枚から。」; adds `openMine()`; presses `set-add-phrase` in place of the label 「フレーズを足す」
  - "phrases are stickers": waits for `dashboard` in place of 「最初の1枚から。」
  - "the fields": waits for `dashboard` in place of 「最初の1枚から。」; presses `set-add-phrase` in place of the label 「フレーズを足す」
  - "the count follows a practice": waits for `dashboard`; adds `openMine()`; 「一覧に戻る」 becomes 「ホームに戻る」
  - "a corrected phrase keeps its place and its leaf": adds `openMine()`; adds `goHome()`
  - "a removed phrase leaves the list": adds `openMine()`; adds `goHome()`
  - "a failed share": and: `- await fireEvent.press(screen.getByRole('button', { name: '書き出す' }));`; `- expect(await screen.findByText('書き出せませんでした')).toBeTruthy();`; `- const order = treeOrder();`; `- expect(order.indexOf('書き出せませんでした')).toBeGreaterThan(order.indexOf('書き出す'));`; `- let finish!: () => void;`; `- share.mockImplementationOnce(`; `- () =>`; `- new Promise((resolve) => {`; `- finish = () => resolve({ action: Share.sharedAction, activityType: undefined });`; `- }),`; `- );`; `- await fireEvent.press(screen.getByRole('button', { name: '書き出す' }));`; `- expect(share).toHaveBeenCalledTimes(2);`; `- expect(screen.queryByText('書き出せませんでした')).toBeNull();`; `- await act(async () => {`; `- finish();`; `- });`; `- expect(screen.queryByText('書き出せませんでした')).toBeNull();`; `+ expect(share).not.toHaveBeenCalled();`
  - "the system back on Android › back on フレーズを足す shows the list": waits for `dashboard` in place of 「最初の1枚から。」; adds `openMine()`; presses `set-add-phrase` in place of the label 「フレーズを足す」
  - "the system back on Android › back on まとめて足す, the text step, shows the list": waits for `dashboard` in place of 「最初の1枚から。」
  - "the system back on Android › back during practice shows the list and keeps the marked result": adds `openMine()`; and: `- expectList();`; `+ expectHome();`
  - "the system back on Android › back at the end of practice shows the list": and: `- expectList();`; `+ expectHome();`
  - "the system back on Android › back on the list is not handled": adds `goHome()`; and: `+ // On the contents the key closes them; on home it is left to the system.`; `- expectList();`; `+ expectHome();`
  - "pattern practice starts from the home screen": and: `- expect(order.indexOf('型の練習')).toBeLessThan(order.indexOf('#add-button'));`
  - "no pattern practice without the chunk set": waits for `dashboard` in place of 「最初の1枚から。」; adds `goHome()`
  - "pattern practice ends with the end screen": 「一覧に戻る」 becomes 「ホームに戻る」; and: `+ await openSet(CHUNK_SET.id);`
  - "the gear opens the settings": waits for `dashboard` in place of 「最初の1枚から。」; adds `openMine()`; adds `goHome()`; presses `set-add-phrase` in place of the label 「フレーズを足す」; and: `- expect(screen.getByTestId('settings-button')).toBeTruthy();`; `+ expect(screen.getByTestId('settings-button')).toBeTruthy();`
  - "the settings screen": waits for `dashboard` in place of 「最初の1枚から。」; adds `goHome()`; and: `+ expect(screen.queryByText('フレーズ集')).toBeNull();`
  - "back from the settings": waits for `dashboard` in place of 「最初の1枚から。」; adds `goHome()`; and: `- expect(screen.getByText('Good morning')).toBeTruthy();`; `+ expect(screen.getByTestId('dashboard')).toBeTruthy();`; `- expect(screen.getByText('Good morning')).toBeTruthy();`; `+ expect(screen.getByTestId('dashboard')).toBeTruthy();`
  - "the chosen delay is used and kept": waits for `dashboard` in place of 「最初の1枚から。」; adds `goHome()`; and: `- await screen.findByText('Good morning');`
  - "a failed save of the delay": waits for `dashboard` in place of 「最初の1枚から。」
  - "the look of the choices": waits for `dashboard` in place of 「最初の1枚から。」
  - "the phrase sets screen › back from the phrase sets": waits for `dashboard` in place of `DEFAULT_FIRST`; and: `- expect(screen.getByRole('header', { name: '設定' })).toBeTruthy();`; `- expect(screen.getByTestId('phrase-sets-row')).toBeTruthy();`; `+ expect(screen.getByTestId('dashboard')).toBeTruthy();`; `- await fireEvent.press(screen.getByTestId('phrase-sets-row'));`; `+ await fireEvent.press(screen.getByTestId('sets-button'));`; `- expect(screen.getByRole('header', { name: '設定' })).toBeTruthy();`; `+ expect(screen.getByTestId('dashboard')).toBeTruthy();`
  - "the phrase sets screen › no set": waits for `dashboard` in place of 「最初の1枚から。」
  - "the phrase sets screen › turning a set off and on": waits for `dashboard` in place of `DEFAULT_FIRST`; adds `goHome()`; and: `- // The home list: the phrases of the set keep their cards, pencil and count; only the leaf is masked.`; `+ // The contents: the phrases of the set keep their cards and count; only the leaf is masked.`; `- await fireEvent.press(screen.getByTestId('back-button'));`; `+ await openSet('chunks-1');`; `- expect(within(chunkCard()).getByRole('button', { name: '直す' })).toBeTruthy();`; `+ expect(screen.getAllByTestId('leaf-off')).toHaveLength(64);`; `+ await openSet('default');`; `- expect(screen.getAllByTestId('leaf-off')).toHaveLength(64);`; `- await fireEvent.press(screen.getByTestId('back-button'));`; `+ await openSet('chunks-1');`
  - "the phrase sets screen › a masked leaf keeps its count": waits for `dashboard` in place of `DEFAULT_FIRST`; and: `+ await openSet('chunks-1');`; `- expect(within(card).getByRole('button', { name: '直す' })).toBeTruthy();`
  - "the phrase sets screen › practice › nothing to practise with every set off": waits for `dashboard` in place of `DEFAULT_FIRST`; adds `goHome()`; and: `- // The list is still there, masked.`; `- expect(screen.getAllByTestId('phrase-card')).toHaveLength(94);`; `- expect(screen.getAllByTestId('leaf-off')).toHaveLength(94);`; `+ // The phrases are still in the contents, masked.`; `+ await openSet('default');`; `+ expect(screen.getAllByTestId('phrase-card')).toHaveLength(30);`; `+ expect(screen.getAllByTestId('leaf-off')).toHaveLength(30);`; `+ await openSet('chunks-1');`; `+ expect(screen.getAllByTestId('phrase-card')).toHaveLength(64);`; `+ expect(screen.getAllByTestId('leaf-off')).toHaveLength(64);`; `- await fireEvent.press(screen.getByTestId('back-button'));`
  - "the phrase sets screen › practice › a phrase of one's own keeps 練習する with every set off": waits for `dashboard`; and: `- await screen.findByText('おはよう');`
  - "the phrase sets screen › 自分のフレーズ on the sets screen": waits for `dashboard`; and: `- await screen.findByText('ありがとう');`
  - "the phrase sets screen › the contents of a set of the app": waits for `dashboard`; and: `- await screen.findByText('ありがとう');`; `- expect(screen.queryByText('書き出す')).toBeNull();`
  - "the phrase sets screen › the contents of 自分のフレーズ": and: `- expect(screen.queryByText('書き出す')).toBeNull();`
  - "the phrase sets screen › an empty 自分のフレーズ": waits for `dashboard` in place of `DEFAULT_FIRST`
  - "the phrase sets screen › the contents of a set that is off": waits for `dashboard`; and: `- await screen.findByText('ありがとう');`
  - "the phrase sets screen › back from the contents": waits for `dashboard`; and: `- await screen.findByText('ありがとう');`
  - "the phrase sets screen › 自分のフレーズ off": adds `openMine()`; adds `goHome()`; and: `- await fireEvent.press(screen.getByTestId('back-button'));`; `- await fireEvent.press(screen.getByTestId('back-button'));`
  - "the phrase sets screen › a set of one's own on the sets screen": waits for `dashboard` in place of `DEFAULT_FIRST`
  - "the phrase sets screen › turning a set of one's own off": adds `goHome()`; and: `- await fireEvent.press(screen.getByTestId('back-button'));`; `+ await openSet(id);`
  - "the phrase sets screen › no pencil on the sets of the app": waits for `dashboard`; and: `- await screen.findByText('ありがとう');`
  - "no screen shows kotonoha": adds `openMine()`; adds `goHome()`; presses `set-add-phrase` in place of the label 「フレーズを足す」; and: `+ noOldName();`; `+ await openSettings();`; `+ noOldName();`; `+ await fireEvent.press(screen.getByTestId('back-button'));`; `- await fireEvent.press(screen.getByTestId('back-button'));`
- A test added on the base after this spec was approved may get only the helper changes above (waiting for `dashboard`, `openMine()`, `openSet(id)`, `goHome()`)
- **Changed tests** in `src/Practice.test.tsx`:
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
| AC-1 | (In `src/dashboard.test.ts` every time is built as a local date, such as `new Date(2026, 6, 1, 12)`.) `dashboardOf` counts the leaves of the given phrases only, and `gainThisWeek` counts a phrase turned this week but not one turned before Monday | `src/dashboard.test.ts`: "leaves"; "gain this week" (now a Wednesday; one phrase `ok` on Monday and Tuesday, one `ok` the Thursday and Friday before, one `ok` on the Sunday before and on Monday (counts), one `ok` on the Saturday and Sunday before (does not count)) |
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
| AC-16 | The tests change only as "Existing tests this spec changes" says, and pass | `npm run test` passes; `git diff --name-only origin/main...HEAD -- ':(glob)src/**/*.test.ts*'` prints only `src/App.test.tsx`, `src/Practice.test.tsx`, `src/Icon.test.tsx` and `src/dashboard.test.ts`; the removed `test(` lines in `git diff -G "^[[:space:]]*test[.(]" origin/main...HEAD -- src/App.test.tsx` are exactly the seven listed as removed; the verifier reads the diff and finds, besides added tests and helpers, only the changes that section lists |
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
