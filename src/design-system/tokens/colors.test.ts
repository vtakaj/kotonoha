import { readdirSync, readFileSync } from 'fs';
import { join } from 'path';
import { palette } from '../../theme';
import { colors } from './colors';

// ---- Spec 188 (#769): the colour tokens of the design system, and the palette drawn from them; spec 213 (#847): v2 ----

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
  test('the eight light colour tokens of v2, Calm Professional (#847): no gold, a success green (spec 188; spec 213)', () => {
    expect(colors).toEqual({
      primary: '#1D4ED8',
      primaryLight: '#EFF6FF',
      background: '#FFFFFF',
      surface: '#F8FAFC',
      text: '#0F172A',
      secondaryText: '#64748B',
      border: '#E2E8F0',
      success: '#15803D',
    });
  });

  test('each role of the palette a token covers takes that token; the soft text takes secondary text, border and success are not taken yet (spec 188; spec 191; spec 213)', () => {
    const taken = {
      ground: colors.background,
      card: colors.surface,
      // Spec 213: white, now the Background token (the surface is #F8FAFC).
      raised: colors.background,
      onAccent: colors.background,
      text: colors.text,
      line: colors.text,
      raisedEdge: colors.text,
      accentEdge: colors.text,
      accent: colors.primary,
      flat: colors.primaryLight,
      // Spec 191: the owner's Secondary Text.
      textSoft: colors.secondaryText,
    };
    expect(Object.fromEntries(Object.keys(taken).map((role) => [role, palette[role as keyof typeof palette]]))).toEqual(taken);
    // The other roles keep a value of their own, none of them a token. Spec 213: the gold and the deep green of v1.0 stay
    // with the leaf until the spec that retires it.
    const kept = Object.keys(palette).filter((role) => !(role in taken));
    expect(kept.sort()).toEqual(
      ['gold', 'leafDeep', 'leafOff', 'leafPale', 'leafTurned', 'leafTurning', 'pattern', 'sticker1', 'sticker2', 'sticker3', 'sticker4', 'sticker5'].sort(),
    );
    const values = Object.values(colors);
    expect(kept.filter((role) => values.includes(palette[role as keyof typeof palette]))).toEqual([]);
  });

  test('text reads at 17.85:1 on the background and 17.06:1 on the surface, white at 6.70:1 on the primary, secondary text at 4.76:1 and 4.55:1; the primary, success and the 2-point border reach 3:1 as parts of the screen (spec 188; spec 191; spec 213)', () => {
    expect(contrast(colors.text, colors.background)).toBe(17.85);
    expect(contrast(colors.text, colors.surface)).toBe(17.06);
    expect(contrast(colors.background, colors.primary)).toBe(6.7);
    expect(contrast(colors.secondaryText, colors.background)).toBe(4.76);
    expect(contrast(colors.secondaryText, colors.surface)).toBe(4.55);
    // Spec 213 (#847): every text token reads at 4.5:1 or more (AA for small text) on the background and the surface, the
    // white label on the primary too.
    for (const fill of [colors.background, colors.surface]) {
      for (const ink of [colors.text, colors.secondaryText, colors.primary]) expect(contrast(ink, fill)).toBeGreaterThanOrEqual(4.5);
    }
    expect(contrast(colors.background, colors.primary)).toBeGreaterThanOrEqual(4.5);
    // Parts of the screen (WCAG 1.4.11, 3:1): the primary (buttons, bars, today), the mark of success, and the 2-point
    // border of what is tapped (TAPPABLE, in the Text token), on the background and the surface.
    expect(
      [colors.primary, colors.success, colors.text].map((part) => [contrast(part, colors.background), contrast(part, colors.surface)]),
    ).toEqual([
      [6.7, 6.41],
      [5.02, 4.79],
      [17.85, 17.06],
    ]);
    // The border token is a hairline (1.23:1 on the background), never the edge of a control.
    expect(contrast(colors.border, colors.background)).toBe(1.23);
  });

  test('no file of src writes the colour of a token itself, in any position: only colors.ts has them (spec 188; spec 191)', () => {
    const dir = join(__dirname, '..', '..');
    const sources = (readdirSync(dir, { recursive: true }) as string[]).filter((f) => /\.tsx?$/.test(f) && !/\.test\.|testutil/.test(f));
    // Spec 191 (#773): a token's hex wherever it stands (quoted, in a template literal, bare in JSX or a comment), in any
    // case and with or without an alpha pair after it; a longer hex that only starts with it does not count.
    const written = (text: string) => Object.values(colors).some((h) => new RegExp(`${h}([0-9a-f]{2})?(?![0-9a-f])`, 'i').test(text));
    // Each sample beside its result, so a failure names the sample that broke (spec 155).
    const hits = ["'#64748B'", '"#64748b"', '`#64748B`', 'fill=#64748B', 'border: `1px solid #E2E8F0`', "'#0F172A80'", '// #1d4ed8'];
    expect(hits.map((t) => [t, written(t)])).toEqual(hits.map((t) => [t, true]));
    // Spec 213: the colours of v1.0 are no longer tokens.
    const misses = ["'#64748B0'", "'#1D4ED'", 'palette.textSoft', "'#5C574E'", "'#7D887F'", "'#245B43'"];
    expect(misses.map((t) => [t, written(t)])).toEqual(misses.map((t) => [t, false]));
    const uses = sources.filter((f) => written(readFileSync(join(dir, f), 'utf8')));
    expect(uses).toEqual([join('design-system', 'tokens', 'colors.ts')]);
  });
});

// ---- Spec 191 (#769): the soft text in Secondary Text, the colour the owner chose after seeing a sample ----

describe('the soft text in Secondary Text, the owner\'s choice on #769, #64748B in v2 (spec 191; spec 213)', () => {
  test('the soft text of the palette is Secondary Text, and the warm grey it had (#5C574E) is gone from src (spec 191; spec 213)', () => {
    expect(palette.textSoft).toBe(colors.secondaryText);
    expect(palette.textSoft).toBe('#64748B');
    const dir = join(__dirname, '..', '..');
    const sources = (readdirSync(dir, { recursive: true }) as string[]).filter((f) => /\.tsx?$/.test(f) && !/\.test\.|testutil/.test(f));
    expect(sources.filter((f) => /#5c574e/i.test(readFileSync(join(dir, f), 'utf8')))).toEqual([]);
  });

  test('secondary text reads at 4.5:1 or more on the ground and the card (4.76, 4.55), and at 3:1 or more on the flat face (4.37) (spec 191; spec 213)', () => {
    const fills = { ground: palette.ground, card: palette.card, flat: palette.flat };
    const ratios = Object.fromEntries(Object.entries(fills).map(([role, fill]) => [role, contrast(palette.textSoft, fill)]));
    expect(ratios).toEqual({ ground: 4.76, card: 4.55, flat: 4.37 });
    expect(ratios.ground).toBeGreaterThanOrEqual(4.5);
    expect(ratios.card).toBeGreaterThanOrEqual(4.5);
    // Spec 213: on the pale blue of the flat face, under 4.5:1; the floor of spec 191 holds there, an open point.
    expect(ratios.flat).toBeGreaterThanOrEqual(3);
    expect(ratios.flat).toBeLessThan(4.5);
  });

  test('secondary text on the coloured fills it sits on, as measured: 3.75 on leafPale, 3.12 to 3.52 on the stickers, 4.08 to 4.21 on a tag (spec 191; spec 196; spec 213)', () => {
    // Under 3:1 in v1.0, an open point for the owner (spec 191); 3:1 or more and under 4.5:1 with the v2 secondary text
    // (spec 213): the line and chevron of the chosen scene on home (leafPale), the count and chevron of a set that is on
    // and the answer, 「タップで答え」 and the count of a phrase card (the stickers).
    const coloured = ['leafPale', 'sticker1', 'sticker2', 'sticker3', 'sticker4', 'sticker5'] as const;
    expect(Object.fromEntries(coloured.map((role) => [role, contrast(palette.textSoft, palette[role])]))).toEqual({
      leafPale: 3.75,
      sticker1: 3.52,
      sticker2: 3.41,
      sticker3: 3.12,
      sticker4: 3.29,
      sticker5: 3.17,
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
      sticker1: 4.21,
      sticker2: 4.18,
      sticker3: 4.08,
      sticker4: 4.15,
      sticker5: 4.11,
    });
  });
});
