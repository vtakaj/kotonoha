import { Pressable, StyleSheet, Text, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { fonts, palette } from './theme';

export type ButtonKind = 'primary' | 'secondary' | 'outline';

// The height of an outline button; a screen that holds the place of one uses it.
export const OUTLINE_BUTTON_HEIGHT = 44;

// A pill. Primary and secondary have an edge below; an outline button has a border and no fill.
export function Button({
  label,
  kind,
  onPress,
  accessibilityLabel,
  style,
  disabled,
}: {
  label: string;
  kind: ButtonKind;
  onPress: () => void;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={disabled ? { disabled: true } : undefined}
      disabled={disabled}
      onPress={onPress}
      style={[styles.button, styles[kind], style, disabled ? styles.disabled : null]}
    >
      <Text style={[styles.label, labels[kind]]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { minHeight: 56, paddingHorizontal: 12, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  primary: { backgroundColor: palette.accent, borderWidth: 3, borderColor: palette.accentEdge, borderBottomWidth: 6, borderBottomColor: palette.accentEdge },
  secondary: { backgroundColor: palette.raised, borderWidth: 3, borderColor: palette.raisedEdge, borderBottomWidth: 6, borderBottomColor: palette.raisedEdge },
  outline: { backgroundColor: 'transparent', borderWidth: 2, borderColor: palette.line, minHeight: OUTLINE_BUTTON_HEIGHT },
  disabled: { opacity: 0.35 },
  label: { fontSize: 18 },
});

const labels = StyleSheet.create({
  primary: { fontFamily: fonts.heavy, color: palette.text },
  secondary: { fontFamily: fonts.heavy, color: palette.text },
  outline: { fontFamily: fonts.body, color: palette.textSoft, fontSize: 16 },
}) as Record<ButtonKind, TextStyle>;
