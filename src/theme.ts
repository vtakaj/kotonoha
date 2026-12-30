import { colors } from './design-system/tokens/colors';
import { radius } from './design-system/tokens/radius';
import { typography } from './design-system/tokens/typography';

// A seasonal palette is one more entry here; nothing chooses between palettes yet.
export const palettes = {
  allSeason: {
    // Spec 188 (#769): each role takes a colour token of the design system where one fits; the roles the tokens do not
    // cover (the leaf states and calendar levels, the stickers, the pattern words) keep the values of spec 148. Every
    // text colour reads at 4.5:1 or more on the ground and the card. Spec 213 (#847): the tokens are the light colours
    // of v2: a white ground, cards of the surface colour with no line (spec 093), blue in place of the deep green.
    ground: colors.background,
    card: colors.surface,
    raised: colors.background,
    raisedEdge: colors.text,
    line: colors.text,
    text: colors.text,
    // Spec 191 (#769): the soft text is the Secondary Text of the design system. Spec 213 (#847): 4.76:1 on the ground
    // and 4.55:1 on the card, 4.37:1 on the flat face.
    textSoft: colors.secondaryText,
    accent: colors.primary,
    accentEdge: colors.text,
    // The label and icon on the accent (a primary button): white, 6.70:1 on the primary.
    onAccent: colors.background,
    leafPale: '#D4EAD6',
    leafTurning: '#A8D5AE',
    leafTurned: '#5FAE7A',
    leafOff: '#D9D3C7',
    // Spec 213 (#847): the deep green of v1.0 the leaf character, its mark and the leaves of a burst keep until the spec
    // that retires the leaf; nothing else takes it.
    leafDeep: '#245B43',
    sticker1: '#F7DC86',
    sticker2: '#BFE3C9',
    sticker3: '#F6C7B8',
    sticker4: '#BFDBEA',
    sticker5: '#D9CEEC',
    pattern: '#245F73',
    // Never a text colour (2.08:1 on the ground): a small mark that only adorns (sparkles, cheeks, the bar under 「できた！」).
    // Spec 213 (#847): v2 has no gold; it keeps the gold of v1.0 until the spec that retires the leaf and its sparkles.
    gold: '#D9AD62',
    // What is only shown, not pressed: the pale blue of the primary (spec 213; a pale green before).
    flat: colors.primaryLight,
  },
};

export type Palette = (typeof palettes)['allSeason'];

export const palette: Palette = palettes.allSeason;

// What can be tapped has a face of the palette and this border on every side; no edge below, no shadow (spec 093).
// It is here, not in ui.tsx, because lint refuses a shared object exported from a file of components.
export const TAPPABLE = { borderWidth: 2, borderColor: palette.text };

// Corners (decision 011, item 8; spec 127): every box (card, panel, cell, field, dialog) has the one radius RADIUS,
// and everything with round ends (pill, tag, chip, track, switch) or round as a whole (disc, badge) is fully round
// with PILL, which React Native cuts to half the shorter side. Both are radius tokens of the design system (spec 189).
// A button is not fully round: the Button of the design system has corners of radius.button (spec 192).
export const RADIUS = radius.card;
export const PILL = radius.pill;

const STICKERS = [palette.sticker1, palette.sticker2, palette.sticker3, palette.sticker4, palette.sticker5] as const;

// The n-th card of a list (from 0) takes the sticker colours in turn.
export const stickerAt = (index: number) => STICKERS[index % STICKERS.length];

// Spec 163 (#604): the colour of 続きを言う and 質問に答える, the sticker colours their tiles had until spec 146 made the tiles
// step back; the pills of their steps in a ladder take it, so a step is told apart from 替えて言う (sticker1).
export const PRACTICE_COLOURS = { continue: palette.sticker2, say: palette.sticker3 } as const;

// The fonts of the design system (#769; spec 190): Noto Sans JP for the app's own words, Inter for the English
// phrases, each in a regular and a semibold face. Each face is a family of its own (loaded in src/fonts.ts); the
// weight goes with it.
export const fonts = {
  body: { fontFamily: typography.family.ja.regular, fontWeight: typography.weight.regular },
  heavy: { fontFamily: typography.family.ja.semibold, fontWeight: typography.weight.semibold },
  phrase: { fontFamily: typography.family.en.regular, fontWeight: typography.weight.regular },
  phraseHeavy: { fontFamily: typography.family.en.semibold, fontWeight: typography.weight.semibold },
} as const;
