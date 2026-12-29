import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import EncouragementLine from './EncouragementLine';
import Icon from './Icon';
import Leaf from './Leaf';
import type { SceneSayItem } from './practiceSelection';
import { SAY_HEADING, SCENE_LOOKS } from './sceneQuestions';
import { SCENE_COLOURS } from './scenes';
import { fonts, palette, PILL, RADIUS } from './theme';
import { typography } from './design-system/tokens/typography';
import { type } from './textStyles';
import { Button } from './design-system/components/Button';
import { PracticeMiddle } from './ui';
import { useEncouragement } from './useEncouragement';

// 場面で言う (spec 101): a scene and an English question only, answered aloud in the learner's own words; two examples on
// request. Nothing is kept except the count for the end screen, so the screen has no callback for a mark.
export default function SceneSay({ items, onClose }: { items: SceneSayItem[]; onClose: () => void }) {
  // Fixed when the screen opens.
  const [list] = useState(items);
  const [index, setIndex] = useState(0);
  const [said, setSaid] = useState(0);
  const [shown, setShown] = useState(false);
  const cheer = useEncouragement();

  if (index >= list.length) {
    return (
      <View style={styles.container}>
        <View style={styles.topEnd}>
          <Button kind="outline" label="やめる" accessibilityLabel="やめる" icon="door" onPress={onClose} style={styles.quit} />
        </View>
        <View style={styles.middle}>
          <Leaf state="turned" size={96} />
          <Text style={styles.endHeading}>おつかれさま</Text>
          <Text testID="say-score" style={styles.score}>
            {`${said} / ${list.length} 言えた`}
          </Text>
          <EncouragementLine line={cheer.line} />
        </View>
        <Button kind="primary" label="ホームへ" onPress={onClose} />
      </View>
    );
  }

  const { sceneId, question, examples } = list[index];
  const look = SCENE_LOOKS[sceneId];
  const colour = SCENE_COLOURS[sceneId];
  const mark = (ok: boolean) => {
    if (ok) setSaid((n) => n + 1);
    cheer.goOn(!ok);
    setShown(false);
    setIndex((i) => i + 1);
  };

  return (
    <View style={styles.container}>
      <View style={styles.top}>
        <View testID="remaining-pill" style={styles.pill}>
          <Text style={type.body}>{`残り ${list.length - index}`}</Text>
        </View>
        <Button kind="outline" label="やめる" accessibilityLabel="やめる" icon="door" onPress={onClose} style={styles.quit} />
      </View>
      <PracticeMiddle>
        <EncouragementLine line={cheer.line} />
        <View testID="say-scene-mark" style={[styles.disc, { borderColor: colour }]}>
          {look.icon ? <Icon name={look.icon} size={48} color={palette.text} /> : <View testID="say-scene-dot" style={[styles.dot, { backgroundColor: colour }]} />}
        </View>
        <Text testID="say-scene-label" style={styles.label}>
          {look.label}
        </Text>
        {/* Spec 164 (#603): what to do, as 「自分の言葉で続けよう」 on 続きを言う; read and not capped, as that heading. */}
        <Text testID="say-heading" style={styles.heading}>
          {SAY_HEADING}
        </Text>
        <View testID="say-card" style={styles.card}>
          <Text testID="say-question" style={styles.question}>
            {question}
          </Text>
        </View>
        {shown ? (
          <View testID="say-examples" style={styles.examples}>
            {examples.map((example) => (
              <Text key={example} testID="say-example" style={styles.example}>
                {example}
              </Text>
            ))}
          </View>
        ) : (
          <Button kind="outline" label="例を見る" onPress={() => setShown(true)} />
        )}
      </PracticeMiddle>
      <View style={styles.row}>
        <Button kind="secondary" label="言えなかった" onPress={() => mark(false)} style={styles.markButton} />
        <Button kind="primary" label="言えた" onPress={() => mark(true)} style={styles.markButton} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, gap: 16, paddingBottom: 32 },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  topEnd: { flexDirection: 'row', justifyContent: 'flex-end' },
  middle: { flex: 1, justifyContent: 'center', alignItems: 'stretch', gap: 16 },
  pill: { backgroundColor: palette.card, borderRadius: PILL, paddingVertical: 8, paddingHorizontal: 16 },
  quit: { minWidth: 44 },
  // Only shown, so a ring in the scene's colour and no border in the text colour.
  disc: { alignSelf: 'center', width: 96, height: 96, borderRadius: PILL, borderWidth: 6, backgroundColor: palette.card, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 24, height: 24, borderRadius: PILL },
  label: { ...type.heavy, fontSize: 20, textAlign: 'center' },
  heading: { ...type.heavy, fontSize: typography.size.pageTitle, textAlign: 'center' },
  card: { backgroundColor: palette.card, borderRadius: RADIUS, paddingVertical: 24, paddingHorizontal: 24 },
  question: { ...fonts.phraseHeavy, color: palette.text, fontSize: typography.size.phrase, textAlign: 'center' },
  examples: { backgroundColor: palette.flat, borderRadius: RADIUS, paddingVertical: 16, paddingHorizontal: 20, gap: 12 },
  example: { ...fonts.phrase, color: palette.text, fontSize: 18 },
  row: { flexDirection: 'row', gap: 12 },
  markButton: { flex: 1 },
  endHeading: { ...type.heavy, fontSize: 34, textAlign: 'center' },
  score: { ...type.heavy, fontSize: 24, textAlign: 'center' },
});
