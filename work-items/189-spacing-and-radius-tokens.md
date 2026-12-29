# Work item 189: the spacing and radius tokens of the design system

## Request

#769: the owner's design system (Hitokotome Design System v1.0) lays out `src/design-system/tokens/spacing.ts` and `radius.ts` and asks that components take spacing and corners from the tokens; it leaves their values to the implementation. Put the two token files in code, with values that keep today's look, and make the shared constants of corners and spacing draw from them.

## Decisions

1. `issues` is []: #769 is a larger redesign and stays open (Refs #769).
2. One behaviour: the spacing and radius values. `spacing` is 4, 8, 12, 16, 24, 32 (`xs` to `xxl`), the six spacings the screens write most today. `radius` is `card` 16, `pill` 999, `button` 16 (the owner chose corners of 16 for a button on the PR of this spec, 2026-12-28, not a pill) (decision 011, item 8 and spec 127; the app's buttons are already fully round, the largest rounding of #769's "large rounded").
3. `RADIUS` and `PILL` in `src/theme.ts` take `radius.card` and `radius.pill`; `SCREEN_SIDE` in `src/App.tsx` takes `spacing.xl`. The values do not change, so nothing on a screen moves.
4. No style of a component changes: the paddings, margins and gaps keep their numbers (some off the scale: 2, 6, 10, 14, 18, 20); moving them is the components spec. The other shared sizes (heights, touch targets) are not spacings and stay.
5. A new test reads the sources of `src`: only `radius.ts` writes the number of a corner; the key of the calendar (`borderRadius: 3`) is the one exception, as in spec 127.
6. Tests: 4 added in `src/design-system/tokens/spacingAndRadius.test.ts`; none renamed or changed. The tests go from 1036 to 1040.
7. Not here: colours, type, components, the home layout, photos, `docs/`.
8. The patch is made on `30fea3f` (main `ec62662` with spec 188). It is applied once spec 188 is on main; if it no longer applies, it is made again and not merged by hand.

Refs #769.
