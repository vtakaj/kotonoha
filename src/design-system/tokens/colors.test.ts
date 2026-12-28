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

  test('each role of the palette a token covers takes that token; secondary text and border are not taken yet (spec 188)', () => {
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
    };
    expect(Object.fromEntries(Object.keys(taken).map((role) => [role, palette[role as keyof typeof palette]]))).toEqual(taken);
    // The other roles keep a value of their own, none of them a token.
    const kept = Object.keys(palette).filter((role) => !(role in taken));
    expect(kept.sort()).toEqual(
      ['leafOff', 'leafPale', 'leafTurned', 'leafTurning', 'pattern', 'sticker1', 'sticker2', 'sticker3', 'sticker4', 'sticker5', 'textSoft'].sort(),
    );
    const values = Object.values(colors);
    expect(kept.filter((role) => values.includes(palette[role as keyof typeof palette]))).toEqual([]);
  });

  test('text reads at 12.15:1 on the background and 13.03:1 on the surface, white at 7.92:1 on the primary; secondary text at 3.43:1 and 3.68:1, for large text only (spec 188)', () => {
    expect(contrast(colors.text, colors.background)).toBe(12.15);
    expect(contrast(colors.text, colors.surface)).toBe(13.03);
    expect(contrast(colors.surface, colors.primary)).toBe(7.92);
    expect(contrast(colors.secondaryText, colors.background)).toBe(3.43);
    expect(contrast(colors.secondaryText, colors.surface)).toBe(3.68);
    // Under 4.5:1 (AA for small text) and 3:1 or more (AA for large text, icons and marks).
    for (const fill of [colors.background, colors.surface]) {
      expect(contrast(colors.secondaryText, fill)).toBeLessThan(4.5);
      expect(contrast(colors.secondaryText, fill)).toBeGreaterThanOrEqual(3);
    }
  });

  test('no file of src writes the colour of a token itself: only colors.ts has them (spec 188)', () => {
    const dir = join(__dirname, '..', '..');
    const sources = (readdirSync(dir, { recursive: true }) as string[]).filter((f) => /\.tsx?$/.test(f) && !/\.test\.|testutil/.test(f));
    const hexes = Object.values(colors).map((h) => h.toLowerCase());
    const uses = sources.filter((f) => {
      const text = readFileSync(join(dir, f), 'utf8').toLowerCase();
      return hexes.some((h) => text.includes(`'${h}'`) || text.includes(`"${h}"`));
    });
    expect(uses).toEqual([join('design-system', 'tokens', 'colors.ts')]);
  });
});
