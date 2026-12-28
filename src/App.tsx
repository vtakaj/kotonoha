import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AppState, BackHandler, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import Challenge, { type ChallengeItem } from './Challenge';
import ContinueIt from './ContinueIt';
import { dayOf, firstMonthOf, monthIndex, monthOf } from './calendarMonth';
import { askNoticePermission, chunkIdOf, clearLastNoticeResponse, scheduleNotices, useLastNoticeResponse } from './dailyNotice';
import { dashboardOf, dateKey, type Dashboard as Figures } from './dashboard';
import { heroMessage } from './heroMessage';
import Hint from './Hint';
import HomeHero from './HomeHero';
import HomeScenes, { type HomeScene } from './HomeScenes';
import Icon, { type IconName } from './Icon';
import Leaf from './Leaf';
import PraiseMark from './PraiseMark';
import { lastSaid } from './lastSaid';
import { planNotices } from './noticePlan';
import { CLOSE_LABELS, TILE_LINES, type TileHint } from './onboarding';
import { readPairs, type Pair } from './pastePairs';
import { CHUNK_EXAMPLES, type ChunkExample } from './phraseSets/chunkExamples';
import { CHUNK_SET } from './phraseSets/chunkSet';
import { currentScene, entriesOfScene, PATH_SCENES, PRACTICE_MODES, type PracticeMode } from './paths';
import { patternWords } from './patternWords';
import PhraseSets, { DeleteDialog, SetSheet } from './PhraseSets';
import Practice from './Practice';
import { PRACTICE_SIZE, selectChallenge, selectContinue, selectPatterns, selectPractice, selectSceneSay, todayAmount, type ContinueItem, type PracticePattern, type SceneSayItem } from './practiceSelection';
import SceneSay from './SceneSay';
import SceneSteps, { type SceneEntry } from './SceneSteps';
import { SCENES, SCENE_COLOURS } from './scenes';
import Settings from './Settings';
import SetContents from './SetContents';
import { sceneProgress, todayStep } from './stepProgress';
import { daysThisWeek, eachOfLastSevenDays, lastSevenDays, studyOfDay, studyOfMonth, studyOfYear, studyTimeText, type Study } from './studyTime';
import { DEFAULT_DELAY_MS, DEFAULT_NOTICE_MINUTES, NameTakenError, openGateway, type Attempt, type AttemptResult, type Gateway, type HintName, type Phrase, type PhraseSetInfo, type StepRecord } from './storage';
import { alreadyThere, sharedEnglish, useSharedText } from './shareIntake';
import { speak, stopSpeaking } from './speech';
import { SWAP_CARDS } from './swapCards';
import { fonts, palette, PILL, RADIUS, TAPPABLE } from './theme';
import { MAX_FONT_SCALE, type } from './textStyles';
import { todayPattern, type TodayPattern } from './todayPattern';
import { Button } from './ui';

// How long 「もうあります」 stays on home after a share (R-34).
const SHARE_MESSAGE_MS = 4000;

// The top of the screens opened over another: the same as the settings have.
function BackTop({ title, onBack }: { title: string; onBack: () => void }) {
  return (
    <View style={styles.top}>
      <Pressable testID="back-button" accessibilityRole="button" accessibilityLabel="戻る" onPress={onBack} style={styles.side}>
        <Icon name="back" size={24} color={palette.text} />
      </Pressable>
      <Text accessibilityRole="header" maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.topTitle}>
        {title}
      </Text>
      <View style={styles.side} />
    </View>
  );
}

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
  // Spec 124: the practice opened from the notice starts without the pattern card.
  const [noCard, setNoCard] = useState(false);
  // Spec 125: whether the practice is a ladder (練習する, the notice, もう少し練習する), the chunks climbed since 練習する,
  // and a key that mounts a new Practice for each ladder.
  const [ladder, setLadder] = useState(false);
  const [climbed, setClimbed] = useState<string[]>([]);
  const [practiceKey, setPracticeKey] = useState(0);
  // Spec 159 (#668): the ids of today's amount not tried yet, taken when a practice starts. The marks saved during it
  // reload `attempts` and empty `amount.left`; the practice must still see what was left when it began.
  const [practiceLeft, setPracticeLeft] = useState<string[]>([]);
  // The phrases of the chunk set (spec 034); 型の練習 is shown while there are any.
  const [chunkEntries, setChunkEntries] = useState<{ chunkId: string; phrase: Phrase }[]>([]);
  // Spec 178 (#730): the scene of 今日の練習 as saved (spec 176) and the steps practised (spec 177), read with the rest.
  const [savedScene, setSavedScene] = useState<string | null>(null);
  const [stepRecords, setStepRecords] = useState<StepRecord[]>([]);
  // The scene and step of the practice started from 今日の練習, and how many marks it has taken; null for any other.
  const todayRun = useRef<{ sceneId: string; stepId: string; marks: number } | null>(null);
  // Set while the practice is a pattern practice.
  const [patterns, setPatterns] = useState<PracticePattern[] | null>(null);
  // Spec 143: the screen of 型をえらぶ is open.
  const [choosing, setChoosing] = useState(false);
  // Spec 181 (#730): the id of the scene whose screen (its four steps) is open; null on home.
  const [openScene, setOpenScene] = useState<string | null>(null);
  // Spec 181: the practice is 表現を広げる (替えて言う), started from its step: its patterns are followed by their swaps.
  const [swapping, setSwapping] = useState(false);
  // Spec 163 (#604): the practice was started on 型をえらぶ, so やめる goes back there; and the scene last chosen there
  // (null: すべて), kept in the settings so that it is chosen again when the screen opens.
  const [fromPick, setFromPick] = useState(false);
  const [pickScene, setPickScene] = useState<string | null>(null);
  const pickSceneChosen = useRef(false);
  const [loaded, setLoaded] = useState(false);
  // The phrases of the 3-second challenge, fixed when it opens; null while it is closed.
  const [challenge, setChallenge] = useState<ChallengeItem[] | null>(null);
  // The openings of 続きを言う, chosen when it opens; null while it is closed.
  const [continuing, setContinuing] = useState<ContinueItem[] | null>(null);
  // The questions of 場面で言う, chosen when it opens; null while it is closed.
  const [saying, setSaying] = useState<SceneSayItem[] | null>(null);
  // The time of the last read; the figures of home are worked out against it.
  const [now, setNow] = useState(() => new Date());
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
  // The phrase being edited came from a share and has no Japanese yet (R-34): the screen is 意味を足す.
  const addingMeaning = editing !== null && editing.native === '';

  const getGateway = () => (gateway.current ??= openGateway());

  // The seconds before the answer (spec 040). Until the stored value is read, the default is used.
  const [answerDelayMs, setAnswerDelayMs] = useState(DEFAULT_DELAY_MS);
  const [settingsOpen, setSettingsOpen] = useState(false);
  // The tab of the footer that is shown; the phrase sets open over it and give it back.
  const [tab, setTab] = useState<'home' | 'calendar'>('home');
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

  const [firstWordsOnly, setFirstWordsOnly] = useState(false);
  const [firstWordsSaveFailed, setFirstWordsSaveFailed] = useState(false);
  const storedFirstWords = useRef(false);
  const firstWordsChosen = useRef(false);

  useEffect(() => {
    getGateway()
      .then((g) => g.settings.firstWordsOnly())
      .then((on) => {
        // A choice made before the read finished is newer than what was read.
        if (firstWordsChosen.current) return;
        storedFirstWords.current = on;
        setFirstWordsOnly(on);
      })
      .catch(() => {});
    // getGateway only reads a ref.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    getGateway()
      .then((g) => g.settings.patternScene())
      .then((id) => {
        // A scene chosen before the read finished is newer than what was read.
        if (!pickSceneChosen.current) setPickScene(id);
      })
      .catch(() => {});
    // getGateway only reads a ref.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // Spec 163: a failed save only means the scene is not chosen again after the app restarts.
  const choosePickScene = (id: string | null) => {
    pickSceneChosen.current = true;
    setPickScene(id);
    getGateway()
      .then((g) => g.settings.setPatternScene(id))
      .catch(() => {});
  };

  const chooseFirstWords = async (on: boolean) => {
    firstWordsChosen.current = true;
    setFirstWordsOnly(on);
    try {
      const g = await getGateway();
      await g.settings.setFirstWordsOnly(on);
      storedFirstWords.current = on;
      setFirstWordsSaveFailed(false);
    } catch {
      setFirstWordsOnly(storedFirstWords.current);
      setFirstWordsSaveFailed(true);
    }
  };

  // The daily notification (R-35): off until it is turned on; the permission is asked when it is turned on.
  const [noticeOn, setNoticeOn] = useState(false);
  const [noticeMinutes, setNoticeMinutes] = useState(DEFAULT_NOTICE_MINUTES);
  const [noticeRead, setNoticeRead] = useState(false);
  const [noticeDenied, setNoticeDenied] = useState(false);
  const [noticeSaveFailed, setNoticeSaveFailed] = useState(false);
  const storedNotice = useRef({ on: false, minutes: DEFAULT_NOTICE_MINUTES });
  const noticeChosen = useRef(false);

  useEffect(() => {
    getGateway()
      .then((g) => Promise.all([g.settings.dailyNotice(), g.settings.noticeMinutes()]))
      .then(([on, minutes]) => {
        // A choice made before the read finished is newer than what was read.
        if (noticeChosen.current) return;
        storedNotice.current = { on, minutes };
        setNoticeOn(on);
        setNoticeMinutes(minutes);
      })
      .catch(() => {})
      .finally(() => setNoticeRead(true));
    // getGateway only reads a ref.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const switchNotice = async (on: boolean) => {
    noticeChosen.current = true;
    setNoticeDenied(false);
    // Asked before the switch moves: when the answer is no, it stays off.
    if (on && !(await askNoticePermission().catch(() => false))) {
      setNoticeDenied(true);
      return;
    }
    setNoticeOn(on);
    try {
      const g = await getGateway();
      await g.settings.setDailyNotice(on);
      storedNotice.current = { ...storedNotice.current, on };
      setNoticeSaveFailed(false);
    } catch {
      setNoticeOn(storedNotice.current.on);
      setNoticeSaveFailed(true);
    }
  };

  const chooseNoticeTime = async (minutes: number) => {
    noticeChosen.current = true;
    setNoticeMinutes(minutes);
    try {
      const g = await getGateway();
      await g.settings.setNoticeMinutes(minutes);
      storedNotice.current = { ...storedNotice.current, minutes };
      setNoticeSaveFailed(false);
    } catch {
      setNoticeMinutes(storedNotice.current.minutes);
      setNoticeSaveFailed(true);
    }
  };

  // The phrase sets screen (spec 041), opened from the book button on home.
  const [sets, setSets] = useState<PhraseSetInfo[]>([]);
  const [setsOpen, setSetsOpen] = useState(false);
  const [setsMessage, setSetsMessage] = useState('');
  const setsBusy = useRef(false);
  // The ids of the phrases of the sets that are off (spec 047).
  const [offIds, setOffIds] = useState<Set<string>>(new Set());
  // The tag filter of the phrase sets screen (spec 044).
  const [tagFilter, setTagFilter] = useState<string | null>(null);

  // 自分のフレーズ (spec 048): the phrases with no set.
  const [mine, setMine] = useState({ count: 0, on: true });
  // The set whose contents are open, and the ids of its phrases. The ref lets reload read them again.
  const [contentsId, setContentsId] = useState<string | null>(null);
  const [contentIds, setContentIds] = useState<string[]>([]);
  const contentsRef = useRef<string | null>(null);

  // The sets of one's own (spec 049), and the sheet that makes or edits one.
  const [ownSets, setOwnSets] = useState<PhraseSetInfo[]>([]);
  const [sheet, setSheet] = useState<{ mode: 'make' } | { mode: 'edit'; id: string } | null>(null);
  const [sheetError, setSheetError] = useState<'' | 'taken' | 'failed'>('');
  const sheetBusy = useRef(false);
  // The question before a set is deleted.
  const [askingDelete, setAskingDelete] = useState(false);
  const [deleteFailed, setDeleteFailed] = useState(false);
  // Spec 153 (#631): the first-run notes. Whether this install gets them is decided once, on the first start that reads
  // it: yes when no try is saved yet, no for an update with tries. Until it is read, none shows.
  const [hints, setHints] = useState<{ on: boolean; seen: HintName[] }>({ on: false, seen: [] });
  // The tile whose one line is shown over the screen it opened (shown once, at the first tap).
  const [tileHint, setTileHint] = useState<TileHint | null>(null);

  useEffect(() => {
    getGateway()
      .then(async (g) => {
        const [stored, seen, tried] = await Promise.all([g.settings.onboarding(), g.settings.hintsSeen(), g.attempts.list()]);
        const on = stored ?? tried.length === 0;
        if (stored === null) await g.settings.setOnboarding(on);
        setHints({ on, seen });
      })
      .catch(() => {});
    // getGateway only reads a ref.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const hintDue = (name: HintName) => hints.on && !hints.seen.includes(name);
  // Shown or answered once is enough: it is kept at once, and a failed save only means it may show once more.
  const seeHint = useCallback((name: HintName) => {
    setHints((h) => (h.seen.includes(name) ? h : { ...h, seen: [...h.seen, name] }));
    getGateway()
      .then((g) => g.settings.setHintSeen(name))
      .catch(() => {});
    // getGateway only reads a ref.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // A tile opens its screen as before; the first time, its one line comes over that screen.
  const withTileHint = (name: TileHint, open: () => void) => () => {
    const due = hintDue(name);
    setTileHint(due ? name : null);
    if (due) seeHint(name);
    open();
  };
  const tileHintLine = (name: TileHint) =>
    tileHint === name ? <Hint testID="tile-hint" lines={[TILE_LINES[name]]} closeLabel={CLOSE_LABELS.tile} onClose={() => setTileHint(null)} /> : null;

  const deleteBusy = useRef(false);

  const reloadId = useRef(0);

  const reload = useCallback(async () => {
    // Only the latest read is shown, so an older read that finishes later cannot hide a result saved in between.
    const id = ++reloadId.current;
    const g = await getGateway();
    const open = contentsRef.current;
    const [p, a, c, s, off, m, ids, own, scene, steps] = await Promise.all([
      g.phrases.list(),
      g.attempts.list(),
      g.chunkPhrases(),
      g.phraseSets.list(),
      g.phraseSets.offPhraseIds(),
      g.phraseSets.mine(),
      open === null ? Promise.resolve(null) : g.phraseSets.phraseIds(open),
      g.phraseSets.own(),
      g.settings.pathScene(),
      g.stepProgress.list(),
    ]);
    if (id !== reloadId.current) return;
    setSets(s);
    setOwnSets(own);
    setMine(m);
    if (ids !== null && contentsRef.current === open) setContentIds(ids);
    setOffIds(new Set(off));
    setPhrases(p);
    setAttempts(a);
    setChunkEntries(c);
    setSavedScene(scene);
    setStepRecords(steps);
    setNow(new Date());
    setLoaded(true);
  }, []);

  // The switch shows the new side at once. A press while a save is running does nothing.
  const switchSet = async (id: string, on: boolean) => {
    if (setsBusy.current) return;
    setsBusy.current = true;
    const show = (value: boolean) => {
      if (id === 'mine') setMine((cur) => ({ ...cur, on: value }));
      else {
        setSets((cur) => cur.map((s) => (s.id === id ? { ...s, on: value } : s)));
        setOwnSets((cur) => cur.map((s) => (s.id === id ? { ...s, on: value } : s)));
      }
    };
    show(on);
    try {
      const g = await getGateway();
      await g.phraseSets.setOn(id, on);
    } catch {
      show(!on);
      setSetsMessage('切り替えられませんでした');
      setsBusy.current = false;
      return;
    }
    setSetsMessage('');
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

  // Home is counted against `now`, so it moves to the new day by itself: at the next local midnight, and when the
  // app comes back on a later day. The records do not change at midnight, so nothing is read again.
  useEffect(() => {
    const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    const timer = setTimeout(() => setNow(new Date()), nextMidnight.getTime() - now.getTime());
    return () => clearTimeout(timer);
  }, [now]);

  const nowRef = useRef(now);
  useEffect(() => {
    nowRef.current = now;
  }, [now]);
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'active') return;
      const current = new Date();
      if (current.toDateString() !== nowRef.current.toDateString()) setNow(current);
    });
    return () => subscription.remove();
  }, []);

  // A phrase added from the contents of a set of one's own goes into that set; anywhere else it has no set.
  const addSetId = contentsId !== null && ownSets.some((s) => s.id === contentsId) ? contentsId : undefined;

  const register = async () => {
    if (!native.trim() || !target.trim()) {
      setError(true);
      setAdded(false);
      return;
    }
    setError(false);
    const g = await getGateway();
    await g.phrases.add({ native, target }, addSetId);
    setNative('');
    setTarget('');
    await reload();
    setAdded(true);
  };

  const mark = async (phraseId: string, result: AttemptResult, durationMs: number) => {
    if (todayRun.current) todayRun.current.marks++;
    const g = await getGateway();
    await g.attempts.add(phraseId, result, durationMs);
    // The save may finish after practice has ended and the list is already shown.
    void reload();
  };

  // Decided once here, so results saved during practice do not reshuffle the phrases.
  // A shared phrase has no Japanese until its meaning is added (R-34); with nothing to show as the question, it is
  // left out of practice until then.
  const onPhrases = phrases.filter((p) => !offIds.has(p.id) && p.native !== '');
  const onChunkEntries = chunkEntries.filter((e) => !offIds.has(e.phrase.id));

  // Spec 178 (#730): today's pattern is one of the current scene (spec 176), while any of its patterns is on; with none
  // on, it is one of all the patterns on, as before, and the practice is not of the scene.
  const scene = currentScene(savedScene, { entries: onChunkEntries, attempts });
  const todayEntries = entriesOfScene(scene, onChunkEntries);
  // Today's amount (R-33), against `now` like the rest of home; it moves to the new day with it.
  // Spec 125: the sentences of today's pattern are counted inside it (decision 011, item 3).
  const today = todayPattern({ entries: todayEntries, attempts, now });
  const amount = todayAmount(onPhrases, attempts, now, (today?.phrases ?? []).map((p) => p.id));
  const amountDone = amount.left.length === 0;
  // Spec 179 (#730): the card shows the scene and the step a practice from it counts for, while today's pattern is of
  // the scene, and how many sentences 練習を始める runs as startLadder takes them (the T of 「N / T」, spec 161).
  const todayOfScene = !!today && scene.chunkIds.includes(today.chunkId);
  const stepOfToday = todayStep(scene.id, stepRecords);
  // Spec 180 (#730): the cards of 練習する場面, each with how many of its steps are practised (spec 177). A press keeps the
  // scene (spec 176) and home shows it at once; a failed save reads back what is kept.
  const homeScenes: HomeScene[] = PATH_SCENES.map((s) => {
    const progress = sceneProgress(s.id, stepRecords);
    return { id: s.id, name: s.name, icon: s.icon, photo: s.photo, line: `${progress.practised} / ${progress.total} ステップ`, chosen: s.id === scene.id };
  });
  // Spec 181 (#730): a press on a card also opens the screen of its scene.
  const chooseScene = async (sceneId: string) => {
    setOpenScene(sceneId);
    setSavedScene(sceneId);
    try {
      const g = await getGateway();
      await g.settings.setPathScene(sceneId);
    } catch {
      void reload();
    }
  };
  const todayLeadIds = new Set((today?.phrases ?? []).map((p) => p.id));
  const todaySize = todayLeadIds.size + Math.min(PRACTICE_SIZE - todayLeadIds.size, onPhrases.filter((p) => !todayLeadIds.has(p.id)).length);
  // Spec 178: the practice of 今日の練習, with the もう少し練習する that follow it, counts once as a practice of its step
  // (spec 177) when it ends (ホームに戻る or やめる) with at least one mark. A failed save only leaves the step not practised.
  const endTodayRun = async () => {
    const run = todayRun.current;
    todayRun.current = null;
    if (!run || run.marks === 0) return;
    try {
      const g = await getGateway();
      await g.stepProgress.record(run.sceneId, run.stepId);
    } catch {
      // Nothing to show: the practice itself is saved.
    }
  };
  // Spec 124: 練習する climbs a pattern first, its card and its sentences, then goes on to today's share; together they
  // are PRACTICE_SIZE sentences. The phrases of today's amount not yet tried come first among the rest; the rest of the
  // round is as spec 083 has it. Without a pattern (no chunk on) it is the round of spec 083 alone.
  const startLadder = (lead: PracticePattern | undefined, card: boolean) => {
    const leadIds = new Set((lead?.phrases ?? []).map((p) => p.id));
    const rest = selectPractice(
      onPhrases.filter((p) => !leadIds.has(p.id)),
      attempts,
      new Date(),
      amount.left.map((p) => p.id),
    ).slice(0, PRACTICE_SIZE - leadIds.size);
    setPatterns(lead ? [lead] : null);
    setNoCard(!card);
    setSelection(rest);
    setPracticeLeft(amount.left.map((p) => p.id));
    // Spec 125: a ladder ends with 「もう少し練習する」; a new Practice is mounted for each one. Spec 161 (#669): its top
    // counts its sentences (「N / T」), as home counts PRACTICE_SIZE; today's amount stays behind practiceLeft.
    setLadder(true);
    setClimbed((c) => (lead ? [...c, lead.chunkId] : c));
    setPracticeKey((k) => k + 1);
    setPractising(true);
  };
  // Spec 125 (decision 011, item 2): 「もう少し練習する」 climbs the next pattern not climbed in this sitting, in the order
  // of pattern practice (selectPatterns), then today's share goes on, or what comes after it once it is done (R-33).
  const startMore = () => {
    const next = selectPatterns(onChunkEntries, attempts).find((p) => !climbed.includes(p.chunkId));
    startLadder(next, true);
  };
  const startPractice = () => {
    todayRun.current = todayOfScene ? { sceneId: scene.id, stepId: stepOfToday.id, marks: 0 } : null;
    setClimbed([]);
    startLadder(today ? { chunkId: today.chunkId, pattern: today.pattern, gloss: today.gloss, phrases: today.phrases } : undefined, true);
  };

  // Spec 181 (#730): a practice started from a step of the scene screen takes the patterns of that scene (with none of
  // them on, every pattern on, as 今日の練習 does, spec 178); started from a tile of home, every pattern on, as before.
  const openPath = PATH_SCENES.find((s) => s.id === openScene);
  const stepEntries = openPath ? entriesOfScene(openPath, onChunkEntries) : onChunkEntries;
  // The patterns of pattern practice, all of them or those of one scene (spec 064), in the order practice takes them.
  // Spec 181: on 型をえらぶ opened from 基本のひとこと, すべて is the patterns of the scene, and the chips its parts.
  const patternsOf = (sceneId: string | null) =>
    selectPatterns(stepEntries, attempts, sceneId === null ? undefined : SCENES.find((s) => s.id === sceneId)?.chunkIds);
  // Spec 143: practice starts from the screen of 型をえらぶ, with the patterns its scene filter shows. Spec 163 (#604): a
  // pattern pressed there (`first`) is taken first, and the others shown follow it in their order.
  const startPatternPractice = (sceneId: string | null, first?: string) => {
    const shown = patternsOf(sceneId);
    setChoosing(false);
    setFromPick(true);
    setSelection([]);
    setPatterns(first === undefined ? shown : [...shown.filter((p) => p.chunkId === first), ...shown.filter((p) => p.chunkId !== first)]);
    setPracticeLeft(amount.left.map((p) => p.id));
    setPractising(true);
  };
  const onChunkIds = new Set(stepEntries.map((e) => e.chunkId));
  const sceneChips = SCENES.map((s) => ({ id: s.id, name: s.name, count: s.chunkIds.filter((c) => onChunkIds.has(c)).length })).filter(
    (s) => s.count > 0,
  );

  const lastSaidNow = lastSaid({ phrases: onPhrases, attempts, now });

  // The schedule of the daily notification is replaced whenever its plan changes: on start, after practice, at
  // midnight, when a set is switched, and when the setting changes. Spec 178: its patterns are those of the current
  // scene, as on the card. Turned off, the plan is empty and clears it.
  const noticePlan = useMemo(() => {
    if (!noticeOn || !loaded) return [];
    const on = chunkEntries.filter((e) => !offIds.has(e.phrase.id));
    return planNotices({ entries: entriesOfScene(currentScene(savedScene, { entries: on, attempts }), on), attempts, now, minutes: noticeMinutes });
  }, [noticeOn, loaded, chunkEntries, offIds, attempts, now, noticeMinutes, savedScene]);
  const noticeKey = JSON.stringify(noticePlan);
  useEffect(() => {
    if (!noticeRead || !loaded) return;
    void scheduleNotices(noticePlan);
    // The plan is compared by its text, so an equal plan made again schedules nothing.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [noticeKey, noticeRead, loaded]);

  // Spec 181: a practice started from a step goes home when it closes, as from a tile, so the scene screen is left when
  // it starts (or, for a practice of Practice, when it closes: see closePractice).
  const challengeItems = selectChallenge(stepEntries, attempts);
  const startChallenge = () => {
    setOpenScene(null);
    setChallenge(challengeItems);
  };
  // The order is random, so the card only asks whether there is a question (any fixed order gives the same answer).
  const hasContinue = selectContinue(stepEntries, () => 0).length > 0;
  const startContinue = () => {
    setOpenScene(null);
    setContinuing(selectContinue(stepEntries));
  };
  const hasSay = selectSceneSay(stepEntries, () => 0).length > 0;
  const startSay = () => {
    setOpenScene(null);
    setSaying(selectSceneSay(stepEntries));
  };
  // Spec 181: 表現を広げる practises the first SWAP_STEP_PATTERNS patterns of the scene in the order of pattern practice,
  // each with its card, its sentences and then its cards of 替えて言う (spec 128): about as many cards as 練習する.
  const swapPatterns = selectPatterns(stepEntries, attempts).slice(0, SWAP_STEP_PATTERNS);
  const startSwap = () => {
    setSwapping(true);
    setPatterns(swapPatterns);
    setSelection([]);
    setNoCard(false);
    setPracticeLeft(amount.left.map((p) => p.id));
    setPracticeKey((k) => k + 1);
    setPractising(true);
  };

  // Spec 163 (#604): `quit` is やめる (or the system back); after a practice of 型をえらぶ it goes back to that screen.
  // ホームに戻る of the end screen goes home.
  const closePractice = async (quit = false) => {
    await endTodayRun();
    await reload();
    if (quit && fromPick) setChoosing(true);
    // Spec 181: only やめる of a practice of 型をえらぶ goes back (to 型をえらぶ, then to the scene); the rest goes home.
    else setOpenScene(null);
    setFromPick(false);
    setSwapping(false);
    setPractising(false);
    setPatterns(null);
    setSelection([]);
    setNoCard(false);
    setLadder(false);
    setClimbed([]);
  };

  const openContents = async (id: string) => {
    try {
      const g = await getGateway();
      const ids = await g.phraseSets.phraseIds(id);
      contentsRef.current = id;
      setContentIds(ids);
      setContentsId(id);
    } catch {
      // The screen stays on the sets.
    }
  };

  const closeContents = () => {
    contentsRef.current = null;
    setContentsId(null);
    setContentIds([]);
  };

  // A tapped notification starts practice of its chunk, as the ▶ of 今日のひとこと目 does. Where something is being
  // written or practised, the app only opens.
  const noticeResponse = useLastNoticeResponse();
  const busy = editing !== null || pasting || registering || sheet !== null || practising || challenge !== null || continuing !== null || saying !== null;
  const startNoticePractice = (chunkId: string) => {
    const chunk = CHUNK_SET.chunks.find((c) => c.id === chunkId);
    const own = onChunkEntries.filter((e) => e.chunkId === chunkId).map((e) => e.phrase);
    if (busy || !chunk || own.length === 0) return;
    setSettingsOpen(false);
    closeContents();
    setSetsOpen(false);
    setTab('home');
    // Spec 124 (decision 011, item 5): saying the notice aloud is the first output, so there is no pattern card; today's
    // share follows its sentences, as in 練習する.
    setClimbed([]);
    startLadder({ chunkId, pattern: chunk.pattern, gloss: chunk.gloss, phrases: own }, false);
  };
  useEffect(() => {
    const chunkId = chunkIdOf(noticeResponse);
    if (!chunkId || !loaded) return;
    clearLastNoticeResponse();
    // The tap comes from outside React, through the response the hook gives.
    // eslint-disable-next-line react/set-state-in-effect
    startNoticePractice(chunkId);
    // Only a new response, or the end of the first read when the tap opened the app, starts it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [noticeResponse, loaded]);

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
      await g.phrases.addMany(pairs, addSetId);
      await reload();
      setPasting(false);
      setRegistering(false);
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
    // A shared phrase (R-34) came with no Japanese, and may be saved still without it; the English is always needed.
    if ((!editNative.trim() && !addingMeaning) || !editTarget.trim()) {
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

  // A share from another app (R-34, #390): its text is the English of a new phrase of 自分のフレーズ, with no Japanese,
  // and the 意味を足す screen opens on it. The same English again adds nothing and says 「もうあります」.
  // The text is taken from the library at once, so that it is not lost if the app goes to the background; it is
  // handled when nothing is being written or practised, as a tapped notification is, so a share never cuts into a
  // practice or throws away what is being typed.
  const shared = useSharedText();
  const [pendingShare, setPendingShare] = useState<string | null>(null);
  const [shareSaving, setShareSaving] = useState(false);
  const [shareMessage, setShareMessage] = useState<'' | 'already' | 'failed'>('');
  useEffect(() => {
    if (shared.text === null) return;
    // The text comes from outside React, through the state the hook gives.
    // eslint-disable-next-line react/set-state-in-effect
    setPendingShare(shared.text);
    shared.clear();
    // Only a new text is taken; clear is made again on each render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shared.text]);
  useEffect(() => {
    if (pendingShare === null || !loaded || busy || shareSaving) return;
    const english = sharedEnglish(pendingShare);
    // eslint-disable-next-line react/set-state-in-effect
    setPendingShare(null);
    if (english === '') return;
    setShareSaving(true);
    setShareMessage('');
    void (async () => {
      try {
        const g = await getGateway();
        // Read again rather than taken from the screen, so that a phrase saved a moment ago is counted.
        const existing = await g.phrases.list();
        setSettingsOpen(false);
        closeContents();
        setSetsOpen(false);
        setTab('home');
        if (alreadyThere(english, existing.map((p) => p.target))) {
          setShareMessage('already');
          return;
        }
        const phrase = await g.phrases.add({ native: '', target: english });
        await reload();
        openEdit(phrase);
      } catch {
        setShareMessage('failed');
      } finally {
        setShareSaving(false);
      }
    })();
    // getGateway, closeContents and openEdit only set state; reload is stable.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingShare, loaded, busy, shareSaving]);
  // The message stays for a few seconds, then home is as before.
  useEffect(() => {
    if (shareMessage === '') return;
    const timer = setTimeout(() => setShareMessage(''), SHARE_MESSAGE_MS);
    return () => clearTimeout(timer);
  }, [shareMessage]);

  const openSheet = (next: { mode: 'make' } | { mode: 'edit'; id: string }) => {
    setSheetError('');
    setAskingDelete(false);
    setDeleteFailed(false);
    setSheet(next);
  };

  // 「つくる」 or 「保存」. A second press before the first save finishes does nothing.
  const saveSheet = async (name: string, tags: string[]) => {
    if (!sheet || sheetBusy.current) return;
    sheetBusy.current = true;
    setSheetError('');
    try {
      const g = await getGateway();
      if (sheet.mode === 'make') {
        const id = await g.phraseSets.create(name, tags);
        setSheet(null);
        try {
          await reload();
        } catch {
          // The screen keeps what it showed.
        }
        await openContents(id);
      } else {
        await g.phraseSets.update(sheet.id, name, tags);
        setSheet(null);
        await reload();
      }
    } catch (e) {
      setSheetError(e instanceof NameTakenError ? 'taken' : 'failed');
    } finally {
      sheetBusy.current = false;
    }
  };

  const deleteOwnSet = async () => {
    if (sheet?.mode !== 'edit' || deleteBusy.current) return;
    deleteBusy.current = true;
    setDeleteFailed(false);
    try {
      const g = await getGateway();
      await g.phraseSets.delete(sheet.id);
      // The contents close first, so that the read after it does not ask for the phrases of a set that is gone.
      closeContents();
      setSheet(null);
      setAskingDelete(false);
      try {
        await reload();
      } catch {
        // The screen keeps what it showed.
      }
    } catch {
      setDeleteFailed(true);
    } finally {
      deleteBusy.current = false;
    }
  };

  // The system back on Android does what the screen's own way out does; on the list it is left to the system.
  useEffect(() => {
    const onBack = () => {
      if (sheet) {
        if (askingDelete) setAskingDelete(false);
        else setSheet(null);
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
      if (contentsId !== null) {
        closeContents();
        return true;
      }
      if (setsOpen) {
        setSetsOpen(false);
        setTab('home');
        return true;
      }
      if (settingsOpen) {
        setSettingsOpen(false);
        return true;
      }
      if (choosing) {
        setChoosing(false);
        return true;
      }
      if (practising) {
        stopSpeaking();
        void closePractice(true);
        return true;
      }
      if (challenge) {
        setChallenge(null);
        return true;
      }
      if (continuing) {
        setContinuing(null);
        return true;
      }
      if (saying) {
        setSaying(null);
        return true;
      }
      if (openScene !== null) {
        setOpenScene(null);
        return true;
      }
      if (tab === 'calendar') {
        setTab('home');
        return true;
      }
      return false;
    };
    const subscription = BackHandler.addEventListener('hardwareBackPress', onBack);
    return () => subscription.remove();
    // closePractice only reads reload, which is stable.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sheet, askingDelete, contentsId, setsOpen, settingsOpen, editing, asking, pasting, registering, choosing, practising, fromPick, challenge, continuing, saying, openScene, tab]);

  const countLines = (
    <>
      {pasteCounts.unpaired > 0 ? <Text style={type.soft}>{`組にできなかったもの ${pasteCounts.unpaired}件`}</Text> : null}
      {pasteCounts.duplicates > 0 ? <Text style={type.soft}>{`重複していたもの ${pasteCounts.duplicates}組`}</Text> : null}
    </>
  );

  // The sheet of spec 049, and over it the question before a delete. Over the sets screen it makes; over the contents it edits.
  const renderSheet = () => {
    const editedId = sheet?.mode === 'edit' ? sheet.id : null;
    const edited = editedId === null ? undefined : ownSets.find((s) => s.id === editedId);
    return (
      <>
        <SetSheet
          title={sheet?.mode === 'edit' ? 'フレーズ集を直す' : '新しいフレーズ集'}
          submitLabel={sheet?.mode === 'edit' ? '保存' : 'つくる'}
          initialName={edited?.name ?? ''}
          initialTags={edited?.tags ?? []}
          knownTags={[...new Set([...sets, ...ownSets].flatMap((s) => s.tags))]}
          error={sheetError}
          onSubmit={(name, tags) => void saveSheet(name, tags)}
          onCancel={() => setSheet(null)}
          onDelete={edited ? () => {
            setDeleteFailed(false);
            setAskingDelete(true);
          } : undefined}
        />
        {askingDelete && edited ? (
          <DeleteDialog
            name={edited.name}
            count={contentIds.length}
            failed={deleteFailed}
            onCancel={() => setAskingDelete(false)}
            onConfirm={() => void deleteOwnSet()}
          />
        ) : null}
      </>
    );
  };

  // Spec 130 (decision 011, items 7 and 8): the one main button of home, with no count. It sits on the card of 今日の練習
  // when there is one, and at the bottom of home otherwise. Spec 146 (#608): on the card, once today's amount is done, it
  // is the quiet 「もう少し練習する」 (outline); with the mark of spec 167 (drawn since spec 169) it says today is done.
  // Spec 179 (#730): 「練習を始める」 with a chevron at its end and no microphone, as the app does not listen.
  const practiseButton = (
    <Button
      kind={amountDone && today ? 'outline' : 'primary'}
      label={amountDone ? 'もう少し練習する' : '練習を始める'}
      trail="chevron"
      onPress={startPractice}
      style={styles.practiseButton}
      testID="practise-button"
    />
  );

  // The figures of home and of the calendar, counted against the same `now`.
  const figures = dashboardOf({
    attempts,
    patterns: onChunkEntries.map((e) => ({ chunkId: e.chunkId })),
    now,
  });
  // 型の練習 (the chip on home) shows while some chunk phrase is on.
  const showPatterns = onChunkEntries.length > 0 && figures.patterns.total > 0;

  if (editing) {
    return (
      <View style={styles.container}>
        <BackTop title={addingMeaning ? '意味を足す' : 'フレーズを直す'} onBack={() => (asking ? setAsking(false) : setEditing(null))} />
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
              {editEmpty ? <Text style={type.soft}>{addingMeaning ? '学習中の言語を入力してください' : '両方の欄を入力してください'}</Text> : null}
              {editSaveFailed ? <Text style={type.soft}>保存できませんでした</Text> : null}
              {/* The gap keeps a button off the middle of the screen, where Maestro's hideKeyboard taps. */}
              <Button
                kind="outline"
                label="このフレーズを消す"
                onPress={() => {
                  setRemoveFailed(false);
                  setAsking(true);
                }}
                style={styles.pasteApart}
              />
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
        <BackTop title="まとめて足す" onBack={() => setPasting(false)} />
        <ScrollView style={styles.list} contentContainerStyle={styles.content}>
          {pairs.length > 0 ? <Text style={type.soft}>{`${pairs.length}組を読み取りました`}</Text> : null}
          {countLines}
          {pairs.map((p, i) => (
            <View key={i} testID="pair-card" style={[styles.card, styles.phraseCard]}>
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
        </View>
        <StatusBar style="dark" />
      </View>
    );
  }

  if (pasting) {
    return (
      <View style={styles.container}>
        <BackTop title="まとめて足す" onBack={() => setPasting(false)} />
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
        </ScrollView>
        <StatusBar style="dark" />
      </View>
    );
  }

  if (registering) {
    return (
      <View style={styles.container}>
        <BackTop title="フレーズを足す" onBack={() => setRegistering(false)} />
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
          {/* The gap keeps a button off the middle of the screen, where Maestro's hideKeyboard taps (e2e/register.yaml). */}
          <Button kind="secondary" label="まとめて足す" onPress={openPaste} style={styles.pasteApart} />
        </ScrollView>
        <StatusBar style="dark" />
      </View>
    );
  }

  if (setsOpen && contentsId !== null) {
    const byId = new Map(phrases.map((p) => [p.id, p]));
    const shown = contentIds.flatMap((id) => byId.get(id) ?? []);
    const own = ownSets.find((s) => s.id === contentsId);
    const info = own ?? sets.find((s) => s.id === contentsId);
    return (
      <View testID="set-contents" style={styles.container}>
        <SetContents
          id={contentsId}
          name={contentsId === 'mine' ? '自分のフレーズ' : (info?.name ?? '')}
          tags={info?.tags ?? []}
          phrases={shown}
          saidCount={saidCount}
          onBack={closeContents}
          onEdit={openEdit}
          onAdd={openRegister}
          onEditSet={own ? () => openSheet({ mode: 'edit', id: own.id }) : undefined}
        />
        {sheet && own ? renderSheet() : null}
        <StatusBar style="dark" />
      </View>
    );
  }

  if (setsOpen) {
    return (
      <View style={[styles.container, styles.screen]}>
        <ScrollView testID="sets-list" style={styles.setsList} contentContainerStyle={styles.setsListContent}>
          <PhraseSets
            sets={sets}
            own={ownSets}
            onCreate={() => openSheet({ mode: 'make' })}
            mine={mine}
            message={setsMessage}
            filter={tagFilter}
            onFilter={setTagFilter}
            onSwitch={(id, on) => void switchSet(id, on)}
            onOpen={(id) => void openContents(id)}
          />
        </ScrollView>
        <TabBar
          shown="sets"
          onHome={() => {
            setSetsOpen(false);
            setTab('home');
          }}
          onCalendar={() => {
            setSetsOpen(false);
            setTab('calendar');
          }}
          onSets={() => {}}
        />
        {sheet?.mode === 'make' ? renderSheet() : null}
        <StatusBar style="dark" />
      </View>
    );
  }

  if (choosing) {
    return (
      <View style={styles.container}>
        <BackTop title="型をえらぶ" onBack={() => setChoosing(false)} />
        {tileHintLine('tile-patterns')}
        <PatternPick
          total={onChunkIds.size}
          scenes={sceneChips}
          scene={pickScene !== null && sceneChips.some((s) => s.id === pickScene) ? pickScene : null}
          onScene={choosePickScene}
          patternsOf={patternsOf}
          onStart={startPatternPractice}
        />
        <StatusBar style="dark" />
      </View>
    );
  }

  // Spec 181 (#730): the screen of a scene, over home until back. Its steps are those of STEPS, each with a button for
  // each practice it is made of; a practice with nothing to ask in the scene has no button, as its tile has none.
  if (openPath && !practising && !challenge && !continuing && !saying) {
    const entryOf: Record<PracticeMode, SceneEntry | null> = {
      pattern: showPatterns ? { testID: 'step-pattern', label: '型をえらぶ', onPress: withTileHint('tile-patterns', () => setChoosing(true)) } : null,
      swap: swapPatterns.length > 0 ? { testID: 'step-swap', label: PRACTICE_MODES.swap, onPress: startSwap } : null,
      continue: hasContinue ? { testID: 'step-continue', label: PRACTICE_MODES.continue, onPress: withTileHint('tile-continue', startContinue) } : null,
      say: hasSay ? { testID: 'step-say', label: PRACTICE_MODES.say, onPress: withTileHint('tile-say', startSay) } : null,
      challenge: challengeItems.length > 0 ? { testID: 'step-challenge', label: PRACTICE_MODES.challenge, onPress: withTileHint('tile-challenge', startChallenge) } : null,
    };
    const progress = sceneProgress(openPath.id, stepRecords);
    return (
      <View style={styles.container}>
        <BackTop title={openPath.name} onBack={() => setOpenScene(null)} />
        <SceneSteps
          icon={openPath.icon}
          line={`${progress.practised} / ${progress.total} ステップを練習しました`}
          steps={progress.steps.map((p) => ({
            id: p.step.id,
            name: p.step.name,
            count: p.count,
            entries: p.step.modes.map((m) => entryOf[m]).filter((e) => e !== null),
          }))}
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
          firstWordsOnly={firstWordsOnly}
          firstWordsSaveFailed={firstWordsSaveFailed}
          onChooseFirstWords={(on) => void chooseFirstWords(on)}
          noticeOn={noticeOn}
          noticeMinutes={noticeMinutes}
          noticeDenied={noticeDenied}
          noticeSaveFailed={noticeSaveFailed}
          onSwitchNotice={(on) => void switchNotice(on)}
          onNoticeTime={(minutes) => void chooseNoticeTime(minutes)}
          onBack={() => setSettingsOpen(false)}
        />
        <StatusBar style="dark" />
      </View>
    );
  }

  return (
    <View style={[styles.container, styles.screen]}>
      {practising || challenge || continuing || saying ? null : tab === 'calendar' ? (
        <View style={styles.calendarTop}>
          <Text accessibilityRole="header" maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.calendarTitle}>
            カレンダー
          </Text>
        </View>
      ) : (
        <View style={styles.brand}>
          <Leaf state="turned" size={30} />
          <Text accessibilityRole="header" maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.appName}>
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
      {challenge ? tileHintLine('tile-challenge') : continuing ? tileHintLine('tile-continue') : saying ? tileHintLine('tile-say') : null}
      {challenge ? (
        <Challenge items={challenge} held={tileHint === 'tile-challenge'} onClose={() => setChallenge(null)} />
      ) : continuing ? (
        <ContinueIt items={continuing} onClose={() => setContinuing(null)} />
      ) : saying ? (
        <SceneSay items={saying} onClose={() => setSaying(null)} />
      ) : practising ? (
        <Practice
          key={practiceKey}
          countSentences={ladder}
          onMore={ladder ? startMore : undefined}
          swapCards={ladder || swapping ? SWAP_CARDS : undefined}
          talkSteps={ladder}
          answerDelayMs={answerDelayMs} firstWordsOnly={firstWordsOnly} phrases={selection} patterns={patterns ?? undefined} noCard={noCard} attempts={attempts} todayLeft={practiceLeft} hints={{ lines: hintDue('practice-lines'), bubble: hintDue('said-bubble') }} onHint={seeHint} onMark={mark} onClose={() => void closePractice()} onQuit={() => void closePractice(true)} />
      ) : tab === 'calendar' ? (
        loaded ? <Calendar figures={figures} attempts={attempts} phrases={phrases} now={now} /> : <View style={styles.list} />
      ) : (
        <>
          {loaded ? (
            <Dashboard
              hero={heroMessage(attempts, now).text}
              week={lastSevenDays(attempts, now)}
              weekDays={eachOfLastSevenDays(attempts, now)}
              daysThisWeek={daysThisWeek(attempts, now)}
              done={amountDone}
              size={todaySize}
              minutes={Math.max(1, Math.round((todaySize * SESSION_MINUTES) / PRACTICE_SIZE))}
              scene={todayOfScene ? { name: scene.name, icon: scene.icon, step: stepOfToday.name } : undefined}
              onPatternPractice={showPatterns ? withTileHint('tile-patterns', () => setChoosing(true)) : undefined}
              scenes={today ? homeScenes : undefined}
              onScene={(id) => void chooseScene(id)}
              today={today}
              example={today && CHUNK_EXAMPLES[today.chunkId]}
              practise={today && onPhrases.length > 0 ? practiseButton : undefined}
              said={lastSaidNow && { label: lastSaidNow.label, target: lastSaidNow.phrase.target }}
              onChallenge={challengeItems.length > 0 ? withTileHint('tile-challenge', startChallenge) : undefined}
              onContinue={hasContinue ? withTileHint('tile-continue', startContinue) : undefined}
              onSay={hasSay ? withTileHint('tile-say', startSay) : undefined}
            />
          ) : (
            <View style={styles.list} />
          )}
          {shareMessage !== '' ? (
            <Text testID="share-message" accessibilityLiveRegion="polite" style={[type.soft, styles.shareMessage]}>
              {shareMessage === 'already' ? 'もうあります' : '追加できませんでした'}
            </Text>
          ) : null}
          {/* Spec 136 (#561): with 今日のひとこと目, 練習する is on its card and this row is empty; it then takes no height,
              so home fits on one screen. With no card it keeps its 56 points for 練習する. */}
          <View testID="home-bottom" style={[styles.bottom, today ? styles.bottomEmpty : null]}>
            {onPhrases.length > 0 && !today ? practiseButton : null}
          </View>
        </>
      )}
      {practising || challenge || continuing || saying ? null : (
        <TabBar
          shown={tab}
          onHome={() => setTab('home')}
          onCalendar={() => setTab('calendar')}
          onSets={() => {
            setSetsMessage('');
            setSetsOpen(true);
          }}
        />
      )}
      <StatusBar style="dark" />
    </View>
  );
}

const WEEKDAYS = ['月', '火', '水', '木', '金', '土', '日'];

// The fill of a day on the calendar by the number of tries (spec 051).
const dayFill = (tries: number) =>
  tries >= 10 ? palette.leafTurned : tries >= 5 ? palette.leafTurning : tries >= 1 ? palette.leafPale : palette.card;

// Spec 135: how small the name of a tile may get to stay on one line (13 pt down to about 8 pt). At the standard text
// size 3秒で言える？ needs about 0.85 of its size in a tile of an iPhone 6.1"; 0.6 leaves room for larger text sizes.
const TILE_NAME_MIN_SCALE = 0.6;

// Spec 146 (#608): about how many minutes one press takes when it runs PRACTICE_SIZE sentences. Spec 179: the card
// shows a press of fewer sentences as its share of these minutes, rounded, and at least 1.
const SESSION_MINUTES = 3;

// Spec 181 (#730): the patterns 表現を広げる practises at a time: with their sentences and three cards of 替えて言う each,
// about PRACTICE_SIZE cards.
const SWAP_STEP_PATTERNS = 2;

// Spec 169 (#709): the side of the drawn mark at the top right of the card once today's amount is done, in points.
const TODAY_DONE_MARK = 34;

// One entrance tile of home (spec 130): a disc with an icon, and the name under it; the same place and the same screen as
// the entrance it replaces. Spec 146 (#608): the tiles step back behind the hero: the disc is the colour of the ground,
// not a sticker colour, and the icon and the name are soft, the name in the regular weight.
function Tile({ testID, label, name, icon, onPress }: { testID: string; label: string; name: string; icon: IconName; onPress: () => void }) {
  return (
    <Pressable testID={testID} accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={dash.tile}>
      <View testID={`${testID}-dot`} style={dash.tileDot}>
        <Icon name={icon} size={20} color={palette.textSoft} />
      </View>
      {/* Spec 135 (#550): the name stays on one line and gets smaller when it does not fit, so 「る？」 of 3秒で言える？ is
          not left alone on a second line; the words do not change. */}
      <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={TILE_NAME_MIN_SCALE} maxFontSizeMultiplier={MAX_FONT_SCALE} style={dash.tileName}>
        {name}
      </Text>
    </Pressable>
  );
}

// 型をえらぶ (spec 143): the scenes of spec 064, which were chips on home, narrow the patterns; すべて (every pattern on,
// `total`) is chosen when the screen opens. The patterns listed are those practice takes next (up to
// PATTERN_PRACTICE_SIZE, in its order), and 練習する starts it. Spec 163 (#604): the scene last chosen (`scene`, kept by
// the app) is chosen when the screen opens, and a pattern pressed starts the practice from that pattern.
function PatternPick({
  total,
  scenes,
  scene,
  onScene,
  patternsOf,
  onStart,
}: {
  total: number;
  scenes: { id: string; name: string; count: number }[];
  scene: string | null;
  onScene: (sceneId: string | null) => void;
  patternsOf: (sceneId: string | null) => PracticePattern[];
  onStart: (sceneId: string | null, first?: string) => void;
}) {
  const shown = patternsOf(scene);
  // Spec 163 (#604): the note counts the patterns and the sentences, as practice counts sentences (残り N).
  const sentences = shown.reduce((n, p) => n + p.phrases.length, 0);
  const chips = [{ id: 'all', name: 'すべて', count: total }, ...scenes];
  return (
    <>
      {scenes.length > 0 ? (
        <View testID="scene-row" style={dash.sceneRow}>
          <View style={dash.sceneHead}>
            <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={dash.sceneHeading}>場面でしぼる</Text>
          </View>
          <ScrollView testID="home-scene-chips" horizontal showsHorizontalScrollIndicator={false} style={dash.sceneScroll} contentContainerStyle={dash.sceneChips}>
            {chips.map((s) => {
              const id = s.id === 'all' ? null : s.id;
              const on = id === scene;
              return (
                <Pressable
                  key={s.id}
                  testID={`scene-${s.id}`}
                  accessibilityRole="button"
                  accessibilityLabel={`${s.name}、${s.count}個の型`}
                  accessibilityState={{ selected: on }}
                  onPress={() => onScene(id)}
                  hitSlop={CHIP_SLOP}
                  style={[dash.sceneChip, { backgroundColor: on ? (id === null ? palette.leafPale : SCENE_COLOURS[id]) : palette.card }]}
                >
                  <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={dash.sceneName}>{s.name}</Text>
                  <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={[dash.sceneCount, on ? { color: palette.text } : null]}>
                    {s.count}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      ) : null}
      <ScrollView testID="pattern-list" style={styles.list} contentContainerStyle={dash.content}>
        <Text testID="pattern-note" maxFontSizeMultiplier={MAX_FONT_SCALE} style={type.soft}>{`次の${shown.length}つの型（${sentences}問）を練習します`}</Text>
        {shown.map((p) => (
          <Pressable
            key={p.chunkId}
            testID={`pattern-${p.chunkId}`}
            accessibilityRole="button"
            accessibilityLabel={`${p.pattern}、${p.gloss}。この型から練習する`}
            onPress={() => onStart(scene, p.chunkId)}
            style={dash.patternRow}
          >
            <View style={dash.patternText}>
              <Text style={dash.patternName}>{p.pattern}</Text>
              <Text style={dash.patternGloss}>{p.gloss}</Text>
            </View>
            <Icon name="chevron" size={22} color={palette.textSoft} />
          </Pressable>
        ))}
      </ScrollView>
      <View style={styles.footer}>
        <Button kind="primary" label="練習する" icon="play" testID="patterns-start" onPress={() => onStart(scene)} />
      </View>
    </>
  );
}

// Home (spec 051; reshaped by spec 130): the card of 今日のひとこと目 with an example and 練習する, the tiles of the other
// practices, and the last seven days. No greeting (decision 011, item 8). No stairs (spec 136, #560): they looked like
// progress and never changed. Spec 143 (#594): the scenes moved to 型をえらぶ.
// Spec 146 (#608): the card is the one hero of home. Before today's amount is done it shows how long a press is
// (「10問・約3分」) and when it ends, over 練習する; once it is done (`done`) the same card has a mark at its top right (spec
// 167, drawn since spec 169; it said 「できた！」), keeps today's pattern and its example with 聞く, and the way to more practice is a quiet button.
// Spec 179 (#730): the card of 今日の練習, as the owner's mock: TODAY'S PRACTICE, 今日のN問 and the minutes on the left and
// 今週は N日 on the right; under them the scene and today's step (spec 178) beside a drawn picture of the scene, with
// today's first words; the example; 練習を始める across the card.
function Dashboard({
  hero,
  week,
  weekDays,
  daysThisWeek: practisedDays,
  done,
  size,
  minutes,
  scene,
  onPatternPractice,
  scenes,
  onScene,
  today: card,
  example,
  practise,
  said,
  onChallenge,
  onContinue,
  onSay,
}: {
  hero?: string;
  week: Study;
  weekDays: Study[];
  daysThisWeek: number;
  done?: boolean;
  size: number;
  minutes: number;
  scene?: { name: string; icon?: IconName; step: string };
  onPatternPractice?: () => void;
  scenes?: HomeScene[];
  onScene: (sceneId: string) => void;
  today?: TodayPattern;
  example?: ChunkExample;
  practise?: ReactNode;
  said?: { label: string; target: string };
  onChallenge?: () => void;
  onContinue?: () => void;
  onSay?: () => void;
}) {
  const exampleWords = card && example ? example.target.trim().split(/\s+/) : [];
  const patternAt = new Set(card && example ? (patternWords(card.pattern, example.target) ?? []) : []);
  const tiles = [
    onPatternPractice && { testID: 'scene-patterns', label: '型をえらぶ', name: '型をえらぶ', icon: 'tag' as const, onPress: onPatternPractice },
    onSay && { testID: 'say-entry', label: '質問に答える', name: '質問に答える', icon: 'bubble' as const, onPress: onSay },
    onContinue && { testID: 'continue-entry', label: '続きを言う', name: '続きを言う', icon: 'play' as const, onPress: onContinue },
    onChallenge && { testID: 'challenge-entry', label: '3秒で言える？', name: '3秒で言える？', icon: 'clock' as const, onPress: onChallenge },
  ].filter((t) => !!t);

  return (
    <ScrollView testID="dashboard" style={styles.list} contentContainerStyle={dash.content}>
      {hero ? <HomeHero message={hero} /> : null}
      {card ? (
        <View testID="today-card" style={dash.todayCard}>
          <View style={dash.todayHead}>
            <View style={dash.todayText}>
              <View testID="today-label" style={dash.todayLabel}>
                <Text accessibilityLabel="今日の練習" maxFontSizeMultiplier={MAX_FONT_SCALE} style={dash.todayLabelText}>
                  TODAY&apos;S PRACTICE
                </Text>
              </View>
              <Text testID="today-title" maxFontSizeMultiplier={MAX_FONT_SCALE} style={dash.todayTitle}>{`今日の${size}問`}</Text>
              {/* Spec 146: how long a press takes goes once today's amount is done. */}
              {practise && !done ? (
                <Text testID="today-minutes" maxFontSizeMultiplier={MAX_FONT_SCALE} style={dash.todayMinutes}>{`約${minutes}分で練習できます`}</Text>
              ) : null}
            </View>
            {done || practisedDays > 0 ? <View testID="today-rule" style={dash.todayRule} /> : null}
            {done || practisedDays > 0 ? (
              <View testID="today-side" style={dash.todaySide}>
                {/* Spec 167 (#698): 「できた！」 here was read as the meaning of the pattern under it, so a still mark at the top
                    right says today is done; VoiceOver reads it as 今日の分は終わり, the words of the end screen. Spec 169
                    (#709): the mark is drawn (the leaf of the icon with gold sparkles), no longer the 🎉 emoji. */}
                {done ? (
                  <View
                    testID="today-done-icon"
                    accessible
                    accessibilityRole="image"
                    accessibilityLabel="今日の分は終わり"
                    style={dash.todayDoneIcon}
                  >
                    <PraiseMark size={TODAY_DONE_MARK} />
                  </View>
                ) : null}
                {/* Spec 179: 今週○日 of R-31 (spec 147), not shown at 0, as beside この7日間. */}
                {practisedDays > 0 ? (
                  <View testID="today-week" accessible accessibilityLabel={`今週は${practisedDays}日続いています`} style={dash.todayWeek}>
                    <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={dash.todayWeekSoft}>今週は</Text>
                    <View style={dash.numberRow}>
                      <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={dash.todayWeekNumber}>{String(practisedDays)}</Text>
                      <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={dash.todayWeekUnit}>日</Text>
                    </View>
                    <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={dash.todayWeekSoft}>続いています</Text>
                  </View>
                ) : null}
              </View>
            ) : null}
          </View>
          <View testID="today-scene" style={dash.todayScene}>
            {/* The place of a photo of the scene in the owner's mock; drawn until there are photos (#730). */}
            {scene ? (
              <View
                testID="today-scene-picture"
                accessibilityElementsHidden
                importantForAccessibility="no-hide-descendants"
                style={dash.scenePicture}
              >
                <Icon name={scene.icon ?? 'bubble'} size={28} color={palette.accent} />
              </View>
            ) : null}
            <View style={dash.todayText}>
              {scene ? (
                <View testID="today-step" accessible accessibilityLabel={`${scene.name}、${scene.step}`} style={dash.stepPills}>
                  <View style={dash.scenePill}>
                    <Text testID="today-step-scene" maxFontSizeMultiplier={MAX_FONT_SCALE} style={dash.stepPillText}>{scene.name}</Text>
                  </View>
                  <View style={dash.stepPill}>
                    <Text testID="today-step-name" maxFontSizeMultiplier={MAX_FONT_SCALE} style={dash.stepPillText}>{scene.step}</Text>
                  </View>
                </View>
              ) : null}
              {/* Spec 139 (#508): the first words are large; uncapped, a word was cut in the middle at the largest text size. */}
              <Text testID="today-first" maxFontSizeMultiplier={MAX_FONT_SCALE} style={dash.todayFirst}>
                {card.first}
              </Text>
              <Text testID="today-gloss" style={dash.todayGloss}>
                {card.gloss}
              </Text>
            </View>
          </View>
          {example ? (
            <View testID="today-example" style={dash.example}>
              <View style={dash.todayText}>
                <Text style={dash.exampleLead}>たとえば</Text>
                <Text testID="today-example-target" style={dash.exampleTarget}>
                  {exampleWords.map((w, i) => (
                    <Text key={i} testID={patternAt.has(i) ? 'today-example-pattern' : undefined} style={patternAt.has(i) ? dash.examplePattern : dash.exampleTarget}>
                      {i > 0 ? ` ${w}` : w}
                    </Text>
                  ))}
                </Text>
                <Text testID="today-example-native" style={dash.exampleNative}>
                  {example.native}
                </Text>
              </View>
              <Pressable
                testID="today-example-listen"
                accessibilityRole="button"
                accessibilityLabel="例文を聞く"
                onPress={() => speak(example.target, 'en')}
                style={dash.listen}
              >
                <Icon name="speaker" size={20} color={palette.text} />
              </Pressable>
            </View>
          ) : null}
          {practise}
        </View>
      ) : null}
      {said ? (
        <View testID="last-said" style={dash.saidRow}>
          <View style={dash.saidText}>
            <Text testID="last-said-label" style={dash.saidLabel}>
              {said.label}
            </Text>
            <Text testID="last-said-target" numberOfLines={1} ellipsizeMode="tail" style={dash.saidTarget}>
              {said.target}
            </Text>
          </View>
        </View>
      ) : null}
      {scenes ? <HomeScenes scenes={scenes} onChoose={onScene} /> : null}
      {tiles.length > 0 ? (
        <View testID="home-tiles" style={dash.tiles}>
          {tiles.map((t) => (
            <Tile key={t.testID} {...t} />
          ))}
        </View>
      ) : null}
      {/* Spec 139 (#508): a figure and its label share half the width; uncapped, they broke into lines of two characters. */}
      <View testID="dash-week" style={[dash.panel, dash.week]}>
        {/* Spec 147 (#608): 今週○日 is quiet, beside the title: soft, small, and not shown at 0 (no streak that breaks). */}
        <View testID="week-head" style={dash.weekHead}>
          <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={dash.weekTitle}>この7日間</Text>
          {practisedDays > 0 ? (
            <Text testID="week-days" maxFontSizeMultiplier={MAX_FONT_SCALE} style={dash.weekDays}>{`今週${practisedDays}日`}</Text>
          ) : null}
        </View>
        {/* Spec 147 (#608): one bar a day, the oldest left and today right, as high as the day's study time. They only
            show what grows: VoiceOver skips them and reads the figures under them. */}
        <View testID="week-bars" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={dash.weekBars}>
          {weekDays.map((d, i) => (
            <View key={i} style={dash.weekBarPlace}>
              <View testID={`week-bar-${i}`} style={[dash.weekBar, weekBarLook(d, weekDays)]} />
            </View>
          ))}
        </View>
        <View style={dash.weekRow}>
          <View testID="week-time" accessible accessibilityLabel={`この7日間、勉強時間 ${studyTimeText(week)}`} style={dash.weekItem}>
            <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={dash.weekLabel}>勉強時間</Text>
            <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={dash.weekNumber}>{studyTimeText(week)}</Text>
          </View>
          <View testID="week-phrases" accessible accessibilityLabel={`この7日間、口に出したフレーズ ${week.phrases}フレーズ`} style={dash.weekItem}>
            {/* Spec 144 (#602): two words in a row that wraps, as the label of 毎日の通知 (spec 142, #590): when the half is
                too narrow, フレーズ moves to the next line whole and never leaves ズ alone. */}
            <View testID="week-phrases-label" style={dash.weekWords}>
              <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={dash.weekLabel}>口に出した</Text>
              <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={dash.weekLabel}>フレーズ</Text>
            </View>
            <View style={dash.numberRow}>
              <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={dash.weekNumber}>{String(week.phrases)}</Text>
              <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={dash.weekUnit}>フレーズ</Text>
            </View>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}


// Spec 147 (#608): the bars of この7日間 are at most WEEK_BAR_MAX high; the day with the most study time is the full height.
const WEEK_BAR_MAX = 28;
const WEEK_BAR_LOW = 4;
const WEEK_BAR_NONE = 2;

// A day with study time is as high as its share of the most, and at least WEEK_BAR_LOW; a day with tries but no time
// (saved before R-31) is WEEK_BAR_LOW; a day with no try is a thin line of the colour of what is off.
function weekBarLook(day: Study, days: Study[]) {
  const most = Math.max(...days.map((d) => d.ms));
  if (day.tries === 0) return { height: WEEK_BAR_NONE, backgroundColor: palette.leafOff };
  const height = day.ms > 0 && most > 0 ? Math.max(WEEK_BAR_LOW, Math.round((WEEK_BAR_MAX * day.ms) / most)) : WEEK_BAR_LOW;
  return { height, backgroundColor: palette.leafTurned };
}

// One row of the study panel of the calendar: a period, its time and its phrases.
function StudyRow({ id, name, study }: { id: string; name: string; study: Study }) {
  return (
    <View testID={id} style={dash.studyRow}>
      <Text style={dash.studyName}>{name}</Text>
      <Text style={dash.studyFigures}>{`${studyTimeText(study)}・${study.phrases}フレーズ`}</Text>
    </View>
  );
}

// The calendar (spec 085): what looks back, for reading only. Today's tries, the streak and the month.
function Calendar({
  figures,
  attempts,
  phrases,
  now,
}: {
  figures: Figures;
  attempts: Attempt[];
  phrases: Phrase[];
  now: Date;
}) {
  const { today, streak } = figures;
  // Null follows `now`: this month with today chosen. A press on a month or a day pins it (spec 086).
  const [pick, setPick] = useState<{ month: number; date: string | null } | null>(null);
  const thisMonth = monthIndex(now);
  const index = pick?.month ?? thisMonth;
  const month = monthOf({ attempts, index, now });
  const first = firstMonthOf(attempts, now);
  const chosen = pick === null ? dateKey(now) : pick.date;
  const go = (to: number) => setPick(to === thisMonth ? null : { month: to, date: null });
  const canBack = index > first;
  const canOn = index < thisMonth;
  const day = chosen === null ? null : dayOf({ attempts, phrases, date: chosen });
  const dayName = chosen === null ? '' : `${Number(chosen.slice(5, 7))}月${Number(chosen.slice(8, 10))}日`;
  // R-31: the study of the chosen day, of the month shown and of its year.
  const studies = [
    ...(chosen === null ? [] : [{ id: 'study-day', name: dayName, study: studyOfDay(attempts, chosen) }]),
    { id: 'study-month', name: `${month.month}月`, study: studyOfMonth(attempts, index) },
    { id: 'study-year', name: `${month.year}年`, study: studyOfYear(attempts, month.year) },
  ];
  return (
    <ScrollView testID="calendar" style={styles.list} contentContainerStyle={dash.content}>
      <View style={dash.pair}>
        <View testID="dash-today" accessible accessibilityLabel={`今日 ${today.tries}回練習`} style={[dash.panel, dash.half]}>
          <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={dash.small}>今日</Text>
          <View style={dash.numberRow}>
            <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={dash.count}>{String(today.tries)}</Text>
            <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={dash.unit}>回練習</Text>
          </View>
        </View>
        <View testID="dash-streak" accessible accessibilityLabel={`続けて ${streak.current}日`} style={[dash.panel, dash.half]}>
          <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={dash.small}>続けて</Text>
          <View style={dash.numberRow}>
            <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={dash.count}>{String(streak.current)}</Text>
            <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={dash.unit}>日</Text>
          </View>
        </View>
      </View>

      <View testID="dash-month" style={[dash.panel, dash.monthPanel]}>
        <View style={dash.monthHead}>
          <Pressable
            testID="month-back"
            accessibilityRole="button"
            accessibilityLabel="前の月"
            accessibilityState={{ disabled: !canBack }}
            disabled={!canBack}
            onPress={() => go(index - 1)}
            style={dash.monthStep}
          >
            <Icon name="back" size={22} color={canBack ? palette.text : palette.leafOff} />
          </Pressable>
          <Text testID="month-title" accessibilityRole="header" maxFontSizeMultiplier={MAX_FONT_SCALE} style={dash.monthTitle}>
            {`${month.year}年${month.month}月`}
          </Text>
          <Pressable
            testID="month-on"
            accessibilityRole="button"
            accessibilityLabel="次の月"
            accessibilityState={{ disabled: !canOn }}
            disabled={!canOn}
            onPress={() => go(index + 1)}
            style={dash.monthStep}
          >
            <Icon name="chevron" size={22} color={canOn ? palette.text : palette.leafOff} />
          </Pressable>
        </View>
        <View style={dash.gridRow}>
          {WEEKDAYS.map((w) => (
            <Text key={w} maxFontSizeMultiplier={MAX_FONT_SCALE} style={dash.weekday}>
              {w}
            </Text>
          ))}
        </View>
        <View style={dash.grid}>
          {month.weeks.map((week, row) => (
            <View key={row} style={dash.gridRow}>
              {week.map((d, col) => {
                if (d === null) return <View key={col} testID="month-blank" style={dash.cell} />;
                if (d.future) {
                  return (
                    <View key={d.date} testID="dash-day" style={[dash.cell, dash.cellMiddle, { backgroundColor: 'transparent', borderWidth: 0 }]}>
                      <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={dash.futureNumber}>{String(d.number)}</Text>
                    </View>
                  );
                }
                const isChosen = d.date === chosen;
                return (
                  <Pressable
                    key={d.date}
                    testID="dash-day"
                    accessibilityRole="button"
                    accessibilityLabel={`${month.month}月${d.number}日 ${d.tries}回`}
                    accessibilityState={{ selected: isChosen }}
                    onPress={() => setPick({ month: index, date: d.date })}
                    style={[
                      dash.cell,
                      dash.cellMiddle,
                      dash.dayCell,
                      { backgroundColor: dayFill(d.tries), borderColor: d.tries > 0 ? palette.line : palette.leafOff },
                      d.today ? { borderWidth: 3, borderColor: palette.accent } : null,
                    ]}
                  >
                    {isChosen ? (
                      <View testID="day-chosen" style={dash.badge}>
                        <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={[dash.dayNumber, { color: palette.card }]}>{String(d.number)}</Text>
                      </View>
                    ) : (
                      <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={dash.dayNumber}>{String(d.number)}</Text>
                    )}
                  </Pressable>
                );
              })}
            </View>
          ))}
        </View>
        <View testID="month-key" style={dash.key}>
          {[
            { label: '0回', fill: palette.card, border: palette.leafOff, width: 1.5 },
            { label: '1〜4回', fill: palette.leafPale, border: palette.line, width: 1.5 },
            { label: '5〜9回', fill: palette.leafTurning, border: palette.line, width: 1.5 },
            { label: '10回〜', fill: palette.leafTurned, border: palette.line, width: 1.5 },
            { label: '今日', fill: palette.card, border: palette.accent, width: 2.5 },
          ].map((k) => (
            <View key={k.label} style={dash.keyItem}>
              <View testID="month-key-swatch" style={[dash.swatch, { backgroundColor: k.fill, borderColor: k.border, borderWidth: k.width }]} />
              <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={dash.keyLabel}>{k.label}</Text>
            </View>
          ))}
        </View>
      </View>

      <View testID="dash-study" style={[dash.panel, dash.study]}>
        <Text style={dash.dayTitle}>勉強時間と口に出したフレーズ</Text>
        {studies.map((s) => (
          <StudyRow key={s.id} id={s.id} name={s.name} study={s.study} />
        ))}
      </View>

      {day ? (
        <View testID="day-list" style={[dash.panel, dash.daySaid]}>
          <Text testID="day-title" style={dash.dayTitle}>
            {dayName}
          </Text>
          {day.phrases.length > 0 ? (
            day.phrases.map((p) => (
              <View key={p.id} testID="day-phrase">
                <Text style={dash.dayTarget}>{p.target}</Text>
                <Text style={dash.dayNative}>{p.native}</Text>
              </View>
            ))
          ) : (
            <Text style={dash.small}>この日に練習したフレーズはありません</Text>
          )}
          <Text testID="day-total" style={dash.dayNative}>
            {`練習 ${day.tries}回・${day.phrases.length}フレーズ`}
          </Text>
        </View>
      ) : null}

    </ScrollView>
  );
}

// The footer (spec 085): three tabs, of the same level (spec 091).
function TabBar({ shown, onHome, onCalendar, onSets }: { shown: 'home' | 'calendar' | 'sets'; onHome: () => void; onCalendar: () => void; onSets: () => void }) {
  const items = [
    { id: 'tab-home', label: 'ホーム', icon: 'home' as const, on: shown === 'home', onPress: onHome },
    { id: 'tab-calendar', label: 'カレンダー', icon: 'calendar' as const, on: shown === 'calendar', onPress: onCalendar },
    { id: 'tab-sets', label: 'フレーズ集', icon: 'book' as const, on: shown === 'sets', onPress: onSets },
  ];
  return (
    <View testID="tabbar" accessibilityRole="tabbar" style={tabs.bar}>
      {items.map((t) => (
        <Pressable
          key={t.id}
          testID={t.id}
          accessibilityRole="tab"
          accessibilityLabel={t.label}
          accessibilityState={{ selected: t.on }}
          onPress={t.onPress}
          style={tabs.tab}
        >
          <View testID={`${t.id}-pill`} style={[tabs.pill, t.on ? tabs.pillOn : null]}>
            <Icon name={t.icon} size={22} color={t.on ? palette.text : palette.textSoft} />
          </View>
          <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={t.on ? tabs.labelOn : tabs.label}>{t.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const tabs = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    marginHorizontal: -24,
    backgroundColor: palette.card,
    borderTopWidth: 2,
    borderTopColor: palette.line,
    paddingTop: 4,
    paddingHorizontal: 12,
    paddingBottom: 18,
  },
  tab: { flex: 1, minHeight: 44, alignItems: 'center', gap: 2 },
  pill: { width: 56, height: 30, borderRadius: PILL, alignItems: 'center', justifyContent: 'center' },
  pillOn: { backgroundColor: palette.sticker1, ...TAPPABLE },
  label: { ...type.soft, fontSize: 12 },
  labelOn: { ...type.heavy, fontSize: 12 },
});

// What can be tapped has the border of TAPPABLE; what is only shown is flat, with no border (spec 093).
const CARD = { ...TAPPABLE, borderRadius: RADIUS };
const SMALL = { ...TAPPABLE, borderRadius: PILL };
// The small things are lower than 44; the slop keeps the place to press at 44 without taking room.
const CHIP_SLOP = { top: 3, bottom: 3 };
// The side padding of a screen (styles.container). Spec 144 (#602): the chips of the scenes scroll to the screen edges.
const SCREEN_SIDE = 24;

const dash = StyleSheet.create({
  content: { gap: 8 },
  panel: { backgroundColor: palette.flat, borderRadius: RADIUS, paddingVertical: 10, paddingHorizontal: 16 },
  count: { ...type.heavy, fontSize: 30 },
  sayText: { ...type.heavy, fontSize: 13, color: palette.text },
  pair: { flexDirection: 'row', gap: 12 },
  half: { flex: 1, paddingHorizontal: 14 },
  small: { ...type.soft, fontSize: 14 },
  numberRow: { flexDirection: 'row', alignItems: 'baseline', gap: 4 },
  unit: { ...type.heavy, fontSize: 16 },
  grid: { gap: 5 },
  gridRow: { flexDirection: 'row', gap: 5 },
  cell: { flex: 1, height: 44, borderRadius: RADIUS },
  cellMiddle: { alignItems: 'center', justifyContent: 'center' },
  dayCell: { borderWidth: 1.5 },
  dayNumber: { ...type.heavy, fontSize: 13 },
  futureNumber: { ...type.soft, fontSize: 13 },
  badge: { width: 26, height: 26, borderRadius: PILL, backgroundColor: palette.line, alignItems: 'center', justifyContent: 'center' },
  monthPanel: { gap: 8 },
  monthHead: { flexDirection: 'row', alignItems: 'center' },
  monthStep: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  monthTitle: { ...type.heavy, fontSize: 16, textAlign: 'center', flex: 1 },
  key: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 12 },
  keyItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  swatch: { width: 12, height: 12, borderRadius: 3 },
  keyLabel: { ...type.soft, fontSize: 11 },
  daySaid: { gap: 8 },
  dayTitle: { ...type.heavy, fontSize: 16 },
  dayTarget: { ...type.heavy, fontSize: 16 },
  dayNative: { ...type.soft, fontSize: 13 },
  weekday: { ...type.soft, fontSize: 11, flex: 1, textAlign: 'center' },
  // R-31: the place of the old leaves panel on home, with its padding.
  week: { paddingVertical: 8, paddingHorizontal: 12, gap: 4 },
  weekTitle: { ...type.heavy, fontSize: 15, lineHeight: 20 },
  weekHead: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', columnGap: 8 },
  weekDays: { ...type.soft, fontSize: 13, lineHeight: 20 },
  weekBars: { flexDirection: 'row', alignItems: 'flex-end', height: WEEK_BAR_MAX, gap: 6 },
  weekBarPlace: { flex: 1, height: WEEK_BAR_MAX, justifyContent: 'flex-end' },
  weekBar: { borderRadius: PILL },
  // R-33: one line of text, flat, at the top of home.
  weekRow: { flexDirection: 'row', gap: 12 },
  weekItem: { flex: 1 },
  weekLabel: { ...type.soft, fontSize: 13, lineHeight: 17 },
  weekWords: { flexDirection: 'row', flexWrap: 'wrap' },
  weekNumber: { ...type.heavy, fontSize: 22, lineHeight: 28 },
  weekUnit: { ...type.heavy, fontSize: 14 },
  study: { gap: 6 },
  studyRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 },
  studyName: { ...type.soft, fontSize: 14 },
  studyFigures: { ...type.heavy, fontSize: 16 },
  saidRow: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: palette.flat, borderRadius: RADIUS, paddingVertical: 6, paddingHorizontal: 14 },
  saidText: { flex: 1, flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  saidLabel: { ...type.soft, fontSize: 13, lineHeight: 17 },
  saidTarget: { ...type.heavy, fontSize: 20, lineHeight: 26, flexShrink: 1 },
  sceneRow: { gap: 4 },
  sceneHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sceneHeading: { ...type.heavy, fontSize: 15, lineHeight: 20 },
  // Spec 134: a hit slop never reaches past the view that holds it (a scroll view clips it), so the row is as high as the
  // slop and pulled back by as much: the chips stay where they were, and the slop above and below them can be pressed.
  // Spec 144 (#602): the row runs past the side padding of the screen to its edges, and its content is padded by as much,
  // so the chips start where they were and a chip that does not fit is cut at the screen edge.
  sceneScroll: { marginVertical: -CHIP_SLOP.top, marginHorizontal: -SCREEN_SIDE },
  sceneChips: { gap: 8, paddingVertical: CHIP_SLOP.top, paddingHorizontal: SCREEN_SIDE },
  sceneChip: { ...SMALL, minHeight: 38, flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 14 },
  sceneName: { ...type.heavy, fontSize: 15 },
  sceneCount: { ...type.soft, fontSize: 13 },
  // Spec 163 (#604): a pattern is pressed to start from it, so it is a card with the border of what is tapped and a ＞.
  patternRow: { ...CARD, backgroundColor: palette.card, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, paddingHorizontal: 16 },
  patternText: { flex: 1 },
  patternName: { ...type.heavy, fontSize: 18, color: palette.pattern },
  patternGloss: { ...type.soft, fontSize: 14 },
  // Spec 130: the card of 今日のひとこと目 is shown, not tapped (spec 093): white, with no line; what is tapped is inside it.
  // Spec 136 (#561): padding 16 and gap 10 (were 20 and 12), so home fits on one screen of an iPhone 6.1".
  todayCard: { backgroundColor: palette.card, borderRadius: RADIUS, padding: 16, gap: 10 },
  // Spec 179: the head of the card, the size of the press on the left and 今週 at the right, apart by a thin line.
  todayHead: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  todayText: { flex: 1, gap: 2 },
  todayLabel: { alignSelf: 'flex-start', backgroundColor: palette.leafPale, borderRadius: PILL, paddingVertical: 2, paddingHorizontal: 10 },
  todayLabelText: { ...type.heavy, fontSize: 11, lineHeight: 16, letterSpacing: 0.5 },
  todayTitle: { ...type.heavy, fontSize: 26, lineHeight: 34 },
  todayMinutes: { ...type.soft, fontSize: 14 },
  // A line of 1 point, not a border: what is only shown has no border (spec 093).
  todayRule: { width: 1, alignSelf: 'stretch', backgroundColor: palette.leafOff },
  todaySide: { alignItems: 'center', gap: 4 },
  todayWeek: { alignItems: 'center' },
  todayWeekSoft: { ...type.soft, fontSize: 12, lineHeight: 16 },
  todayWeekNumber: { ...type.heavy, fontSize: 26, lineHeight: 32 },
  todayWeekUnit: { ...type.heavy, fontSize: 14 },
  // Spec 167: the mark at the top right of the card once today's amount is done (it replaced 「できた！」 of spec 146).
  // Spec 169: a drawing of the line height the 🎉 had (34); it does not follow the text size.
  todayDoneIcon: { width: TODAY_DONE_MARK, height: TODAY_DONE_MARK },
  // Spec 179: the scene and today's step, beside the place of a photo of the scene (a drawn icon for now).
  todayScene: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  scenePicture: { width: 56, height: 56, borderRadius: RADIUS, backgroundColor: palette.flat, alignItems: 'center', justifyContent: 'center' },
  stepPills: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 2 },
  scenePill: { backgroundColor: palette.leafPale, borderRadius: PILL, paddingVertical: 2, paddingHorizontal: 10 },
  stepPill: { backgroundColor: palette.flat, borderRadius: PILL, paddingVertical: 2, paddingHorizontal: 10 },
  stepPillText: { ...type.heavy, fontSize: 13, lineHeight: 18 },
  todayFirst: { ...type.heavy, fontSize: 28, lineHeight: 34, color: palette.pattern },
  todayGloss: { ...type.soft, fontSize: 16 },
  example: { backgroundColor: palette.ground, borderRadius: RADIUS, paddingVertical: 12, paddingLeft: 16, paddingRight: 12, flexDirection: 'row', alignItems: 'center', gap: 10 },
  exampleLead: { ...type.soft, fontSize: 14 },
  exampleTarget: { ...type.body, fontSize: 18 },
  examplePattern: { ...type.heavy, fontSize: 18, color: palette.pattern },
  exampleNative: { ...type.soft, fontSize: 14 },
  listen: { width: 44, height: 44, borderRadius: PILL, backgroundColor: palette.card, alignItems: 'center', justifyContent: 'center', ...TAPPABLE },
  tiles: { flexDirection: 'row', gap: 8 },
  // Spec 136: 76 high (was 84, #561), and the disc at the top of every tile, with the name under it (#562): the four
  // discs stay in one line whatever the height of a name.
  tile: { ...CARD, flex: 1, minHeight: 76, backgroundColor: palette.card, paddingVertical: 8, paddingHorizontal: 4, alignItems: 'center', justifyContent: 'flex-start', gap: 6 },
  tileDot: { width: 36, height: 36, borderRadius: PILL, alignItems: 'center', justifyContent: 'center', backgroundColor: palette.ground },
  tileName: { ...type.soft, fontSize: 13, lineHeight: 16, textAlign: 'center' },
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: palette.ground,
    paddingTop: 80,
    paddingHorizontal: SCREEN_SIDE,
    gap: 16,
  },
  // Home, the calendar, practice and the 3-second challenge share one root; the mock's screens have a gap of 8 (spec 089).
  screen: { gap: 8 },
  setsList: { flex: 1 },
  setsListContent: { gap: 16 },
  content: { gap: 12 },
  brand: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  gear: { position: 'absolute', right: 0, top: 0, width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  appName: { ...type.heavy, fontSize: 24 },
  top: { flexDirection: 'row', alignItems: 'center' },
  side: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  topTitle: { ...type.heavy, fontSize: 20, flex: 1, textAlign: 'center' },
  input: {
    ...fonts.body,
    color: palette.text,
    fontSize: 18,
    borderWidth: 2,
    borderColor: palette.line,
    borderRadius: RADIUS,
    padding: 12,
    backgroundColor: palette.card,
  },
  pasteInput: { height: 140, textAlignVertical: 'top' },
  pasteApart: { marginTop: 60 },
  footer: { gap: 12, paddingBottom: 24 },
  list: { flex: 1 },
  bottom: { flexDirection: 'row', justifyContent: 'center', minHeight: 56 },
  bottomEmpty: { minHeight: 0 },
  // 「もうあります」 sits on its own line above the button, so the button keeps its width (R-34).
  shareMessage: { textAlign: 'center', marginBottom: 8 },
  practiseButton: { flex: 1 },
  calendarTop: { height: 44, alignItems: 'center', justifyContent: 'center' },
  calendarTitle: { ...type.heavy, fontSize: 22, textAlign: 'center' },
  card: { backgroundColor: palette.card, borderRadius: RADIUS, paddingVertical: 14, paddingHorizontal: 18, minHeight: 72 },
  phraseCard: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  itemText: { flex: 1, gap: 2 },
  native: { ...fonts.body, color: palette.text, fontSize: 18 },
  target: { ...fonts.body, color: palette.textSoft, fontSize: 14 },
});
