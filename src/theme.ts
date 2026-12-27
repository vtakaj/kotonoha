// A seasonal palette is one more entry here; nothing chooses between palettes yet.
export const palettes = {
  allSeason: {
    // Spec 148 (#608): a warm off-white ground, deep green for what starts practice, pale green for soft fills, and a
    // restrained gold kept for what is done or reached. Every text colour reads at 4.5:1 or more on every fill it sits on.
    ground: '#FAF7F0',
    card: '#FFFFFF',
    raised: '#FFFFFF',
    raisedEdge: '#23211C',
    line: '#23211C',
    text: '#23211C',
    textSoft: '#5C574E',
    accent: '#1F5A44',
    accentEdge: '#23211C',
    // The label and icon on the accent (a primary button).
    onAccent: '#FFFFFF',
    leafPale: '#D4EAD6',
    leafTurning: '#A8D5AE',
    leafTurned: '#5FAE7A',
    leafOff: '#D9D3C7',
    sticker1: '#F7DC86',
    sticker2: '#BFE3C9',
    sticker3: '#F6C7B8',
    sticker4: '#BFDBEA',
    sticker5: '#D9CEEC',
    pattern: '#245F73',
    // Never a text colour (3.16:1 on the card): a small mark only.
    gold: '#B8892B',
    // What is only shown, not pressed: a little darker than the ground.
    flat: '#EFEAE0',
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

// Spec 163 (#604): the colour of 続きを言う and 質問に答える, the sticker colours their tiles had until spec 146 made the tiles
// step back; the pills of their steps in a ladder take it, so a step is told apart from 替えて言う (sticker1).
export const PRACTICE_COLOURS = { continue: palette.sticker2, say: palette.sticker3 } as const;

// The system typeface of each platform (iOS: SF Pro and Hiragino Sans; Android: Roboto and Noto Sans CJK).
// No font file is bundled and no fontFamily is set; the two faces differ only in weight.
export const fonts = {
  body: { fontWeight: '400' },
  heavy: { fontWeight: '700' },
} as const;
