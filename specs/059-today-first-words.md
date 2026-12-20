---
id: 059
title: Home opens with today's first words — the leaf says one pattern in a bubble, and a tap practises it
status: done                 # draft / approved / done (only a human can set approved)
work_item: work-items/059-today-first-words.md
irreversible: []
issues: [249, 253]
human_check: [the owner looks at home on a build after the merge and compares it with the top card of design/home-first-words.html (PR #255; if that PR is not merged yet, on its branch) — the leaf at 36 with the title left and the date right, the white bubble, the line-colour border, the 56-wide play button]
---

## Purpose

Someone who opens the app sees first what it is for: the first words of one phrase pattern, said by the leaf, large, at the top of home. One tap practises that pattern. The pattern changes each day.

## Scope

- In scope: a new module `src/todayPattern.ts` and its test `src/todayPattern.test.ts`; `src/App.tsx` (the card at the top of home, and starting practice of one pattern); new tests in `src/App.test.tsx`
- Out of scope: the rest of home (the leaf counts, today, the streak, the four weeks, the pattern progress and 「型の練習」 stay as they are and below the card); 「昨日言えた」 (#252), the 3-second challenge (#250), scenes (#251), the 「記録」 screen; `src/Practice.tsx`; `src/storage/**`; `src/phraseSets/chunkSet.ts`; `src/dashboard.ts`

## The changes

1. **Today's pattern.** `todayPattern({ entries, attempts, now })`, with `entries` the chunk-set phrases that are on (`{ chunkId, phrase }[]`, as `onChunkEntries` in `App.tsx`), returns `undefined` when `entries` is empty. Otherwise:
   - The candidates are the chunks of `CHUNK_SET`, in the order of `CHUNK_SET.chunks`, that have at least one entry. Of these, the ones with at least one phrase whose leaf (`leafState` of its attempts) is not `turned` come first as the pool; if there is none, the pool is all candidates.
   - The pattern of the day is the pool item at index `d mod (pool length)`, where `d` is the number of whole days from 1970-01-01 to the local date of `now` (local midnight to local midnight, so it is the same all day and changes at midnight).
   - It returns `{ chunkId, pattern, gloss, first, example, phrases }`: `first` as in change 2, `example` the `native` of the chunk's first phrase in `CHUNK_SET`, and `phrases` the entries' phrases of that chunk, in the order of `entries`.
2. **The first words of a pattern.** `firstOf(pattern)`: if the pattern starts with `~`, `"~ "` followed by the words up to the next `~`; otherwise the words before the first `~`. Spaces and a trailing comma are trimmed, and `...` is added. Examples: `"I'm about to ~"` → `"I'm about to..."`; `"Once we know ~, I'll ~"` → `"Once we know..."`; `"~ turned out to be ~"` → `"~ turned out to be..."`; `"Please ~ more slowly"` → `"Please..."`; `"Ideally, we'd ~"` → `"Ideally, we'd..."`.
3. **The card.** When `todayPattern` gives a pattern, home shows a card (`testID="today-card"`) at the top of the dashboard, above the leaf counts, in the yellow sticker colour (`palette.sticker1`) with the line colour border, as in the mock:
   - a head row: the leaf (`Leaf`, state `turned`, size 36, decorative) and 「今日のひとこと目」 on the left, the local date of `now` as `M月D日` on the right (`testID="today-date"`)
   - a bubble (white card, border) with `first` in the heavy face at 32 (`testID="today-first"`) and under it one soft line (`testID="today-cheer"`): 「出だしが言えたら、もう半分できてる！」, or 「はじめまして。出だしだけで十分だよ」 when there are no attempts at all
   - a foot row: the gloss (`testID="today-gloss"`, heavy, 16) over the example (soft, 13) on the left, and a round play button (the primary button with the `play` icon, 56 wide) on the right
   - The whole card is one button: `accessibilityRole="button"`, `accessibilityLabel` 「今日のひとこと目 {first} を練習する」. The play button is part of it (no second target).
   - When there is no pattern (the chunk set is off or has no phrase on), there is no card and home is as today.
4. **Practising it.** Pressing the card starts pattern practice with only that pattern: `patterns` becomes `[{ chunkId, pattern, gloss, phrases }]` of today's pattern, so practice shows its pattern card and then its phrases, as pattern practice does today. Closing practice comes back to home as today.
5. **The day.** The card follows `now`, so at midnight (spec 057) the date and, if the pool index moves, the pattern change without a reload.

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | `firstOf` gives the five examples of change 2, and `"I'm waiting for ~"` → `"I'm waiting for..."` | `src/todayPattern.test.ts`: "the first words of a pattern" |
| AC-2 | With entries for the first three chunks of `CHUNK_SET` and no attempts, `now` on local days d, d + 1, d + 2 (d with d mod 3 = 0) give chunks 1, 2, 3, and 23:59 and 00:00 of the same local day give the same chunk | `src/todayPattern.test.ts`: "one pattern a day, in the order of the set" |
| AC-3 | When every phrase of chunk 1 is `turned` (each said on two days) and chunks 2 and 3 are not, local days d and d + 1 (d mod 2 = 0) give chunk 2 then chunk 3, and chunk 1 on none of four days in a row; when all three are `turned`, days d, d + 1, d + 2 (d mod 3 = 0) give chunks 1, 2, 3 | `src/todayPattern.test.ts`: "the patterns not yet said come first" |
| AC-4 | No entries → `undefined`; `example` is the `native` of the chunk's first phrase in `CHUNK_SET`; `phrases` holds only that chunk's entries | `src/todayPattern.test.ts`: "nothing without the chunk set, and what a pattern carries" |
| AC-5 | With the chunk set on, home shows `today-card` above `dash-leaves` (its index in the dashboard's children is lower), with 「今日のひとこと目」, `today-date` as `M月D日` of the test's clock, `today-first` equal to `firstOf` of today's pattern, `today-gloss` its gloss, the example (the `native` of the pattern's first phrase in `CHUNK_SET`) inside `today-card`, and the cheer 「はじめまして。出だしだけで十分だよ」 with no attempts | `src/App.test.tsx`: "home opens with today's first words" |
| AC-6 | After one attempt is saved, the cheer is 「出だしが言えたら、もう半分できてる！」 | `src/App.test.tsx`: "the leaf cheers once something was said" |
| AC-7 | The card is one button labelled 「今日のひとこと目 {first} を練習する」 and nothing inside `today-card` has the `button` role; pressing it opens practice with the pattern card of that pattern, then only its phrases (those of the pattern in `CHUNK_SET`), and the end of practice; closing brings home back with the card | `src/App.test.tsx`: "the card practises today's pattern" |
| AC-8 | With the chunk set off (or all its phrases off), there is no `today-card` and the rest of home is unchanged | `src/App.test.tsx`: "no card without the chunk set" |
| AC-9 | At local midnight, without a reload, `today-date` moves to the next day and `today-first` moves to the next pattern of the pool (with three chunks and no attempts) | `src/App.test.tsx`: "the card moves to the next day at midnight" (fake timers, as spec 057) |
| AC-10 | The looks: the card's background is `palette.sticker1`; `today-first` uses the heavy face at size 32; every text of the card has a palette colour and the typeface | `src/App.test.tsx`: "the look of today's card" |
| AC-11 | Existing tests are not changed | `git diff --numstat origin/main...HEAD -- src/App.test.tsx` shows 0 deleted lines |
| AC-12 | Nothing else changes | `git diff --name-only origin/main...HEAD` prints only `src/todayPattern.ts`, `src/todayPattern.test.ts`, `src/App.tsx`, `src/App.test.tsx`, `specs/059-today-first-words.md`, `work-items/059-today-first-words.md`, and files under `.koba/evidence/059/` |
| AC-13 | The checks pass | `.koba/verify.sh` passes |

## Decisions for a human

- None open. The owner asked (2026-12-20) to work through the issues without stopping for questions; the choices taken are listed on PR #255 (points 1 to 3 and 6) and in the work item, and can be changed there.
