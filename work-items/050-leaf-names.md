# Work item 050: The leaf states are called 言えた／もうちょい／まだ

## Request

- #200 and decision 008, point 3: the three leaf states are called 「言えた／もうちょい／まだ」 in place of 「色づいた／色づき始め／淡い」; the owner asked whether 「今日、色づいた葉」 after practice could say 「言えた」 too.

## What we know

- The names are `LEAF_LABEL` in `src/leafState.ts`; they are the accessibility label of every leaf (`src/Leaf.tsx`).
- The end of practice (`src/Practice.tsx`) heads the phrases whose leaf rose with 「今日、色づいた葉」. A leaf rises only on an answer 「言えた」 today, so every phrase listed was said today.

## Decisions

1. `LEAF_LABEL` becomes `{ pale: 'まだ', turning: 'もうちょい', turned: '言えた' }`.
2. The heading after practice becomes 「今日、言えた」.

## Follow-ups

- Spec 051: the home dashboard, which shows the three counts under these names.
