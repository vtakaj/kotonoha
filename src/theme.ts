import { Platform } from 'react-native';

// A seasonal palette is one more entry here; nothing chooses between palettes yet.
export const palettes = {
  allSeason: {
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
  },
};

export type Palette = (typeof palettes)['allSeason'];

export const palette: Palette = palettes.allSeason;

// The fonts are embedded at build time (app.json). On iOS the name is the one inside the font file
// (its PostScript name); on Android it is the file name without the extension.
export const fonts = Platform.select({
  android: { body: 'ZenMaruGothic_700Bold', heavy: 'ZenMaruGothic_900Black' },
  default: { body: 'ZenMaruGothic-Bold', heavy: 'ZenMaruGothic-Black' },
});
