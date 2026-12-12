import { fonts, palette, palettes } from './theme';

test('the all-season palette', () => {
  expect(palettes.allSeason).toEqual({
    ground: '#1E1B4B',
    card: '#2F2B84',
    raised: '#3B36A0',
    raisedEdge: '#12102F',
    line: '#8F8AE6',
    text: '#FFFFFF',
    textSoft: '#C9C5FF',
    accent: '#FFD23F',
    accentEdge: '#A67C00',
    leafPale: '#E4E2F7',
    leafTurning: '#7BD88F',
    leafTurned: '#1FA85A',
  });
  expect(Object.keys(palettes.allSeason)).toHaveLength(12);
  expect(palette).toBe(palettes.allSeason);
});

test('every palette has every role', () => {
  const roles = Object.keys(palettes.allSeason).sort();
  for (const entry of Object.values(palettes)) expect(Object.keys(entry).sort()).toEqual(roles);
});

test('two typefaces', () => {
  expect(Object.keys(fonts).sort()).toEqual(['body', 'heavy']);
  expect(fonts.body).toBeTruthy();
  expect(fonts.heavy).toBeTruthy();
  expect(fonts.body).not.toBe(fonts.heavy);
});
