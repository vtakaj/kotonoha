import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { AttemptResult, Phrase } from './storage';

const REVEAL_MS = 5000;

type SaveState =
  | { status: 'idle' }
  | { status: 'saving' | 'saved' | 'failed'; result: AttemptResult };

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
  const [save, setSave] = useState<SaveState>({ status: 'idle' });
  // Bumped on every move to the next phrase, so a save that finishes late cannot change the state of a later phrase.
  const round = useRef(0);
  const saving = useRef(false);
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

  const mark = (result: AttemptResult) => {
    if (saving.current) return;
    saving.current = true;
    const mine = round.current;
    setSave({ status: 'saving', result });
    const finish = (status: 'saved' | 'failed') => {
      if (round.current !== mine) return;
      saving.current = false;
      setSave({ status, result });
    };
    // onMark may throw synchronously or return a non-promise; both are handled.
    Promise.resolve()
      .then(() => onMark(phrase.id, result))
      .then(
        () => finish('saved'),
        () => finish('failed'),
      );
  };
  const next = () => {
    round.current += 1;
    saving.current = false;
    setIndex(index + 1);
    setRevealed(false);
    setSave({ status: 'idle' });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.sentence}>{phrase.native}</Text>
      {revealed ? (
        <>
          <Text style={styles.sentence}>{phrase.target}</Text>
          {save.status === 'saved' ? <Text>記録しました</Text> : null}
          {save.status === 'saving' ? <Text>記録しています</Text> : null}
          {save.status === 'failed' ? (
            <>
              <Text>記録できませんでした</Text>
              <Button label="もう一度" onPress={() => mark(save.result)} />
            </>
          ) : null}
          {save.status === 'idle' ? (
            <View style={styles.row}>
              <Button label="言えた" onPress={() => mark('ok')} />
              <Button label="言えなかった" onPress={() => mark('ng')} />
            </View>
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
