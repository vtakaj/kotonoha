import { Pressable, StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import Icon, { type IconName } from './Icon';
import { fonts, palette } from './theme';

export type ButtonKind = 'primary' | 'secondary' | 'outline';

// The height of an outline button; a screen that holds the place of one uses it.
export const OUTLINE_BUTTON_HEIGHT = 44;

// A pill. Primary and secondary have an edge below; an outline button has a border and no fill.
export function Button({
  label,
  lead,
  icon,
  iconSize = 20,
  kind,
  onPress,
  accessibilityLabel,
  testID,
  style,
  disabled,
}: {
  testID?: string;
  label?: string;
  // A text of its own between the icon and the label, in the look of the label.
  lead?: string;
  icon?: IconName;
  iconSize?: number;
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
      testID={testID}
      accessibilityState={disabled ? { disabled: true } : undefined}
      disabled={disabled}
      onPress={onPress}
      style={[styles.button, styles[kind], style, disabled ? styles.disabled : null]}
    >
      {icon || lead !== undefined ? (
        <View style={styles.row}>
          {icon ? <Icon name={icon} size={iconSize} color={labels[kind].color as string} /> : null}
          {lead !== undefined ? <Text style={[styles.label, labels[kind]]}>{lead}</Text> : null}
          {label !== undefined ? <Text style={[styles.label, labels[kind]]}>{label}</Text> : null}
        </View>
      ) : label !== undefined ? (
        <Text style={[styles.label, labels[kind]]}>{label}</Text>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { minHeight: 56, paddingHorizontal: 12, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  primary: { backgroundColor: palette.accent, borderWidth: 3, borderColor: palette.accentEdge, borderBottomWidth: 6, borderBottomColor: palette.accentEdge },
  secondary: { backgroundColor: palette.raised, borderWidth: 3, borderColor: palette.raisedEdge, borderBottomWidth: 6, borderBottomColor: palette.raisedEdge },
  outline: { backgroundColor: 'transparent', borderWidth: 2, borderColor: palette.line, minHeight: OUTLINE_BUTTON_HEIGHT },
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  disabled: { opacity: 0.35 },
  label: { fontSize: 18 },
});

const labels = StyleSheet.create({
  primary: { fontFamily: fonts.heavy, color: palette.text },
  secondary: { fontFamily: fonts.heavy, color: palette.text },
  outline: { fontFamily: fonts.body, color: palette.textSoft, fontSize: 16 },
}) as Record<ButtonKind, TextStyle>;
