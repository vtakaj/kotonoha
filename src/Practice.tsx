import { useEffect, useRef, useState } from 'react';
import { Animated, ScrollView, StyleSheet, Text, View } from 'react-native';
import Leaf from './Leaf';
import { LEAF_ORDER, leafState } from './leafState';
import type { Attempt, AttemptResult, Phrase } from './storage';
import { fonts, palette } from './theme';
import { type } from './textStyles';
import { Button } from './ui';

const REVEAL_MS = 5000;
const MAX_SHOWINGS = 3;

type SaveState = 'none' | 'saving' | 'failed';
type Entry = { phrase: Phrase; shown: number };

type Props = {
  phrases: Phrase[];
  // The saved results before practice; without them every phrase starts pale.
  attempts?: Attempt[];
  onMark: (phraseId: string, result: AttemptResult) => void | Promise<void>;
  onClose: () => void;
};

export default function Practice({ phrases, attempts = [], onMark, onClose }: Props) {
  // The saved results as they were when practice began; the end screen compares against them.
  const [before] = useState(attempts);
  // Results of this practice whose save succeeded.
  const [saved, setSaved] = useState<{ phraseId: string; result: AttemptResult; at: string }[]>([]);
  const [queue, setQueue] = useState<Entry[]>(() => phrases.map((phrase) => ({ phrase, shown: 1 })));
  // Changes each time a phrase is shown, so a phrase that comes back gets a fresh 5 seconds.
  const [showKey, setShowKey] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [save, setSave] = useState<SaveState>('none');
  const [result, setResult] = useState<AttemptResult | null>(null);
  // Set at once, unlike the state, so a second press before the next render does not save twice.
  const busy = useRef(false);
  const [bar] = useState(() => new Animated.Value(1));
  const finished = queue.length === 0;

  useEffect(() => {
    if (finished || revealed) return;
    const timer = setTimeout(() => setRevealed(true), REVEAL_MS);
    return () => clearTimeout(timer);
  }, [showKey, finished, revealed]);

  useEffect(() => {
    if (finished || revealed) return;
    bar.setValue(1);
    const animation = Animated.timing(bar, { toValue: 0, duration: REVEAL_MS, useNativeDriver: false });
    animation.start();
    return () => animation.stop();
  }, [showKey, finished, revealed, bar]);

  if (finished) {
    const turned = phrases.flatMap((p) => {
      const mine = (a: { phraseId: string }) => a.phraseId === p.id;
      const was = leafState(before.filter(mine));
      const now = leafState([...before.filter(mine), ...saved.filter(mine)]);
      return LEAF_ORDER[now] > LEAF_ORDER[was] ? [{ phrase: p, state: now }] : [];
    });
    return (
      <View style={styles.container}>
        <ScrollView contentContainerStyle={styles.summary}>
          {turned.length > 0 ? (
            <>
              <Text style={styles.endHeading}>今日、色づいた葉</Text>
              {turned.map(({ phrase: p, state: s }) => (
                <View key={p.id} style={styles.turned}>
                  <Leaf state={s} size={80} />
                  <View style={styles.turnedText}>
                    <Text style={styles.endTarget}>{p.target}</Text>
                    <Text style={type.soft}>{p.native}</Text>
                  </View>
                </View>
              ))}
            </>
          ) : (
            <Text style={styles.endHeading}>今日も口に出した。</Text>
          )}
        </ScrollView>
        <Button kind="primary" label="一覧に戻る" onPress={onClose} />
      </View>
    );
  }

  const { phrase } = queue[0];
  const mineNow = (a: { phraseId: string }) => a.phraseId === phrase.id;
  const state = leafState([...before.filter(mineNow), ...saved.filter(mineNow)]);

  const advance = (r: AttemptResult) => {
    setQueue((q) => {
      const [head, ...rest] = q;
      return r === 'ng' && head.shown < MAX_SHOWINGS ? [...rest, { ...head, shown: head.shown + 1 }] : rest;
    });
    busy.current = false;
    setShowKey((k) => k + 1);
    setRevealed(false);
    setSave('none');
    setResult(null);
  };
  const startSave = (r: AttemptResult) => {
    busy.current = true;
    setResult(r);
    setSave('saving');
    Promise.resolve()
      .then(() => onMark(phrase.id, r))
      .then(
        () => {
          setSaved((s) => [...s, { phraseId: phrase.id, result: r, at: new Date().toISOString() }]);
          advance(r);
        },
        () => {
          busy.current = false;
          setSave('failed');
        },
      );
  };
  const mark = (r: AttemptResult) => {
    if (!busy.current) startSave(r);
  };
  const retry = () => {
    if (!busy.current && save === 'failed' && result) startSave(result);
  };

  return (
    <View style={styles.container}>
      <View style={styles.top}>
        <View style={styles.pill}>
          <Text style={type.body}>{`残り ${queue.length}`}</Text>
        </View>
        <Button kind="outline" label="やめる" accessibilityLabel="やめる" onPress={onClose} style={styles.quit} />
      </View>
      <View style={styles.middle}>
        <Leaf state={state} size={120} />
        <Text style={revealed ? styles.nativeSecondary : styles.native}>{phrase.native}</Text>
        {revealed ? (
          <View testID="answer-card" style={styles.answerCard}>
            <Text style={styles.target}>{phrase.target}</Text>
          </View>
        ) : null}
      </View>
      {revealed ? null : (
        <View accessible accessibilityRole="progressbar" testID="time-left" style={styles.track}>
          <Animated.View
            testID="time-left-fill"
            style={[styles.fill, { width: bar.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }]}
          />
        </View>
      )}
      <View style={styles.bottom}>
        {!revealed ? <Button kind="primary" label="答えを見る" onPress={() => setRevealed(true)} /> : null}
        {revealed && save === 'none' ? (
          <View style={styles.row}>
            <Button kind="secondary" label="言えなかった" onPress={() => mark('ng')} style={styles.mark} />
            <Button kind="primary" label="言えた" onPress={() => mark('ok')} style={styles.mark} />
          </View>
        ) : null}
        {save === 'failed' ? (
          <>
            <Text style={type.soft}>記録できませんでした</Text>
            <Button kind="primary" label="もう一度" onPress={retry} />
            <Button kind="secondary" label="次へ" onPress={() => advance(result ?? 'ok')} />
          </>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, gap: 16, paddingBottom: 32 },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  middle: { flex: 1, justifyContent: 'center', gap: 16 },
  bottom: { gap: 12 },
  pill: { backgroundColor: palette.card, borderRadius: 20, paddingVertical: 8, paddingHorizontal: 16 },
  native: { ...type.heavy, fontSize: 40, textAlign: 'center' },
  nativeSecondary: { ...type.soft, fontSize: 20, textAlign: 'center' },
  answerCard: { backgroundColor: palette.card, borderRadius: 36, paddingVertical: 24, paddingHorizontal: 24 },
  target: { fontFamily: fonts.heavy, color: palette.accent, fontSize: 36, textAlign: 'center' },
  row: { flexDirection: 'row', gap: 12 },
  mark: { flex: 1 },
  track: { height: 24, borderRadius: 12, backgroundColor: palette.card, overflow: 'hidden' },
  fill: { height: 24, backgroundColor: palette.accent },
  summary: { gap: 16, paddingTop: 24 },
  endHeading: { ...type.heavy, fontSize: 34 },
  turned: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  turnedText: { flex: 1, gap: 2 },
  endTarget: { ...type.body, fontSize: 20 },
  quit: { minWidth: 44 },
});
