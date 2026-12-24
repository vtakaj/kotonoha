// A seasonal palette is one more entry here; nothing chooses between palettes yet.
export const palettes = {
  allSeason: {
    ground: '#F3F5F9',
    card: '#FFFFFF',
    raised: '#FFFFFF',
    raisedEdge: '#1D1B2E',
    line: '#1D1B2E',
    text: '#1D1B2E',
    textSoft: '#4A4860',
    accent: '#FF7A59',
    accentEdge: '#1D1B2E',
    leafPale: '#E4E2F7',
    leafTurning: '#7BD88F',
    leafTurned: '#1FA85A',
    leafOff: '#D6D6E0',
    sticker1: '#FFD84D',
    sticker2: '#9BE3C3',
    sticker3: '#FFB8C6',
    sticker4: '#A9D4FF',
    sticker5: '#C9B8FF',
    pattern: '#4B22B0',
    // What is only shown, not pressed: a little darker than the ground.
    flat: '#E6E9F0',
  },
};

export type Palette = (typeof palettes)['allSeason'];

export const palette: Palette = palettes.allSeason;

// What can be tapped has a face of the palette and this border on every side; no edge below, no shadow (spec 093).
// It is here, not in ui.tsx, because lint refuses a shared object exported from a file of components.
export const TAPPABLE = { borderWidth: 2, borderColor: palette.text };

// Corners (decision 011, item 8; spec 127): every box (card, panel, cell, field, dialog) has the one radius RADIUS,
// and everything with round ends (button, pill, tag, chip, track, switch) or round as a whole (disc, badge) is fully
// round with PILL, which React Native cuts to half the shorter side.
export const RADIUS = 16;
export const PILL = 999;

const STICKERS = [palette.sticker1, palette.sticker2, palette.sticker3, palette.sticker4, palette.sticker5] as const;

// The n-th card of a list (from 0) takes the sticker colours in turn.
export const stickerAt = (index: number) => STICKERS[index % STICKERS.length];

// The system typeface of each platform (iOS: SF Pro and Hiragino Sans; Android: Roboto and Noto Sans CJK).
// No font file is bundled and no fontFamily is set; the two faces differ only in weight.
export const fonts = {
  body: { fontWeight: '400' },
  heavy: { fontWeight: '700' },
} as const;
