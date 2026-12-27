# Work item 167: home is quiet, the end of a practice is loud

## Request

Once today's amount was done, the card of home began with a large 「できた！」 right above 今日のひとこと目 and the pattern, so 「できた」 read as the meaning of the pattern (seen by the owner on a device, #698). The owner asked: (1) take 「できた！」 off the card of home and put a 🎉 at its top right; 「もう少し練習する」 and the 🎉 say today is done; (2) when a practice ends, praise it more, with an animated 🎉 and fireworks. Home quiet, the end loud; with spec 149 (only the milestones made the end larger): every end a little, a milestone more; the animation over in a few seconds, never making the user wait.

## Decisions

1. One spec, written as approved (the owner approves every spec of this kind).
2. Home: the head of 「できた！」 and its gold bar (spec 148) go; a still 🎉 (28, capped at `MAX_FONT_SCALE`) sits in the row of 今日のひとこと目 and the date, after them; it is an image named 「今日の分は終わり」 for VoiceOver (assistant's choice).
3. Three sizes of praise, from `celebrationOf`: `light` (a 🎉 that pops in) for every end with a saved mark, `today` (a larger 🎉 and one burst of dots) when the practice finishes today's amount, `milestone` (the largest 🎉 and two bursts) for a milestone of spec 149; none when no mark was saved. `today` and `milestone` are the ends of the success tap (assistant's choice).
4. Lengths: 0.5, 1.3 and 1.75 seconds. The praise takes no touch (`pointerEvents="none"`), the buttons are there at once, and it stops when the screen is left.
5. No dependency: React Native's `Animated` (`useNativeDriver: false`, as the bars of practice), the 🎉 as an emoji text, the fireworks as dots in the palette's gold and sticker colours.
6. Reduce Motion: a new `useReduceMotion()` (`AccessibilityInfo.isReduceMotionEnabled` and `reduceMotionChanged`; nothing in the app read it before); with it on, the 🎉 is still in its size and no dot is drawn.
7. VoiceOver: the 🎉 and the dots of the end screen are hidden (only drawn, as the bars of spec 148 and 149); the words of the end say it.
8. The haptics and the milestones of spec 149 are not changed.
9. 5 tests added, 4 changed (3 of them renamed, because their names said 「できた！」 was on the card), none removed; the tests go from 960 to 965.
10. Spec 166 (a test of `src/App.test.tsx`) is merged first; the patch is made on top of it and is not merged by hand if it no longer applies.
11. `docs/` is not changed; what R-33 and decision 011 may say is in Decisions for a human of the spec.
12. The change is kept as `work-items/167-celebrate-the-end.patch`.

Refs #698.
