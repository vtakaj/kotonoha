# Evidence: spec 008 The leaf looks like a leaf

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (risk.human_review is false in result.json)
- koba version: v0.8.0
- Date and time: 2026-12-11T16:14:47Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The leaf is 32x32; the bottom-left and top-right radii are 2 or less; the top-left and bottom-right radii are 16 or more | `src/Leaf.test.tsx` "the tips are at the bottom left and the top right" | met | The test reads the flattened style and checks `width`/`height` are exactly 32 and each of the four radii against the spec's limits. `src/Leaf.tsx` uses 16/2/16/2. Unit tests passed in `verify.log` (52/52), and passed again when the verifier re-ran them (26/26 in these two files). |
| AC-2 | One `leaf-vein`: `#FFFFFF`, height 2, width 36 to 46, rotated `-45deg`, centered by the leaf, there in all three states | `src/Leaf.test.tsx` "a vein runs from tip to tip" | met | The test loops over all three states. It checks the leaf's `alignItems`/`justifyContent` are `center`, and the vein's background, height, width range and `transform` equal `[{ rotate: '-45deg' }]`. `getByTestId` fails if there is more than one vein, so "one element" is covered. The screenshots show the vein running from bottom-left to top-right, through the tips. |
| AC-3 | The vein is not accessible; the leaf keeps its testID, label, border `#1F6F4A` and three fills | `src/Leaf.test.tsx` "one shape, three fills" (extended) | met | The existing checks on border and fills are unchanged. Added checks: the vein has `accessible` set to `false`, and the leaf's label is truthy in each state. The exact labels are checked only in `src/App.test.tsx`, and only for 淡い and 色づき始め (see Weak tests). |
| AC-4 | After a failed save, 「もう一度」 is filled `#1F6F4A` with `#FFFFFF` text; 「次へ」 is `#FFFFFF` with border `#1F6F4A`, the same border width as 「言えなかった」, and text `#1F6F4A` | `src/Practice.test.tsx` "the buttons after a failed save use the agreed colors" | met | The test makes a save fail, then reads the flattened styles of both buttons and their texts. It compares exact values, and compares 「次へ」's border width with the width measured on 「言えなかった」 (2). It passed. |
| AC-5 | On the app, the leaf is still found by its id in the list | `e2e/register.yaml`, `e2e/attempts.yaml`, `verify.log` | met | `register.yaml` has no diff. `attempts.yaml` changes only the two screenshot names (`007-end` to `008-end`, `007-list` to `008-list`). `verify.log` shows the attempts and register flows passed (4/4). Both flows find the leaf by id (`leaf-pale` in register, `leaf-turning` in attempts). `008-list.png` and `008-end.png` are in the evidence. |
| AC-6 | `src/storage/` unchanged, no new dependency | `git diff --stat $(git merge-base origin/main HEAD) -- src/storage package.json package-lock.json` | met | Prints nothing. |

## Files touched

- Changed: `e2e/attempts.yaml`, `src/Leaf.test.tsx`, `src/Leaf.tsx`, `src/Practice.test.tsx`, `src/Practice.tsx`
- Changes not in the spec: no. One extra in `src/Leaf.tsx`: the leaf now has `overflow: 'hidden'` to clip the vein. It is part of how the shape is drawn, not new behavior.
- Changes to tests or verification settings: no weakening. `.koba/`, `.claude/`, `package.json` and the lint settings have no diff. No existing assertion was removed or loosened. `e2e/attempts.yaml` changes only the two screenshot names.

## Screenshots

![The list with a leaf that has started to turn (attempts flow)](008-list.png)

![The end of a practice (attempts flow)](008-end.png)

![The list with a pale leaf](004-list.png)

![The answer revealed](004-revealed.png)

![The answer revealed in the practice flow](006-revealed.png)

![The top screen (smoke)](smoke-top.png)

## Verifier's findings

- Weak tests
  - AC-3: in `src/Leaf.test.tsx` the label is checked only with `toBeTruthy()`, not against the expected text. `src/App.test.tsx` checks the exact labels for 淡い and 色づき始め, but no test checks the exact label 色づいた. The label code was not changed, so the risk is small.
  - AC-5: no test checks that the leaf stays a single accessible element on the device. The criterion is about Maestro finding it by id, and the flows do show that.
- Points that could not be checked from the evidence: none beyond the appearance points below.
- Conditional instructions in the spec: the notes say that if Maestro does not find the leaf by its id once it has a child, the vein is drawn so that the leaf stays one accessible element. The E2E flows that look up `leaf-pale` and `leaf-turning` by id passed in `verify.log`, so the main branch was taken, the fallback was not needed, and no record was required. (The vein has `accessible={false}` anyway, which AC-3 requires.)
- Conflicts with the project's testing rules: none.

## Things for a human to check

- Whether the shape reads as a leaf, judged from `008-list.png` and `008-end.png`. The spec leaves this to a human at the merge.
- In `004-list.png`, the pale leaf shows small white specks at its two sharp corners. They look like the white vein's ends drawn over the green border. Minor and cosmetic, and consistent with the decision that a pale leaf shows no vein, but worth a look.
- No screenshot shows the failed-save buttons. AC-4 is covered only by the unit test, which is what the spec asks for.
