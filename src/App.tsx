import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import Leaf from './Leaf';
import { leafState } from './leafState';
import { readPairs, type Pair } from './pastePairs';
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
  const [pasting, setPasting] = useState(false);
  const [pasteText, setPasteText] = useState('');
  const [pairs, setPairs] = useState<Pair[] | null>(null);
  const [pasteCounts, setPasteCounts] = useState({ unpaired: 0, duplicates: 0 });
  const [nothingRead, setNothingRead] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const savingPairs = useRef(false);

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

  const openPaste = () => {
    setPasteText('');
    setPairs(null);
    setPasteCounts({ unpaired: 0, duplicates: 0 });
    setNothingRead(false);
    setSaveFailed(false);
    setRegistering(false);
    setPasting(true);
  };

  const readPasted = () => {
    const result = readPairs(pasteText, phrases);
    setPasteCounts({ unpaired: result.unpaired, duplicates: result.duplicates });
    setSaveFailed(false);
    if (result.pairs.length === 0) {
      setNothingRead(true);
    } else {
      setNothingRead(false);
      setPairs(result.pairs);
    }
  };

  const savePairs = async () => {
    // Set before the first await, so a second press before the next render does not save again.
    if (!pairs || pairs.length === 0 || savingPairs.current) return;
    savingPairs.current = true;
    setSaveFailed(false);
    try {
      const g = await getGateway();
      await g.phrases.addMany(pairs);
      await reload();
      setPasting(false);
    } catch {
      setSaveFailed(true);
    } finally {
      savingPairs.current = false;
    }
  };

  const countLines = (
    <>
      {pasteCounts.unpaired > 0 ? <Text>{`組にできなかったもの ${pasteCounts.unpaired}件`}</Text> : null}
      {pasteCounts.duplicates > 0 ? <Text>{`重複していたもの ${pasteCounts.duplicates}組`}</Text> : null}
    </>
  );

  if (pasting && pairs) {
    return (
      <View style={styles.container}>
        <Text accessibilityRole="header" style={styles.title}>
          まとめて足す
        </Text>
        <ScrollView style={styles.list} contentContainerStyle={styles.content}>
          {pairs.length > 0 ? <Text>{`${pairs.length}組を読み取りました`}</Text> : null}
          {countLines}
          {pairs.map((p, i) => (
            <View key={i} style={styles.item}>
              <View style={styles.itemText}>
                <Text style={styles.sentence}>{p.native}</Text>
                <Text style={styles.sentence}>{p.target}</Text>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="外す"
                onPress={() => setPairs(pairs.filter((_, j) => j !== i))}
                style={styles.remove}
              >
                <Text style={styles.secondaryText}>外す</Text>
              </Pressable>
            </View>
          ))}
        </ScrollView>
        <View style={styles.footer}>
          {saveFailed ? <Text>登録できませんでした</Text> : null}
          {pairs.length > 0 ? (
            <Pressable accessibilityRole="button" onPress={() => void savePairs()} style={styles.primary}>
              <Text style={styles.primaryText}>{`${pairs.length}組を登録`}</Text>
            </Pressable>
          ) : (
            <Text>登録する組がありません</Text>
          )}
          <Pressable accessibilityRole="button" onPress={() => setPairs(null)} style={styles.secondary}>
            <Text style={styles.secondaryText}>貼り直す</Text>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={() => setPasting(false)} style={styles.secondary}>
            <Text style={styles.secondaryText}>閉じる</Text>
          </Pressable>
        </View>
        <StatusBar style="auto" />
      </View>
    );
  }

  if (pasting) {
    return (
      <View style={styles.container}>
        <Text accessibilityRole="header" style={styles.title}>
          まとめて足す
        </Text>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Text style={styles.label}>日本語と英語を貼り付ける</Text>
          <TextInput
            accessibilityLabel="日本語と英語を貼り付ける"
            testID="paste-input"
            multiline
            value={pasteText}
            onChangeText={(t) => {
              setNothingRead(false);
              setPasteText(t);
            }}
            style={[styles.input, styles.pasteInput]}
          />
          <Pressable accessibilityRole="button" onPress={readPasted} style={styles.primary}>
            <Text style={styles.primaryText}>読み取る</Text>
          </Pressable>
          {nothingRead ? (
            <>
              <Text>組を読み取れませんでした</Text>
              {countLines}
            </>
          ) : null}
          <Pressable accessibilityRole="button" onPress={() => setPasting(false)} style={styles.secondary}>
            <Text style={styles.secondaryText}>閉じる</Text>
          </Pressable>
        </ScrollView>
        <StatusBar style="auto" />
      </View>
    );
  }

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
          <Pressable accessibilityRole="button" onPress={openPaste} style={styles.secondary}>
            <Text style={styles.secondaryText}>まとめて足す</Text>
          </Pressable>
          {/* The gap keeps 閉じる off the middle of the screen, where Maestro's hideKeyboard taps (e2e/register.yaml). */}
          <Pressable
            accessibilityRole="button"
            onPress={() => setRegistering(false)}
            style={[styles.secondary, styles.closeApart]}
          >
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
  pasteInput: { height: 140, textAlignVertical: 'top' },
  closeApart: { marginTop: 40 },
  footer: { gap: 12, paddingBottom: 24 },
  remove: { minHeight: 44, paddingHorizontal: 12, justifyContent: 'center' },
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
