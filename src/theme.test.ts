import { readdirSync, readFileSync } from 'fs';
import { join } from 'path';
import { fonts, palette, palettes } from './theme';

test('the all-season palette, from the colour tokens where one fits (spec 188)', () => {
  expect(palettes.allSeason).toEqual({
    ground: '#F8F7F2',
    card: '#FFFFFF',
    raised: '#FFFFFF',
    raisedEdge: '#26342D',
    line: '#26342D',
    text: '#26342D',
    textSoft: '#5C574E',
    accent: '#245B43',
    accentEdge: '#26342D',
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
    gold: '#D9AD62',
    flat: '#E5EFE8',
  });
  expect(Object.keys(palettes.allSeason)).toHaveLength(22);
  expect(palette).toBe(palettes.allSeason);
});

test('every palette has every role', () => {
  const roles = Object.keys(palettes.allSeason).sort();
  for (const entry of Object.values(palettes)) expect(Object.keys(entry).sort()).toEqual(roles);
});

test('Noto Sans JP and Inter, each in a regular and a semibold face, the weight going with the face (spec 190)', () => {
  expect(fonts).toEqual({
    body: { fontFamily: 'NotoSansJP_400Regular', fontWeight: '400' },
    heavy: { fontFamily: 'NotoSansJP_600SemiBold', fontWeight: '600' },
    phrase: { fontFamily: 'Inter_400Regular', fontWeight: '400' },
    phraseHeavy: { fontFamily: 'Inter_600SemiBold', fontWeight: '600' },
  });
});

// ---- Spec 148 (#608): warm off-white, deep green, pale green and a restrained gold ----

describe('the colours of #608: a warm off-white ground, deep green to start, pale green for soft fills, a restrained gold (spec 148)', () => {
  const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  // WCAG relative luminance and contrast of two colours #rrggbb.
  const luminance = (hex: string) => {
    const [r, g, b] = channels(hex).map((c) => c / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const contrast = (a: string, b: string) => {
    const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
  };
  const round = (n: number) => Math.round(n * 100) / 100;

  test('the ground is a warm off-white, the accent a deep green, the soft fills pale greens and the gold a soft gold (spec 148; spec 188)', () => {
    const [gr, gg, gb] = channels(palette.ground);
    expect(gr >= gg && gg > gb && gb >= 0xe8).toBe(true);
    const [ar, ag, ab] = channels(palette.accent);
    expect(ag > ar && ag > ab && luminance(palette.accent) < 0.1).toBe(true);
    const [pr, pg, pb] = channels(palette.leafPale);
    expect(pg > pr && pg > pb && luminance(palette.leafPale) > 0.7).toBe(true);
    const [or, og, ob] = channels(palette.gold);
    expect(or > og && og > ob && luminance(palette.gold) > 0.2 && luminance(palette.gold) < 0.5).toBe(true);
    // Spec 188: the flat face is the pale green of the design system, a little darker than the ground; the card is white.
    const [fr, fg, fb] = channels(palette.flat);
    expect(fg > fr && fg > fb && luminance(palette.flat) < luminance(palette.ground)).toBe(true);
    expect(palette.card).toBe('#FFFFFF');
  });

  test('every text colour reads at 4.5:1 or more on every fill it sits on, the white label on the deep green included (spec 148)', () => {
    const stickers = ['sticker1', 'sticker2', 'sticker3', 'sticker4', 'sticker5'] as const;
    // [text, fill]: the roles each text colour is drawn on somewhere in the app.
    const pairs: [keyof typeof palette, keyof typeof palette][] = [
      ...(['ground', 'card', 'flat', 'leafPale', 'leafTurning', 'leafTurned', ...stickers] as const).map((f) => ['text', f] as [keyof typeof palette, keyof typeof palette]),
      ...(['ground', 'card', 'flat', 'leafPale', ...stickers] as const).map((f) => ['textSoft', f] as [keyof typeof palette, keyof typeof palette]),
      ...(['ground', 'card', 'flat', 'leafPale', ...stickers] as const).map((f) => ['pattern', f] as [keyof typeof palette, keyof typeof palette]),
      ['onAccent', 'accent'],
      // The chosen day of the calendar: its number in the card colour on a disc of the line colour.
      ['card', 'line'],
    ];
    const low = pairs.map(([t, f]) => [t, f, round(contrast(palette[t], palette[f]))] as const).filter(([, , r]) => r < 4.5);
    expect(low).toEqual([]);
    // The ratios the spec lists.
    expect(round(contrast(palette.onAccent, palette.accent))).toBe(7.92);
    expect(round(contrast(palette.textSoft, palette.flat))).toBe(6.09);
    expect(round(contrast(palette.text, palette.leafTurned))).toBe(4.85);
  });

  test('the gold is never a colour of text: under 4.5:1 on the card, it is a mark that only adorns, and no style in src draws text in it (spec 148; spec 188)', () => {
    expect(contrast(palette.gold, palette.card)).toBeLessThan(4.5);
    // Spec 188: the accent of the design system, 2.08:1 on the card; spec 148 kept it at 3:1 or more.
    expect(contrast(palette.gold, palette.card)).toBeGreaterThanOrEqual(2);
    const dir = __dirname;
    // Every source file under src, subfolders included.
    const sources = (readdirSync(dir, { recursive: true }) as string[]).filter((f) => /\.tsx?$/.test(f) && !/\.test\.|testutil/.test(f));
    // A key named color, quoted or not, with any spaces or line breaks around the colon; backgroundColor and the like do not
    // count, as the key must start there (spec 154).
    const textGold = /(?<![\w$])['"]?color['"]?\s*:\s*palette\.gold\b/gi;
    // Each sample beside its count, so a failure names the sample that broke (spec 155).
    const count = (s: string) => s.match(textGold)?.length ?? 0;
    const hits = ['color: palette.gold', 'color:palette.gold', 'color :\n  palette.gold', "'color': palette.gold", 'Color: palette.gold'];
    expect(hits.map((s) => [s, count(s)])).toEqual(hits.map((s) => [s, 1]));
    const misses = ['backgroundColor: palette.gold', 'borderColor:palette.gold', 'color: palette.goldish'];
    expect(misses.map((s) => [s, count(s)])).toEqual(misses.map((s) => [s, 0]));
    const uses = sources.flatMap((f) => (readFileSync(join(dir, f), 'utf8').match(textGold) ?? []).map(() => f));
    expect(uses).toEqual([]);
    expect(sources.some((f) => readFileSync(join(dir, f), 'utf8').includes('backgroundColor: palette.gold'))).toBe(true);
  });

  test('the calendar levels 0, 1–4, 5–9 and 10+ still go from light to dark, each a step apart, and the five stickers stay five colours (spec 148)', () => {
    const levels = [palette.card, palette.leafPale, palette.leafTurning, palette.leafTurned];
    for (let i = 1; i < levels.length; i++) {
      expect(luminance(levels[i])).toBeLessThan(luminance(levels[i - 1]));
      expect(contrast(levels[i], levels[i - 1])).toBeGreaterThanOrEqual(1.25);
    }
    const stickers = [palette.sticker1, palette.sticker2, palette.sticker3, palette.sticker4, palette.sticker5];
    expect(new Set(stickers).size).toBe(5);
    // Apart, not only in the hex: any two stickers differ by 16 or more in at least one channel.
    for (let i = 0; i < stickers.length; i++)
      for (let j = i + 1; j < stickers.length; j++) {
        const [a, b] = [channels(stickers[i]), channels(stickers[j])];
        expect(Math.max(...a.map((c, k) => Math.abs(c - b[k])))).toBeGreaterThanOrEqual(16);
      }
  });
});
