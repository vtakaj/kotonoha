import { Fragment, useEffect, useRef, useState } from 'react';
import { Animated, ScrollView, StyleSheet, Text, View } from 'react-native';
import { chunkFor, patternWordCount, splitWords } from './chunks';
import Leaf from './Leaf';
import { LEAF_ORDER, leafState } from './leafState';
import { speak, stopSpeaking } from './speech';
import type { Attempt, AttemptResult, Phrase } from './storage';
import { fonts, palette } from './theme';
import { type } from './textStyles';
import { Button, OUTLINE_BUTTON_HEIGHT } from './ui';

const REVEAL_MS = 2000;
const MAX_SHOWINGS = 3;

// A step shows one more word; the phrase is answered after its last word has been fresh for one step.
const STEP_MS = 240;

// Chunk practice (spec 015): the saying is three repetitions, then four compositions.
const SAY_REPS = 3;
const SAY_REP_MS = 3000;
const STEP_LABELS = ['声に出す', '作文1', '作文2', '作文3', '作文4'];

// The k-th word (from 1) at step `step`: before it is shown, at it is fresh, after it is hidden.
const wordLook = (k: number, step: number) => (k < step ? 'shown' : k === step ? 'fresh' : 'hidden');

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
  // 0 while waiting, k (1..N) while the k-th word is fresh, N + 1 once the whole answer is shown.
  const [step, setStep] = useState(0);
  const [save, setSave] = useState<SaveState>('none');
  const [result, setResult] = useState<AttemptResult | null>(null);
  // Set at once, unlike the state, so a second press before the next render does not save twice.
  const busy = useRef(false);
  const [bar] = useState(() => new Animated.Value(1));
  const [sayBar] = useState(() => new Animated.Value(0));
  // 0 is the saying, 1 the registered sentence, 2 to 4 the examples; only a phrase shown for the first time that has a chunk uses it.
  const [stage, setStage] = useState(0);
  // Repetitions of the saying that are done.
  const [reps, setReps] = useState(0);
  // The result of composition 1, applied to the queue after composition 4.
  const [pending, setPending] = useState<AttemptResult | null>(null);
  // The showKey of the showing whose mark was already taken, so a second press before the next render does nothing.
  const handled = useRef(-1);
  const finished = queue.length === 0;
  const chunk = finished ? undefined : chunkFor(queue[0].phrase.target);
  const grouped = chunk !== undefined && queue[0].shown === 1;
  const saying = grouped && stage === 0;
  const showing = finished ? null : grouped && stage >= 2 ? chunk.examples[stage - 2] : queue[0].phrase;
  const words = finished || saying || !showing ? [] : splitWords(showing.target);
  const answeredAt = words.length + 1;
  const waiting = step === 0;
  const answered = step >= answeredAt;

  const close = () => {
    stopSpeaking();
    onClose();
  };

  const showStage = (to: number) => {
    busy.current = false;
    setStage(to);
    setReps(0);
    setShowKey((k) => k + 1);
    setStep(0);
    setSave('none');
    setResult(null);
  };

  useEffect(() => () => stopSpeaking(), []);

  useEffect(() => {
    if (!saying) return;
    const timers = [
      ...Array.from({ length: SAY_REPS - 1 }, (_, i) => setTimeout(() => setReps(i + 1), SAY_REP_MS * (i + 1))),
      setTimeout(() => showStage(1), SAY_REP_MS * SAY_REPS),
    ];
    sayBar.setValue(0);
    const animation = Animated.loop(Animated.timing(sayBar, { toValue: 1, duration: SAY_REP_MS, useNativeDriver: false }), {
      iterations: SAY_REPS,
    });
    animation.start();
    return () => {
      timers.forEach((timer) => clearTimeout(timer));
      animation.stop();
    };
  }, [saying, showKey, sayBar]);

  useEffect(() => {
    if (finished || saying || answered) return;
    // All steps are scheduled at once, from the moment the phrase is shown, so no step depends on a render.
    const timers = Array.from({ length: answeredAt }, (_, i) =>
      setTimeout(() => setStep(i + 1), REVEAL_MS + STEP_MS * i),
    );
    return () => timers.forEach((timer) => clearTimeout(timer));
  }, [showKey, finished, saying, answered, answeredAt]);

  useEffect(() => {
    if (finished || saying || !waiting) return;
    bar.setValue(1);
    const animation = Animated.timing(bar, { toValue: 0, duration: REVEAL_MS, useNativeDriver: false });
    animation.start();
    return () => animation.stop();
  }, [showKey, finished, saying, waiting, bar]);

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
        <Button kind="primary" label="一覧に戻る" onPress={close} />
      </View>
    );
  }

  const { phrase } = queue[0];
  const wordStyles = { shown: styles.shown, fresh: styles.fresh, hidden: styles.hidden };
  const mineNow = (a: { phraseId: string }) => a.phraseId === phrase.id;
  const state = leafState([...before.filter(mineNow), ...saved.filter(mineNow)]);
  const patternWords = grouped && chunk ? patternWordCount(chunk) : 0;

  const advance = (r: AttemptResult) => {
    setQueue((q) => {
      const [head, ...rest] = q;
      return r === 'ng' && head.shown < MAX_SHOWINGS ? [...rest, { ...head, shown: head.shown + 1 }] : rest;
    });
    setPending(null);
    showStage(0);
  };
  // After composition 1 (saved, or given up with 次へ) the queue waits for the examples.
  const afterFirst = (r: AttemptResult) => {
    if (!grouped) return advance(r);
    setPending(r);
    showStage(2);
  };
  const markExample = () => {
    if (handled.current === showKey) return;
    handled.current = showKey;
    stopSpeaking();
    if (stage < 4) showStage(stage + 1);
    else advance(pending ?? 'ok');
  };
  const skipSave = () => {
    if (handled.current === showKey) return;
    handled.current = showKey;
    stopSpeaking();
    afterFirst(result ?? 'ok');
  };
  const startSave = (r: AttemptResult) => {
    busy.current = true;
    stopSpeaking();
    setResult(r);
    setSave('saving');
    Promise.resolve()
      .then(() => onMark(phrase.id, r))
      .then(
        () => {
          setSaved((s) => [...s, { phraseId: phrase.id, result: r, at: new Date().toISOString() }]);
          afterFirst(r);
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
  // The same showing again from waiting; it is not a showing of the queue, so nothing else changes.
  const replay = () => {
    stopSpeaking();
    setStep(0);
    setShowKey((k) => k + 1);
  };
  const retry = () => {
    if (!busy.current && save === 'failed' && result) startSave(result);
  };

  const top = (
    <View style={styles.top}>
      <View testID="remaining-pill" style={styles.pill}>
        <Text style={type.body}>{`残り ${queue.length}`}</Text>
      </View>
      <Button kind="outline" label="やめる" accessibilityLabel="やめる" onPress={close} style={styles.quit} />
    </View>
  );
  const strip = grouped ? (
    <View testID="chunk-steps" style={styles.strip}>
      {STEP_LABELS.map((label, i) => (
        <View key={label} style={[styles.step, i === stage ? styles.stepNow : styles.stepOther]}>
          <Text style={i === stage ? styles.stepTextNow : styles.stepText}>{label}</Text>
        </View>
      ))}
    </View>
  ) : null;

  if (saying && chunk) {
    return (
      <View style={styles.container}>
        {top}
        {strip}
        <View style={styles.middle}>
          <Text style={styles.sayHeading}>まず、この型を3回、声に出そう</Text>
          <View testID="pattern-card" style={styles.patternCard}>
            <Text style={styles.patternBig}>{chunk.pattern}</Text>
            <Text style={type.soft}>{chunk.gloss}</Text>
          </View>
          <View style={styles.dots}>
            {Array.from({ length: SAY_REPS }, (_, i) => (
              <View
                key={i}
                testID={i < reps ? 'say-dot-done' : 'say-dot-todo'}
                style={[styles.dot, i < reps ? styles.dotDone : styles.dotTodo]}
              />
            ))}
          </View>
          <Text style={styles.count}>{`${reps + 1}回目`}</Text>
        </View>
        <View style={styles.bottom}>
          <View accessible accessibilityRole="progressbar" testID="say-time" style={styles.track}>
            <Animated.View
              testID="say-time-fill"
              style={[styles.fill, { width: sayBar.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }]}
            />
          </View>
          <Text style={[type.soft, styles.sayHint]}>バーが3回流れたら、作文に進みます</Text>
        </View>
      </View>
    );
  }

  const wordStyleOf = (i: number) => {
    const look = wordLook(i + 1, step);
    return look === 'shown' && grouped && i < patternWords ? styles.shownPattern : wordStyles[look];
  };

  return (
    <View style={styles.container}>
      {top}
      {strip}
      <View style={styles.middle}>
        {grouped && chunk ? (
          <View testID="pattern-chip" style={styles.chip}>
            <Text style={styles.chipLabel}>型</Text>
            <Text style={styles.chipPattern}>{chunk.pattern}</Text>
          </View>
        ) : null}
        {grouped && stage >= 2 ? <Text style={styles.swap}>「〜」を替えて</Text> : <Leaf state={state} size={120} />}
        <View testID="answer-card" style={styles.answerCard}>
          {save === 'none' ? (
            <Button
              kind="outline"
              label="もう一度流す"
              accessibilityLabel="もう一度流す"
              onPress={replay}
              style={styles.replay}
            />
          ) : null}
          <Text testID="native-sentence" style={styles.native}>
            {showing?.native}
          </Text>
          <View
            accessible
            accessibilityRole="progressbar"
            testID="time-left"
            style={[styles.cardTrack, { opacity: waiting ? 1 : 0 }]}
          >
            <Animated.View
              testID="time-left-fill"
              style={[styles.fill, { width: bar.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }]}
            />
          </View>
          <Text style={styles.target} accessibilityLabel={words.filter((_, i) => i < step).join(' ')}>
            {words.map((word, i) => (
              <Fragment key={i}>
                {i > 0 ? ' ' : null}
                <Text testID={`answer-word-${wordLook(i + 1, step)}`} style={wordStyleOf(i)}>
                  {word}
                </Text>
              </Fragment>
            ))}
          </Text>
        </View>
        {answered && showing ? (
          <Button
            kind="outline"
            label="聞く"
            accessibilityLabel="聞く"
            onPress={() => speak(showing.target, grouped && stage >= 2 ? 'en' : phrase.targetLang)}
          />
        ) : (
          <View testID="listen-space" style={{ height: OUTLINE_BUTTON_HEIGHT }} />
        )}
      </View>
      <View style={styles.bottom}>
        {save === 'none' ? (
          <View style={styles.row}>
            <Button
              kind="secondary"
              label="言えなかった"
              disabled={!answered}
              onPress={() => (grouped && stage >= 2 ? markExample() : mark('ng'))}
              style={styles.mark}
            />
            <Button
              kind="primary"
              label="言えた"
              disabled={!answered}
              onPress={() => (grouped && stage >= 2 ? markExample() : mark('ok'))}
              style={styles.mark}
            />
          </View>
        ) : null}
        {save === 'failed' ? (
          <>
            <Text style={type.soft}>記録できませんでした</Text>
            <Button kind="primary" label="もう一度" onPress={retry} />
            <Button kind="secondary" label="次へ" onPress={skipSave} />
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
  native: { fontFamily: fonts.heavy, color: palette.text, fontSize: 24, textAlign: 'center' },
  answerCard: { backgroundColor: palette.sticker1, borderWidth: 4, borderColor: palette.card, borderRadius: 36, paddingVertical: 24, paddingHorizontal: 24, gap: 16 },
  replay: { alignSelf: 'flex-end' },
  // Inside the card, a track of the card's own colour could not be seen.
  cardTrack: { height: 24, borderRadius: 12, backgroundColor: palette.raised, overflow: 'hidden' },
  target: { fontFamily: fonts.heavy, color: palette.text, fontSize: 36, textAlign: 'center' },
  // A hidden word has the colour of the card it stands on, so it keeps its place in the line and cannot be seen.
  shown: { fontFamily: fonts.heavy, color: palette.text },
  fresh: { fontFamily: fonts.heavy, color: palette.textSoft },
  hidden: { fontFamily: fonts.heavy, color: palette.sticker1 },
  // A shown word of the pattern of a chunk.
  shownPattern: { fontFamily: fonts.heavy, color: palette.pattern },
  strip: { flexDirection: 'row', gap: 6, flexWrap: 'wrap' },
  step: { borderRadius: 14, paddingVertical: 4, paddingHorizontal: 10 },
  stepNow: { backgroundColor: palette.accent },
  stepOther: { backgroundColor: palette.card },
  stepText: { fontFamily: fonts.body, color: palette.textSoft, fontSize: 14 },
  stepTextNow: { fontFamily: fonts.heavy, color: palette.text, fontSize: 14 },
  sayHeading: { ...type.heavy, fontSize: 24, textAlign: 'center' },
  patternCard: { backgroundColor: palette.sticker1, borderWidth: 4, borderColor: palette.card, borderRadius: 36, paddingVertical: 24, paddingHorizontal: 24, alignItems: 'center', gap: 8 },
  patternBig: { fontFamily: fonts.heavy, color: palette.pattern, fontSize: 32, textAlign: 'center' },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 12 },
  dot: { width: 20, height: 20, borderRadius: 10 },
  dotDone: { backgroundColor: palette.accent },
  dotTodo: { backgroundColor: palette.line },
  count: { ...type.body, textAlign: 'center' },
  sayHint: { textAlign: 'center' },
  chip: { flexDirection: 'row', alignSelf: 'center', alignItems: 'center', gap: 8, backgroundColor: palette.sticker1, borderWidth: 4, borderColor: palette.card, borderRadius: 18, paddingVertical: 6, paddingHorizontal: 14 },
  chipLabel: { fontFamily: fonts.body, color: palette.textSoft, fontSize: 14 },
  chipPattern: { fontFamily: fonts.heavy, color: palette.pattern, fontSize: 18 },
  swap: { ...type.soft, textAlign: 'center' },
  row: { flexDirection: 'row', gap: 12 },
  mark: { flex: 1, opacity: 1 },
  track: { height: 24, borderRadius: 12, backgroundColor: palette.card, overflow: 'hidden' },
  fill: { height: 24, backgroundColor: palette.text },
  summary: { gap: 16, paddingTop: 24 },
  endHeading: { ...type.heavy, fontSize: 34 },
  turned: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  turnedText: { flex: 1, gap: 2 },
  endTarget: { ...type.body, fontSize: 20 },
  quit: { minWidth: 44 },
});
