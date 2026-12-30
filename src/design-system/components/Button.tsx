import { Pressable, StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import Icon, { type IconName } from '../../Icon';
import { MAX_FONT_SCALE } from '../../textStyles';
import { colors } from '../tokens/colors';
import { radius } from '../tokens/radius';
import { spacing } from '../tokens/spacing';
import { typography } from '../tokens/typography';

// The Button of the design system (#769; spec 192). primary is #769's Primary Button: the primary face with a white
// label (its border is the colour of the face, so it shows none). secondary is #769's Secondary Button: a surface face
// with a primary label and a primary border (spec 213: the blue of #847 in place of the green of v1.0). outline is the smaller Secondary Button (44 points high, the label in the
// body size) for what stands aside on a screen (やめる, 例を見る). Colour, type, spacing and corners come from the
// tokens; the 2-point black border of spec 093 is gone from the buttons (decision 012).
export type ButtonKind = 'primary' | 'secondary' | 'outline';

// The height of an outline button; a screen that holds the place of one uses it. 44 points: the smallest hit area.
export const OUTLINE_BUTTON_HEIGHT = 44;

// The height of a primary or secondary button.
const BUTTON_HEIGHT = 56;

// The green border of every kind, as wide as the black border it replaces. On a primary it is the colour of the face,
// so it shows no border, and every kind has the same box: 言えた and 言えなかった keep one shape (spec 093).
const BORDER_WIDTH = 2;

// The label does not grow past MAX_FONT_SCALE (spec 139), so it stays inside the button at the accessibility text sizes.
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
  // An icon at the far end of the button, apart from the label, which stays in the middle (spec 179).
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
          {lead !== undefined ? <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={labels[kind]}>{lead}</Text> : null}
          {label !== undefined ? <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={labels[kind]}>{label}</Text> : null}
        </View>
      ) : label !== undefined ? (
        <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={labels[kind]}>{label}</Text>
      ) : null}
      {trail ? (
        <View testID={testID ? `${testID}-trail` : undefined} pointerEvents="none" style={styles.trail}>
          <Icon name={trail} size={iconSize} color={labels[kind].color as string} />
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: BUTTON_HEIGHT,
    paddingHorizontal: spacing.md,
    borderRadius: radius.button,
    borderWidth: BORDER_WIDTH,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primary: { backgroundColor: colors.primary },
  secondary: { backgroundColor: colors.surface },
  outline: { backgroundColor: colors.surface, minHeight: OUTLINE_BUTTON_HEIGHT },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  disabled: { opacity: 0.35 },
  // The trail icon (20 points at the size it is drawn) sits spacing.md from the end; the label keeps clear of it on both sides.
  withTrail: { paddingHorizontal: spacing.xxl },
  trail: { position: 'absolute', right: spacing.md, top: 0, bottom: 0, justifyContent: 'center' },
});

const semibold = { fontFamily: typography.family.ja.semibold, fontWeight: typography.weight.semibold };
const regular = { fontFamily: typography.family.ja.regular, fontWeight: typography.weight.regular };

const labels = StyleSheet.create({
  // Spec 213: white (the Background token, 6.70:1 on the primary), as the surface is no longer white.
  primary: { ...semibold, fontSize: typography.size.section, color: colors.background },
  secondary: { ...semibold, fontSize: typography.size.section, color: colors.primary },
  outline: { ...regular, fontSize: typography.size.body, color: colors.primary },
}) as Record<ButtonKind, TextStyle>;
