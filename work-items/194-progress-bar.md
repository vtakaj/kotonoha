# Work item 194: the Progress of the design system

## Request

#769: the owner's design system (Hitokotome Design System v1.0) defines a Progress: the label 「今日の練習」, a count like 「6 / 10問」 and a thin bar with a light green track and a deep green fill, and puts it in `src/design-system/components/ProgressBar.tsx`, taking colour and spacing from the tokens; the sizes are left to the implementation. The owner decided on #769 (comment of 2026-12-28 13:11 UTC, on spec 189's open points): spacing snaps to the steps (4, 8, 12, 16, 24, 32) without new steps; the token names stay; the spacing inside a component moves to the tokens in that component's spec; #769 stays open. Make the Progress of the design system, drawn from the tokens only, and make the app's progress displays that are #769's Progress use it, keeping labels, accessibility, test IDs and behaviour.

## Decisions

1. `issues` is []: #769 is a larger redesign and stays open (Refs #769), as the owner decided.
2. `ProgressBar` (props `label`, `current`, `total`, `unit`, `accessibilityLabel`, `testID`, `style`; constant `TRACK_HEIGHT`) imports the colour, type, spacing and radius tokens and nothing of `theme.ts`.
3. The track is `colors.primaryLight` (#E5EFE8, #769's 淡いグリーン) and the fill `colors.primary`; no token is added. The bar is 6 high with the round ends of `radius.pill`; the fill is current / total held between 0 and 1.
4. The label at the caption size in Secondary Text, the count at the body size in the semibold in the text colour; `spacing.sm` between them and under them. One element with the role progressbar and the value `{ min: 0, max: total, now }`.
5. The one place that is #769's Progress is the count at the top of a ladder of practice (`sentence-count`, spec 161): it takes the Progress with no label and no unit, so its words 「N / T」, its accessibility label 「T問中N問目」, its test ID and its behaviour stay. It loses the white pill and gains the bar.
6. Not here: 残り N, the timer bars of practice, the steps of a scene (「N / M ステップ」), the card of 今日の練習 on home, the switches, the calendar, `docs/`.
7. Tests: 5 added (`src/design-system/components/ProgressBar.test.tsx`), 1 renamed and changed (`radiusAndLines.test.ts` accepts `radius.pill`), 2 changed through the helper `expectCount` of spec 161 (role, value and fill). The tests go from 1056 to 1061.
8. The patch covers `src` and is made on `origin/main` at `7471fdc`. If it no longer applies, it is made again and not merged by hand.

Refs #769.
