---
id: 061
title: The 3-second challenge — the Japanese, three seconds on a draining bar, then the first words
status: done                 # draft / approved / done (only a human can set approved)
work_item: work-items/061-three-second-challenge.md
irreversible: []
issues: [250]
human_check: [the owner tries the challenge on a build after the merge and compares it with the two challenge screens of design/home-first-words.html (PR #255; if not merged, on its branch)]
---

## Order

This spec needs the code of specs 059 (`today-card`, `firstOf` in `src/todayPattern.ts`) and 060 (`last-said`) on the base branch: it is run only after both are merged. Before the run, the order tests of 059 and 060 are read again; if one asserts that two panels are next to each other or gives the exact list of the dashboard's children, this spec is amended to name it as a test that changes (issue #174).

## Purpose

Someone who wants to feel "get the first words out fast" can take a short challenge from home: a Japanese sentence, three seconds on a draining bar, then the first words to check against what they said.

## Scope

- In scope: a new screen `src/Challenge.tsx` and its test `src/Challenge.test.tsx`; a new function in `src/practiceSelection.ts` and its test in `src/practiceSelection.test.ts`; `src/App.tsx` (the entry on home and opening the screen); new tests in `src/App.test.tsx`
- Out of scope: `src/Practice.tsx` and phrase or pattern practice; `src/storage/**` (nothing is saved); the leaves, today's count and the streak (the challenge does not change them); the delay setting; scenes (#251)

## The changes

1. **The phrases.** `selectChallenge(entries, attempts)`, with `entries` the chunk-set phrases that are on (`{ chunkId, phrase }[]`, as `onChunkEntries`), returns up to 5 `{ phrase, pattern }` (`pattern` the chunk's pattern in `CHUNK_SET`): first the phrases whose leaf is not `turned`, then the others, each group in the order of `entries`; at most one phrase per chunk.
2. **The entry.** When `selectChallenge` gives at least one phrase, home shows a row (`testID="challenge-entry"`, `accessibilityRole="button"`, label 「3秒チャレンジ」) in the blue sticker colour (`palette.sticker4`) with the line colour border: a short bar icon on the left (a rounded bar, part filled in `palette.accent`), 「3秒で言える？」 (heavy, 18) over 「日本語を見て、出だしをすぐ口に」 (soft, 13), and a chevron on the right. It sits under `last-said` when that is there, else under `today-card` when that is there, else at the top, above `dash-leaves`. Pressing it opens the challenge with the phrases of change 1, fixed when it opens.
3. **Waiting.** For each phrase: a chip 「残り n」 (n = phrases not yet done, counting this one) at the top left and 「やめる」 at the top right, as in practice; then 「3秒で、出だしを言ってみよう」 and a card in `palette.sticker4` with the phrase's `native` (heavy) and under it a bar that drains from full to empty in 3000 ms, in `palette.accent` (`testID="challenge-bar"`). No number of seconds is shown. The marks 「言えなかった」 and 「言えた」 are shown disabled.
4. **Time up.** At 3000 ms: 「出だしはこれ」 above the card; in the card the `native`, then `firstOf(pattern)` (heavy, 36, `testID="challenge-first"`), then the phrase's `target` (soft, 16, `testID="challenge-target"`); under the card the leaf (`turned`, decorative) with 「出だしが出れば、あとは続くよ」, and a 「聞く」 button that speaks the `target` as practice does (`speak`). The marks become enabled.
5. **Marks.** 「言えた」 or 「言えなかった」 goes to the next phrase, which starts at waiting again. Nothing is saved: no attempt is added and home's figures do not change.
6. **The end.** After the last phrase: the leaf, 「おつかれさま」, 「{言えた数} / {phrases} 言えた」 (`testID="challenge-score"`), and a primary button 「ホームへ」 that closes the challenge. 「やめる」 closes it at any time. Closing stops speech and leaves no timer.
7. **No chunk set.** With no chunk-set phrase on, there is no entry.

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | `selectChallenge` with 7 chunks of two phrases each, chunk 2's phrases `turned`: 5 phrases, one per chunk, chunks 1, 3, 4, 5, 6 in that order, each `pattern` equal to its chunk's pattern in `CHUNK_SET`; when chunk 1's first phrase is `turned` and its second is not, chunk 1 gives its second phrase; with all `turned`, chunks 1 to 5; with 2 chunks, 2 phrases; with none, an empty list | `src/practiceSelection.test.ts`: "the phrases of the challenge" |
| AC-2 | Waiting: at 0 ms 「残り 5」, 「3秒で、出だしを言ってみよう」, the native, `challenge-bar`, both marks disabled, and no `challenge-first`, no `challenge-target`, no text of the target and no 「聞く」; at 2999 ms the same | `src/Challenge.test.tsx`: "three seconds with the Japanese only" |
| AC-3 | The bar runs one `Animated.timing` to 0 over 3000 ms from full; no text other than 「3秒で、出だしを言ってみよう」 matches `/\d+(\.\d+)?\s*(秒|s)\b/`, and no text changes between 0 ms and 2999 ms | `src/Challenge.test.tsx`: "the bar drains in three seconds" |
| AC-4 | At 3000 ms: 「出だしはこれ」, `challenge-first` equals `firstOf(pattern)`, `challenge-target` the target, the cheer, 「聞く」 (pressing it calls `speak` with the target), both marks enabled | `src/Challenge.test.tsx`: "the first words when time is up" |
| AC-5 | 「言えた」 on phrase 1 and 「言えなかった」 on phrase 2 show phrase 2 then 3 at waiting, with 「残り 4」 then 「残り 3」; the screen takes no save callback in its props, and in `App.test.tsx` the attempts in storage are the same before and after a whole challenge | `src/Challenge.test.tsx`: "the marks go on"; `src/App.test.tsx`: "the challenge saves nothing" |
| AC-6 | After five marks (3 言えた): `challenge-score` reads 「3 / 5 言えた」 and 「ホームへ」 closes the challenge | `src/Challenge.test.tsx`: "the end of the challenge" |
| AC-7 | 「やめる」 while waiting, at time up and on the end screen closes it; after each, `jest.getTimerCount()` is 0 and `stopSpeaking` was called | `src/Challenge.test.tsx`: "やめる closes and leaves no timer" |
| AC-8 | With the chunk set on, home shows `challenge-entry` (role button, label 「3秒チャレンジ」, 「3秒で言える？」) before `dash-leaves`, checked in both layouts: with no `ok` attempt it comes right after `today-card`, and after a phrase was said it comes right after `last-said`; pressing it opens the challenge with 「残り 5」; closing brings home back | `src/App.test.tsx`: "home has the 3-second challenge" |
| AC-9 | With the chunk set off there is no `challenge-entry` | `src/App.test.tsx`: "no challenge without the chunk set" |
| AC-10 | The looks: the entry and the card in `palette.sticker4`; the bar in `palette.accent`; `challenge-first` heavy at 36; every text of the entry and the screen has a palette colour and the typeface; buttons at least 44 high | `src/Challenge.test.tsx`: "the look of the challenge"; `src/App.test.tsx`: "the look of the entry" |
| AC-11 | Existing tests are not changed, except the one line named below | `git diff --numstat origin/main...HEAD -- src/practiceSelection.test.ts` shows 0 deleted lines; `git diff --numstat origin/main...HEAD -- src/App.test.tsx` shows 1 deleted line, the one of "the row sits under today's card" named below |
| AC-12 | Nothing else changes | `git diff --name-only origin/main...HEAD` prints only `src/Challenge.tsx`, `src/Challenge.test.tsx`, `src/practiceSelection.ts`, `src/practiceSelection.test.ts`, `src/App.tsx`, `src/App.test.tsx`, `specs/061-three-second-challenge.md`, `work-items/061-three-second-challenge.md`, and files under `.koba/evidence/061/` |
| AC-13 | The checks pass | `.koba/verify.sh` passes |

## Existing tests this spec changes

- `src/App.test.tsx` "the row sits under today's card" (spec 060): its line `expect(contents.indexOf('dash-leaves')).toBe(contents.indexOf('last-said') + 1);` asserts that the leaf counts come right after the row, and the entry now sits between them. That one line is replaced by `expect(contents.indexOf('challenge-entry')).toBe(contents.indexOf('last-said') + 1);` and `expect(contents.indexOf('dash-leaves')).toBe(contents.indexOf('challenge-entry') + 1);`. The rest of the test, including the part with the chunk set off (no entry there), stays as it is.

## Decisions for a human

- None open. The owner asked (2026-12-20) to work through the issues without stopping for questions; the choices are in the work item and on PR #255 (point 7), and can be changed there.
