import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, ScrollView, StyleSheet, Text, View } from 'react-native';
import { splitWords } from './chunks';
import { answerBlocks } from './answerBlocks';
import { answerDelayFor } from './answerDelay';
import Celebration from './Celebration';
import { celebrationOf } from './celebrationSizes';
import EncouragementLine from './EncouragementLine';
import { extensionCardOf } from './extensionCard';
import { firstWordCount } from './firstWords';
import { doneTap, saidTap } from './haptics';
import Hint from './Hint';
import { MILESTONE_LINES, milestoneOf } from './milestones';
import { CLOSE_LABELS, PRACTICE_LINES, SAID_BUBBLE } from './onboarding';
import { patternWords } from './patternWords';
import type { ContinueItem, PracticePattern, SceneSayItem } from './practiceSelection';
import { SAY_HEADING, SCENE_LOOKS } from './sceneQuestions';
import { SCENE_COLOURS } from './scenes';
import { speak, stopSpeaking } from './speech';
import type { SwapKind } from './phraseSets/chunkSwaps';
import { SWAP_LABELS, swapCardsOf } from './swapCards';
import { continueStepOf, sceneStepOf } from './talkSteps';
import { DEFAULT_DELAY_MS, type Attempt, type AttemptResult, type Phrase } from './storage';
import { fonts, palette, PILL, PRACTICE_COLOURS, RADIUS } from './theme';
import { spacing } from './design-system/tokens/spacing';
import { typography } from './design-system/tokens/typography';
import { MAX_FONT_SCALE, type } from './textStyles';
import { Button, OUTLINE_BUTTON_HEIGHT } from './design-system/components/Button';
import { ProgressBar } from './design-system/components/ProgressBar';
import { PhraseCard } from './design-system/components/PhraseCard';
import { PracticeMiddle } from './ui';
import { useEncouragement } from './useEncouragement';

const MAX_SHOWINGS = 3;

// A step shows one more word; the phrase is answered after its last word has been fresh for one step.
const STEP_MS = 240;

// Decision 009, item 5 (spec 123): after the first words of the answer, the rest waits this long. Provisional.
const FIRST_WORDS_PAUSE_MS = 500;

// Spec 200 (#806): a sentence of the chunk set shows in blocks, its core and then the chunk after it (answerBlocks); the
// chunk comes this long after the core, as long as the pause of spec 123. Provisional.
const CHUNK_PAUSE_MS = 500;

// The pattern card of pattern practice (spec 035): the pattern is shown once before its first phrase.
const PATTERN_CARD_MS = 3000;

// First-words mode: how long the whole answer shows after the mark, before the next phrase.
const WHOLE_ANSWER_MS = 1500;

// The steps of the answer: `stops[k - 1]` words are out after step k, which comes `at[k - 1]` ms after the wait; the
// whole answer comes STEP_MS after the last step.
// Spec 200: a sentence of the chunk set comes in its blocks, CHUNK_PAUSE_MS apart (the core and then the chunk, or the
// whole in one block). Any other sentence, and every sentence in first-words mode, comes a word at a time, STEP_MS
// apart, with one more step after the first words when words follow them (spec 123): the pause, with the first words
// shown and none fresh, which takes FIRST_WORDS_PAUSE_MS in place of STEP_MS.
const scheduleOf = (target: string, wordCount: number, firstCount: number, firstOnly: boolean) => {
  const blocks = firstOnly || wordCount === 0 ? undefined : answerBlocks(target);
  if (blocks) return { stops: blocks, at: blocks.map((_, k) => CHUNK_PAUSE_MS * k) };
  const shownCount = firstOnly ? firstCount : wordCount;
  const stops: number[] = [];
  const at: number[] = [];
  for (let i = 1; i <= firstCount; i++) {
    stops.push(i);
    at.push(STEP_MS * (i - 1));
  }
  if (firstCount < shownCount) {
    stops.push(firstCount);
    at.push(STEP_MS * firstCount);
    for (let i = firstCount + 1; i <= shownCount; i++) {
      stops.push(i);
      at.push(STEP_MS * (i - 1) + FIRST_WORDS_PAUSE_MS);
    }
  }
  return { stops, at };
};

// The look of the i-th word (from 1) at step `step`. 0 is waiting; at step k the words out since step k - 1 are fresh and
// those before them shown (none is fresh at the pause of spec 123); after the last step all of them are shown.
const wordLook = (i: number, step: number, stops: number[]) => {
  if (step === 0) return 'hidden';
  const upTo = stops[Math.min(step, stops.length) - 1] ?? 0;
  const before = step > stops.length ? upTo : (stops[step - 2] ?? 0);
  return i <= before ? 'shown' : i <= upTo ? 'fresh' : 'hidden';
};

// 'off': a card of 替えて言う was marked; it is not recorded (spec 128).
type SaveState = 'none' | 'saving' | 'failed' | 'off';
// `first` is the first phrase of its pattern, which the pattern card comes before.
// `swap`: a card of 替えて言う (spec 128), shown like a phrase and not recorded.
// `talk`: a step of 続きを言う or 場面で言う (spec 129), answered in one's own words; not recorded and not repeated.
type Talk = { kind: 'continue'; item: ContinueItem } | { kind: 'scene'; item: SceneSayItem };
// `swapBase` (spec 131): the sentence a card of 替えて言う is built on; when a missed card comes back, it is shown as a hint.
// `extension` (spec 204): the longer sentence of the pattern, between its sentences and the next step; shown like a
// phrase and, like a card of 替えて言う, not recorded.
type Entry = { phrase: Phrase; shown: number; pattern?: PracticePattern; first: boolean; swap?: SwapKind; swapBase?: string; talk?: Talk; extension?: boolean };

// Spec 204 (#806): the extension of a pattern, after its sentences, when a step follows them in the ladder (替えて言う, or
// 続きを言う and 場面で言う): the practice that makes a sentence longer comes between steps. None for a pattern with no
// extension or no sentence in the practice, and none in a practice of the sentences alone (型をえらぶ).
const extensionEntries = (pattern: PracticePattern, nextStep: boolean): Entry[] => {
  const phrase = nextStep && pattern.phrases.length > 0 ? extensionCardOf(pattern.chunkId) : undefined;
  return phrase ? [{ phrase, shown: 1, pattern, first: false, extension: true }] : [];
};

// Spec 129: the steps of 続きを言う and 場面で言う of a pattern, each with a phrase that only keeps its place in the queue.
const talkEntries = (pattern: PracticePattern): Entry[] => {
  const talks: Talk[] = [];
  const opening = continueStepOf(pattern.chunkId);
  if (opening) talks.push({ kind: 'continue', item: opening });
  const scene = sceneStepOf(pattern.chunkId);
  if (scene) talks.push({ kind: 'scene', item: scene });
  return talks.map((talk) => {
    const text = talk.kind === 'continue' ? talk.item.opening : talk.item.question;
    const phrase: Phrase = { id: `${talk.kind}:${pattern.chunkId}`, native: text, target: '', nativeLang: 'ja', targetLang: 'en', createdAt: '' };
    return { phrase, shown: 1, pattern, first: false, talk };
  });
};

type Props = {
  phrases?: Phrase[];
  // Given, the queue starts with the phrases of these patterns, each pattern after its pattern card; the phrases above
  // follow them (spec 124).
  patterns?: PracticePattern[];
  // Spec 124: practice opened from the notice has no pattern card; it starts with the first sentence.
  noCard?: boolean;
  // Spec 161 (#669): given, the top shows 「N / T」 in place of 残り: T is the number of sentences of this practice
  // (PRACTICE_SIZE for 練習する, as home says) and N the one in front, counted from 1. A card of 替えて言う or a step of
  // 続きを言う or 場面で言う keeps the number of the sentence before it, and a sentence that comes back after 言えなかった
  // does not count again. Today's amount is not shown here (it stays behind `todayLeft`).
  countSentences?: boolean;
  // Spec 125: given, the end screen has 「もう少し練習する」, which calls it.
  onMore?: () => void;
  // Spec 204: with swapCards above 0 or talkSteps, the sentences of a pattern of the chunk set are followed first by its
  // extension (spec 202), the longer sentence, shown like a phrase and not recorded.
  // Spec 128: given above 0, the sentences of each pattern are followed by that many cards of 替えて言う (its swaps,
  // spec 126). They are marked like a phrase but not recorded, and a missed one comes back like a phrase, with one hint
  // added: the sentence it is built on (spec 131).
  swapCards?: number;
  // Spec 129: given, the swaps of each pattern (or its sentences, with none) are followed by one question of 続きを言う
  // and one of 場面で言う for it. They are answered in one's own words, not recorded, and a missed one does not come back.
  talkSteps?: boolean;
  // The saved results before practice; the count of 言えた on a card comes from them.
  attempts?: Attempt[];
  // The time the native sentence stands alone before the answer flows in.
  answerDelayMs?: number;
  // Spec 080: only the first words of the answer are shown before the mark; the whole answer follows it.
  firstWordsOnly?: boolean;
  // R-33: the ids of the phrases of today's amount not tried yet when practice began. Given, the end screen says when
  // the saved results of this practice leave none of them.
  todayLeft?: string[];
  // Spec 153 (#631): the first-run notes this practice may show, taken once: the two lines over the first sentence, and
  // the bubble over 言えた and 言えなかった. `onHint` is called when the lines are first shown, and when the bubble is
  // answered (言えた, 言えなかった or 閉じる).
  hints?: { lines: boolean; bubble: boolean };
  onHint?: (name: 'practice-lines' | 'said-bubble') => void;
  // `durationMs`: from the card being shown to the mark (R-31), the same for a retried save.
  onMark: (phraseId: string, result: AttemptResult, durationMs: number) => void | Promise<void>;
  onClose: () => void;
  // Spec 163 (#604): given, やめる calls it in place of onClose (a practice of 型をえらぶ goes back to that screen);
  // ホームに戻る of the end screen still calls onClose.
  onQuit?: () => void;
};

export default function Practice({ phrases: given = [], patterns, noCard = false, countSentences = false, onMore, swapCards = 0, talkSteps = false, attempts = [], answerDelayMs = DEFAULT_DELAY_MS, firstWordsOnly = false, todayLeft, hints, onHint, onMark, onClose, onQuit }: Props) {
  // Taken once: a value that changes during a practice does not reach it.
  const [settingMs] = useState(answerDelayMs);
  const [firstOnly] = useState(firstWordsOnly);
  // Spec 153: the lines stay until the first mark or 閉じる; the bubble until it is answered.
  const [linesOn, setLinesOn] = useState(hints?.lines ?? false);
  const [bubbleOn, setBubbleOn] = useState(hints?.bubble ?? false);
  const linesTold = useRef(false);
  // The result of the mark just saved, while the whole answer shows before the next phrase (first-words mode). Spec 133:
  // 言えなかった goes on as 言えた does, so it has the same 1500 ms of the whole answer.
  const [revealing, setRevealing] = useState<AttemptResult | null>(null);
  // Spec 129: 例を見る was pressed on a step of 続きを言う or 場面で言う.
  const [examples, setExamples] = useState(false);
  const cheer = useEncouragement();
  const [phrases] = useState(() => [...(patterns ?? []).flatMap((p) => p.phrases), ...given]);
  // The saved results as they were when practice began.
  const [before] = useState(attempts);
  // Results of this practice whose save succeeded.
  const [saved, setSaved] = useState<{ phraseId: string; result: AttemptResult }[]>([]);
  // When the last of them was saved (spec 149): the day and the week of the milestones are those of that moment.
  const [savedAt, setSavedAt] = useState(0);
  const [queue, setQueue] = useState<Entry[]>(() => [
    ...(patterns ?? []).flatMap((pattern) => [
      ...pattern.phrases.map((phrase, i) => ({ phrase, shown: 1, pattern, first: i === 0 && !noCard })),
      ...extensionEntries(pattern, swapCards > 0 || talkSteps),
      ...(swapCards > 0 && pattern.phrases.length > 0
        ? swapCardsOf(pattern.chunkId, swapCards).map((s) => ({ phrase: s.phrase, shown: 1, pattern, first: false, swap: s.kind, swapBase: s.base }))
        : []),
      ...(talkSteps && pattern.phrases.length > 0 ? talkEntries(pattern) : []),
    ]),
    ...given.map((phrase) => ({ phrase, shown: 1, first: false })),
  ]);
  // Changes each time a phrase is shown, so a phrase that comes back gets a fresh 5 seconds.
  const [showKey, setShowKey] = useState(0);
  // 0 while waiting, then one more for each word or block that becomes fresh (and the pause of spec 123); the last step
  // is the whole answer.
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
  // When the card now in front was shown (R-31): set when a new card comes, not by もう一度 or a retried save.
  const shownAt = useRef(0);
  // The time taken at the mark, kept for a retried save.
  const markedMs = useRef(0);
  const finished = queue.length === 0;
  const head = finished ? undefined : queue[0];
  const carding = head !== undefined && head.pattern !== undefined && head.first && head.shown === 1 && stage === 0;
  // Spec 129: a step of 続きを言う or 場面で言う has no answer to wait for, so no timer and no words.
  const talking = head?.talk !== undefined;
  const words = finished || carding || talking || !head ? [] : splitWords(head.phrase.target);
  const firstCount = head && words.length > 0 ? firstWordCount(head.phrase.target, head.pattern?.pattern) : 0;
  const shownCount = firstOnly ? firstCount : words.length;
  const target = head?.phrase.target ?? '';
  const schedule = useMemo(() => scheduleOf(target, words.length, firstCount, firstOnly), [target, words.length, firstCount, firstOnly]);
  const answeredAt = schedule.stops.length + 1;
  // Before the mark only the first words can show; after it, all of them.
  const lookOf = (i: number) => (revealing ? 'shown' : i > shownCount ? 'hidden' : wordLook(i, step, schedule.stops));
  // Counted from `before` only, so a phrase keeps its time through one practice.
  const saidCount = head ? before.filter((a) => a.phraseId === head.phrase.id && a.result === 'ok').length : 0;
  const delayMs = answerDelayFor(settingMs, saidCount);
  const waiting = step === 0;
  const answered = step >= answeredAt;
  // Spec 153: the lines are over a sentence (not the pattern card or a step of 続きを言う or 質問に答える).
  const linesShown = linesOn && !finished && !carding && !talking;
  // Spec 162 (#667): while the lines are shown the answer does not flow in; it starts when they go (閉じる). 答えを見る
  // shows it at once, as before.
  const held = linesShown;
  useEffect(() => {
    if (!linesShown || linesTold.current) return;
    linesTold.current = true;
    onHint?.('practice-lines');
  }, [linesShown, onHint]);
  const closeBubble = () => {
    if (!bubbleOn) return;
    setBubbleOn(false);
    onHint?.('said-bubble');
  };

  const close = () => {
    stopSpeaking();
    onClose();
  };
  const quit = () => {
    stopSpeaking();
    (onQuit ?? onClose)();
  };

  const showNext = () => {
    busy.current = false;
    setStage(0);
    setShowKey((k) => k + 1);
    setStep(0);
    setSave('none');
    setResult(null);
    setRevealing(null);
    setExamples(false);
  };

  const advance = (r: AttemptResult) => {
    setQueue((q) => {
      const [head, ...rest] = q;
      return r === 'ng' && head.shown < MAX_SHOWINGS ? [...rest, { ...head, shown: head.shown + 1 }] : rest;
    });
    cheer.goOn(r === 'ng');
    showNext();
  };

  // Spec 149 (#608): a practice that finishes today's amount (not one after it was already done) or reaches a milestone
  // ends with one success tap and, for a milestone, a larger end.
  const savedIds = [...new Set(saved.map((s) => s.phraseId))];
  const todayDone = todayLeft !== undefined && todayLeft.length > 0 && todayLeft.every((id) => savedIds.includes(id));
  const milestone = finished ? milestoneOf({ before, said: savedIds, todayDone, now: new Date(savedAt) }) : null;
  const celebrate = finished && (todayDone || milestone !== null);
  useEffect(() => {
    if (celebrate) doneTap();
  }, [celebrate]);

  useEffect(() => () => stopSpeaking(), []);

  // A card is shown when it is in front and its pattern card is over; a phrase that comes back is a new card.
  useEffect(() => {
    if (!finished && !carding) shownAt.current = Date.now();
  }, [head, carding, finished]);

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
    if (finished || carding || talking || answered || held) return;
    // All steps are scheduled at once, from the moment the phrase is shown, so no step depends on a render.
    const { at } = schedule;
    const timeOf = (s: number) => delayMs + (s <= at.length ? at[s - 1] : (at[at.length - 1] ?? -STEP_MS) + STEP_MS);
    const timers = Array.from({ length: answeredAt }, (_, i) => setTimeout(() => setStep(i + 1), timeOf(i + 1)));
    return () => timers.forEach((timer) => clearTimeout(timer));
  }, [showKey, finished, carding, talking, answered, held, answeredAt, delayMs, schedule]);

  useEffect(() => {
    if (finished || carding || talking || !waiting) return;
    bar.setValue(1);
    if (held) return;
    const animation = Animated.timing(bar, { toValue: 0, duration: delayMs, useNativeDriver: false });
    animation.start();
    return () => animation.stop();
  }, [showKey, finished, carding, talking, waiting, held, bar, delayMs]);

  if (finished) {
    // A phrase is practised when one of its marks was saved; `phrases` is in the order they were first shown.
    const practised = phrases.flatMap((p) => {
      const mine = (a: { phraseId: string }) => a.phraseId === p.id;
      const marks = saved.filter(mine);
      if (marks.length === 0) return [];
      return [{ phrase: p, result: marks[marks.length - 1].result }];
    });
    const okCount = practised.filter((r) => r.result === 'ok').length;
    const amountDone = todayLeft !== undefined && practised.length > 0 && todayLeft.every((id) => saved.some((s) => s.phraseId === id));
    // Spec 167 (#698): every end with a saved mark is praised; finishing today's amount adds fireworks, a milestone more.
    const praise = celebrationOf({ practised: practised.length, todayDone, milestone: milestone !== null });
    return (
      <View style={styles.container}>
        <ScrollView contentContainerStyle={styles.summary}>
          {praise ? <Celebration size={praise} /> : null}
          {practised.length > 0 ? (
            <>
              <Text style={styles.endTitle}>{`${practised.length}フレーズ、口に出した！`}</Text>
              <Text testID="end-counts" style={styles.endCounts}>
                {`言えた ${okCount}・言えなかった ${practised.length - okCount}`}
              </Text>
              {amountDone ? (
                <Text testID="end-today" style={styles.endToday}>
                  今日の分は終わり
                </Text>
              ) : null}
              {milestone ? (
                <View testID="end-milestone" style={styles.milestone}>
                  <View testID="end-milestone-mark" accessible={false} importantForAccessibility="no" style={styles.milestoneMark} />
                  <Text testID="end-milestone-line" style={styles.milestoneLine}>
                    {MILESTONE_LINES[milestone]}
                  </Text>
                </View>
              ) : null}
            </>
          ) : (
            <>
              <Text style={styles.endTitle}>口に出した！</Text>
              <Text testID="end-counts" style={styles.endCounts}>記録できませんでした</Text>
            </>
          )}
          <EncouragementLine line={cheer.line} />
          {practised.length > 0 ? (
            <View testID="end-practised" style={styles.section}>
              <Text style={styles.endHeading}>練習したフレーズ</Text>
              {practised.map(({ phrase: p, result: r }) => (
                <View key={p.id} testID={`practised-${p.id}`} style={styles.practisedRow}>
                  <View style={styles.practisedText}>
                    <Text style={styles.practisedTarget}>{p.target}</Text>
                    <Text style={styles.practisedNative}>{p.native}</Text>
                  </View>
                  <View testID={r === 'ok' ? 'end-mark-ok' : 'end-mark-ng'} style={[styles.mark2, r === 'ok' ? styles.markOk : styles.markNg]}>
                    <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={r === 'ok' ? styles.markOkText : styles.markNgText}>{r === 'ok' ? '言えた' : '言えなかった'}</Text>
                  </View>
                </View>
              ))}
            </View>
          ) : null}
        </ScrollView>
        {onMore ? (
          <View style={styles.endButtons}>
            <Button
              kind="primary"
              label="もう少し練習する"
              onPress={() => {
                stopSpeaking();
                onMore();
              }}
            />
            <Button kind="outline" label="ホームに戻る" onPress={close} />
          </View>
        ) : (
          <Button kind="primary" label="ホームに戻る" onPress={close} />
        )}
      </View>
    );
  }

  const { phrase, pattern, swap, swapBase, talk, extension, shown } = queue[0];
  const wordStyles = { shown: styles.shown, fresh: styles.fresh, hidden: styles.hidden };
  // undefined when the phrase no longer follows its pattern (the user corrected it).
  const inPattern = pattern ? patternWords(pattern.pattern, phrase.target) : undefined;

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
    const ms = markedMs.current;
    Promise.resolve()
      .then(() => onMark(phrase.id, r, ms))
      .then(
        () => {
          setSaved((s) => [...s, { phraseId: phrase.id, result: r }]);
          setSavedAt(Date.now());
          // Spec 133 (#549): 言えなかった goes on at once, as 言えた does; the missed phrase comes back at the end.
          if (firstOnly) setRevealing(r);
          else advance(r);
        },
        () => {
          busy.current = false;
          setSave('failed');
        },
      );
  };
  const mark = (r: AttemptResult) => {
    if (busy.current) return;
    setLinesOn(false);
    closeBubble();
    if (r === 'ok') saidTap();
    markedMs.current = Math.max(0, Date.now() - shownAt.current);
    if (swap || extension) {
      // Spec 128: a card of 替えて言う is not recorded; it goes on as a saved mark does. Spec 204: nor is the extension.
      busy.current = true;
      stopSpeaking();
      setResult(r);
      setSave('off');
      if (firstOnly) setRevealing(r);
      else advance(r);
      return;
    }
    startSave(r);
  };
  const retry = () => {
    if (!busy.current && save === 'failed' && result) startSave(result);
  };

  // Spec 161: the sentences not yet shown are those after the one in front that were never shown; the one in front is
  // the next after the others. Spec 204: the extension, like a card of 替えて言う, keeps the number of the sentence before it.
  const notShown = new Set(
    queue.filter((e, i) => i > 0 && e.shown === 1 && e.swap === undefined && e.talk === undefined && !e.extension).map((e) => e.phrase.id),
  ).size;
  const sentenceNo = phrases.length - notShown;
  const top = (
    <View style={styles.top}>
      {countSentences && phrases.length > 0 ? (
        <ProgressBar
          testID="sentence-count"
          current={sentenceNo}
          total={phrases.length}
          accessibilityLabel={`${phrases.length}問中${sentenceNo}問目`}
          style={styles.count}
        />
      ) : (
        <View testID="remaining-pill" style={styles.pill}>
          <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={type.body}>{`残り ${queue.length}`}</Text>
        </View>
      )}
      <Button kind="outline" label="やめる" accessibilityLabel="やめる" icon="door" onPress={quit} style={styles.quit} />
    </View>
  );
  if (carding && pattern) {
    return (
      <View style={styles.container}>
        {top}
        <PracticeMiddle>
          <EncouragementLine line={cheer.line} />
          <Text style={styles.sayHeading}>この型を1回、声に出そう</Text>
          <PhraseCard testID="pattern-card" phrase={pattern.pattern} translation={pattern.gloss} phraseStyle={styles.patternBig} />
        </PracticeMiddle>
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

  if (talk) {
    // Spec 129: as on the screens of 続きを言う and 場面で言う, the marks can be pressed at once and save nothing. Spec 133
    // (#549): 言えなかった goes on at once, as 言えた does, and the step does not come back (spec 131).
    const talkOn = (missed: boolean) => {
      if (handled.current === showKey) return;
      handled.current = showKey;
      if (!missed) saidTap();
      advance('ok');
      // Spec 150: 'ok' only takes the step out of the queue; the line depends on the button pressed.
      cheer.goOn(missed);
    };
    return (
      <View style={styles.container}>
        {top}
        <PracticeMiddle>
          <EncouragementLine line={cheer.line} />
          {/* Spec 163 (#604): the pill takes the colour of its practice, not the yellow of 替えて言う. */}
          <View testID="talk-label" style={[styles.swapLabel, { backgroundColor: talk.kind === 'continue' ? PRACTICE_COLOURS.continue : PRACTICE_COLOURS.say }]}>
            <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.swapLabelText}>{talk.kind === 'continue' ? '続きを言う' : '質問に答える'}</Text>
          </View>
          {/* Spec 164 (#603): a question names its scene as 型をえらぶ does (the Japanese name and a dot in the colour of its
              chip), and the heading says what to do, as 「自分の言葉で続けよう」 does for 続きを言う. */}
          {talk.kind === 'scene' ? (
            <View testID="talk-scene" style={styles.talkScene}>
              <View testID="talk-scene-dot" style={[styles.talkSceneDot, { backgroundColor: SCENE_COLOURS[talk.item.sceneId] }]} />
              <Text testID="talk-scene-name" style={styles.talkSceneName}>
                {SCENE_LOOKS[talk.item.sceneId].label}
              </Text>
            </View>
          ) : null}
          <Text testID="talk-heading" style={styles.sayHeading}>
            {talk.kind === 'continue' ? '自分の言葉で続けよう' : SAY_HEADING}
          </Text>
          <View testID="talk-card" style={styles.answerCard}>
            <Text testID="talk-prompt" style={talk.kind === 'continue' ? styles.talkOpening : styles.talkQuestion}>
              {talk.kind === 'continue' ? talk.item.opening : talk.item.question}
            </Text>
          </View>
          {examples ? (
            <View testID="talk-examples" style={styles.talkExamples}>
              {/* Spec 206 (#806): 続きを言う shows its model first, as on its own screen. */}
              {talk.kind === 'continue' && talk.item.model ? (
                <Text testID="talk-model" style={styles.talkModel}>
                  {talk.item.model}
                </Text>
              ) : null}
              {talk.item.examples.map((example) => (
                <Text key={example} testID="talk-example" style={styles.talkExample}>
                  {example}
                </Text>
              ))}
            </View>
          ) : (
            <Button kind="outline" label="例を見る" onPress={() => setExamples(true)} />
          )}
        </PracticeMiddle>
        <View style={styles.bottom}>
          <View style={styles.row}>
            <Button kind="secondary" label="言えなかった" onPress={() => talkOn(true)} style={styles.mark} />
            <Button kind="primary" label="言えた" onPress={() => talkOn(false)} style={styles.mark} />
          </View>
        </View>
      </View>
    );
  }

  const visibleWords = words.filter((_, i) => lookOf(i + 1) !== 'hidden');
  // An empty label is no label on iOS: VoiceOver would read the hidden words, so the answer is not an accessibility element until a word shows (#507).
  const answerHidden = visibleWords.length === 0;

  // Spec 123: 答えを見る shows the whole answer at once.
  const revealNow = () => {
    if (!answered) setStep(answeredAt);
  };

  const wordStyleOf = (i: number) => {
    const look = lookOf(i + 1);
    return look === 'shown' && inPattern?.includes(i) ? styles.shownPattern : wordStyles[look];
  };

  return (
    <View style={styles.container}>
      {top}
      <PracticeMiddle>
        {linesShown ? <Hint testID="first-lines" lines={PRACTICE_LINES} closeLabel={CLOSE_LABELS.lines} onClose={() => setLinesOn(false)} /> : null}
        <EncouragementLine line={cheer.line} />
        {pattern ? (
          <View testID="pattern-chip" style={styles.chip}>
            <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.chipLabel}>型</Text>
            <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.chipPattern}>{pattern.pattern}</Text>
          </View>
        ) : null}
        {swap ? (
          <View testID="swap-label" style={styles.swapLabel}>
            <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.swapLabelText}>{`替えて言う・${SWAP_LABELS[swap]}`}</Text>
          </View>
        ) : null}
        {swap && swapBase && shown > 1 ? (
          // Spec 131: a missed card of 替えて言う comes back with one hint, the sentence it is built on, said just before.
          // It is not the answer and not its first words: the subject or tense swap starts otherwise, and the 〜 part
          // swap starts with the pattern, which the chip already shows (decision 009, item 4).
          <View testID="swap-hint" style={styles.swapHint}>
            <Text style={styles.swapHintLabel}>もとの文</Text>
            <Text style={styles.swapHintText}>{swapBase}</Text>
          </View>
        ) : null}
        <View testID="answer-card" accessible={false} style={styles.answerCard}>
          {/* Spec 208 (#832): the answer comes right under the Japanese, one small step of the scale apart (spacing.sm, as
              in the Phrase Card of spec 195), so the two read as one question. The answer keeps its lines while it is
              hidden (its words in the colour of the card), so it moves nothing when it shows; the time bar and the note
              go under it and keep their place when they fade (opacity 0). No height is fixed: the card grows with the
              text size and the middle scrolls (spec 140). */}
          <View testID="answer-pair" style={styles.answerPair}>
            {/* Spec 135 (#551): a long sentence may take two or three lines, but the last line does not hold one character
                alone: iOS pushes a character down from the line before (push-out), Android balances the lines. No line
                limit and no smaller font, so the sentence is never cut. */}
            <Text testID="native-sentence" lineBreakStrategyIOS="push-out" textBreakStrategy="balanced" style={styles.native}>
              {phrase.native}
            </Text>
            <Text
              style={styles.target}
              accessibilityLabel={visibleWords.join(' ')}
              accessible={!answerHidden}
            >
              {words.map((word, i) => (
                <Fragment key={i}>
                  {i > 0 ? ' ' : null}
                  <Text testID={`answer-word-${lookOf(i + 1)}`} style={wordStyleOf(i)}>
                    {word}
                  </Text>
                </Fragment>
              ))}
            </Text>
          </View>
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
        </View>
        {answered && (!firstOnly || revealing) ? (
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
      </PracticeMiddle>
      <View style={styles.bottom}>
        {save === 'none' && !answered ? (
          <Button kind="primary" label="答えを見る" accessibilityLabel="答えを見る" testID="reveal-now" onPress={revealNow} />
        ) : null}
        {save === 'none' && answered && bubbleOn ? <Hint testID="said-bubble" lines={[SAID_BUBBLE]} bubble closeLabel={CLOSE_LABELS.bubble} onClose={closeBubble} /> : null}
        {save === 'none' && answered ? (
          <View style={styles.row}>
            <Button kind="secondary" label="言えなかった" onPress={() => mark('ng')} style={styles.mark} />
            <Button kind="primary" label="言えた" onPress={() => mark('ok')} style={styles.mark} />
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
  bottom: { gap: 12 },
  endButtons: { gap: 12 },
  pill: { backgroundColor: palette.card, borderRadius: PILL, paddingVertical: 8, paddingHorizontal: 16 },
  // Spec 194: the count of a ladder is the Progress of the design system; it takes the row up to やめる.
  count: { flex: 1, marginRight: spacing.lg },
  native: { ...fonts.heavy, color: palette.text, fontSize: 24, textAlign: 'center' },
  answerCard: { backgroundColor: palette.card, borderRadius: RADIUS, paddingVertical: 24, paddingHorizontal: 24, gap: 16 },
  // Spec 208: the Japanese and the answer under it.
  answerPair: { gap: spacing.sm },
  // Inside the card, a track of the card's own colour could not be seen.
  cardTrack: { height: 24, borderRadius: PILL, backgroundColor: palette.flat, overflow: 'hidden' },
  delayNote: { ...type.soft, fontSize: 14, textAlign: 'center' },
  target: { ...fonts.phraseHeavy, color: palette.text, fontSize: 36, textAlign: 'left' },
  // A hidden word has the colour of the card it stands on, so it keeps its place in the line and cannot be seen.
  shown: { ...fonts.phraseHeavy, color: palette.text },
  fresh: { ...fonts.phraseHeavy, color: palette.textSoft },
  hidden: { ...fonts.phraseHeavy, color: palette.card },
  // A shown word of the pattern of a phrase of pattern practice.
  shownPattern: { ...fonts.phraseHeavy, color: palette.pattern },
  sayHeading: { ...type.heavy, fontSize: typography.size.pageTitle, textAlign: 'center' },
  // Spec 195: the pattern card is the Phrase Card of the design system; the pattern keeps its look (decision 003, spec 190).
  patternBig: { ...fonts.heavy, color: palette.pattern, fontSize: 32, textAlign: 'center' },
  chip: { flexDirection: 'row', alignSelf: 'center', alignItems: 'center', gap: 8, backgroundColor: palette.card, borderRadius: PILL, paddingVertical: 6, paddingHorizontal: 14 },
  chipLabel: { ...fonts.body, color: palette.textSoft, fontSize: 14 },
  chipPattern: { ...fonts.heavy, color: palette.pattern, fontSize: 18 },
  // Spec 128: only shown, so no line (spec 127).
  swapLabel: { alignSelf: 'center', backgroundColor: palette.sticker1, borderRadius: PILL, paddingVertical: 4, paddingHorizontal: 12 },
  swapLabelText: { ...fonts.heavy, color: palette.text, fontSize: 14 },
  // Spec 131: only shown, so no line (spec 127).
  swapHint: { backgroundColor: palette.flat, borderRadius: RADIUS, paddingVertical: 12, paddingHorizontal: 16, gap: 4 },
  swapHintLabel: { ...fonts.body, color: palette.textSoft, fontSize: 14 },
  swapHintText: { ...fonts.heavy, color: palette.text, fontSize: 18 },
  // Spec 129: as on the screens of 続きを言う and 場面で言う; the opening in the colour of the pattern, as the mock has it.
  talkOpening: { ...fonts.phraseHeavy, color: palette.pattern, fontSize: 36, textAlign: 'center' },
  talkScene: { flexDirection: 'row', alignSelf: 'center', alignItems: 'center', gap: 8 },
  talkSceneDot: { width: 12, height: 12, borderRadius: PILL },
  talkSceneName: { ...type.heavy, fontSize: 18 },
  talkQuestion: { ...fonts.phraseHeavy, color: palette.text, fontSize: typography.size.phrase, textAlign: 'center' },
  talkExamples: { backgroundColor: palette.flat, borderRadius: RADIUS, paddingVertical: 16, paddingHorizontal: 20, gap: 12 },
  talkExample: { ...fonts.phrase, color: palette.text, fontSize: 18 },
  talkModel: { ...fonts.phraseHeavy, color: palette.text, fontSize: 18 },
  row: { flexDirection: 'row', gap: 12 },
  mark: { flex: 1, opacity: 1 },
  track: { height: 24, borderRadius: PILL, backgroundColor: palette.card, overflow: 'hidden' },
  fill: { height: 24, backgroundColor: palette.accent },
  summary: { gap: 16, paddingTop: 24 },
  endTitle: { ...type.heavy, fontSize: 26 },
  endCounts: { ...type.soft, fontSize: typography.size.body },
  endToday: { ...type.heavy, fontSize: 18 },
  milestone: { gap: 8, alignItems: 'flex-start' },
  // Spec 149, gold since spec 154: the restrained gold of spec 148 (the mark under 「できた！」 on home until spec 167).
  milestoneMark: { width: 64, height: 8, borderRadius: PILL, backgroundColor: palette.gold },
  milestoneLine: { ...type.heavy, fontSize: 18 },
  section: { gap: 16 },
  endHeading: { ...type.heavy, fontSize: 20 },
  practisedTarget: { ...type.heavy, fontSize: 17 },
  practisedNative: { ...type.soft, fontSize: 14 },
  mark2: { borderRadius: PILL, paddingVertical: 2, paddingHorizontal: 10 },
  markOk: { backgroundColor: palette.sticker2 },
  markNg: { backgroundColor: palette.flat },
  markOkText: { ...type.heavy, fontSize: 13 },
  markNgText: { ...type.soft, fontSize: 13 },
  practisedRow: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  practisedText: { flex: 1, gap: 2 },
  quit: { minWidth: 44 },
});
