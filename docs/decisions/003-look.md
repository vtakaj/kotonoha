English | [日本語](003-look.ja.md)

# Decision 003: The look is "look A": a light ground with stickers, in the system typeface

Status: the decisions were approved by the owner through the merges of the pull requests of specs 013, 030 and 031. The assistant wrote this record from those specs on 2026-12-16; the merge of the pull request that adds this file approves it as a record.

**Superseded on 2026-12-28** (#769): the look of this decision no longer holds; the look follows the Hitokotome Design System v1.0. Current source: [decision 012](012-design-system.md) and [the design system](../design/design-system.md). What follows is kept as the record of the earlier look.

## Decision

- A light ground. Phrases are bright stickers with a white edge; text and outlines are drawn in dark ink (spec 030)
- The typeface is the system one of each platform (iOS: SF Pro and Hiragino Sans; Android: Roboto and Noto Sans CJK). No font file is bundled. Two weights, Regular (400) and Bold (700); levels are made by weight, size and colour (spec 102, #393)
- The icon and the launch screen take the same colours (spec 031). Since spec 156 (#652) they are an off-white leaf with a small gold mark on a deep green (`#1F5A44`) ground, in the colours of the app again. The ground of the launch screen is that deep green, not the off-white of home
- Colours come only from the palette `allSeason` in `src/theme.ts`. Screens do not write colours themselves

## How it came about

1. Spec 013 gave the app a dark indigo ground and Zen Maru Gothic
2. The owner compared design proposals and chose look A. Spec 030 changed the colours and the typeface; the typeface name in requirement R-18 was changed in the same pull request
3. Spec 031 gave the icon and the launch screen, still indigo, the colours of look A
4. In #393 the owner judged that the rounded typeface makes English and numbers a little soft and reads as childish for an app used at work. Spec 102 changed the typeface to the system one and removed M PLUS Rounded 1c and its settings; the typeface in requirement R-18 was changed in the same pull request as this record
5. In #608 the owner chose a warm off-white, deep green, pale green and a restrained gold. Spec 148 set those values in the palette; the icon and the launch screen were left for a later spec
6. In #652 the owner chose a warm off-white leaf with a small gold mark under it on deep green for the icon, and the same colours for the launch screen. Spec 156 redid the images and the two colours in `app.json`

## Smaller decisions (spec 030)

| Decision | Reason |
|---|---|
| A sticker takes its colour from its place in the list | A colour per phrase would be one more stored value (data shape). A phrase changing colour when a newer one is added above it is accepted |
| The answer card in practice is always yellow (`sticker1`) | A hidden word is drawn in the colour of its card |
| One colour (deep green, `#1F5A44`, with a white label) for every primary button, 「言えた」 included | The proposal drew it green; one colour keeps the rule simple. Orange until spec 148 |
| A deep teal (`pattern`, `#245F73`) for the pattern words | Orange on the yellow card has a contrast of 1.86. Purple until spec 148; the teal keeps the words to say apart from the deep green of the button |
| The leaf has an outline | The pale leaf is nearly invisible on the light ground (contrast 1.16) |
| The words of the proposal (「＋ 足す」 and others) are not taken | Only the look changed; the words and behaviour of the screens did not |

## Not decided here

- Seasonal palettes and a way to switch them
- A dark mode
- The layout and words of screens; each spec decides those
