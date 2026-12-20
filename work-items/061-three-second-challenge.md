# Work item 061: The 3-second challenge

## Request

On 2026-12-20 the owner filed #250: a practice mode where the Japanese is shown and the first words are said within three seconds, with a draining timer bar, and an entry 「3秒で言える？」 on home. The owner asked to work through the issues without stopping for questions.

## What we know

- The chunk set has 32 patterns with two phrases each; `onChunkEntries` in `src/App.tsx` gives those that are on.
- Spec 059 adds `firstOf(pattern)` (`I'm about to...`) in `src/todayPattern.ts`, `today-card`; spec 060 adds `last-said`.
- Practice speaks with `speak` / `stopSpeaking` from `src/speech.ts` and has 「残り n」 and 「やめる」 at the top.
- The mock is `design/home-first-words.html` (PR #255), screens 3 and 4.

## Decisions

1. A separate screen, not a mode of `Practice.tsx`, so practice does not change.
2. Five phrases, one per pattern, the patterns not yet said first.
3. Only chunk-set phrases: the first words come from the pattern. No entry without the chunk set.
4. Nothing is saved; the leaves and today's count stay for full practice.
5. The bar shows no seconds.
