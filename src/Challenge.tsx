import { useEffect, useState } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import EncouragementLine from './EncouragementLine';
import Leaf from './Leaf';
import { speak, stopSpeaking } from './speech';
import type { Phrase } from './storage/types';
import { fonts, palette, PILL, RADIUS } from './theme';
import { firstOf } from './todayPattern';
import { typography } from './design-system/tokens/typography';
import { type } from './textStyles';
import { Button } from './design-system/components/Button';
import { PracticeMiddle } from './ui';
import { useEncouragement } from './useEncouragement';

// The 3-second challenge (spec 061): the Japanese, three seconds on a draining bar, then the first words.
// Nothing is saved, so the screen has no callback for it.
const CHALLENGE_MS = 3000;

export type ChallengeItem = { phrase: Phrase; pattern: string };

// Spec 162 (#667): `held` while the tile's first line is shown over the screen; the three seconds start when it goes.
export default function Challenge({ items, held = false, onClose }: { items: ChallengeItem[]; held?: boolean; onClose: () => void }) {
  // Fixed when the challenge opens.
  const [list] = useState(items);
  const [index, setIndex] = useState(0);
  const [said, setSaid] = useState(0);
  const [timeUp, setTimeUp] = useState(false);
  const cheer = useEncouragement();
  const [bar] = useState(() => new Animated.Value(1));
  const finished = index >= list.length;

  useEffect(() => () => stopSpeaking(), []);

  useEffect(() => {
    if (finished) return;
    bar.setValue(1);
    if (held) return;
    const animation = Animated.timing(bar, { toValue: 0, duration: CHALLENGE_MS, useNativeDriver: false });
    animation.start();
    const timer = setTimeout(() => setTimeUp(true), CHALLENGE_MS);
    return () => {
      clearTimeout(timer);
      animation.stop();
    };
  }, [index, finished, held, bar]);

  const close = () => {
    stopSpeaking();
    onClose();
  };

  if (finished) {
    return (
      <View style={styles.container}>
        <View style={styles.topEnd}>
          <Button kind="outline" label="やめる" accessibilityLabel="やめる" icon="door" onPress={close} style={styles.quit} />
        </View>
        <View style={styles.middle}>
          <Leaf state="turned" size={96} />
          <Text style={styles.endHeading}>おつかれさま</Text>
          <Text testID="challenge-score" style={styles.score}>
            {`${said} / ${list.length} 言えた`}
          </Text>
          <EncouragementLine line={cheer.line} />
        </View>
        <Button kind="primary" label="ホームへ" onPress={close} />
      </View>
    );
  }

  const { phrase, pattern } = list[index];
  const mark = (ok: boolean) => {
    if (!timeUp) return;
    stopSpeaking();
    if (ok) setSaid((n) => n + 1);
    cheer.goOn(!ok);
    setTimeUp(false);
    setIndex((i) => i + 1);
  };

  return (
    <View style={styles.container}>
      <View style={styles.top}>
        <View testID="remaining-pill" style={styles.pill}>
          <Text style={type.body}>{`残り ${list.length - index}`}</Text>
        </View>
        <Button kind="outline" label="やめる" accessibilityLabel="やめる" icon="door" onPress={close} style={styles.quit} />
      </View>
      <PracticeMiddle>
        <EncouragementLine line={cheer.line} />
        <Text style={styles.heading}>{timeUp ? '出だしはこれ' : '3秒で、出だしを言ってみよう'}</Text>
        <View testID="challenge-card" style={styles.card}>
          <Text style={styles.native}>{phrase.native}</Text>
          {timeUp ? (
            <>
              <Text testID="challenge-first" style={styles.first}>
                {firstOf(pattern)}
              </Text>
              <Text testID="challenge-target" style={styles.target}>
                {phrase.target}
              </Text>
            </>
          ) : (
            <View style={styles.track}>
              <Animated.View
                testID="challenge-bar"
                style={[styles.fill, { width: bar.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }]}
              />
            </View>
          )}
        </View>
        {timeUp ? (
          <>
            <View style={styles.cheer}>
              <Leaf state="turned" size={36} />
              <Text style={type.soft}>出だしが出れば、あとは続くよ</Text>
            </View>
            <Button
              kind="outline"
              label="聞く"
              accessibilityLabel="聞く"
              icon="speaker"
              onPress={() => speak(phrase.target, phrase.targetLang)}
            />
          </>
        ) : null}
      </PracticeMiddle>
      <View style={styles.row}>
        <Button kind="secondary" label="言えなかった" disabled={!timeUp} onPress={() => mark(false)} style={styles.mark} />
        <Button kind="primary" label="言えた" disabled={!timeUp} onPress={() => mark(true)} style={styles.mark} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, gap: 16, paddingBottom: 32 },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  middle: { flex: 1, justifyContent: 'center', alignItems: 'stretch', gap: 16 },
  topEnd: { flexDirection: 'row', justifyContent: 'flex-end' },
  pill: { backgroundColor: palette.card, borderRadius: PILL, paddingVertical: 8, paddingHorizontal: 16 },
  quit: { minWidth: 44 },
  heading: { ...type.heavy, fontSize: typography.size.pageTitle, textAlign: 'center' },
  card: { backgroundColor: palette.card, borderRadius: RADIUS, paddingVertical: 24, paddingHorizontal: 24, gap: 16 },
  native: { ...fonts.heavy, color: palette.text, fontSize: 24, textAlign: 'center' },
  first: { ...fonts.phraseHeavy, color: palette.text, fontSize: 36, textAlign: 'center' },
  target: { ...fonts.phrase, color: palette.textSoft, fontSize: typography.size.body, textAlign: 'center' },
  // Inside the card, a track of the card's own colour could not be seen.
  track: { height: 24, borderRadius: PILL, backgroundColor: palette.flat, overflow: 'hidden' },
  fill: { height: 24, backgroundColor: palette.accent },
  cheer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  row: { flexDirection: 'row', gap: 12 },
  mark: { flex: 1, opacity: 1 },
  endHeading: { ...type.heavy, fontSize: 34, textAlign: 'center' },
  score: { ...type.heavy, fontSize: 24, textAlign: 'center' },
});
