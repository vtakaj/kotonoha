import { StyleSheet, Text } from 'react-native';
import { MAX_FONT_SCALE, type } from './textStyles';

// Spec 150 (#610): the line of encouragement, small and calm, with nothing to press.
export default function EncouragementLine({ line }: { line: string | null }) {
  return line === null ? null : (
    <Text testID="encouragement" accessibilityLiveRegion="polite" maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.line}>
      {line}
    </Text>
  );
}

const styles = StyleSheet.create({
  line: { ...type.soft, fontSize: 14, textAlign: 'center' },
});
