import { StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { colors } from '../tokens/colors';
import { radius } from '../tokens/radius';
import { spacing } from '../tokens/spacing';
import { typography } from '../tokens/typography';

// The Phrase Card of the design system (#769; spec 195): a card of the surface colour (colors.surface, corners of radius.card) with a
// small label, a large English phrase and its Japanese translation, one under the other in the middle. Colour, type,
// spacing and corners come from the tokens. It is only shown: flat, no border and no shadow (spec 093).
// The texts are not capped at MAX_FONT_SCALE: they wrap, as the sentence and the answer of practice do (spec 139).
export function PhraseCard({
  label,
  phrase,
  translation,
  phraseStyle,
  testID,
  style,
}: {
  // The small words over the phrase; none: no label.
  label?: string;
  phrase: string;
  translation?: string;
  // What a place keeps of its own look of the phrase (the pattern card: the teal of the pattern words, spec 195).
  phraseStyle?: StyleProp<TextStyle>;
  testID?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const part = (name: string) => (testID ? `${testID}-${name}` : undefined);
  return (
    <View testID={testID} style={[styles.card, style]}>
      {label !== undefined ? (
        <Text testID={part('label')} style={texts.label}>
          {label}
        </Text>
      ) : null}
      <Text testID={part('phrase')} style={[texts.phrase, phraseStyle]}>
        {phrase}
      </Text>
      {translation !== undefined ? (
        <Text testID={part('translation')} style={texts.translation}>
          {translation}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: radius.card, padding: spacing.xl, alignItems: 'center', gap: spacing.sm },
});

const texts = StyleSheet.create({
  label: { fontFamily: typography.family.ja.regular, fontWeight: typography.weight.regular, fontSize: typography.size.caption, color: colors.secondaryText },
  phrase: { fontFamily: typography.family.en.semibold, fontWeight: typography.weight.semibold, fontSize: typography.size.phrase, color: colors.text, textAlign: 'center' },
  translation: { fontFamily: typography.family.ja.regular, fontWeight: typography.weight.regular, fontSize: typography.size.body, color: colors.secondaryText },
});
