# Work item 192: the Button of the design system

## Request

#769: the owner's design system (Hitokotome Design System v1.0) defines a Primary Button and a Secondary Button, with large rounded corners, and puts them in `src/design-system/components/Button.tsx`, taking colour and spacing from the tokens. The owner decided on #769 (comment of 2026-12-28 13:11 UTC, on spec 189's open points): spacing snaps to the steps (4, 8, 12, 16, 24, 32) without new steps; a button is not a pill but has corners of 16; the token names stay; the spacing inside a component moves to the tokens in that component's spec; #769 stays open. Make the Button of the design system, drawn from the tokens only, and make the app's buttons use it, keeping labels, accessibility, hit areas and behaviour.

## Decisions

1. `issues` is []: #769 is a larger redesign and stays open (Refs #769), as the owner decided.
2. The Button moves from `src/ui.tsx` to `src/design-system/components/Button.tsx` with the same props and `OUTLINE_BUTTON_HEIGHT`; it imports the colour, type, spacing and radius tokens and nothing of `theme.ts`. The seven screens that used it change their import only.
3. Kinds: `primary` is #769's Primary Button (deep green face, white label); `secondary` is #769's Secondary Button (white face, green label and border); `outline` is the smaller Secondary Button (44 high, label at the body size 15). The names stay.
4. Border: 2 points in the deep green on every kind; on a primary it is the colour of the face and does not show, so every kind keeps one box. The black border of spec 093 leaves the buttons (decision 012); it stays on everything else that is pressed until the specs of those components.
5. `radius.button` is already 16: the owner asked for it on the PR of spec 189, so this spec does not change `radius.ts`.
6. Spaces on the steps: side padding `spacing.md` (12), gap `spacing.sm` (8, was 6), trail `spacing.md` from the end (was 18) with side padding `spacing.xxl` (32, was 44). Heights 56 and 44 and the icon size 20 stay.
7. Not here: the arrow (→) on primary buttons, full width, a pressed state, the chips, cards and other pressables, fonts, Secondary Text, the bottom bar, the heading of home, `MAX_FONT_SCALE`, `docs/`.
8. Tests: 5 added (`src/design-system/components/Button.test.tsx`), 4 renamed and changed, 13 changed; the helpers `expectButton` and `expectOneFlatLook` know the look of the Button. The tests go from 1051 to 1056.
9. The patch covers `src` and is made on `f19ebfd` (main `ec62662` with specs 188 to 191, and `radius.button` at 16 from the PR of spec 189). It is applied once those four are on main; if it no longer applies, it is made again and not merged by hand.

Refs #769.
