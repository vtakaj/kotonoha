import { palette, palettes } from './theme';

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

// `fonts` is chosen when the module loads, so each platform loads it again; the choice is made here, from
// the table given to `Platform.select`, as the platform would make it.
function fontsOn(os: 'ios' | 'android') {
  let loaded!: { body: string; heavy: string };
  jest.isolateModules(() => {
    jest.doMock('react-native', () => ({
      Platform: { OS: os, select: (spec: Record<string, unknown>) => (os in spec ? spec[os] : spec.default) },
    }));
    loaded = require('./theme').fonts;
  });
  jest.dontMock('react-native');
  return loaded;
}

test('two typefaces', () => {
  expect(fontsOn('ios')).toEqual({ body: 'RoundedMplus1c-Medium', heavy: 'RoundedMplus1c-ExtraBold' });
  expect(fontsOn('android')).toEqual({ body: 'MPLUSRounded1c_500Medium', heavy: 'MPLUSRounded1c_800ExtraBold' });
});
