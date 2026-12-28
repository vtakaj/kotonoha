English | [日本語](design-system.ja.md)

# Hitokotome Design System v1.0

The look of the app. This is a requirement: it replaces the earlier rules of the look ([R-18](../requirements.md)) and the specs and decisions that set them ([decision 012](../decisions/012-design-system.md)). The UI is redone to follow it.

- Source: the owner's issue #769 (2026-12-28), which gives the content of "Hitokotome Design System v1.0", shared by the owner from ChatGPT: https://chatgpt.com/s/t_6b324f2768648191b16eb56de2d28f38 . This document takes the content from the issue text, not from that page
- Values that the source does not give are not filled in here. They are marked **decided in implementation specs**
- Points that need the owner are under [Pending](#pending-the-owner-decides)

## Principles

| Principle | Meaning |
|---|---|
| Real | Real photos before illustrations |
| Warm | A warm, reassuring mood |
| Calm | No showy effects and no competitive elements |
| Focus | One lead per screen |
| Encouraging | Praise the attempt itself, not only being right |

Keywords: Real life · Warm · Calm · Encouraging

## Colour tokens (8)

| Token | Value | Use |
|---|---|---|
| Primary | `#245B43` | The main colour |
| Primary Light | `#E5EFE8` | A pale green |
| Background | `#F8F7F2` | The ground |
| Surface | `#FFFFFF` | Cards |
| Accent | `#D9AD62` | A restrained accent |
| Text | `#26342D` | Body text |
| Secondary Text | `#7D887F` | Supporting text |
| Border | `#E8E9E2` | Lines between things |

Not defined in the source, **decided in implementation specs**: state colours (such as success and error), the pressed state, and dark mode.

## Typography

- Japanese: Noto Sans JP. English: Inter (bundling them is [pending](#pending-the-owner-decides))
- Headings Semibold, body Regular. English phrases are set larger
- Sizes (px, as a guide):

| Role | Size |
|---|---|
| Page title | 24 |
| Section heading | 18 |
| Body | 15 |
| Supporting | 12 |
| English phrase | 24–30 |

## Components

| Component | Look |
|---|---|
| Primary Button | Deep green face, white label, large rounded corners, full width, an arrow (→) at the right. Example: 「練習を始める」 |
| Secondary Button | White face, green label and green border, large rounded corners. Example: 「別のシーンを選ぶ」 |
| Phrase Card | A white card with a small label, a large English phrase and its Japanese translation |
| Progress | 「今日の練習」 and 「6 / 10問」 with a thin progress bar: a pale green track and a deep green fill |

Not defined in the source, **decided in implementation specs**: sizes, spacing, corner radii and shadows.

## Photos

- Categories: 仕事 (work), 日常 (daily life), 雑談 (small talk), 旅行 (travel)
- Natural light and muted colours. People have natural expressions and movements. No staged look like advertising photos. Not too much text over a photo
- The sample images of the source come from outside. Before any image is brought into the repository, its right of use is checked; licensed photos go into `assets/` ([pending](#pending-the-owner-decides))

## Home (application image)

From the top:

1. The app name
2. A large heading 「今日も、ひとこと。」
3. A supporting line
4. A large hero photo with rounded corners
5. A white card: a pill TODAY'S PRACTICE, a heading, 「10問・約3分」 and 「練習を始める →」
6. シーンから練習する: photo cards of the scenes in two columns
7. A bottom bar of four icons ([pending](#pending-the-owner-decides))

## Implementation layout (proposal in the source)

```
src/design-system/
  tokens/colors.ts, typography.ts, spacing.ts, radius.ts
  components/Button.tsx, PhraseCard.tsx, SceneCard.tsx, ProgressBar.tsx
```

Components do not write colours or spacing themselves; they take them from the tokens. The values of spacing and radius are not defined in the source and are **decided in implementation specs**.

## Undecided points of the source, and what the app follows

The selections at the end of the shared page (1-A, 2-A, 3-B) did not match the page's own recommendations (A, C, C). The owner settled this in a comment on #769 (2026-12-28): **the app follows the recommendations A, C, C.**

| Point | Options | The owner's decision (comment on #769) |
|---|---|---|
| 1. Taste | A warm and friendly / B premium / C minimal | **A**: warm and friendly |
| 2. Photos | A large and bold / B small and modest / C large on home, modest on practice screens | **C**: large on home, restrained on practice screens |
| 3. Deliverable | A rules and tokens only / B rules + main components + screen samples / C down to implementation code that can be brought into Expo | **C**: down to implementation code for Expo |

Because of 3-C, the work goes as far as the code of the tokens and components (see the implementation layout above), written in the implementation specs. This document holds the rules only.

## Not defined in the source

Decided in implementation specs, within the principles and tokens above:

- State colours (success, error and so on), the pressed state, dark mode
- Sizes, spacing, corner radii and shadows of every component, and the values of `spacing` and `radius`
- The look of screens other than home (practice, the scene screen, the calendar, settings and so on)

## Pending: the owner decides

These are not decided here.

1. **Fonts.** Noto Sans JP and Inter need a new dependency (a font package). The owner decides on new dependencies. Until then the system typeface stays
2. **Photos.** The photos need licensed images in `assets/`, with the rights checked before they are imported. Which images, and from where, is the owner's call. Until then no photo is added
3. **The bottom bar.** The home sample has a bottom bar of four icons; the app has its current tab bar. Whether the tab bar changes, and to what four entries, is the owner's call
4. **The heading of home.** The home sample has the fixed heading 「今日も、ひとこと。」 where R-37 has the quiet line of the day. The line of the day stays until the owner says otherwise

## What this replaces

- The 2 pt black border on everything that can be pressed ([spec 093](../../specs/093-flat-2d.md), [spec 148](../../specs/148-warm-colours.md))
- The palette of [spec 148](../../specs/148-warm-colours.md) (ground `#FAF7F0`, deep green `#1F5A44`, pale green `#D4EAD6`, gold `#B8892B` and the rest of `allSeason`)
- The system typeface of each platform ([decision 003](../decisions/003-look.md), spec 102), once the fonts above are approved
- R-18 and the look of item 7 of [decision 011](../decisions/011-redesign-practice-first.md) (light ground, coloured faces with a 2 pt black border, system font)

## Notes for the implementation specs (the assistant's)

These are observations, not part of the source:

- Secondary Text `#7D887F` reads at about 3.4:1 on Background and 3.7:1 on Surface. Spec 148 required 4.5:1 or more for every text on its fill. Where Secondary Text may be used is decided in the implementation specs, or asked of the owner
- Accent `#D9AD62` reads at about 2.1:1 on Surface, so it cannot be a colour of text, as the gold of spec 148 was not
- White on Primary reads at about 7.9:1
- The principle Calm ("no showy effects") and the celebration at the end of practice (R-33) are not compared here
