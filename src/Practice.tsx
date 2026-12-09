import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { AttemptResult, Phrase } from './storage';

const REVEAL_MS = 5000;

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
  const [marked, setMarked] = useState(false);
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
    setMarked(true);
    void onMark(phrase.id, result);
  };
  const next = () => {
    setIndex(index + 1);
    setRevealed(false);
    setMarked(false);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.sentence}>{phrase.native}</Text>
      {revealed ? (
        <>
          <Text style={styles.sentence}>{phrase.target}</Text>
          {marked ? (
            <Text>記録しました</Text>
          ) : (
            <View style={styles.row}>
              <Button label="言えた" onPress={() => mark('ok')} />
              <Button label="言えなかった" onPress={() => mark('ng')} />
            </View>
          )}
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
