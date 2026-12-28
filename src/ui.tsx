import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import Icon, { type IconName } from './Icon';
import { MAX_FONT_SCALE } from './textStyles';
import { fonts, palette, PILL, TAPPABLE } from './theme';

export type ButtonKind = 'primary' | 'secondary' | 'outline';

// The height of an outline button; a screen that holds the place of one uses it.
export const OUTLINE_BUTTON_HEIGHT = 44;

// A pill. All kinds have the border of TAPPABLE; they differ in face, label and height. The label does not grow past
// MAX_FONT_SCALE (spec 139), so it stays inside the pill at the accessibility text sizes.
export function Button({
  label,
  lead,
  icon,
  iconSize = 20,
  trail,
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
  // An icon at the far end of the pill, apart from the label, which stays in the middle (spec 179).
  trail?: IconName;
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
      style={[styles.button, styles[kind], trail ? styles.withTrail : null, style, disabled ? styles.disabled : null]}
    >
      {icon || lead !== undefined ? (
        <View style={styles.row}>
          {icon ? <Icon name={icon} size={iconSize} color={labels[kind].color as string} /> : null}
          {lead !== undefined ? <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={[styles.label, labels[kind]]}>{lead}</Text> : null}
          {label !== undefined ? <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={[styles.label, labels[kind]]}>{label}</Text> : null}
        </View>
      ) : label !== undefined ? (
        <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={[styles.label, labels[kind]]}>{label}</Text>
      ) : null}
      {trail ? (
        <View testID={testID ? `${testID}-trail` : undefined} pointerEvents="none" style={styles.trail}>
          <Icon name={trail} size={iconSize} color={labels[kind].color as string} />
        </View>
      ) : null}
    </Pressable>
  );
}

// The middle of a screen of practice, between the row at the top (the pill and やめる) and the buttons at the bottom.
// When it fits, it is centred as a plain view was; when the text is too large for the screen (the accessibility text
// sizes), it scrolls, so the top row and the buttons stay on the screen (spec 140, #576). It does not bounce when it fits.
export function PracticeMiddle({ testID = 'practice-middle', children }: { testID?: string; children: ReactNode }) {
  return (
    <ScrollView testID={testID} style={styles.middle} contentContainerStyle={styles.middleContent} alwaysBounceVertical={false}>
      {children}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  middle: { flex: 1 },
  middleContent: { flexGrow: 1, justifyContent: 'center', gap: 16 },
  button: { minHeight: 56, paddingHorizontal: 12, borderRadius: PILL, alignItems: 'center', justifyContent: 'center' },
  primary: { ...TAPPABLE, backgroundColor: palette.accent },
  secondary: { ...TAPPABLE, backgroundColor: palette.raised },
  outline: { ...TAPPABLE, backgroundColor: palette.card, minHeight: OUTLINE_BUTTON_HEIGHT },
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  disabled: { opacity: 0.35 },
  withTrail: { paddingHorizontal: 44 },
  trail: { position: 'absolute', right: 18, top: 0, bottom: 0, justifyContent: 'center' },
  label: { fontSize: 18 },
});

const labels = StyleSheet.create({
  primary: { ...fonts.heavy, color: palette.onAccent },
  secondary: { ...fonts.heavy, color: palette.text },
  outline: { ...fonts.body, color: palette.textSoft, fontSize: 16 },
}) as Record<ButtonKind, TextStyle>;
