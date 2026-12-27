# Work item 171: a leaf character greets the end of a practice

## Request

#717, from the owner: praise the end of a practice with a full, lively animation, as Duolingo does. A prototype showed a leaf character: a face on a leaf body (blinking, cheeks, a smile), a waving hand, hops with squash and stretch, and leaves and sparkles flying. Put it on the end screen; make it larger and livelier at each size of specs 167 and 169 (a plain end, today's amount finished, a milestone); keep to the palette (deep green, pale green, gold, off-white), with the pink of the cheeks to be considered. Under two seconds, never making the user wait; still with Reduce Motion; silent for VoiceOver; home stays quiet. The way to build it (in code, Rive or Lottie) was left open.

## Decisions

1. One spec, written as approved (the owner approves every spec of this kind).
2. Drawn in code with `react-native-svg` and `Animated` (both already used); no Rive or Lottie, which would be a new dependency and the owner's decision.
3. One new component, `src/LeafBuddy.tsx`: the leaf of `src/Leaf.tsx` standing up, pale green with a deep green line, open eyes with an off-white glint, the logo's smile, gold cheeks at 0.4 opacity, two leaf hands; the body, the eyes and the right hand are layers that `Animated` moves (assistant's choice).
4. No pink: the cheeks are gold (assistant's choice; adding a pink to the palette is for the owner).
5. The character takes the place of the mark of spec 169 on the end screen; home keeps the 34-point mark, unchanged.
6. Sizes 72, 104 and 148 points; hops 1, 2 and 3 (higher each time); waves 0, 2 and 3; one blink at every size. The stage is as wide as the end screen and 1.35 times the character high; the pieces fly wider than high and never cover the buttons (assistant's choice).
7. The pieces of spec 169 are kept (12 and 16 × 2, same kinds and colours), floating down as they fade and larger at a milestone, so the tests of their counts keep their meaning.
8. Lengths 0.78, 1.3 and 1.75 seconds; nothing loops, so nothing is left moving or waiting once the praise is over.
9. Reduce Motion: the character still in its size and no piece; VoiceOver: not read, as before; `pointerEvents="none"` as before.
10. Test IDs `praise-buddy-…`, because the tests of R-30 refuse `leaf-…` on the end screen.
11. 3 tests added (`src/LeafBuddy.test.tsx`), 6 changed (none renamed), none removed; the tests go from 967 to 970.
12. The patch is made on edfc6e5 (specs 169 and 170 merged). If it no longer applies, it is made again and not merged by hand.
13. `docs/` is not changed; what R-33 and decision 011 may say is in Decisions for a human of the spec.
14. The change is kept as `work-items/171-leaf-character-at-the-end.patch`.

Refs #717.
