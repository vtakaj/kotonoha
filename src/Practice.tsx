import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Leaf from './Leaf';
import { LEAF_ORDER, leafState } from './leafState';
import type { Attempt, AttemptResult, Phrase } from './storage';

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

function Button({
  label,
  onPress,
  style,
  textStyle,
}: {
  label: string;
  onPress: () => void;
  style?: object;
  textStyle?: object;
}) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={[styles.button, style]}>
      <Text style={[styles.buttonText, textStyle]}>{label}</Text>
    </Pressable>
  );
}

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
              <Text style={styles.native}>今日、色づいた葉</Text>
              {turned.map(({ phrase: p, state }) => (
                <View key={p.id} style={styles.turned}>
                  <Leaf state={state} />
                  <View style={styles.turnedText}>
                    <Text style={styles.sentence}>{p.target}</Text>
                    <Text style={styles.sentence}>{p.native}</Text>
                  </View>
                </View>
              ))}
            </>
          ) : (
            <Text style={styles.native}>今日も口に出した。</Text>
          )}
        </ScrollView>
        <Button label="一覧に戻る" onPress={onClose} style={styles.filled} />
      </View>
    );
  }

  const { phrase } = queue[0];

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
        <Text>{`残り ${queue.length}`}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="やめる" onPress={onClose} style={styles.quit}>
          <Text style={styles.quitText}>やめる</Text>
        </Pressable>
      </View>
      <View style={styles.middle}>
        <Text style={revealed ? styles.nativeSecondary : styles.native}>{phrase.native}</Text>
        {revealed ? <Text style={styles.target}>{phrase.target}</Text> : null}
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
        {!revealed ? (
          <Button label="答えを見る" onPress={() => setRevealed(true)} style={styles.outline} textStyle={styles.outlineText} />
        ) : null}
        {revealed && save === 'none' ? (
          <View style={styles.row}>
            <Button label="言えなかった" onPress={() => mark('ng')} style={[styles.mark, styles.markNg]} textStyle={styles.markNgText} />
            <Button label="言えた" onPress={() => mark('ok')} style={[styles.mark, styles.markOk]} />
          </View>
        ) : null}
        {save === 'failed' ? (
          <>
            <Text>記録できませんでした</Text>
            <Button label="もう一度" onPress={retry} style={styles.filled} />
            <Button label="次へ" onPress={() => advance(result ?? 'ok')} style={styles.outline} textStyle={styles.outlineText} />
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
  native: { fontSize: 32, textAlign: 'center', fontWeight: '600' },
  nativeSecondary: { fontSize: 20, textAlign: 'center', color: '#5F5F5F', fontWeight: '600' },
  target: { fontSize: 32, textAlign: 'center', fontWeight: '600' },
  row: { flexDirection: 'row', gap: 12 },
  // Both mark buttons carry the same border width so they stay the same size.
  mark: { flex: 1, borderWidth: 2 },
  markOk: { backgroundColor: '#1F6F4A', borderColor: '#1F6F4A' },
  markNg: { backgroundColor: '#FFFFFF', borderColor: '#1F6F4A' },
  markNgText: { color: '#1F6F4A' },
  track: { height: 8, borderRadius: 4, backgroundColor: '#ddd', overflow: 'hidden' },
  fill: { height: 8, backgroundColor: '#1F6F4A' },
  summary: { gap: 16, paddingTop: 24 },
  turned: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  turnedText: { flex: 1, gap: 2 },
  sentence: { fontSize: 18 },
  filled: { backgroundColor: '#1F6F4A' },
  // Same border width as the mark buttons, so 答えを見る and 言えなかった match.
  outline: { backgroundColor: '#FFFFFF', borderColor: '#1F6F4A', borderWidth: 2 },
  outlineText: { color: '#1F6F4A' },
  quit: { minHeight: 44, minWidth: 44, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 8 },
  quitText: { fontSize: 16 },
  button: {
    backgroundColor: '#222',
    minHeight: 56,
    paddingHorizontal: 16,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: { color: '#FFFFFF', fontSize: 18 },
});
