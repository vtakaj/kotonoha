# Work item 169: the praise is drawn, not an emoji

## Request

#709, from the owner: the praise of spec 167 uses the ready-made 🎉 emoji, which looks different on iPhone and Android and does not sit in the deep green, warm off-white and gold of spec 148. Replace the still 🎉 of home and the 🎉 that pops in at the end of a practice with a picture and animation of our own; bring the dots of the fireworks into the palette (deep green, pale green, gold, off-white); consider the leaf of the app icon as the motif. Keep the three sizes of spec 167 and its lengths (under two seconds, never making the user wait), a still picture with Reduce Motion, and what VoiceOver reads.

## Decisions

1. One spec, written as approved (the owner approves every spec of this kind).
2. One drawn mark (`src/PraiseMark.tsx`) for both places: the off-white leaf of the app icon with its happy face on a deep green disc, with three gold sparkles; the app icon made small (assistant's choice among the leaf ideas of #709).
3. The leaf is the logo's: `src/Leaf.tsx` exports its outline and happy face unchanged, and the mark draws them.
4. The fireworks: small leaves of the same outline (deep green and pale green) and gold sparkles in turn; the leaves turn as they fly. The counts, paths and times of spec 167 do not change (assistant's choice).
5. Colours: deep green (`accent`), pale green (`leafTurning`, because `leafPale` cannot be seen on the ground), gold and the off-white (`ground`); no ink, no sticker colour.
6. Home: a 34 × 34 drawing in place of the 🎉 (28 on a line of 34), with the same role and name; it does not grow with the text size (assistant's choice).
7. No new dependency and no image file: `react-native-svg` (already used) and `Animated`.
8. Reduce Motion, VoiceOver, `pointerEvents="none"`, the haptics and the milestones of spec 149 are as in spec 167.
9. 2 tests added (`src/PraiseMark.test.tsx`), 8 changed (7 renamed, because their names said 🎉), none removed; the tests go from 965 to 967.
10. The patch is made on b3e471a (specs 167 and 168 merged). If it no longer applies, it is made again and not merged by hand.
11. `docs/` is not changed; what R-33, R-30 and decision 011 may say is in Decisions for a human of the spec.
12. The change is kept as `work-items/169-draw-the-praise-mark.patch`.

Refs #709.
