import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import EncouragementLine from './EncouragementLine';
import Leaf from './Leaf';
import type { ContinueItem } from './practiceSelection';
import { fonts, palette, PILL, RADIUS } from './theme';
import { typography } from './design-system/tokens/typography';
import { type } from './textStyles';
import { Button } from './design-system/components/Button';
import { PracticeMiddle } from './ui';
import { useEncouragement } from './useEncouragement';

// 続きを言う (spec 099): an English opening only, continued aloud in the learner's own words; two examples on request.
// Spec 206 (#806): the examples start with the model, the finished sentence of a short core with one chunk after it.
// Nothing is kept except the count for the end screen, so the screen has no callback for a mark.
export default function ContinueIt({ items, onClose }: { items: ContinueItem[]; onClose: () => void }) {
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
          <Text testID="continue-score" style={styles.score}>
            {`${said} / ${list.length} 言えた`}
          </Text>
          <EncouragementLine line={cheer.line} />
        </View>
        <Button kind="primary" label="ホームへ" onPress={onClose} />
      </View>
    );
  }

  const { opening, examples, model } = list[index];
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
        <Text style={styles.heading}>自分の言葉で続けよう</Text>
        <View testID="continue-card" style={styles.card}>
          <Text testID="continue-opening" style={styles.opening}>
            {opening}
          </Text>
        </View>
        {shown ? (
          <View testID="continue-examples" style={styles.examples}>
            {model ? (
              <Text testID="continue-model" style={styles.model}>
                {model}
              </Text>
            ) : null}
            {examples.map((example) => (
              <Text key={example} testID="continue-example" style={styles.example}>
                {example}
              </Text>
            ))}
          </View>
        ) : (
          <Button kind="outline" label="例を見る" onPress={() => setShown(true)} />
        )}
      </PracticeMiddle>
      <View style={styles.row}>
        <Button kind="secondary" label="言えなかった" onPress={() => mark(false)} style={styles.mark} />
        <Button kind="primary" label="言えた" onPress={() => mark(true)} style={styles.mark} />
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
  heading: { ...type.heavy, fontSize: typography.size.pageTitle, textAlign: 'center' },
  card: { backgroundColor: palette.card, borderRadius: RADIUS, paddingVertical: 24, paddingHorizontal: 24 },
  opening: { ...fonts.phraseHeavy, color: palette.text, fontSize: 36, textAlign: 'center' },
  examples: { backgroundColor: palette.flat, borderRadius: RADIUS, paddingVertical: 16, paddingHorizontal: 20, gap: 12 },
  example: { ...fonts.phrase, color: palette.text, fontSize: 18 },
  model: { ...fonts.phraseHeavy, color: palette.text, fontSize: 18 },
  row: { flexDirection: 'row', gap: 12 },
  mark: { flex: 1 },
  endHeading: { ...type.heavy, fontSize: 34, textAlign: 'center' },
  score: { ...type.heavy, fontSize: 24, textAlign: 'center' },
});
