import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Icon, { type IconName } from './Icon';
import { typography } from './design-system/tokens/typography';
import { MAX_FONT_SCALE, type } from './textStyles';
import { palette, PILL, RADIUS, TAPPABLE } from './theme';

// Spec 181 (#730): the screen of a scene, opened from its card of 練習する場面. It shows the scene and its four steps (STEPS
// of spec 175), in their order and all open: nothing is locked, whatever was practised. Each step shows how often it
// was practised (spec 177) and has one button for each practice it is made of (PRACTICE_MODES: what the tiles of home
// open, and 替えて言う); a button starts that practice over the patterns of the scene. The name is the title of the screen.
// Spec 182: `used`, under the line, says how many of the patterns of the scene were said (「この場面で使えた型 N / M」).
export type SceneEntry = { testID: string; label: string; onPress: () => void };
export type SceneStep = { id: string; name: string; count: number; entries: SceneEntry[] };

// Spec 136: the place to press of a button on a screen (Settings has the same).
export const ENTRY_HEIGHT = 48;

export default function SceneSteps({
  icon,
  line,
  used,
  steps,
}: {
  icon?: IconName;
  line: string;
  used?: string;
  steps: SceneStep[];
}) {
  return (
    <ScrollView testID="scene-screen" style={styles.list} contentContainerStyle={styles.content}>
      <View testID="scene-screen-head" style={styles.head}>
        <View testID="scene-screen-picture" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.disc}>
          <Icon name={icon ?? 'bubble'} size={24} color={palette.accent} />
        </View>
        <View style={styles.headWords}>
          <Text testID="scene-screen-line" maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.headLine}>
            {line}
          </Text>
          {used ? (
            <Text testID="scene-screen-used" maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.headLine}>
              {used}
            </Text>
          ) : null}
        </View>
      </View>
      {steps.map((s, i) => (
        <View key={s.id} testID={`scene-step-${s.id}`} style={styles.step}>
          <View style={styles.stepHead}>
            <View testID={`scene-step-${s.id}-number`} style={[styles.number, { backgroundColor: s.count > 0 ? palette.leafPale : palette.card }]}>
              <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.numberText}>{String(i + 1)}</Text>
            </View>
            <View style={styles.words}>
              <Text testID={`scene-step-${s.id}-name`} accessibilityRole="header" maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.name}>
                {s.name}
              </Text>
              <Text testID={`scene-step-${s.id}-line`} maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.line}>
                {s.count > 0 ? `${s.count}回 練習しました` : 'まだ練習していません'}
              </Text>
            </View>
          </View>
          {s.entries.map((e) => (
            <Pressable key={e.testID} testID={e.testID} accessibilityRole="button" accessibilityLabel={e.label} onPress={e.onPress} style={styles.entry}>
              <Text numberOfLines={1} maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.entryText}>
                {e.label}
              </Text>
              <Icon name="chevron" size={18} color={palette.textSoft} />
            </Pressable>
          ))}
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  list: { flex: 1 },
  content: { gap: 10, paddingBottom: 16 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  disc: { width: 44, height: 44, borderRadius: PILL, alignItems: 'center', justifyContent: 'center', backgroundColor: palette.flat },
  headWords: { flex: 1 },
  headLine: { ...type.soft, fontSize: 14, lineHeight: 20 },
  // A step is only shown: flat, no border (spec 093). Its buttons have the face and the border of what is tapped.
  step: { borderRadius: RADIUS, backgroundColor: palette.flat, padding: 12, gap: 8 },
  stepHead: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  number: { width: 32, height: 32, borderRadius: PILL, alignItems: 'center', justifyContent: 'center' },
  numberText: { ...type.heavy, fontSize: 14, lineHeight: 18 },
  words: { flex: 1 },
  name: { ...type.heavy, fontSize: 16, lineHeight: 22 },
  line: { ...type.soft, fontSize: typography.size.caption, lineHeight: 16 },
  entry: {
    ...TAPPABLE,
    minHeight: ENTRY_HEIGHT,
    borderRadius: RADIUS,
    backgroundColor: palette.card,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    gap: 8,
  },
  entryText: { ...type.body, flex: 1, fontSize: typography.size.body, lineHeight: 20 },
});
