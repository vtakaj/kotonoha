import { Pressable, StyleSheet, Text, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { fonts, palette } from './theme';

export type ButtonKind = 'primary' | 'secondary' | 'outline';

// A pill. Primary and secondary have an edge below; an outline button has a border and no fill.
export function Button({
  label,
  kind,
  onPress,
  accessibilityLabel,
  style,
}: {
  label: string;
  kind: ButtonKind;
  onPress: () => void;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={[styles.button, styles[kind], style]}
    >
      <Text style={[styles.label, labels[kind]]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { minHeight: 56, paddingHorizontal: 12, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  primary: { backgroundColor: palette.accent, borderBottomWidth: 6, borderBottomColor: palette.accentEdge },
  secondary: { backgroundColor: palette.raised, borderBottomWidth: 6, borderBottomColor: palette.raisedEdge },
  outline: { backgroundColor: 'transparent', borderWidth: 2, borderColor: palette.line, minHeight: 44 },
  label: { fontSize: 18 },
});

const labels = StyleSheet.create({
  primary: { fontFamily: fonts.heavy, color: palette.ground },
  secondary: { fontFamily: fonts.heavy, color: palette.text },
  outline: { fontFamily: fonts.body, color: palette.textSoft, fontSize: 16 },
}) as Record<ButtonKind, TextStyle>;
