import { fonts, palette, palettes } from './theme';

test('the all-season palette', () => {
  expect(palettes.allSeason).toEqual({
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
    flat: '#E6E9F0',
  });
  expect(Object.keys(palettes.allSeason)).toHaveLength(20);
  expect(palette).toBe(palettes.allSeason);
});

test('every palette has every role', () => {
  const roles = Object.keys(palettes.allSeason).sort();
  for (const entry of Object.values(palettes)) expect(Object.keys(entry).sort()).toEqual(roles);
});

test('the system typeface in two weights, with no font file', () => {
  expect(fonts).toEqual({ body: { fontWeight: '400' }, heavy: { fontWeight: '700' } });
  expect(JSON.stringify(fonts)).not.toContain('fontFamily');
});
