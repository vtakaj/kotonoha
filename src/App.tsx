import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import Leaf from './Leaf';
import { leafState } from './leafState';
import Practice from './Practice';
import { selectPractice } from './practiceSelection';
import { openGateway, type Attempt, type AttemptResult, type Gateway, type Phrase } from './storage';

export default function App() {
  const gateway = useRef<Promise<Gateway> | null>(null);
  const [phrases, setPhrases] = useState<Phrase[]>([]);
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [native, setNative] = useState('');
  const [target, setTarget] = useState('');
  const [error, setError] = useState(false);
  const [added, setAdded] = useState(false);
  const [registering, setRegistering] = useState(false);
  const [practising, setPractising] = useState(false);
  const [selection, setSelection] = useState<Phrase[]>([]);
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
      setAdded(false);
      return;
    }
    setError(false);
    const g = await getGateway();
    await g.phrases.add({ native, target });
    setNative('');
    setTarget('');
    await reload();
    setAdded(true);
  };

  const mark = async (phraseId: string, result: AttemptResult) => {
    const g = await getGateway();
    await g.attempts.add(phraseId, result);
    // The save may finish after practice has ended and the list is already shown.
    void reload();
  };

  // Decided once here, so results saved during practice do not reshuffle the phrases.
  const startPractice = () => {
    setSelection(selectPractice(phrases, attempts));
    setPractising(true);
  };

  const closePractice = async () => {
    await reload();
    setPractising(false);
  };

  const resultsOf = (phraseId: string) => attempts.filter((a) => a.phraseId === phraseId);

  const openRegister = () => {
    setNative('');
    setTarget('');
    setError(false);
    setAdded(false);
    setRegistering(true);
  };

  if (registering) {
    return (
      <View style={styles.container}>
        <Text accessibilityRole="header" style={styles.title}>
          フレーズを足す
        </Text>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Text style={styles.label}>母国語</Text>
          <TextInput
            accessibilityLabel="母国語"
            testID="native-input"
            value={native}
            onChangeText={(t) => {
              setAdded(false);
              setNative(t);
            }}
            style={styles.input}
          />
          <Text style={styles.label}>学習中の言語</Text>
          <TextInput
            accessibilityLabel="学習中の言語"
            testID="target-input"
            value={target}
            onChangeText={(t) => {
              setAdded(false);
              setTarget(t);
            }}
            style={styles.input}
          />
          <Pressable accessibilityRole="button" onPress={() => void register()} style={styles.primary}>
            <Text style={styles.primaryText}>登録</Text>
          </Pressable>
          {error ? <Text>両方の欄を入力してください</Text> : null}
          {added ? <Text>足しました</Text> : null}
          <Pressable accessibilityRole="button" onPress={() => setRegistering(false)} style={styles.secondary}>
            <Text style={styles.secondaryText}>閉じる</Text>
          </Pressable>
        </ScrollView>
        <StatusBar style="auto" />
      </View>
    );
  }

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
        <Practice phrases={selection} attempts={attempts} onMark={mark} onClose={() => void closePractice()} />
      ) : (
        <>
          <ScrollView style={styles.list} contentContainerStyle={styles.content}>
            {loaded && phrases.length === 0 ? <Text>最初の1枚から。</Text> : null}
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
          <View style={styles.bottom}>
            <Pressable accessibilityRole="button" onPress={openRegister} style={[styles.secondary, styles.bottomButton]}>
              <Text style={styles.secondaryText}>葉を足す</Text>
            </Pressable>
            {phrases.length > 0 ? (
              <Pressable
                accessibilityRole="button"
                onPress={startPractice}
                style={[styles.primary, styles.bottomButton]}
              >
                <Text style={styles.primaryText}>練習する</Text>
              </Pressable>
            ) : null}
          </View>
        </>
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
  label: { fontSize: 14 },
  list: { flex: 1 },
  bottom: { flexDirection: 'row', gap: 12, paddingBottom: 24 },
  bottomButton: { flex: 1 },
  primary: {
    backgroundColor: '#1F6F4A',
    borderWidth: 2,
    borderColor: '#1F6F4A',
    minHeight: 56,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryText: { color: '#FFFFFF', fontSize: 18, fontWeight: '700' },
  secondary: {
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#1F6F4A',
    minHeight: 56,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryText: { color: '#1F6F4A', fontSize: 18, fontWeight: '700' },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#ddd' },
  itemText: { flex: 1, gap: 2 },
  sentence: { fontSize: 18 },
});
