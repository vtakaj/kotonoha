import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { MAX_FONT_SCALE } from '../../textStyles';
import { colors } from '../tokens/colors';
import { radius } from '../tokens/radius';
import { spacing } from '../tokens/spacing';
import { typography } from '../tokens/typography';

// The Progress of the design system (#769; spec 194): a label (「今日の練習」), a count (「6 / 10問」) and a thin bar under
// them, the light green track (colors.primaryLight) with the deep green fill (colors.primary). Colour, type, spacing and
// corners come from the tokens. The fill is current / total, held between 0 and 1; with no total it is empty.

// The height of the bar: thin, a size and not a spacing (#769 leaves it to the implementation).
export const TRACK_HEIGHT = 6;

// The share of the bar that is filled, between 0 and 1.
function progressOf(current: number, total: number): number {
  if (!(total > 0) || !(current > 0)) return 0;
  return Math.min(1, current / total);
}

// The texts do not grow past MAX_FONT_SCALE (spec 139): the count stands on one line.
export function ProgressBar({
  label,
  current,
  total,
  unit = '',
  accessibilityLabel,
  testID,
  style,
}: {
  // The words over the bar on the left, the count on the right; none: only the count, on the left.
  label?: string;
  current: number;
  total: number;
  // What is counted, after the total (「問」 in 「6 / 10問」).
  unit?: string;
  accessibilityLabel?: string;
  testID?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const share = progressOf(current, total);
  return (
    <View
      testID={testID}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityValue={{ min: 0, max: Math.max(0, total), now: Math.round(share * Math.max(0, total)) }}
      style={[styles.box, style]}
    >
      <View style={styles.head}>
        {label !== undefined ? <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={texts.label}>{label}</Text> : null}
        <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={texts.count}>{`${current} / ${total}${unit}`}</Text>
      </View>
      <View testID={testID ? `${testID}-track` : undefined} style={styles.track}>
        <View testID={testID ? `${testID}-fill` : undefined} style={[styles.fill, { width: `${share * 100}%` }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: spacing.sm },
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: spacing.sm },
  track: { height: TRACK_HEIGHT, borderRadius: radius.pill, backgroundColor: colors.primaryLight, overflow: 'hidden' },
  fill: { height: TRACK_HEIGHT, borderRadius: radius.pill, backgroundColor: colors.primary },
});

const texts = StyleSheet.create({
  label: { fontFamily: typography.family.ja.regular, fontWeight: typography.weight.regular, fontSize: typography.size.caption, color: colors.secondaryText },
  count: { fontFamily: typography.family.ja.semibold, fontWeight: typography.weight.semibold, fontSize: typography.size.body, color: colors.text },
});
