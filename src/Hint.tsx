import { Pressable, StyleSheet, Text, View } from 'react-native';
import { palette, PILL, RADIUS, TAPPABLE } from './theme';
import { MAX_FONT_SCALE, type } from './textStyles';

// The lines are only shown (flat); a bubble is the soft yellow with a tail pointing down at the buttons under it.
// 閉じる takes it away; it is named `closeLabel` for VoiceOver (spec 159), and reads 閉じる on the screen.
export default function Hint({
  testID,
  lines,
  bubble = false,
  closeLabel,
  onClose,
}: {
  testID: string;
  lines: readonly string[];
  bubble?: boolean;
  closeLabel: string;
  onClose: () => void;
}) {
  return (
    <View testID={testID} style={styles.place}>
      <View testID={`${testID}-box`} style={[styles.box, bubble ? styles.bubble : styles.flat]}>
        <View style={styles.lines}>
          {lines.map((line) => (
            <Text key={line} testID={`${testID}-line`} maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.line}>
              {line}
            </Text>
          ))}
        </View>
        <Pressable testID={`${testID}-close`} accessibilityRole="button" accessibilityLabel={closeLabel} hitSlop={8} onPress={onClose} style={styles.close}>
          <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.closeText}>
            閉じる
          </Text>
        </Pressable>
      </View>
      {bubble ? <View testID={`${testID}-tail`} accessible={false} importantForAccessibility="no" style={styles.tail} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  place: { alignItems: 'center' },
  box: { alignSelf: 'stretch', flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: RADIUS, paddingVertical: 10, paddingHorizontal: 16 },
  flat: { backgroundColor: palette.flat },
  bubble: { backgroundColor: palette.sticker1 },
  lines: { flex: 1, gap: 2 },
  line: { ...type.body },
  close: { ...TAPPABLE, minHeight: 36, justifyContent: 'center', borderRadius: PILL, paddingHorizontal: 12, backgroundColor: palette.card },
  closeText: { ...type.soft, fontSize: 14 },
  // A square turned by 45 degrees, half under the box: the point of the bubble.
  tail: { width: 14, height: 14, marginTop: -7, backgroundColor: palette.sticker1, transform: [{ rotate: '45deg' }] },
});
