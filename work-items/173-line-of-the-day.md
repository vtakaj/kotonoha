# Work item 173: home opens with a quiet line of the day

## Request

#730, from the owner: rebuild home for adults, as scenes × steps with 今日の練習 as its lead. At the top of the mock is a large area (a photo of a coffee and 「今日も少し、口に出そう。」) meant to hold a different quiet line every day, tied to yesterday: encouragement after a day the learner could not say things, small praise during a run, 「おかえり」 with no reproach after a break; photos by day and time later. This is the first spec of the series for #730; the others rebuild the card of today, the scenes and the steps.

## Decisions

1. The spec is written as approved (the owner approves every spec of this kind).
2. The line is worked out from the tries saved before today only, so it does not change while the learner practises; nothing new is saved (no change under `src/storage/`).
3. Five kinds, the first that fits: first, back (おかえり), missed (at least half of yesterday's tries missed), streak (with the days of the run), steady. Three lines a kind, chosen by the day (assistant's choice of the rule and the words).
4. No photo: the area is the flat colour with two pale leaves of the logo's outline; a `photo` prop is the place for the owner's photos, which the app does not pass yet.
5. 136 points high (about a sixth of the screen, as the mock), above the card of 今日のひとこと目; the card and the rest of home are not changed here.
6. 6 tests added (`src/heroMessage.test.ts`, `src/HomeHero.test.tsx`, one in `src/App.test.tsx`), 3 changed (none renamed), none removed; the tests go from 971 to 977.
7. The patch is made on 7086bf1. If it no longer applies, it is made again and not merged by hand.
8. `docs/` is not changed; what decision 011 (item 8, "no greeting") and the requirements should say is in Decisions for a human of the spec.

Refs #730.
