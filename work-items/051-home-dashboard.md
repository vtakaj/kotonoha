# Work item 051: Home becomes a dashboard

## Request

- #200 and decision 008, points 1 and 2: home shows how far the learner has come instead of the list of phrases. 「練習する」 stays; a book button beside it opens the phrase sets. The list is seen in the contents of a set (spec 048).
- The owner on #200: no titles on the panels; 「書き出す」 is not needed.

## What we know

- Every attempt has its time (`attempts.at`); the leaf of a phrase comes from its attempts (`leafState`), named 言えた／もうちょい／まだ since spec 050.
- Sets that are off are left out of practice (spec 047); the pattern set gives `chunkEntries` with a `chunkId` per phrase (spec 034).
- Mock: `design/dashboard.html`, the screen 「ホーム（ダッシュボード）」.

## Decisions

1. The figures are worked out by a pure function in a new `src/dashboard.ts`, tested on its own.
2. The leaf counts and the patterns count only the phrases of sets that are on; the day figures (today, streak, calendar) count every attempt, as a record of practice.
3. 「型の練習」 moves into the patterns panel. 「書き出す」 goes. The settings row 「フレーズ集」 goes.
4. The button at the end of practice says 「ホームに戻る」.

## Follow-ups

- The e2e flows that use the list on home or the ＋ button.
- The sheet of spec 049 rising under the status bar with the keyboard, and the delete dialog opening under the keyboard.
