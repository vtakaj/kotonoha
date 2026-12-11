import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { AttemptResult, Phrase } from './storage';

const REVEAL_MS = 5000;

type SaveState = 'none' | 'saving' | 'saved' | 'failed';

type Props = {
  phrases: Phrase[];
  onMark: (phraseId: string, result: AttemptResult) => void | Promise<void>;
  onClose: () => void;
};

function Button({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.button}>
      <Text style={styles.buttonText}>{label}</Text>
    </Pressable>
  );
}

export default function Practice({ phrases, onMark, onClose }: Props) {
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [save, setSave] = useState<SaveState>('none');
  const [result, setResult] = useState<AttemptResult | null>(null);
  // Identifies the current phrase's save, so a save that finishes after moving on does not change the next phrase.
  const saveId = useRef(0);
  // Set at once, unlike the state, so a second press before the next render does not save twice.
  const marked = useRef(false);
  const finished = index >= phrases.length;

  useEffect(() => {
    if (finished) return;
    const timer = setTimeout(() => setRevealed(true), REVEAL_MS);
    return () => clearTimeout(timer);
  }, [index, finished]);

  if (finished) {
    return (
      <View style={styles.container}>
        <Text style={styles.sentence}>おつかれさまでした</Text>
        <Button label="一覧に戻る" onPress={onClose} />
      </View>
    );
  }

  const phrase = phrases[index];
  const isLast = index === phrases.length - 1;

  const startSave = (r: AttemptResult) => {
    const id = ++saveId.current;
    setResult(r);
    setSave('saving');
    Promise.resolve()
      .then(() => onMark(phrase.id, r))
      .then(
        () => id === saveId.current && setSave('saved'),
        () => id === saveId.current && setSave('failed'),
      );
  };
  const mark = (r: AttemptResult) => {
    if (marked.current) return;
    marked.current = true;
    startSave(r);
  };
  const retry = () => {
    if (save === 'failed' && result) startSave(result);
  };
  const next = () => {
    saveId.current++;
    marked.current = false;
    setIndex(index + 1);
    setRevealed(false);
    setSave('none');
    setResult(null);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.sentence}>{phrase.native}</Text>
      {revealed ? (
        <>
          <Text style={styles.sentence}>{phrase.target}</Text>
          {save === 'none' ? (
            <View style={styles.row}>
              <Button label="言えた" onPress={() => mark('ok')} />
              <Button label="言えなかった" onPress={() => mark('ng')} />
            </View>
          ) : null}
          {save === 'saved' ? <Text>記録しました</Text> : null}
          {save === 'failed' ? (
            <>
              <Text>記録できませんでした</Text>
              <Button label="もう一度" onPress={retry} />
            </>
          ) : null}
          <Button label={isLast ? '終わる' : '次へ'} onPress={next} />
        </>
      ) : (
        <Button label="答えを見る" onPress={() => setRevealed(true)} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 16 },
  sentence: { fontSize: 24 },
  row: { flexDirection: 'row', gap: 12 },
  button: { backgroundColor: '#222', paddingVertical: 12, paddingHorizontal: 16, borderRadius: 8 },
  buttonText: { color: '#fff', fontSize: 16 },
});
