import { Image, type ImageSourcePropType, Pressable, StyleSheet, Text, View } from 'react-native';
import Icon, { type IconName } from './Icon';
import { typography } from './design-system/tokens/typography';
import { MAX_FONT_SCALE, type } from './textStyles';
import { palette, PILL, RADIUS, TAPPABLE } from './theme';

// Spec 180 (#730): 練習する場面 on home, the scenes of PATH_SCENES (spec 175) as cards two to a row, as in the owner's mock.
// A card shows the drawn icon of its scene on a disc of the ground colour, its name and one short line; a press chooses
// the scene (spec 176) and the card of 今日の練習 follows it (spec 178). The chosen card has the pale green face and is
// read as selected. `photo` is the place of a photo the owner adds later: it then fills the card, and the name and line
// sit on a band of the ground colour at its bottom, so they stay readable on any picture.
export type HomeScene = { id: string; name: string; icon?: IconName; line: string; photo?: ImageSourcePropType; chosen: boolean };

// Spec 136: the height of the tiles of home, so a card is as easy to press.
export const SCENE_CARD_HEIGHT = 76;

export default function HomeScenes({ scenes, onChoose }: { scenes: HomeScene[]; onChoose: (sceneId: string) => void }) {
  const rows: HomeScene[][] = [];
  for (let i = 0; i < scenes.length; i += 2) rows.push(scenes.slice(i, i + 2));
  return (
    <View testID="home-scenes" style={styles.section}>
      <Text testID="home-scenes-title" accessibilityRole="header" maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.title}>
        練習する場面
      </Text>
      {rows.map((row, r) => (
        <View key={r} testID="home-scenes-row" style={styles.row}>
          {row.map((s) => (
            <SceneCard key={s.id} scene={s} onPress={() => onChoose(s.id)} />
          ))}
          {/* An odd last card keeps half the width, as in a grid. */}
          {row.length === 1 ? <View testID="home-scenes-gap" style={styles.gap} /> : null}
        </View>
      ))}
    </View>
  );
}

function SceneCard({ scene, onPress }: { scene: HomeScene; onPress: () => void }) {
  const id = `home-scene-${scene.id}`;
  return (
    <Pressable
      testID={id}
      accessibilityRole="button"
      accessibilityLabel={`${scene.name}、${scene.line}`}
      accessibilityState={{ selected: scene.chosen }}
      onPress={onPress}
      style={[styles.card, scene.photo ? styles.cardPhoto : null, { backgroundColor: scene.chosen ? palette.leafPale : palette.card }]}
    >
      {scene.photo ? <Image testID={`${id}-photo`} source={scene.photo} resizeMode="cover" style={StyleSheet.absoluteFill} /> : null}
      <View testID={`${id}-body`} style={[styles.body, scene.photo ? styles.onPhoto : null]}>
        {scene.photo ? null : (
          <View testID={`${id}-picture`} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.disc}>
            <Icon name={scene.icon ?? 'bubble'} size={20} color={palette.accent} />
          </View>
        )}
        <View style={styles.words}>
          <Text testID={`${id}-name`} numberOfLines={1} maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.name}>
            {scene.name}
          </Text>
          <Text testID={`${id}-line`} numberOfLines={1} maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.line}>
            {scene.line}
          </Text>
        </View>
        <Icon name="chevron" size={18} color={palette.textSoft} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  section: { gap: 8 },
  title: { ...type.heavy, fontSize: 15, lineHeight: 20 },
  row: { flexDirection: 'row', gap: 8 },
  gap: { flex: 1 },
  card: { ...TAPPABLE, borderRadius: RADIUS, flex: 1, minHeight: SCENE_CARD_HEIGHT, overflow: 'hidden', justifyContent: 'center' },
  cardPhoto: { justifyContent: 'flex-end' },
  body: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 10, paddingHorizontal: 10 },
  onPhoto: { backgroundColor: palette.ground },
  disc: { width: 36, height: 36, borderRadius: PILL, alignItems: 'center', justifyContent: 'center', backgroundColor: palette.ground },
  words: { flex: 1 },
  name: { ...type.heavy, fontSize: 15, lineHeight: 20 },
  line: { ...type.soft, fontSize: typography.size.caption, lineHeight: 16 },
});
