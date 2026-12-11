import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import Leaf from './Leaf';
import { leafState } from './leafState';
import Practice from './Practice';
import { openGateway, type Attempt, type AttemptResult, type Gateway, type Phrase } from './storage';

export default function App() {
  const gateway = useRef<Promise<Gateway> | null>(null);
  const [phrases, setPhrases] = useState<Phrase[]>([]);
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [native, setNative] = useState('');
  const [target, setTarget] = useState('');
  const [error, setError] = useState(false);
  const [practising, setPractising] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const getGateway = () => (gateway.current ??= openGateway());

  const reloadId = useRef(0);

  const reload = useCallback(async () => {
    // Only the latest read is shown, so an older read that finishes later cannot hide a result saved in between.
    const id = ++reloadId.current;
    const g = await getGateway();
    const [p, a] = await Promise.all([g.phrases.list(), g.attempts.list()]);
    if (id !== reloadId.current) return;
    setPhrases(p);
    setAttempts(a);
    setLoaded(true);
  }, []);

  useEffect(() => {
    // Initial load from the device; the state is set when the read finishes, not during the effect.
    // eslint-disable-next-line react/set-state-in-effect
    void reload();
  }, [reload]);

  const register = async () => {
    if (!native.trim() || !target.trim()) {
      setError(true);
      return;
    }
    setError(false);
    const g = await getGateway();
    await g.phrases.add({ native, target });
    setNative('');
    setTarget('');
    await reload();
  };

  const mark = async (phraseId: string, result: AttemptResult) => {
    const g = await getGateway();
    await g.attempts.add(phraseId, result);
    // The save may finish after practice has ended and the list is already shown.
    void reload();
  };

  const closePractice = async () => {
    await reload();
    setPractising(false);
  };

  const resultsOf = (phraseId: string) => attempts.filter((a) => a.phraseId === phraseId);

  return (
    <View style={styles.container}>
      {practising ? null : (
        <>
          <Text accessibilityRole="header" style={styles.title}>
            kotonoha
          </Text>
          <Text>言えるまで、口に出す。</Text>
        </>
      )}
      {practising ? (
        <Practice phrases={phrases} attempts={attempts} onMark={mark} onClose={() => void closePractice()} />
      ) : (
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <TextInput
            accessibilityLabel="母国語"
            testID="native-input"
            placeholder="母国語"
            value={native}
            onChangeText={setNative}
            style={styles.input}
          />
          <TextInput
            accessibilityLabel="学習中の言語"
            testID="target-input"
            placeholder="学習中の言語"
            value={target}
            onChangeText={setTarget}
            style={styles.input}
          />
          <Pressable accessibilityRole="button" onPress={() => void register()} style={styles.button}>
            <Text style={styles.buttonText}>登録</Text>
          </Pressable>
          {error ? <Text>両方の欄を入力してください</Text> : null}
          {phrases.length > 0 ? (
            <Pressable accessibilityRole="button" onPress={() => setPractising(true)} style={styles.button}>
              <Text style={styles.buttonText}>練習する</Text>
            </Pressable>
          ) : null}
          {loaded && phrases.length === 0 ? <Text>まだフレーズがありません</Text> : null}
          {phrases.map((p) => (
            <View key={p.id} style={styles.item}>
              <Leaf state={leafState(resultsOf(p.id))} />
              <View style={styles.itemText}>
                <Text testID="phrase-native" style={styles.sentence}>
                  {p.native}
                </Text>
                <Text style={styles.sentence}>{p.target}</Text>
              </View>
            </View>
          ))}
        </ScrollView>
      )}
      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fafafa',
    paddingTop: 80,
    paddingHorizontal: 24,
    gap: 16,
  },
  content: { gap: 12 },
  title: {
    fontSize: 32,
    fontWeight: '700',
  },
  input: { borderWidth: 1, borderColor: '#bbb', borderRadius: 8, padding: 10, backgroundColor: '#fff' },
  button: { backgroundColor: '#222', paddingVertical: 12, paddingHorizontal: 16, borderRadius: 8, alignSelf: 'flex-start' },
  buttonText: { color: '#fff', fontSize: 16 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#ddd' },
  itemText: { flex: 1, gap: 2 },
  sentence: { fontSize: 18 },
});
