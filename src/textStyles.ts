import { StyleSheet } from 'react-native';
import { fonts, palette } from './theme';

// Every text takes its colour from the palette and its typeface from `fonts`; the weight is in the font file.
export const type = StyleSheet.create({
  body: { fontFamily: fonts.body, color: palette.text, fontSize: 16 },
  soft: { fontFamily: fonts.body, color: palette.textSoft, fontSize: 16 },
  heavy: { fontFamily: fonts.heavy, color: palette.text },
});
