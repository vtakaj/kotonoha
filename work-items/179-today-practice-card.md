# Work item 179: the card of 今日の練習

## Request

#730, from the owner: home for adults, with 今日の練習 as its lead. The owner's mock shows the card of today as TODAY'S PRACTICE: 今日の10問 and 約3分で練習できます, 今週は N日 続いています at the right, the current scene and step (for example 仕事 / 基本のひとこと) with an example, and one large 練習を始める; #730 asks that the button have no microphone, since the app does not listen. The plan of the series: spec 178 makes 今日の練習 follow the scene and its step, spec 179 redraws the card.

## Decisions

1. The spec is written as approved (the owner approves every spec of this kind). `issues` is empty: this spec does a part of #730, which stays open (Refs #730).
2. The card keeps what it does today, except what the mock clearly drops: the title 今日のひとこと目, the date and 「10問・約3分」「10問で終わります」 go; today's first words and meaning, the example with 聞く and the done mark stay. The mark stays at the top right (R-33), over 今週.
3. 今日のN問 is the real number of sentences 練習を始める runs (the T of 「N / T」, spec 161): 10 whenever ten or more phrases are on. The minutes are spec 146's 3 for 10, in proportion, rounded, at least 1 (assistant's choice: the same estimate, never more than the practice gives).
4. 今週は N日 is 今週○日 of R-31, hidden at 0. この7日間 keeps its own 今週○日, as R-31 requires; spec 183 redraws that panel.
5. The scene and step are two pills (the scene of spec 176, the step of spec 178, `todayStep`), shown while today's pattern is of the scene, beside a drawn icon of the scene in place of a photo (no photo files). The example is that of today's pattern, which is a sentence of the scene since spec 178 (assistant's choice over `exampleOf`, which would show the same sentence every day).
6. The button is 練習を始める with a chevron at its end and no icon before the label; once today is done, もう少し練習する keeps the same chevron. `Button` gains `trail`. 型をえらぶ keeps 練習する. Decision 011, item 7 (the word 練習する) is left for the owner to amend.
7. No shadow, palette colours only; the line between the title and 今週 is a 1-point view, not a border (spec 093).
8. 5 tests added; 99 existing tests of `src/App.test.tsx` changed (78 only for the word of the button, 21 more), each named in the spec; one renamed (its name gave the old size 36), none removed. The tests go from 1000 to 1005.
9. Follow-up #733 needs no change: the comment in `src/HomeHero.tsx` says 練習を始める, which the button now is. Of follow-up #743, the first point is covered by a new test; the other three remain.
10. The patch is made on main with spec 178 merged (#742). If it no longer applies, it is made again and not merged by hand.

Refs #730.
