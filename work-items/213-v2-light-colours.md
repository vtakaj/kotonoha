# Work item 213: the light colours of design system v2

## Request

#847 (filed by the owner, 2026-12-30; R-18): design system v2, Calm Professional (palette A Calm Blue, chosen after the owner's review), replaces v1.0 (#769): a white ground, a business blue, no pale green, no off-white, no gold, no leaf and no character, and dark mode. This first step puts the light colours of #847 in the colour tokens and makes the palette follow them. Dark mode and the theme setting, retiring the leaf, and the new icon and launch screen are later specs.

## Decisions

1. The spec is written as approved. `issues` is [], as for the specs of #769: #847 has later steps (dark mode, the theme setting, the leaf, the icons) and stays open. `irreversible` is []: colours only, no data.
2. The tokens are the eight light colours of #847: primary #1D4ED8, primaryLight #EFF6FF, background #FFFFFF, surface #F8FAFC, text #0F172A, secondaryText #64748B, border #E2E8F0, success #15803D. `accent` (gold) goes: v2 has no gold. No role takes `border` or `success` yet.
3. The palette: ground white, card the surface, raised and onAccent white (the Background token), text and the 2-point border the Text token, textSoft the Secondary Text (4.76:1 on the ground, 4.55:1 on the card; the 3.43:1 exception comments are gone), accent the primary (white on it 6.70:1), flat the Primary Light. `TAPPABLE` is unchanged (17.85:1 on the ground).
4. The leaf keeps its colours: a new role `leafDeep` (#245B43) for the leaf mark, the leaf character and the deep leaves of a burst, which read the accent before; the gold keeps #D9AD62 as a role of its own. Blue sparkles beside a green leaf would clash more; the leaf spec removes both.
5. Cards get no line: spec 093 keeps solid lines for what can be pressed, and the pressables keep their 2-point border, so cards and pressables stay apart; a hairline is for the components spec (an open point).
6. A day with no try on the calendar is white (the ground), as it was: the surface is 1.21:1 from leafPale, under the step of 1.25:1 of spec 148.
7. The primary label of the Button is white (`colors.background`), as the surface is no longer white.
8. No component writes a colour: the only colours outside the tokens are the kept roles of `src/theme.ts` (the leaf, states, stickers, pattern), listed in the spec for later specs. `app.json` keeps #1F5A44 for the icon spec; its tests now hold it near `leafDeep`.
9. Tests: 14 renamed and 1 group renamed, 9 changed, none added or removed, each named in the spec. The tests stay at 1050.
10. Not changed: `app.json`, `docs/`, `design/`, `store-listing/`, `e2e/`, `package.json`.
11. The patch covers `src` and is made on `origin/main` at `a51d8ac`. If it no longer applies, it is made again and not merged by hand.

Refs #847.
