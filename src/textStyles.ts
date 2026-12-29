import { StyleSheet } from 'react-native';
import { typography } from './design-system/tokens/typography';
import { fonts, palette } from './theme';

// Every text takes its colour from the palette and its font and weight from `fonts`. The body is the body size of the
// typography tokens (spec 190).
export const type = StyleSheet.create({
  body: { ...fonts.body, color: palette.text, fontSize: typography.size.body },
  soft: { ...fonts.body, color: palette.textSoft, fontSize: typography.size.body },
  heavy: { ...fonts.heavy, color: palette.text },
});

// Spec 139 (#508): the largest text scale of what has a fixed size or stands on one line (buttons, tabs, the app name,
// titles in a row of 44, pills, chips, the names of the tiles, the cells and the key of the calendar), of the figures in half a panel
// and of the first words of 今日のひとこと目 and the heading 場面からえらぶ. iOS scales text by about 1.35 at the largest standard size
// (extra-extra-extra-large) and up to about 3.6 at the accessibility sizes; 1.4 leaves every standard size as it is and
// stops these texts there. What is read (sentences, meanings, examples, names of the sets) is not capped.
export const MAX_FONT_SCALE = 1.4;
