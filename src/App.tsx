import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useRef, useState } from 'react';
import { BackHandler, Pressable, ScrollView, Share, StyleSheet, Text, TextInput, View } from 'react-native';
import { exportText } from './exportText';
import Icon from './Icon';
import Leaf from './Leaf';
import { leafState } from './leafState';
import { readPairs, type Pair } from './pastePairs';
import PhraseSets from './PhraseSets';
import Practice from './Practice';
import { selectPatterns, selectPractice, type PracticePattern } from './practiceSelection';
import Settings from './Settings';
import { DEFAULT_DELAY_MS, openGateway, type Attempt, type AttemptResult, type Gateway, type Phrase, type PhraseSetInfo } from './storage';
import { stopSpeaking } from './speech';
import { fonts, palette, stickerAt } from './theme';
import { type } from './textStyles';
import { Button } from './ui';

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
  // The phrases of the chunk set (spec 034); 型の練習 is shown while there are any.
  const [chunkEntries, setChunkEntries] = useState<{ chunkId: string; phrase: Phrase }[]>([]);
  // Set while the practice is a pattern practice.
  const [patterns, setPatterns] = useState<PracticePattern[] | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [pasting, setPasting] = useState(false);
  const [pasteText, setPasteText] = useState('');
  const [pairs, setPairs] = useState<Pair[] | null>(null);
  const [pasteCounts, setPasteCounts] = useState({ unpaired: 0, duplicates: 0 });
  const [nothingRead, setNothingRead] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const savingPairs = useRef(false);
  const [editing, setEditing] = useState<Phrase | null>(null);
  const [editNative, setEditNative] = useState('');
  const [editTarget, setEditTarget] = useState('');
  const [editEmpty, setEditEmpty] = useState(false);
  const [editSaveFailed, setEditSaveFailed] = useState(false);
  const [asking, setAsking] = useState(false);
  const [removeFailed, setRemoveFailed] = useState(false);
  const editBusy = useRef(false);
  const [exportFailed, setExportFailed] = useState(false);

  const exportAll = async () => {
    setExportFailed(false);
    try {
      await Share.share({ message: exportText(phrases) });
    } catch {
      setExportFailed(true);
    }
  };

  const getGateway = () => (gateway.current ??= openGateway());

  // The seconds before the answer (spec 040). Until the stored value is read, the default is used.
  const [answerDelayMs, setAnswerDelayMs] = useState(DEFAULT_DELAY_MS);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [delaySaveFailed, setDelaySaveFailed] = useState(false);
  // The value known to be in the database; a failed save shows this one again.
  const storedDelay = useRef(DEFAULT_DELAY_MS);
  const delayChosen = useRef(false);

  useEffect(() => {
    getGateway()
      .then((g) => g.settings.answerDelayMs())
      .then((ms) => {
        // A choice made before the read finished is newer than what was read.
        if (delayChosen.current) return;
        storedDelay.current = ms;
        setAnswerDelayMs(ms);
      })
      .catch(() => {});
    // getGateway only reads a ref.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const chooseDelay = async (ms: number) => {
    delayChosen.current = true;
    setAnswerDelayMs(ms);
    try {
      const g = await getGateway();
      await g.settings.setAnswerDelayMs(ms);
      storedDelay.current = ms;
      setDelaySaveFailed(false);
    } catch {
      setAnswerDelayMs(storedDelay.current);
      setDelaySaveFailed(true);
    }
  };

  // The phrase sets screen (spec 041), opened from the settings screen.
  const [sets, setSets] = useState<PhraseSetInfo[]>([]);
  const [setsOpen, setSetsOpen] = useState(false);
  const [removeDialog, setRemoveDialog] = useState<{ id: string; count: number } | null>(null);
  const [setsMessage, setSetsMessage] = useState('');
  const setsBusy = useRef(false);
  // The tag filter and the tag sheet of the phrase sets screen (spec 044).
  const [tagFilter, setTagFilter] = useState<string | null>(null);
  const [tagSheet, setTagSheet] = useState<{ id: string; failed: boolean } | null>(null);
  const tagsBusy = useRef(false);

  const reloadId = useRef(0);

  const reload = useCallback(async () => {
    // Only the latest read is shown, so an older read that finishes later cannot hide a result saved in between.
    const id = ++reloadId.current;
    const g = await getGateway();
    const [p, a, c, s] = await Promise.all([g.phrases.list(), g.attempts.list(), g.chunkPhrases(), g.phraseSets.list()]);
    if (id !== reloadId.current) return;
    setSets(s);
    setPhrases(p);
    setAttempts(a);
    setChunkEntries(c);
    setLoaded(true);
  }, []);

  const askRemove = async (id: string) => {
    try {
      const g = await getGateway();
      setRemoveDialog({ id, count: await g.phraseSets.count(id) });
    } catch {
      setSetsMessage('外せませんでした');
    }
  };

  // A second press before the first finishes does nothing. On failure the sheet stays open with the old tags.
  const saveTags = async (id: string, tags: string[]) => {
    if (tagsBusy.current) return;
    tagsBusy.current = true;
    try {
      const g = await getGateway();
      await g.phraseSets.setTags(id, tags);
      const next = await g.phraseSets.list();
      // A tag that no set has any more stops narrowing.
      setTagFilter((f) => (f !== null && next.some((s) => s.tags.includes(f)) ? f : null));
      setSets(next);
      setTagSheet(null);
      await reload();
    } catch {
      setTagSheet((cur) => (cur ? { ...cur, failed: true } : cur));
    } finally {
      tagsBusy.current = false;
    }
  };

  // A second press before the first finishes does nothing. The sets are read again whatever the outcome.
  const changeSet = async (run: (g: Gateway) => Promise<void>, failure: string) => {
    if (setsBusy.current) return;
    setsBusy.current = true;
    try {
      const g = await getGateway();
      await run(g);
      setSetsMessage('');
    } catch {
      setSetsMessage(failure);
    }
    setRemoveDialog(null);
    try {
      await reload();
    } catch {
      // The screen keeps what it showed.
    } finally {
      setsBusy.current = false;
    }
  };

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

  const startPatternPractice = () => {
    setPatterns(selectPatterns(chunkEntries, attempts));
    setPractising(true);
  };

  const closePractice = async () => {
    await reload();
    setPractising(false);
    setPatterns(null);
  };

  const resultsOf = (phraseId: string) => attempts.filter((a) => a.phraseId === phraseId);
  const saidCount = (phraseId: string) => resultsOf(phraseId).filter((a) => a.result === 'ok').length;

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

  const openEdit = (p: Phrase) => {
    setEditNative(p.native);
    setEditTarget(p.target);
    setEditEmpty(false);
    setEditSaveFailed(false);
    setRemoveFailed(false);
    setAsking(false);
    setEditing(p);
  };

  const saveEdit = async () => {
    if (!editing || editBusy.current) return;
    if (!editNative.trim() || !editTarget.trim()) {
      setEditEmpty(true);
      return;
    }
    // Set before the first await, so a second press before the next render does not save again.
    editBusy.current = true;
    setEditSaveFailed(false);
    try {
      const g = await getGateway();
      await g.phrases.update(editing.id, { native: editNative.trim(), target: editTarget.trim() });
      await reload();
      setEditing(null);
    } catch {
      setEditSaveFailed(true);
    } finally {
      editBusy.current = false;
    }
  };

  const removeEdited = async () => {
    if (!editing || editBusy.current) return;
    editBusy.current = true;
    setRemoveFailed(false);
    try {
      const g = await getGateway();
      await g.phrases.remove(editing.id);
      await reload();
      setEditing(null);
    } catch {
      setRemoveFailed(true);
    } finally {
      editBusy.current = false;
    }
  };

  // The system back on Android does what the screen's own way out does; on the list it is left to the system.
  useEffect(() => {
    const onBack = () => {
      if (setsOpen) {
        if (tagSheet) setTagSheet(null);
        else if (removeDialog) setRemoveDialog(null);
        else setSetsOpen(false);
        return true;
      }
      if (settingsOpen) {
        setSettingsOpen(false);
        return true;
      }
      if (editing) {
        if (asking) setAsking(false);
        else setEditing(null);
        return true;
      }
      if (pasting) {
        setPasting(false);
        return true;
      }
      if (registering) {
        setRegistering(false);
        return true;
      }
      if (practising) {
        stopSpeaking();
        void closePractice();
        return true;
      }
      return false;
    };
    const subscription = BackHandler.addEventListener('hardwareBackPress', onBack);
    return () => subscription.remove();
    // closePractice only reads reload, which is stable.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [setsOpen, removeDialog, tagSheet, settingsOpen, editing, asking, pasting, registering, practising]);

  const countLines = (
    <>
      {pasteCounts.unpaired > 0 ? <Text style={type.soft}>{`組にできなかったもの ${pasteCounts.unpaired}件`}</Text> : null}
      {pasteCounts.duplicates > 0 ? <Text style={type.soft}>{`重複していたもの ${pasteCounts.duplicates}組`}</Text> : null}
    </>
  );

  if (editing) {
    return (
      <View style={styles.container}>
        <Text accessibilityRole="header" style={styles.title}>
          フレーズを直す
        </Text>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Text style={type.soft}>母国語</Text>
          <TextInput
            accessibilityLabel="母国語"
            testID="edit-native-input"
            value={editNative}
            onChangeText={(t) => {
              setEditEmpty(false);
              setEditNative(t);
            }}
            style={styles.input}
          />
          <Text style={type.soft}>学習中の言語</Text>
          <TextInput
            accessibilityLabel="学習中の言語"
            testID="edit-target-input"
            value={editTarget}
            onChangeText={(t) => {
              setEditEmpty(false);
              setEditTarget(t);
            }}
            style={styles.input}
          />
          {asking ? (
            <>
              <Text style={styles.native}>このフレーズを消しますか？</Text>
              <Text style={type.soft}>練習の記録も消えます。元に戻せません。</Text>
              {removeFailed ? <Text style={type.soft}>消せませんでした</Text> : null}
              <Button kind="primary" label="消さない" onPress={() => setAsking(false)} />
              <Button kind="secondary" label="消す" onPress={() => void removeEdited()} />
            </>
          ) : (
            <>
              <Button kind="primary" label="保存" onPress={() => void saveEdit()} />
              {editEmpty ? <Text style={type.soft}>両方の欄を入力してください</Text> : null}
              {editSaveFailed ? <Text style={type.soft}>保存できませんでした</Text> : null}
              {/* Like 閉じる below, this keeps a button off the middle of the screen, where hideKeyboard taps. */}
              <Button
                kind="outline"
                label="このフレーズを消す"
                onPress={() => {
                  setRemoveFailed(false);
                  setAsking(true);
                }}
                style={styles.pasteApart}
              />
              <Button kind="outline" label="閉じる" onPress={() => setEditing(null)} style={styles.closeApart} />
            </>
          )}
        </ScrollView>
        <StatusBar style="dark" />
      </View>
    );
  }

  if (pasting && pairs) {
    return (
      <View style={styles.container}>
        <Text accessibilityRole="header" style={styles.title}>
          まとめて足す
        </Text>
        <ScrollView style={styles.list} contentContainerStyle={styles.content}>
          {pairs.length > 0 ? <Text style={type.soft}>{`${pairs.length}組を読み取りました`}</Text> : null}
          {countLines}
          {pairs.map((p, i) => (
            <View key={i} testID="pair-card" style={[styles.card, styles.phraseCard, { backgroundColor: stickerAt(i) }]}>
              <View style={styles.itemText}>
                <Text style={styles.native}>{p.native}</Text>
                <Text style={styles.target}>{p.target}</Text>
              </View>
              <Button
                kind="outline"
                label="外す"
                accessibilityLabel="外す"
                onPress={() => setPairs(pairs.filter((_, j) => j !== i))}
              />
            </View>
          ))}
        </ScrollView>
        <View style={styles.footer}>
          {saveFailed ? <Text style={type.soft}>登録できませんでした</Text> : null}
          {pairs.length > 0 ? (
            <Button kind="primary" label={`${pairs.length}組を登録`} onPress={() => void savePairs()} />
          ) : (
            <Text style={type.soft}>登録する組がありません</Text>
          )}
          <Button kind="secondary" label="貼り直す" onPress={() => setPairs(null)} />
          <Button kind="outline" label="閉じる" onPress={() => setPasting(false)} />
        </View>
        <StatusBar style="dark" />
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
          <Text style={type.soft}>日本語と英語を貼り付ける</Text>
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
          <Button kind="primary" label="読み取る" onPress={readPasted} />
          {nothingRead ? (
            <>
              <Text style={type.soft}>組を読み取れませんでした</Text>
              {countLines}
            </>
          ) : null}
          <Button kind="outline" label="閉じる" onPress={() => setPasting(false)} />
        </ScrollView>
        <StatusBar style="dark" />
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
          <Text style={type.soft}>母国語</Text>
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
          <Text style={type.soft}>学習中の言語</Text>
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
          <Button kind="primary" label="登録" onPress={() => void register()} />
          {error ? <Text style={type.soft}>両方の欄を入力してください</Text> : null}
          {added ? <Text style={type.soft}>足しました</Text> : null}
          {/* Like 閉じる below, this keeps a button off the middle of the screen, where hideKeyboard taps. */}
          <Button kind="secondary" label="まとめて足す" onPress={openPaste} style={styles.pasteApart} />
          {/* The gap keeps 閉じる off the middle of the screen, where Maestro's hideKeyboard taps (e2e/register.yaml). */}
          <Button kind="outline" label="閉じる" onPress={() => setRegistering(false)} style={styles.closeApart} />
        </ScrollView>
        <StatusBar style="dark" />
      </View>
    );
  }

  if (settingsOpen && setsOpen) {
    return (
      <View style={styles.container}>
        <PhraseSets
          sets={sets}
          dialog={removeDialog}
          message={setsMessage}
          filter={tagFilter}
          tagSheet={tagSheet}
          onFilter={setTagFilter}
          onOpenTags={(id) => setTagSheet({ id, failed: false })}
          onCloseTags={() => setTagSheet(null)}
          onSaveTags={(id, tags) => void saveTags(id, tags)}
          onBack={() => setSetsOpen(false)}
          onAskRemove={(id) => void askRemove(id)}
          onCancel={() => setRemoveDialog(null)}
          onRemove={() => {
            const id = removeDialog?.id;
            if (id) void changeSet((g) => g.phraseSets.remove(id), '外せませんでした');
          }}
          onAdd={(id) => void changeSet((g) => g.phraseSets.add(id), '足せませんでした')}
        />
        <StatusBar style="dark" />
      </View>
    );
  }

  if (settingsOpen) {
    return (
      <View style={styles.container}>
        <Settings
          answerDelayMs={answerDelayMs}
          saveFailed={delaySaveFailed}
          onChoose={(ms) => void chooseDelay(ms)}
          onBack={() => setSettingsOpen(false)}
          setCount={sets.filter((s) => s.in).length}
          onOpenSets={() => {
            setSetsMessage('');
            setSetsOpen(true);
          }}
        />
        <StatusBar style="dark" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {practising ? null : (
        <View style={styles.brand}>
          <Leaf state="turned" size={30} decorative />
          <Text accessibilityRole="header" style={styles.appName}>
            Hitokotome
          </Text>
          <Pressable
            testID="settings-button"
            accessibilityRole="button"
            accessibilityLabel="設定"
            onPress={() => setSettingsOpen(true)}
            style={styles.gear}
          >
            <Icon name="gear" size={24} color={palette.textSoft} />
          </Pressable>
        </View>
      )}
      {practising ? (
        <Practice answerDelayMs={answerDelayMs} phrases={selection} patterns={patterns ?? undefined} attempts={attempts} onMark={mark} onClose={() => void closePractice()} />
      ) : (
        <>
          <ScrollView style={styles.list} contentContainerStyle={styles.content}>
            {loaded && phrases.length === 0 ? <Text style={type.soft}>最初の1枚から。</Text> : null}
            {phrases.map((p, i) => (
              <View key={p.id} testID="phrase-card" style={[styles.card, styles.phraseCard, { backgroundColor: stickerAt(i) }]}>
                <Leaf state={leafState(resultsOf(p.id))} />
                <View style={styles.itemText}>
                  <Text testID="phrase-native" style={styles.native}>
                    {p.native}
                  </Text>
                  <Text style={styles.target}>{p.target}</Text>
                </View>
                <View testID="card-side" style={styles.cardSide}>
                  <Pressable accessibilityRole="button" accessibilityLabel="直す" onPress={() => openEdit(p)} style={styles.pencil}>
                    <Icon name="pencil" size={22} color={palette.text} />
                  </Pressable>
                  {saidCount(p.id) > 0 ? (
                    <Text testID="said-count" accessibilityLabel={`言えた回数 ${saidCount(p.id)}`} style={styles.saidCount}>
                      {`${saidCount(p.id)}回`}
                    </Text>
                  ) : null}
                </View>
              </View>
            ))}
            {phrases.length > 0 ? (
              <>
                <Button kind="outline" label="書き出す" accessibilityLabel="書き出す" onPress={() => void exportAll()} />
                {exportFailed ? <Text style={type.soft}>書き出せませんでした</Text> : null}
              </>
            ) : null}
          </ScrollView>
          <View style={styles.bottomArea}>
            {chunkEntries.length > 0 ? <Button kind="secondary" label="型の練習" onPress={startPatternPractice} /> : null}
            <View testID="home-bottom" style={styles.bottom}>
              {phrases.length > 0 ? <Button kind="primary" label="練習する" icon="play" onPress={startPractice} style={styles.practiseButton} /> : null}
              <Button
                kind="secondary"
                icon="plus"
                iconSize={26}
                testID="add-button"
                accessibilityLabel="フレーズを足す"
                onPress={openRegister}
                style={styles.addButton}
              />
            </View>
          </View>
        </>
      )}
      <StatusBar style="dark" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: palette.ground,
    paddingTop: 80,
    paddingHorizontal: 24,
    gap: 16,
  },
  content: { gap: 12 },
  brand: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  gear: { position: 'absolute', right: 0, top: 0, width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  appName: { ...type.heavy, fontSize: 24 },
  title: { ...type.heavy, fontSize: 32 },
  input: {
    fontFamily: fonts.body,
    color: palette.text,
    fontSize: 18,
    borderWidth: 2,
    borderColor: palette.line,
    borderRadius: 16,
    padding: 12,
    backgroundColor: palette.card,
  },
  pasteInput: { height: 140, textAlignVertical: 'top' },
  closeApart: { marginTop: 40 },
  pasteApart: { marginTop: 60 },
  footer: { gap: 12, paddingBottom: 24 },
  list: { flex: 1 },
  bottomArea: { gap: 12 },
  bottom: { flexDirection: 'row', justifyContent: 'center', minHeight: 56, marginBottom: 24 },
  practiseButton: { width: 200 },
  addButton: { position: 'absolute', right: 0, top: 0, width: 56, height: 56, borderRadius: 28, paddingHorizontal: 0 },
  cardSide: { alignSelf: 'stretch', justifyContent: 'space-between', alignItems: 'flex-end' },
  pencil: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  saidCount: { fontFamily: fonts.body, color: palette.textSoft, fontSize: 14 },
  card: { backgroundColor: palette.card, borderWidth: 4, borderColor: palette.card, borderRadius: 28, paddingVertical: 14, paddingHorizontal: 18, minHeight: 72 },
  phraseCard: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  itemText: { flex: 1, gap: 2 },
  native: { fontFamily: fonts.body, color: palette.text, fontSize: 18 },
  target: { fontFamily: fonts.body, color: palette.textSoft, fontSize: 14 },
});
