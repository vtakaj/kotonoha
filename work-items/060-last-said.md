# Work item 060: The phrase said last, on home

## Request

On 2026-12-20 the owner filed #252: show on home the phrase said most recently, large, instead of numbers (「昨日言えた：I'm waiting for...」), so growth is seen in words. The owner asked to work through the issues without stopping for questions.

## What we know

- Attempts are `{ phraseId, result: 'ok' | 'ng', at }`; home has them as `attempts` in `src/App.tsx`, and the phrases that are on as `onPhrases`.
- Spec 059 puts today's first words card (`today-card`) at the top of home. This spec is implemented after it, and the row goes under the card.
- `now` moves at midnight (spec 057).
- The mock is `design/home-first-words.html` (PR #255).

## Decisions

1. The row shows the phrase of the latest `ok` attempt, whatever day it was, with 「今日言えた」, 「昨日言えた」 or 「n日前に言えた」.
2. The phrase is shown whole (its target), on one line, cut with `…` when too long.
3. No row before anything was said; the mock's dashed placeholder comes later.
4. The row does nothing when tapped, for now.
5. The figures below stay as they are.
