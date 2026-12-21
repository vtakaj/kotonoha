import { StyleSheet } from 'react-native';
import { fonts, palette } from './theme';

// Every text takes its colour from the palette and its weight from `fonts`; the typeface is the system one.
export const type = StyleSheet.create({
  body: { ...fonts.body, color: palette.text, fontSize: 16 },
  soft: { ...fonts.body, color: palette.textSoft, fontSize: 16 },
  heavy: { ...fonts.heavy, color: palette.text },
});
