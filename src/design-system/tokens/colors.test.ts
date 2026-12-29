import { readdirSync, readFileSync } from 'fs';
import { join } from 'path';
import { palette } from '../../theme';
import { colors } from './colors';

// ---- Spec 188 (#769): the colour tokens of the design system, and the palette drawn from them ----

const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
// WCAG relative luminance and contrast of two colours #rrggbb.
const luminance = (hex: string) => {
  const [r, g, b] = channels(hex).map((c) => c / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return Math.round(((hi + 0.05) / (lo + 0.05)) * 100) / 100;
};

describe('the colour tokens of the design system, and the palette drawn from them (spec 188)', () => {
  test('the eight colour tokens of #769 (spec 188)', () => {
    expect(colors).toEqual({
      primary: '#245B43',
      primaryLight: '#E5EFE8',
      background: '#F8F7F2',
      surface: '#FFFFFF',
      accent: '#D9AD62',
      text: '#26342D',
      secondaryText: '#7D887F',
      border: '#E8E9E2',
    });
  });

  test('each role of the palette a token covers takes that token; the soft text takes secondary text, border is not taken yet (spec 188; spec 191)', () => {
    const taken = {
      ground: colors.background,
      card: colors.surface,
      raised: colors.surface,
      onAccent: colors.surface,
      text: colors.text,
      line: colors.text,
      raisedEdge: colors.text,
      accentEdge: colors.text,
      accent: colors.primary,
      flat: colors.primaryLight,
      gold: colors.accent,
      // Spec 191: the owner's Secondary Text.
      textSoft: colors.secondaryText,
    };
    expect(Object.fromEntries(Object.keys(taken).map((role) => [role, palette[role as keyof typeof palette]]))).toEqual(taken);
    // The other roles keep a value of their own, none of them a token.
    const kept = Object.keys(palette).filter((role) => !(role in taken));
    expect(kept.sort()).toEqual(
      ['leafOff', 'leafPale', 'leafTurned', 'leafTurning', 'pattern', 'sticker1', 'sticker2', 'sticker3', 'sticker4', 'sticker5'].sort(),
    );
    const values = Object.values(colors);
    expect(kept.filter((role) => values.includes(palette[role as keyof typeof palette]))).toEqual([]);
  });

  test('text reads at 12.15:1 on the background and 13.03:1 on the surface, white at 7.92:1 on the primary; secondary text at 3.43:1 and 3.68:1, under 4.5:1 (spec 188; spec 191)', () => {
    expect(contrast(colors.text, colors.background)).toBe(12.15);
    expect(contrast(colors.text, colors.surface)).toBe(13.03);
    expect(contrast(colors.surface, colors.primary)).toBe(7.92);
    expect(contrast(colors.secondaryText, colors.background)).toBe(3.43);
    expect(contrast(colors.secondaryText, colors.surface)).toBe(3.68);
    // Under 4.5:1 (AA for small text) and 3:1 or more (AA for large text, icons and marks); the owner took it for the soft
    // text after seeing a sample (spec 191).
    for (const fill of [colors.background, colors.surface]) {
      expect(contrast(colors.secondaryText, fill)).toBeLessThan(4.5);
      expect(contrast(colors.secondaryText, fill)).toBeGreaterThanOrEqual(3);
    }
  });

  test('no file of src writes the colour of a token itself, in any position: only colors.ts has them (spec 188; spec 191)', () => {
    const dir = join(__dirname, '..', '..');
    const sources = (readdirSync(dir, { recursive: true }) as string[]).filter((f) => /\.tsx?$/.test(f) && !/\.test\.|testutil/.test(f));
    // Spec 191 (#773): a token's hex wherever it stands (quoted, in a template literal, bare in JSX or a comment), in any
    // case and with or without an alpha pair after it; a longer hex that only starts with it does not count.
    const written = (text: string) => Object.values(colors).some((h) => new RegExp(`${h}([0-9a-f]{2})?(?![0-9a-f])`, 'i').test(text));
    // Each sample beside its result, so a failure names the sample that broke (spec 155).
    const hits = ["'#7D887F'", '"#7d887f"', '`#7D887F`', 'fill=#7D887F', 'border: `1px solid #E8E9E2`', "'#26342D80'", '// #245b43'];
    expect(hits.map((t) => [t, written(t)])).toEqual(hits.map((t) => [t, true]));
    const misses = ["'#7D887F0'", "'#245B4'", 'palette.textSoft', "'#5C574E'"];
    expect(misses.map((t) => [t, written(t)])).toEqual(misses.map((t) => [t, false]));
    const uses = sources.filter((f) => written(readFileSync(join(dir, f), 'utf8')));
    expect(uses).toEqual([join('design-system', 'tokens', 'colors.ts')]);
  });
});

// ---- Spec 191 (#769): the soft text in Secondary Text, the colour the owner chose after seeing a sample ----

describe('the soft text in Secondary Text #7D887F, the owner\'s choice on #769 (spec 191)', () => {
  test('the soft text of the palette is Secondary Text, and the warm grey it had (#5C574E) is gone from src (spec 191)', () => {
    expect(palette.textSoft).toBe(colors.secondaryText);
    expect(palette.textSoft).toBe('#7D887F');
    const dir = join(__dirname, '..', '..');
    const sources = (readdirSync(dir, { recursive: true }) as string[]).filter((f) => /\.tsx?$/.test(f) && !/\.test\.|testutil/.test(f));
    expect(sources.filter((f) => /#5c574e/i.test(readFileSync(join(dir, f), 'utf8')))).toEqual([]);
  });

  test('secondary text reads at 3:1 or more on the ground, the card and the flat face (3.43, 3.68, 3.13), under the 4.5:1 of the other text (spec 191)', () => {
    const fills = { ground: palette.ground, card: palette.card, flat: palette.flat };
    const ratios = Object.fromEntries(Object.entries(fills).map(([role, fill]) => [role, contrast(palette.textSoft, fill)]));
    expect(ratios).toEqual({ ground: 3.43, card: 3.68, flat: 3.13 });
    for (const r of Object.values(ratios)) {
      expect(r).toBeGreaterThanOrEqual(3);
      expect(r).toBeLessThan(4.5);
    }
  });

  test('secondary text on the coloured fills it sits on, as measured: 2.90 on leafPale, 2.42 to 2.73 on the stickers, 3.26 to 3.38 on a tag (spec 191; spec 196)', () => {
    // Under 3:1, an open point for the owner (spec 191): the line and chevron of the chosen scene on home (leafPale), the
    // count and chevron of a set that is on and the answer, 「タップで答え」 and the count of a phrase card (the stickers).
    const coloured = ['leafPale', 'sticker1', 'sticker2', 'sticker3', 'sticker4', 'sticker5'] as const;
    expect(Object.fromEntries(coloured.map((role) => [role, contrast(palette.textSoft, palette[role])]))).toEqual({
      leafPale: 2.9,
      sticker1: 2.73,
      sticker2: 2.64,
      sticker3: 2.42,
      sticker4: 2.55,
      sticker5: 2.45,
    });
    // A tag of a set: a layer of the card over the sticker of the set (PhraseSets, smallLayer). Spec 196 (#786): its
    // opacity is read from the screen, so that a change to the layer shows.
    const screenText = readFileSync(join(__dirname, '..', '..', 'PhraseSets.tsx'), 'utf8');
    const layer = Number(/^\s*smallLayer: \{[^}\n]*backgroundColor: palette\.card, opacity: ([\d.]+) \},$/m.exec(screenText)?.[1]);
    expect(layer).toBe(0.7);
    const tagFill = (sticker: string) =>
      `#${channels(sticker).map((c, i) => Math.round(layer * channels(palette.card)[i] + (1 - layer) * c).toString(16).padStart(2, '0')).join('')}`;
    // Spec 196 (#786): each tag's ratio, so that a change to the layer of a tag shows.
    const stickers = ['sticker1', 'sticker2', 'sticker3', 'sticker4', 'sticker5'] as const;
    expect(Object.fromEntries(stickers.map((role) => [role, contrast(palette.textSoft, tagFill(palette[role]))]))).toEqual({
      sticker1: 3.38,
      sticker2: 3.35,
      sticker3: 3.26,
      sticker4: 3.31,
      sticker5: 3.28,
    });
  });
});
