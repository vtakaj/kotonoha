English | [日本語](design-system.ja.md)

# Hitokotome Design System v2 (Calm Professional)

The look of the app. This is a requirement ([R-18](../requirements.md)); the UI is redone to follow it.

- Source: the owner's issue #847 (2026-12-30). What the issue does not give is not filled in here; it is marked **decided in implementation specs**
- What the owner decided is under [Decided](#decided-formerly-open-points)

## What this replaces

- **v1.0 (#769, [decision 012](../decisions/012-design-system.md)) is overridden.** Its palette (deep green, pale green, warm off-white, gold), the leaf motif, and its principles and taste A (warm and friendly) give way to the direction below. The v1.0 content stays in the git history of this file
- **The owner set aside v1.0's exception for Secondary Text** (`#7D887F` on `#F8F7F2`, 3.43:1). v2 does not compromise on the contrast of small text; its Secondary Text `#64748B` reads 4.76:1 on Background `#FFFFFF`
- What v1.0 already replaced stays replaced: the 2 pt black border on what can be pressed (spec 093, spec 148), the palette of spec 148, the system typeface of each platform

## Direction

Calm Professional: simple, clean and intelligent. It gives the trust of a tool for work, and a mood in which the learner feels safe to speak.

- Encouragement comes from words and interaction, not from colour or characters: 「いいですね、その調子」 rather than 「正解！」; after a miss, a calm invitation to try again, not a red warning; at the end, a restrained mark of achievement
- No character
- The practice screen puts the English chunks and speaking first, not decoration

Cautions:

- Too much blue looks like a business system or an admin screen; too much grey feels cold. The screen is not only blue, white and grey: accents and soft shapes keep it human
- What the owner already decided is kept unless there is a reason to change it: the fonts (Noto Sans JP / Inter), button corners of 16 pt, the bottom bar with text labels, the line of the day as the heading of home

## Colour tokens (light and dark)

| Token | Light | Dark | Use |
|---|---|---|---|
| Background | `#FFFFFF` | `#0B1220` | The ground |
| Text | `#0F172A` | `#F8FAFC` | Main text |
| Secondary Text | `#64748B` | `#94A3B8` | Supporting text |
| Primary | `#1D4ED8` | `#60A5FA` | The main colour. Brighter in dark: the deep blue of light sinks there |
| Primary Light | `#EFF6FF` | `#172554` | A pale ground of the main colour |
| Surface | `#F8FAFC` | `#1E293B` | Cards |
| Border | `#E2E8F0` | `#334155` | Lines between things |
| Success | `#15803D` | `#4ADE80` | Only a small "done" mark. Never a fill (kept by the owner, #849) |

- The tokens are held for two themes. Components do not write colour codes; they take them from the tokens
- The issue gives no accent colour, no error colour and no pressed state: **decided in implementation specs**, within the direction and the contrast rules

## Themes

- Settings offer three choices: システム設定に合わせる (follow the system), ライトモード (light), ダークモード (dark). The default is the system (`useColorScheme`)
- The status bar, the safe area, modals, bottom sheets, toasts, forms and the background while the keyboard shows follow the theme

## Contrast

- Normal text 4.5:1 or more; large text and UI parts 3:1 or more
- A state (said or not said, practised, the current step and so on) is never told by colour alone; an icon or text goes with it

Computed with the WCAG formula:

| Pair | Light | Dark |
|---|---|---|
| Text on Background | 17.85:1 | 17.89:1 |
| Text on Surface | 17.06:1 | 13.98:1 |
| Secondary Text on Background | 4.76:1 | 7.30:1 |
| Secondary Text on Surface | 4.55:1 | 5.71:1 |
| Primary on Background | 6.70:1 | 7.36:1 |
| Primary on Surface | 6.41:1 | 5.75:1 |
| Success on Background | 5.02:1 | 10.74:1 |
| Success on Surface | 4.79:1 | 8.40:1 |

## The mark, the icon, the launch screen and the end of practice

- **The leaf motif is retired completely**: in the icon, the launch screen, the celebration and the decoration of home
- The new mark: a speech mark (吹き出し) is the first candidate, as it connects with the meaning of 「ひとことめ」. The icon and the launch screen are made again with it. Its shape is candidate A ([Decided](#decided-formerly-open-points))
- The launch screen: a white background, the logo and a short line of type
- The end of practice: restrained, about a check mark and a short message

## Typography

- Japanese: Noto Sans JP. English: Inter (the new dependency is allowed)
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
| Primary Button | Primary face, large rounded corners (16 pt), full width, an arrow (→) at the right. Example: 「練習を始める」 |
| Secondary Button | Background face, Primary label and border, rounded corners of 16 pt. Example: 「別のシーンを選ぶ」 |
| Phrase Card | A card on Surface with a small label, a large English phrase and its Japanese translation |
| Progress | 「6 / 10問」 with a thin progress bar: a Primary Light track and a Primary fill. In the app the count has no label 「今日の練習」 |

- Which token each part takes is the assistant's reading of the v1.0 components with v2's tokens; the implementation specs confirm it. The label colour on Primary meets the contrast rules in both themes (see [Notes](#notes-for-the-implementation-specs-the-assistants))
- Spacing stays on the scale of spec 189: 4, 8, 12, 16, 24, 32 (token names `xs` to `xxl`; `card`, `pill`, `button`). `radius.button` = 16
- Sizes, other spacing and shadows: **decided in implementation specs**

## Photos

- Scene cards keep photos, small, so that a scene is understood at a glance
- Corners 12–16 px. No text over a photo. One tone and brightness across the photos
- In dark mode the photos themselves are not darkened
- Categories 仕事 (work), 日常 (daily life), 雑談 (small talk), 旅行 (travel): AI-generated, photo-like, natural light and low saturation, in `assets/`. The 4 generated photos are adopted (the owner, #849)

## Home

From the top:

1. The app name
2. A large heading: the line of the day of R-37
3. A supporting line
4. The 今日の練習 card: a heading, 「10問・約3分」 and 「練習を始める →」
5. 練習する場面: scene cards with small photos
6. A bottom bar: the current tab bar with its text labels, not icons only

No leaf decoration. #847 does not speak of the hero photo of v1.0's home; it is **decided in implementation specs**.

## Implementation layout

```
src/design-system/
  tokens/colors.ts, typography.ts, spacing.ts, radius.ts
  components/Button.tsx, PhraseCard.tsx, SceneCard.tsx, ProgressBar.tsx
```

`colors` holds a light and a dark set. The deliverable goes down to code for Expo, written in the implementation specs; this document holds the rules only.

## Decided (formerly open points)

The owner decided them in a comment on #849 (2026-12-30):

- The speech mark is candidate A: a white speech mark with three dots on a blue ground (`#1D4ED8`), so that it is easy to find on the home screen
- The green of Success stays, only for small marks such as a check mark, never as a fill
- The 4 scene photos (仕事, 日常, 雑談, 旅行) are adopted, placed small, with one tone and brightness
- The store listing and the screenshots (#501) do not change now; they are replaced together once the screens of v2 are made

## Notes for the implementation specs (the assistant's)

Observations, not part of the source. Ratios computed with the WCAG formula:

- Secondary Text on Primary Light reads 4.37:1 in light, under 4.5:1; in dark it reads 5.73:1
- White on dark Primary `#60A5FA` reads 2.54:1, so the label of a Primary Button in dark cannot be white; Background `#0B1220` on it reads 7.36:1. White on light Primary reads 6.70:1
- Border reads 1.23:1 on Background in light and 1.81:1 in dark. Where a border alone marks a UI part (a form field, for example), it does not meet 3:1
