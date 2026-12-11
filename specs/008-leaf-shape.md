---
id: 008
title: The leaf looks like a leaf
status: done             # draft / approved / done (only a human can set approved)
work_item: work-items/008-leaf-shape.md
irreversible: []         # hard-to-undo decisions (data shape, visibility, authentication, public API, dependencies)
---

## Purpose

A user recognizes the mark next to a phrase as a leaf, and every button of the practice screen uses the same two styles.

## Scope

- In scope: the shape and size of the leaf; the colors of 「もう一度」 and 「次へ」 on the practice screen
- Out of scope: the rule for the state of a leaf; where leaves are shown; animation; a tree; an app icon; a drawing library or any other new dependency; dark mode

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | The leaf is 32 points wide and high. Its bottom-left and top-right corner radii are 2 or less; its top-left and bottom-right corner radii are 16 or more | `src/Leaf.test.tsx`: "the tips are at the bottom left and the top right" (reads the flattened styles) |
| AC-2 | The leaf contains one element with the testID `leaf-vein`, with the background `#FFFFFF`, a height of 2, a width of at least 36 and at most 46, and a transform that rotates it by `-45deg`. The leaf centers it (`alignItems` and `justifyContent` are `center`), so it runs through the middle from tip to tip. It is there in all three states | `src/Leaf.test.tsx`: "a vein runs from tip to tip" |
| AC-3 | The vein is not an accessible element, and the leaf keeps its testID (`leaf-pale`, `leaf-turning`, `leaf-turned`), its accessibility label, its border color `#1F6F4A` and its three fills (`#FFFFFF`, `#6FAF88`, `#1F6F4A`) | `src/Leaf.test.tsx`: "one shape, three fills" still passes, extended with the vein's `accessible` prop being set to `false` |
| AC-4 | After a failed save, 「もう一度」 has the background `#1F6F4A` and `#FFFFFF` text, and 「次へ」 has the background `#FFFFFF`, the border color `#1F6F4A`, the same border width as 「言えなかった」 and the text color `#1F6F4A` | `src/Practice.test.tsx`: "the buttons after a failed save use the agreed colors" (reads the flattened styles) |
| AC-5 | On the app, the leaf is still found by its id in the list | `e2e/register.yaml` passes without edits; `e2e/attempts.yaml` passes, changed only in its two `takeScreenshot` names (`007-end` to `008-end`, `007-list` to `008-list`) |
| AC-6 | `src/storage/` is unchanged and `package.json` has no new dependency | `git diff --stat $(git merge-base origin/main HEAD) -- src/storage package.json package-lock.json` prints nothing |

## Notes

- Not verified before approval: whether Maestro still finds the leaf by its id once it has a child. AC-5 shows it; if it does not, the vein is drawn so that the leaf stays one accessible element
- Whether the shape now reads as a leaf is judged by a human from `008-list` and `008-end` at the merge
- The screenshots show a pale leaf (`004-list`, taken by `e2e/register.yaml`) and a turning leaf. A turned leaf needs results on two days and is not shown in E2E (spec 007)

## Decisions for a human

- The vein is white, so a pale leaf shows no vein: it is an outline only
