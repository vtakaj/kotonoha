# Work item 188: the colour tokens of the design system

## Request

#769: the owner's design system (Hitokotome Design System v1.0) replaces the look of the app; the owner chose A, C, C (taste A warm and friendly, photos C large on home and restrained on the practice screens, deliverable C implementation code in Expo). Its eight colour tokens are the first part: put them in `src/design-system/tokens/colors.ts`, as #769 lays out, and make the palette of the app draw from them.

## Decisions

1. `issues` is []: #769 is a larger redesign and stays open (Refs #769).
2. One behaviour: the colours. `src/design-system/tokens/colors.ts` holds the eight tokens; `src/theme.ts` keeps its 22 roles, and each role a token covers takes it (ground, card, raised, onAccent, text, line, raisedEdge, accentEdge, accent, flat, gold). No component changes; every screen keeps reading `palette`.
3. Roles the tokens do not cover keep the values of spec 148: textSoft (Secondary Text is under AA for small text, 3.43:1 on Background), the leaf states and calendar levels (Primary Light is 1.18:1 against white, under the 1.25:1 step of the calendar), the stickers and the pattern teal. Secondary Text and Border are taken by no role yet.
4. The 2-point border of what is tapped stays, in the Text token (spec 093 unchanged). The Border token is too faint for the edge of a control (1.22:1 on white); moving the border to Primary belongs to the components spec.
5. The launch screen and the icons keep `#1F5A44` (the images carry it); their tests now check that green is within 8 per channel of the accent.
6. Not here: type and fonts (Noto Sans JP and Inter would be a new dependency, the owner's decision), spacing, radius, components, the home layout, photos, `docs/`.
7. Tests: 4 added in `src/design-system/tokens/colors.test.ts`, 3 renamed and 4 changed in `src/theme.test.ts`, `src/appConfig.test.ts` and `src/App.test.tsx`, each named in the spec. The tests go from 1032 to 1036.
8. The patch is made on main `ec62662`. If it no longer applies, it is made again and not merged by hand.

Refs #769.
