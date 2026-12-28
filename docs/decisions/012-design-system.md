English | [日本語](012-design-system.ja.md)

# Decision 012: The look follows the Hitokotome Design System v1.0

Status: proposed. The owner decided on issue #769 (2026-12-28) that the design system is renewed, that it is a requirement that overrides the existing ones, and that the UI is redone to follow it. This file records that decision; the merge of the pull request that adds it approves it as a record.

## Decision

1. **[The design system](../design/design-system.md) is the source of the look.** Its principles (Real, Warm, Calm, Focus, Encouraging), its 8 colour tokens, its typography, its components, its rules for photos and its image of home. Requirement R-18 points to it
2. **It replaces** the look of [decision 003](003-look.md) (the palette `allSeason` with the values of spec 148, stickers, the system typeface), the rule of spec 093 that everything that can be pressed has a 2 pt black border, and the look kept in item 7 of [decision 011](011-redesign-practice-first.md) (light ground, coloured faces with a 2 pt black border, system font)
3. **The recommendations A, C, C are followed**, as the owner decided in a comment on #769 (2026-12-28): taste A (warm and friendly), photos C (large on home, restrained on practice screens), deliverable C (down to implementation code that can be brought into Expo). This settles the mismatch between the page's selections (1-A, 2-A, 3-B) and its recommendations
4. **Colours and spacing come from tokens.** Components take them from the tokens and do not write them themselves, as decision 003 already asked of colours. The layout of `src/design-system/` in the source is a proposal; the implementation specs fix the files
5. **What the source does not define is decided in the implementation specs**: state colours, the pressed state, dark mode, and the values of sizes, spacing, corner radii and shadows
6. **Not decided here; the owner decides**: bundling Noto Sans JP and Inter (a new dependency), the licensed photos in `assets/`, and whether the bottom bar of four icons in the home sample replaces the current tab bar. Until the owner decides, the system typeface stays, no photo is added and the tab bar stays

## What does not change

- The behaviour and words of the screens, and the order of home in R-37, except where the design system sets the look (a hero photo, scene cards with photos)
- The leaf as the logo (R-30) and the leaf character at the end of practice (R-33); they take the new colours
- The icon and the launch screen (spec 156) until a spec redoes them

## Order (specs)

1. The tokens: the 8 colours replace the values of `allSeason`, and the 2 pt black border goes. The contrast of Secondary Text (about 3.4:1 on Background) is settled here
2. The components: Primary Button, Secondary Button, Phrase Card, Progress, Scene Card
3. Home after the image of the design system (the photos wait for the owner's decision on images)
4. The other screens

## Watch for

- Existing tests assert the palette of spec 148 and the 2 pt border (`expectTappable`, `expectOneFlatLook`, `src/theme.test.ts`); each spec names the tests it changes
- The fixed heading 「今日も、ひとこと。」 of the home sample and the line of the day of R-37 sit in the same place; the line of the day stays until the owner says otherwise
