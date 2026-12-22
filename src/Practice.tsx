import { Fragment, useEffect, useRef, useState } from 'react';
import { Animated, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { splitWords } from './chunks';
import Leaf from './Leaf';
import { LEAF_ORDER, leafState } from './leafState';
import { answerDelayFor } from './answerDelay';
import { firstWordCount } from './firstWords';
import { patternWords } from './patternWords';
import type { PracticePattern } from './practiceSelection';
import { speak, stopSpeaking } from './speech';
import { DEFAULT_DELAY_MS, type Attempt, type AttemptResult, type Phrase } from './storage';
import { fonts, palette } from './theme';
import { type } from './textStyles';
import { Button, OUTLINE_BUTTON_HEIGHT } from './ui';

const MAX_SHOWINGS = 3;

// A step shows one more word; the phrase is answered after its last word has been fresh for one step.
const STEP_MS = 240;

// The pattern card of pattern practice (spec 035): the pattern is shown once before its first phrase.
const PATTERN_CARD_MS = 3000;

// First-words mode: how long the whole answer shows after the mark, before the next phrase.
const WHOLE_ANSWER_MS = 1500;

// The look of the i-th word (from 1) at `step`. Step 0 is waiting; at step k the k-th word is fresh and the words before
// it are shown; the last step is the whole answer.
const wordLook = (i: number, step: number) => (i < step ? 'shown' : i === step ? 'fresh' : 'hidden');

type SaveState = 'none' | 'saving' | 'failed';
// `first` is the first phrase of its pattern, which the pattern card comes before.
type Entry = { phrase: Phrase; shown: number; pattern?: PracticePattern; first: boolean };

type Props = {
  phrases?: Phrase[];
  // Given, the queue is the phrases of these patterns, each pattern after its pattern card.
  patterns?: PracticePattern[];
  // The saved results before practice; without them every phrase starts pale.
  attempts?: Attempt[];
  // The time the native sentence stands alone before the answer flows in.
  answerDelayMs?: number;
  // Spec 080: only the first words of the answer are shown before the mark; the whole answer follows it.
  firstWordsOnly?: boolean;
  onMark: (phraseId: string, result: AttemptResult) => void | Promise<void>;
  onClose: () => void;
};

export default function Practice({ phrases: given = [], patterns, attempts = [], answerDelayMs = DEFAULT_DELAY_MS, firstWordsOnly = false, onMark, onClose }: Props) {
  // Taken once: a value that changes during a practice does not reach it.
  const [settingMs] = useState(answerDelayMs);
  const [firstOnly] = useState(firstWordsOnly);
  // The result of the mark just saved, while the whole answer shows before the next phrase (first-words mode).
  const [revealing, setRevealing] = useState<AttemptResult | null>(null);
  // Issue #389: after a saved 言えなかった the whole answer stays, with 聞く, until 言い直した or 次へ.
  const [missed, setMissed] = useState(false);
  const [phrases] = useState(() => (patterns ? patterns.flatMap((p) => p.phrases) : given));
  // The saved results as they were when practice began; the end screen compares against them.
  const [before] = useState(attempts);
  // Results of this practice whose save succeeded.
  const [saved, setSaved] = useState<{ phraseId: string; result: AttemptResult; at: string }[]>([]);
  const [queue, setQueue] = useState<Entry[]>(() =>
    patterns
      ? patterns.flatMap((pattern) => pattern.phrases.map((phrase, i) => ({ phrase, shown: 1, pattern, first: i === 0 })))
      : phrases.map((phrase) => ({ phrase, shown: 1, first: false })),
  );
  // Changes each time a phrase is shown, so a phrase that comes back gets a fresh 5 seconds.
  const [showKey, setShowKey] = useState(0);
  // 0 while waiting, then one more for each word that becomes fresh; the last step is the whole answer.
  const [step, setStep] = useState(0);
  const [save, setSave] = useState<SaveState>('none');
  const [result, setResult] = useState<AttemptResult | null>(null);
  // Set at once, unlike the state, so a second press before the next render does not save twice.
  const busy = useRef(false);
  const [bar] = useState(() => new Animated.Value(1));
  const [sayBar] = useState(() => new Animated.Value(0));
  // 0 until the pattern card of a first phrase is over; only that phrase, shown for the first time, has the card.
  const [stage, setStage] = useState(0);
  // The showKey of the showing whose mark was already taken, so a second press before the next render does nothing.
  const handled = useRef(-1);
  const finished = queue.length === 0;
  const head = finished ? undefined : queue[0];
  const carding = head !== undefined && head.pattern !== undefined && head.first && head.shown === 1 && stage === 0;
  const words = finished || carding || !head ? [] : splitWords(head.phrase.target);
  const shownCount = firstOnly && head ? firstWordCount(head.phrase.target, head.pattern?.pattern) : words.length;
  const answeredAt = shownCount + 1;
  // Before the mark only the first words can show; after it, all of them.
  const lookOf = (i: number) => (revealing || missed ? 'shown' : i > shownCount ? 'hidden' : wordLook(i, step));
  // Counted from `before` only, so a phrase keeps its time through one practice.
  const saidCount = head ? before.filter((a) => a.phraseId === head.phrase.id && a.result === 'ok').length : 0;
  const delayMs = answerDelayFor(settingMs, saidCount);
  const waiting = step === 0;
  const answered = step >= answeredAt;

  const close = () => {
    stopSpeaking();
    onClose();
  };

  const showNext = () => {
    busy.current = false;
    setStage(0);
    setShowKey((k) => k + 1);
    setStep(0);
    setSave('none');
    setResult(null);
    setRevealing(null);
    setMissed(false);
  };

  const advance = (r: AttemptResult) => {
    setQueue((q) => {
      const [head, ...rest] = q;
      return r === 'ng' && head.shown < MAX_SHOWINGS ? [...rest, { ...head, shown: head.shown + 1 }] : rest;
    });
    showNext();
  };

  useEffect(() => () => stopSpeaking(), []);

  useEffect(() => {
    if (!revealing) return;
    const timer = setTimeout(() => advance(revealing), WHOLE_ANSWER_MS);
    return () => clearTimeout(timer);
    // advance only calls setters.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [revealing]);

  useEffect(() => {
    if (!carding) return;
    const timer = setTimeout(() => setStage(1), PATTERN_CARD_MS);
    sayBar.setValue(0);
    const animation = Animated.timing(sayBar, { toValue: 1, duration: PATTERN_CARD_MS, useNativeDriver: false });
    animation.start();
    return () => {
      clearTimeout(timer);
      animation.stop();
    };
  }, [carding, showKey, sayBar]);

  useEffect(() => {
    if (finished || carding || answered) return;
    // All steps are scheduled at once, from the moment the phrase is shown, so no step depends on a render.
    const timers = Array.from({ length: answeredAt }, (_, i) =>
      setTimeout(() => setStep(i + 1), delayMs + STEP_MS * i),
    );
    return () => timers.forEach((timer) => clearTimeout(timer));
  }, [showKey, finished, carding, answered, answeredAt, delayMs]);

  useEffect(() => {
    if (finished || carding || !waiting) return;
    bar.setValue(1);
    const animation = Animated.timing(bar, { toValue: 0, duration: delayMs, useNativeDriver: false });
    animation.start();
    return () => animation.stop();
  }, [showKey, finished, carding, waiting, bar, delayMs]);

  if (finished) {
    // A phrase is practised when one of its marks was saved; `phrases` is in the order they were first shown.
    const practised = phrases.flatMap((p) => {
      const mine = (a: { phraseId: string }) => a.phraseId === p.id;
      const marks = saved.filter(mine);
      if (marks.length === 0) return [];
      const was = leafState(before.filter(mine));
      const now = leafState([...before.filter(mine), ...marks]);
      return [{ phrase: p, state: now, grew: LEAF_ORDER[now] > LEAF_ORDER[was], result: marks[marks.length - 1].result }];
    });
    const turned = practised.filter((r) => r.grew);
    const rest = practised.filter((r) => !r.grew);
    const okCount = practised.filter((r) => r.result === 'ok').length;
    return (
      <View style={styles.container}>
        <ScrollView contentContainerStyle={styles.summary}>
          {practised.length > 0 ? (
            <>
              <Text style={styles.endTitle}>{`${practised.length}フレーズ、口に出した！`}</Text>
              <Text testID="end-counts" style={styles.endCounts}>
                {`言えた ${okCount}・言えなかった ${practised.length - okCount}`}
              </Text>
            </>
          ) : (
            <>
              <Text style={styles.endTitle}>口に出した！</Text>
              <Text testID="end-counts" style={styles.endCounts}>記録できませんでした</Text>
            </>
          )}
          {turned.length > 0 ? (
            <View testID="end-turned" style={styles.section}>
              <Text style={styles.endHeading}>今日、言えた</Text>
              {turned.map(({ phrase: p, state: s }) => (
                <View key={p.id} style={styles.turned}>
                  <Leaf state={s} size={80} />
                  <View style={styles.turnedText}>
                    <Text style={styles.endTarget}>{p.target}</Text>
                    <Text style={type.soft}>{p.native}</Text>
                  </View>
                </View>
              ))}
            </View>
          ) : null}
          {rest.length > 0 ? (
            <View testID="end-practised" style={styles.section}>
              <Text style={styles.endHeading}>練習したフレーズ</Text>
              {rest.map(({ phrase: p, state: s, result: r }) => (
                <View key={p.id} testID={`practised-${p.id}`} style={styles.turned}>
                  <Leaf state={s} size={32} />
                  <View style={styles.turnedText}>
                    <Text style={styles.practisedTarget}>{p.target}</Text>
                    <Text style={styles.practisedNative}>{p.native}</Text>
                  </View>
                  <View testID={r === 'ok' ? 'end-mark-ok' : 'end-mark-ng'} style={[styles.mark2, r === 'ok' ? styles.markOk : styles.markNg]}>
                    <Text style={r === 'ok' ? styles.markOkText : styles.markNgText}>{r === 'ok' ? '言えた' : '言えなかった'}</Text>
                  </View>
                </View>
              ))}
            </View>
          ) : null}
        </ScrollView>
        <Button kind="primary" label="ホームに戻る" onPress={close} />
      </View>
    );
  }

  const { phrase, pattern } = queue[0];
  const wordStyles = { shown: styles.shown, fresh: styles.fresh, hidden: styles.hidden };
  // undefined when the phrase no longer follows its pattern (the user corrected it).
  const inPattern = pattern ? patternWords(pattern.pattern, phrase.target) : undefined;

  // 言い直した and 次へ: the mark is already saved, so they only go on, as the mark did before issue #389.
  const goOn = () => {
    if (handled.current === showKey) return;
    handled.current = showKey;
    stopSpeaking();
    advance('ng');
  };
  const skipSave = () => {
    if (handled.current === showKey) return;
    handled.current = showKey;
    stopSpeaking();
    advance(result ?? 'ok');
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
          if (r === 'ng') setMissed(true);
          else if (firstOnly) setRevealing(r);
          else advance(r);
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
      <Button kind="outline" label="やめる" accessibilityLabel="やめる" icon="door" onPress={close} style={styles.quit} />
    </View>
  );
  if (carding && pattern) {
    return (
      <View style={styles.container}>
        {top}
        <View style={styles.middle}>
          <Text style={styles.sayHeading}>この型を1回、声に出そう</Text>
          <View testID="pattern-card" style={styles.patternCard}>
            <Text style={styles.patternBig}>{pattern.pattern}</Text>
            <Text style={type.soft}>{pattern.gloss}</Text>
          </View>
        </View>
        <View style={styles.bottom}>
          <View accessible accessibilityRole="progressbar" testID="say-time" style={styles.track}>
            <Animated.View
              testID="say-time-fill"
              style={[styles.fill, { width: sayBar.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }]}
            />
          </View>
        </View>
      </View>
    );
  }

  const wordStyleOf = (i: number) => {
    const look = lookOf(i + 1);
    return look === 'shown' && inPattern?.includes(i) ? styles.shownPattern : wordStyles[look];
  };

  return (
    <View style={styles.container}>
      {top}
      <View style={styles.middle}>
        {pattern ? (
          <View testID="pattern-chip" style={styles.chip}>
            <Text style={styles.chipLabel}>型</Text>
            <Text style={styles.chipPattern}>{pattern.pattern}</Text>
          </View>
        ) : null}
        <Pressable
          testID="answer-card"
          accessible={false}
          style={styles.answerCard}
          onPress={() => {
            if (!answered) setStep(answeredAt);
          }}
        >
          {save === 'none' ? (
            <Button
              kind="outline"
              label="もう一度"
              accessibilityLabel="もう一度"
              icon="refresh"
              onPress={replay}
              style={styles.replay}
            />
          ) : null}
          <Text testID="native-sentence" style={styles.native}>
            {phrase.native}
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
          {delayMs < settingMs ? (
            <Text testID="delay-note" style={[styles.delayNote, { opacity: waiting ? 1 : 0 }]}>
              {`${delayMs / 1000}秒に短縮`}
            </Text>
          ) : null}
          <Text style={styles.target} accessibilityLabel={words.filter((_, i) => lookOf(i + 1) !== 'hidden').join(' ')}>
            {words.map((word, i) => (
              <Fragment key={i}>
                {i > 0 ? ' ' : null}
                <Text testID={`answer-word-${lookOf(i + 1)}`} style={wordStyleOf(i)}>
                  {word}
                </Text>
              </Fragment>
            ))}
          </Text>
        </Pressable>
        {answered && (!firstOnly || revealing || missed) ? (
          <Button
            kind="outline"
            label="聞く"
            accessibilityLabel="聞く"
            icon="speaker"
            onPress={() => speak(phrase.target, phrase.targetLang)}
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
              onPress={() => mark('ng')}
              style={styles.mark}
            />
            <Button
              kind="primary"
              label="言えた"
              disabled={!answered}
              onPress={() => mark('ok')}
              style={styles.mark}
            />
          </View>
        ) : null}
        {missed ? (
          <View style={styles.row}>
            <Button kind="secondary" label="次へ" onPress={goOn} style={styles.mark} />
            <Button kind="primary" label="言い直した" onPress={goOn} style={styles.mark} />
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
  native: { ...fonts.heavy, color: palette.text, fontSize: 24, textAlign: 'center' },
  answerCard: { backgroundColor: palette.card, borderRadius: 36, paddingVertical: 24, paddingHorizontal: 24, gap: 16 },
  replay: { alignSelf: 'flex-end' },
  // Inside the card, a track of the card's own colour could not be seen.
  cardTrack: { height: 24, borderRadius: 12, backgroundColor: palette.flat, overflow: 'hidden' },
  delayNote: { ...type.soft, fontSize: 14, textAlign: 'center' },
  target: { ...fonts.heavy, color: palette.text, fontSize: 36, textAlign: 'center' },
  // A hidden word has the colour of the card it stands on, so it keeps its place in the line and cannot be seen.
  shown: { ...fonts.heavy, color: palette.text },
  fresh: { ...fonts.heavy, color: palette.textSoft },
  hidden: { ...fonts.heavy, color: palette.card },
  // A shown word of the pattern of a phrase of pattern practice.
  shownPattern: { ...fonts.heavy, color: palette.pattern },
  sayHeading: { ...type.heavy, fontSize: 24, textAlign: 'center' },
  patternCard: { backgroundColor: palette.card, borderRadius: 36, paddingVertical: 24, paddingHorizontal: 24, alignItems: 'center', gap: 8 },
  patternBig: { ...fonts.heavy, color: palette.pattern, fontSize: 32, textAlign: 'center' },
  chip: { flexDirection: 'row', alignSelf: 'center', alignItems: 'center', gap: 8, backgroundColor: palette.card, borderRadius: 18, paddingVertical: 6, paddingHorizontal: 14 },
  chipLabel: { ...fonts.body, color: palette.textSoft, fontSize: 14 },
  chipPattern: { ...fonts.heavy, color: palette.pattern, fontSize: 18 },
  row: { flexDirection: 'row', gap: 12 },
  mark: { flex: 1, opacity: 1 },
  track: { height: 24, borderRadius: 12, backgroundColor: palette.card, overflow: 'hidden' },
  fill: { height: 24, backgroundColor: palette.accent },
  summary: { gap: 16, paddingTop: 24 },
  endTitle: { ...type.heavy, fontSize: 26 },
  endCounts: { ...type.soft, fontSize: 16 },
  section: { gap: 16 },
  endHeading: { ...type.heavy, fontSize: 20 },
  practisedTarget: { ...type.heavy, fontSize: 17 },
  practisedNative: { ...type.soft, fontSize: 14 },
  mark2: { borderRadius: 12, paddingVertical: 2, paddingHorizontal: 10 },
  markOk: { backgroundColor: palette.sticker2 },
  markNg: { backgroundColor: palette.flat },
  markOkText: { ...type.heavy, fontSize: 13 },
  markNgText: { ...type.soft, fontSize: 13 },
  turned: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  turnedText: { flex: 1, gap: 2 },
  endTarget: { ...type.body, fontSize: 20 },
  quit: { minWidth: 44 },
});
