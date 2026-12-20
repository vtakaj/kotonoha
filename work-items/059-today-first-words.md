# Work item 059: Today's first words at the top of home

## Request

On 2026-12-20 the owner filed #249 (a 「今日のひとこと目」 card at the top of home: one chunk large, a tap starts practice, a new one each day) and #253 (the leaf says the first words in a bubble, cheering, not ordering). Both share one background: home is a dashboard of figures, so the app's point — getting the first words out fast — does not show. The owner asked to work through the issues without stopping for questions.

## What we know

- Home is the `Dashboard` in `src/App.tsx` (spec 051). Pattern practice is started by `startPatternPractice`, which sets `patterns` from `selectPatterns`; `Practice` shows a pattern card and then the pattern's phrases.
- The chunk set (`src/phraseSets/chunkSet.ts`) has 32 patterns, each with a Japanese gloss and two phrases. `onChunkEntries` in `App.tsx` gives the chunk-set phrases that are on.
- `leafState` gives `pale`, `turning` or `turned` for a phrase's attempts.
- `now` moves at midnight (spec 057).
- The mock is `design/home-first-words.html` (PR #255).

## Decisions

1. #249 and #253 are one card: the leaf's bubble holds the first words.
2. Today's pattern: the patterns with a phrase not yet `turned` first, in the order of the set, one per local day (day number mod the pool), so it is fixed for the day and needs nothing stored.
3. The pattern is shown up to its first `~` with `...` (`I'm about to...`).
4. A tap practises that pattern only (its two phrases).
5. The rest of home stays as it is for now; moving the four weeks to a 「記録」 screen is its own spec later.
