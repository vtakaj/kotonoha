import * as fs from 'fs';
import * as path from 'path';
import { act, fireEvent, render, screen, within } from '@testing-library/react-native';
import { Alert, BackHandler, Keyboard, Linking, Platform, processColor, ScrollView, Share } from 'react-native';
import App from './App';
import { PRIVACY_URL, SUPPORT_URL } from './About';
import { reflow } from './licenseText';
import licenses from './licenses.json';
import { versionLabel } from './appVersion';
import { expectButton, expectEveryTextThemed, expectOneFlatLook, expectText, placeIn, propsUnder, rootBackground, styleOf, type TreeNode } from './lookHelpers.testutil';
import { CHUNK_EXTENSIONS } from './phraseSets/chunkExtensions';
import { CHUNK_SET } from './phraseSets/chunkSet';
import { CHUNK_SWAPS } from './phraseSets/chunkSwaps';
import { SWAP_CARDS, swapCardsOf } from './swapCards';
import { fonts, palette, PILL, RADIUS, stickerAt } from './theme';
import { PRACTICE_SIZE } from './practiceSelection';
import { MAX_FONT_SCALE, type } from './textStyles';
import * as speech from './speech';
import * as haptics from './haptics';

// A stand-in that shows which style the app asks for.
jest.mock('expo-status-bar', () => {
  const { View } = require('react-native');
  return { StatusBar: (props: { style?: string }) => <View testID="status-bar" barStyle={props.style} /> };
});

// Each App gets its own empty in-memory database; the real one needs the native module.
jest.mock('./storage/openDatabase', () => ({
  openDatabase: () => require('./storage/testDatabase').createTestDatabase(),
}));

// A test that needs a state with no scene chip sets this; every chunk is in a scene, so a seed cannot give it (#362).
let mockNoScenes = false;
jest.mock('./scenes', () => {
  const actual = jest.requireActual('./scenes');
  // defineProperty, so that the getter itself is kept and not the value it gives when the module is made.
  return Object.defineProperty({ ...actual }, 'SCENES', { enumerable: true, get: () => (mockNoScenes ? [] : actual.SCENES) });
});

// The save goes to the real repository unless a test puts something in front of it.
let mockBeforeAdd: (() => Promise<void>) | null = null;
jest.mock('./storage/attemptRepository', () => {
  const actual = jest.requireActual('./storage/attemptRepository');
  return {
    attemptRepository: (db: unknown) => {
      const repo = actual.attemptRepository(db);
      return {
        ...repo,
        add: async (...args: unknown[]) => {
          if (mockBeforeAdd) await mockBeforeAdd();
          return repo.add(...args);
        },
      };
    },
  };
});

// The settings go to the real repository unless a test puts something in front of the read or the save.
let mockBeforeReadDelay: (() => Promise<void>) | null = null;
let mockBeforeSetDelay: ((ms: number) => Promise<void>) | null = null;
let mockSetDelayCalls: number[] = [];
let mockBeforeReadFirstWords: (() => Promise<void>) | null = null;
let mockBeforeSetFirstWords: ((on: boolean) => Promise<void>) | null = null;
// Spec 153: every App of these tests starts on an empty database, which is a new install; the first-run notes stay off
// (as an update) unless a test turns this on and the real decision is read.
let mockOnboarding = false;
jest.mock('./storage/settingsRepository', () => {
  const actual = jest.requireActual('./storage/settingsRepository');
  return {
    ...actual,
    settingsRepository: (db: unknown) => {
      const repo = actual.settingsRepository(db);
      return {
        ...repo,
        onboarding: async () => (mockOnboarding ? repo.onboarding() : false),
        firstWordsOnly: async () => {
          if (mockBeforeReadFirstWords) await mockBeforeReadFirstWords();
          return repo.firstWordsOnly();
        },
        setFirstWordsOnly: async (on: boolean) => {
          if (mockBeforeSetFirstWords) await mockBeforeSetFirstWords(on);
          return repo.setFirstWordsOnly(on);
        },
        answerDelayMs: async () => {
          if (mockBeforeReadDelay) await mockBeforeReadDelay();
          return repo.answerDelayMs();
        },
        setAnswerDelayMs: async (ms: number) => {
          mockSetDelayCalls.push(ms);
          if (mockBeforeSetDelay) await mockBeforeSetDelay(ms);
          return repo.setAnswerDelayMs(ms);
        },
      };
    },
  };
});

// The batch save goes to the real repository unless a test puts something in front of it; the calls are counted.
let mockBeforeAddMany: (() => Promise<void>) | null = null;
let mockAddManyCalls = 0;
// The correction and the removal are counted the same way; the ids of added phrases are kept for the assertions.
let mockBeforeUpdate: (() => Promise<void>) | null = null;
let mockBeforeRemove: (() => Promise<void>) | null = null;
let mockUpdateCalls: unknown[][] = [];
let mockRemoveCalls: unknown[][] = [];
let mockAddedIds: string[] = [];
// A test of a failed add from the share menu puts a throw here.
let mockBeforePhraseAdd: (() => Promise<void>) | null = null;
jest.mock('./storage/phraseRepository', () => {
  const actual = jest.requireActual('./storage/phraseRepository');
  return {
    phraseRepository: (db: unknown) => {
      const repo = actual.phraseRepository(db);
      return {
        ...repo,
        add: async (...args: unknown[]) => {
          if (mockBeforePhraseAdd) await mockBeforePhraseAdd();
          const phrase = await repo.add(...args);
          mockAddedIds.push(phrase.id);
          return phrase;
        },
        addMany: async (...args: unknown[]) => {
          mockAddManyCalls++;
          if (mockBeforeAddMany) await mockBeforeAddMany();
          return repo.addMany(...args);
        },
        update: async (...args: unknown[]) => {
          mockUpdateCalls.push(args);
          if (mockBeforeUpdate) await mockBeforeUpdate();
          return repo.update(...args);
        },
        remove: async (...args: unknown[]) => {
          mockRemoveCalls.push(args);
          if (mockBeforeRemove) await mockBeforeRemove();
          return repo.remove(...args);
        },
      };
    },
  };
});

// The notifications of the device, kept here: the permission, the answer to asking for it, what is scheduled, and
// the last tapped notification, which the hook gives and a test sets with mockTap.
const mockNotices = {
  granted: false,
  answer: true,
  asked: 0,
  scheduled: [] as { content: { title: string; body: string; data: { chunkId: string } }; trigger: { date: Date } }[],
  response: null as unknown,
  listeners: new Set<() => void>(),
};
jest.mock('expo-notifications', () => {
  const { useSyncExternalStore } = require('react');
  return {
    AndroidImportance: { DEFAULT: 3 },
    SchedulableTriggerInputTypes: { DATE: 'date' },
    DEFAULT_ACTION_IDENTIFIER: 'expo.modules.notifications.actions.DEFAULT',
    setNotificationChannelAsync: async () => null,
    getPermissionsAsync: async () => ({ granted: mockNotices.granted }),
    requestPermissionsAsync: async () => {
      mockNotices.asked++;
      mockNotices.granted = mockNotices.answer;
      return { granted: mockNotices.answer };
    },
    cancelAllScheduledNotificationsAsync: async () => {
      mockNotices.scheduled = [];
    },
    scheduleNotificationAsync: async (request: (typeof mockNotices.scheduled)[number]) => {
      mockNotices.scheduled.push(request);
      return String(mockNotices.scheduled.length);
    },
    useLastNotificationResponse: () =>
      useSyncExternalStore(
        (l: () => void) => {
          mockNotices.listeners.add(l);
          return () => mockNotices.listeners.delete(l);
        },
        () => mockNotices.response,
      ),
    clearLastNotificationResponse: () => {
      mockNotices.response = null;
      mockNotices.listeners.forEach((l) => l());
    },
  };
});
const mockTap = (chunkId: string) => {
  mockNotices.response = {
    actionIdentifier: 'expo.modules.notifications.actions.DEFAULT',
    notification: { request: { content: { data: { chunkId } } } },
  };
  mockNotices.listeners.forEach((l) => l());
};

// The share menu of the device (R-34): the text of the latest share, which the hook gives and a test sets with
// mockShare. resetShareIntent empties it, as the library does once the app has taken the text.
const mockShares = {
  intent: { text: null as string | null, webUrl: null as string | null, files: null, type: null as string | null },
  resets: 0,
  listeners: new Set<() => void>(),
};
jest.mock('expo-share-intent', () => {
  const { useSyncExternalStore } = require('react');
  return {
    useShareIntent: () => ({
      isReady: true,
      hasShareIntent: !!mockShares.intent.text,
      shareIntent: useSyncExternalStore(
        (l: () => void) => {
          mockShares.listeners.add(l);
          return () => mockShares.listeners.delete(l);
        },
        () => mockShares.intent,
      ),
      resetShareIntent: () => {
        mockShares.resets++;
        mockShares.intent = { text: null, webUrl: null, files: null, type: null };
        mockShares.listeners.forEach((l) => l());
      },
      error: null,
    }),
  };
});
const mockShare = (text: string | null, webUrl: string | null = null) =>
  act(async () => {
    mockShares.intent = { text, webUrl, files: null, type: webUrl && !text ? 'weburl' : 'text' };
    mockShares.listeners.forEach((l) => l());
  });

afterEach(() => {
  mockShares.intent = { text: null, webUrl: null, files: null, type: null };
  mockShares.resets = 0;
  mockShares.listeners.clear();
});

afterEach(() => {
  mockNotices.granted = false;
  mockNotices.answer = true;
  mockNotices.asked = 0;
  mockNotices.scheduled = [];
  mockNotices.response = null;
  mockNotices.listeners.clear();
});

afterEach(() => {
  mockNoScenes = false;
  mockBeforeAddMany = null;
  mockAddManyCalls = 0;
  mockBeforeUpdate = null;
  mockBeforeRemove = null;
  mockUpdateCalls = [];
  mockRemoveCalls = [];
  mockAddedIds = [];
  mockBeforePhraseAdd = null;
  mockBeforeAdd = null;
  mockBeforeReadDelay = null;
  mockBeforeSetDelay = null;
  mockSetDelayCalls = [];
  mockBeforeReadFirstWords = null;
  mockBeforeSetFirstWords = null;
  mockOnboarding = false;
  jest.useRealTimers();
  fakeTimers = false;
});

// Turns on fake timers and moves the clock, so that what is saved next has its own time.
let fakeTimers = false;
function setClock(minute: number) {
  if (!fakeTimers) jest.useFakeTimers();
  fakeTimers = true;
  jest.setSystemTime(new Date(2026, 5, 1, 9, minute));
}

// Waits for a phrase on the practice screen, then lets its answer flow in with fake timers (7000 ms, then 240 ms a
// word, and 500 ms after the first words; 11500 ms covers every phrase of these tests: 7000 + 240 * 16 + 500 = 11340 ms
// for the longest).
async function reveal() {
  await screen.findByText('答えを見る');
  // Turning fake timers on here would leave the timers the practice already started real, so they must be on before.
  if (!fakeTimers) throw new Error('reveal() needs fake timers from before the practice starts');
  await act(async () => {
    jest.advanceTimersByTime(11500);
  });
}

// Fills the registration screen and presses 登録.
async function register(native: string, target: string) {
  await fireEvent.changeText(screen.getByTestId('native-input'), native);
  await fireEvent.changeText(screen.getByTestId('target-input'), target);
  await fireEvent.press(screen.getByText('登録'));
}

// From home: opens the contents of a set through the フレーズ集 tab, and waits for them.
async function openSet(id: string) {
  await fireEvent.press(screen.getByTestId('tab-sets'));
  await fireEvent.press(await screen.findByTestId(`set-open-${id}`));
  await screen.findByTestId('set-contents');
}

// The calendar tab of the footer, and the ホーム tab that brings home back.
async function openCalendar() {
  await fireEvent.press(screen.getByTestId('tab-calendar'));
  await screen.findByTestId('calendar');
}

// Spec 186 (#730): the tiles left home; a practice is opened by a button of a step (`step-pattern`, `step-swap`,
// `step-continue`, `step-say`, `step-challenge`) on the screen of a scene, 仕事 unless another is given. The press on the
// scene card also chooses it (spec 181); 仕事 is the scene chosen when none is saved and every pattern is on.
async function openStep(step: string, pathScene = 'work') {
  await fireEvent.press(await screen.findByTestId(`home-scene-${pathScene}`));
  await screen.findByTestId('scene-screen');
  await fireEvent.press(screen.getByTestId(step));
}

// Spec 143: 型をえらぶ opens its screen, with the scenes as a filter over the patterns. Spec 186: from 基本のひとこと of a
// scene, so すべて is the patterns of that scene and the chips its parts.
async function openPatterns(pathScene = 'work') {
  await openStep('step-pattern', pathScene);
  await screen.findByTestId('pattern-list');
}

// Spec 143: 練習する on the screen of 型をえらぶ starts the practice of the patterns of the chosen scene (すべて unless one
// is given). Spec 186: 型をえらぶ of the scene of #730 the chip is part of (雑談 and 旅行 are in 日常生活).
async function startPatternPractice(scene?: string) {
  await openPatterns(scene === 'chat' || scene === 'travel' ? 'daily' : 'work');
  if (scene) await fireEvent.press(screen.getByTestId(`scene-${scene}`));
  await fireEvent.press(screen.getByTestId('patterns-start'));
}

async function openHome() {
  await fireEvent.press(screen.getByTestId('tab-home'));
  await screen.findByTestId('dashboard');
}

const openMine = () => openSet('mine');

// Presses back until home shows; the phrase sets have no back arrow, so there the ホーム tab is pressed.
async function goHome() {
  for (let i = 0; i < 5 && !screen.queryByTestId('dashboard'); i++) {
    const back = screen.queryByTestId('back-button');
    await fireEvent.press(back ?? screen.getByTestId('tab-home'));
  }
  await screen.findByTestId('dashboard');
}

// From home: opens the registration screen from the contents of 自分のフレーズ, registers one phrase and closes it again,
// which ends on the contents. From the contents, it adds from there.
async function addPhrase(native: string, target: string) {
  if (screen.queryByTestId('dashboard')) await openMine();
  await fireEvent.press(screen.getByTestId('set-add-phrase'));
  await register(native, target);
  await screen.findByText('足しました');
  await fireEvent.press(screen.getByTestId('back-button'));
}

// Texts and testIDs of the whole tree, in tree order.
function treeOrder(): string[] {
  const out: string[] = [];
  const walk = (node: unknown) => {
    if (!node) return;
    if (typeof node === 'string') {
      out.push(node);
      return;
    }
    if (Array.isArray(node)) return node.forEach(walk);
    const n = node as { props?: { testID?: string }; children?: unknown[] | null };
    if (n.props?.testID) out.push(`#${n.props.testID}`);
    n.children?.forEach(walk);
  };
  walk(screen.toJSON());
  return out;
}

test('a new install shows the default set', async () => {
  // A database that has not been migrated, as on a first launch; prepareDatabase gets no option.
  const { DatabaseSync } = require('node:sqlite');
  const { prepareDatabase } = require('./storage/phraseSets');
  const { DEFAULT_SET } = require('./phraseSets/defaultSet');
  const { wrapDatabase } = require('./storage/testDatabase');
  const db = wrapDatabase(new DatabaseSync(':memory:'));
  await prepareDatabase(db);
  const spy = jest
    .spyOn(jest.requireMock('./storage/openDatabase'), 'openDatabase')
    .mockImplementationOnce(async () => db);
  try {
    await render(<App />);
    await screen.findByTestId('dashboard');
    await openSet('default');
    expect(await screen.findByText(DEFAULT_SET.phrases[0].native)).toBeTruthy();
    await goHome();
    expect(screen.getByText('練習を始める')).toBeTruthy();
    expect(screen.queryByText('最初の1枚から。')).toBeNull();
  } finally {
    spy.mockRestore();
  }
});

test('the top screen shows the app name and the tagline', async () => {
  await render(<App />);
  expect(screen.getByRole('header', { name: 'Hitokotome' })).toBeTruthy();
  expect(screen.queryByText('言えるまで、口に出す。')).toBeNull();
  expect(screen.queryByText('覚えたいフレーズを、そらで言えるまで。')).toBeNull();
});

test('the top screen has no form', async () => {
  await render(<App />);
  await screen.findByTestId('dashboard');
  expect(screen.queryByTestId('native-input')).toBeNull();
  expect(screen.queryByTestId('target-input')).toBeNull();
  expect(screen.queryByText('登録')).toBeNull();
  await addPhrase('おはよう', 'Good morning');
  await screen.findByText('Good morning');
  expect(screen.queryByTestId('native-input')).toBeNull();
  expect(screen.queryByTestId('target-input')).toBeNull();
  expect(screen.queryByText('登録')).toBeNull();
});

// The フレーズ集 tab of the footer: role tab, its label, and the book at 22.
function expectBookButton() {
  const tab = screen.getByTestId('tab-sets');
  expect(tab.props.accessibilityRole).toBe('tab');
  expect(tab.props.accessibilityLabel).toBe('フレーズ集');
  const icon = within(tab).getByTestId('icon-book', { includeHiddenElements: true });
  expect(icon.props.width).toBe(22);
  expect(icon.props.height).toBe(22);
}

test('フレーズを足す is always on the top screen', async () => {
  await render(<App />);
  await screen.findByTestId('dashboard');
  expectBookButton();
  await addPhrase('おはよう', 'Good morning');
  await screen.findByText('Good morning');
  await goHome();
  expectBookButton();
});

test('練習する in the middle, フレーズを足す as a + button', async () => {
  await render(<App />);
  await screen.findByTestId('dashboard');
  expect(screen.queryByText('練習を始める')).toBeNull();
  await addPhrase('おはよう', 'Good morning');
  await screen.findByText('Good morning');
  await goHome();
  expectButton('練習を始める', 'primary');
  const practise = screen.getByRole('button', { name: '練習を始める' });
  expect(styleOf(practise).flex).toBe(1);
  expect(styleOf(practise).width).toBeUndefined();
  expect(within(practise).getByTestId('icon-chevron', { includeHiddenElements: true })).toBeTruthy();
  expect(within(practise).queryByTestId('icon-play', { includeHiddenElements: true })).toBeNull();
  const row = screen.getByTestId('home-bottom');
  expect(styleOf(row).justifyContent).toBe('center');
  expect(within(row).getByRole('button', { name: '練習を始める' })).toBeTruthy();
  const order = orderUnder(row as unknown as Instance);
  expect(order.indexOf('練習を始める')).toBeGreaterThanOrEqual(0);
  expect(order.indexOf('#tab-sets')).toBe(-1);
  expectBookButton();
  await fireEvent.press(screen.getByTestId('tab-sets'));
  expect(screen.getByRole('header', { name: 'フレーズ集' })).toBeTruthy();
});

test('the + button with no phrase', async () => {
  await render(<App />);
  await screen.findByTestId('dashboard');
  expect(screen.queryByText('練習を始める')).toBeNull();
  expect(screen.getByTestId('tab-sets')).toBeTruthy();
  await fireEvent.press(screen.getByTestId('tab-sets'));
  expect(screen.getByRole('header', { name: 'フレーズ集' })).toBeTruthy();
});

test('the home screen has no tagline', async () => {
  await render(<App />);
  await screen.findByTestId('dashboard');
  await addPhrase('おはよう', 'Good morning');
  await screen.findByText('Good morning');
  expect(screen.queryByText('言えるまで、口に出す。')).toBeNull();
  expect(fs.readFileSync(path.join(__dirname, 'App.tsx'), 'utf8')).not.toContain('言えるまで');
});

test('the empty top screen', async () => {
  await render(<App />);
  await screen.findByTestId('dashboard');
  await openMine();
  expect(await screen.findByText('最初の1枚から。')).toBeTruthy();
  expect(screen.queryByText('まだフレーズがありません')).toBeNull();
  await addPhrase('おはよう', 'Good morning');
  await screen.findByText('Good morning');
  expect(screen.queryByText('最初の1枚から。')).toBeNull();
  expect(screen.queryByText('まだフレーズがありません')).toBeNull();
});

test('the registration screen', async () => {
  await render(<App />);
  await screen.findByTestId('dashboard');
  await openMine();
  await fireEvent.press(screen.getByTestId('set-add-phrase'));
  expect(screen.getByRole('header', { name: 'フレーズを足す' })).toBeTruthy();
  expect(screen.getByText('母国語')).toBeTruthy();
  expect(screen.getByText('学習中の言語')).toBeTruthy();
  expect(screen.getByTestId('native-input')).toBeTruthy();
  expect(screen.getByTestId('target-input')).toBeTruthy();
  expect(screen.getByText('登録')).toBeTruthy();
  expect(screen.queryByText('閉じる')).toBeNull();
  expect(screen.getByTestId('back-button')).toBeTruthy();
  const order = treeOrder();
  expect(order.indexOf('母国語')).toBeLessThan(order.indexOf('#native-input'));
  expect(order.indexOf('学習中の言語')).toBeLessThan(order.indexOf('#target-input'));
  expect(screen.queryByText('Hitokotome')).toBeNull();
  expect(screen.queryByText('言えるまで、口に出す。')).toBeNull();
  expect(screen.queryByTestId('tab-sets')).toBeNull();
  expect(screen.queryByText('練習を始める')).toBeNull();
  expect(screen.queryByText('最初の1枚から。')).toBeNull();
  expectButton('登録', 'primary');
});

test('a phrase is registered and the screen stays open', async () => {
  await render(<App />);
  await screen.findByTestId('dashboard');
  await openMine();
  await fireEvent.press(screen.getByTestId('set-add-phrase'));
  await register('おはよう', 'Good morning');
  expect(await screen.findByText('足しました')).toBeTruthy();
  expect(screen.getByTestId('native-input').props.value).toBe('');
  expect(screen.getByTestId('target-input').props.value).toBe('');
  expect(screen.getByRole('header', { name: 'フレーズを足す' })).toBeTruthy();
  await fireEvent.changeText(screen.getByTestId('native-input'), 'a');
  expect(screen.queryByText('足しました')).toBeNull();
  await fireEvent.changeText(screen.getByTestId('native-input'), '');
  await register('ありがとう', 'Thank you');
  await screen.findByText('足しました');
  await fireEvent.changeText(screen.getByTestId('target-input'), 'b');
  expect(screen.queryByText('足しました')).toBeNull();
  await fireEvent.changeText(screen.getByTestId('native-input'), '未登録の文');
  await fireEvent.changeText(screen.getByTestId('target-input'), 'not registered');
  await fireEvent.press(screen.getByTestId('back-button'));
  await screen.findByText('Thank you');
  expect(screen.getByText('ありがとう')).toBeTruthy();
  expect(screen.getByText('Good morning')).toBeTruthy();
  expect(screen.getByText('おはよう')).toBeTruthy();
  expect(screen.queryByText('未登録の文')).toBeNull();
  expect(screen.queryByText('not registered')).toBeNull();
});

test('the registration screen hides the list', async () => {
  await render(<App />);
  await screen.findByTestId('dashboard');
  await addPhrase('おはよう', 'Good morning');
  await screen.findByText('Good morning');
  expect(screen.getAllByTestId('phrase-native').length).toBeGreaterThan(0);
  await fireEvent.press(screen.getByTestId('set-add-phrase'));
  expect(screen.getByRole('header', { name: 'フレーズを足す' })).toBeTruthy();
  expect(screen.queryByTestId('phrase-native')).toBeNull();
});

test('several phrases in a row', async () => {
  await render(<App />);
  await screen.findByTestId('dashboard');
  await openMine();
  await fireEvent.press(screen.getByTestId('set-add-phrase'));
  await register('おはよう', 'Good morning');
  await screen.findByText('足しました');
  await fireEvent.changeText(screen.getByTestId('native-input'), 'ありがとう');
  await fireEvent.changeText(screen.getByTestId('target-input'), 'Thank you');
  await fireEvent.press(screen.getByText('登録'));
  await screen.findByText('足しました');
  await fireEvent.press(screen.getByTestId('back-button'));
  await screen.findByText('Thank you');
  expect(screen.getByText('Good morning')).toBeTruthy();
  const natives = screen.getAllByTestId('phrase-native').map((n) => n.props.children);
  expect(natives).toEqual(['ありがとう', 'おはよう']);
  // R-30: a card has no leaf.
  expect(screen.queryAllByTestId(/^leaf-/, { includeHiddenElements: true })).toHaveLength(0);
});

test('nothing is registered when a field is empty', async () => {
  await render(<App />);
  await screen.findByTestId('dashboard');
  await openMine();
  await fireEvent.press(screen.getByTestId('set-add-phrase'));
  await register('おはよう', '   ');
  expect(await screen.findByText('両方の欄を入力してください')).toBeTruthy();
  expect(screen.queryByText('足しました')).toBeNull();
  await register('', 'Good morning');
  expect(screen.getByText('両方の欄を入力してください')).toBeTruthy();
  expect(screen.queryByText('足しました')).toBeNull();
  await fireEvent.press(screen.getByTestId('back-button'));
  expect(screen.getByText('最初の1枚から。')).toBeTruthy();
  expect(screen.queryByTestId('phrase-native')).toBeNull();
  await goHome();
  expect(screen.queryByText('練習を始める')).toBeNull();
});

test('the registration screen starts clean', async () => {
  await render(<App />);
  await screen.findByTestId('dashboard');
  await openMine();
  await fireEvent.press(screen.getByTestId('set-add-phrase'));
  await register('', '');
  await screen.findByText('両方の欄を入力してください');
  await fireEvent.changeText(screen.getByTestId('native-input'), 'draft');
  await fireEvent.press(screen.getByTestId('back-button'));
  await goHome();
  expect(screen.getByText('Hitokotome')).toBeTruthy();
  await openMine();
  await fireEvent.press(screen.getByTestId('set-add-phrase'));
  expect(screen.getByTestId('native-input').props.value).toBe('');
  expect(screen.getByTestId('target-input').props.value).toBe('');
  expect(screen.queryByText('両方の欄を入力してください')).toBeNull();
  expect(screen.queryByText('足しました')).toBeNull();
  await register('おはよう', 'Good morning');
  await screen.findByText('足しました');
  await fireEvent.press(screen.getByTestId('back-button'));
  await fireEvent.press(screen.getByTestId('set-add-phrase'));
  expect(screen.queryByText('足しました')).toBeNull();
});

test('newer phrases appear at the top', async () => {
  await render(<App />);
  await screen.findByTestId('dashboard');
  await addPhrase('おはよう', 'Good morning');
  await screen.findByText('Good morning');
  await addPhrase('ありがとう', 'Thank you');
  await screen.findByText('Thank you');
  const natives = screen.getAllByTestId('phrase-native').map((n) => n.props.children);
  expect(natives).toEqual(['ありがとう', 'おはよう']);
});

test('a registered phrase is listed with both sentences and the fields are emptied', async () => {
  await render(<App />);
  await screen.findByTestId('dashboard');
  await openMine();
  await fireEvent.press(screen.getByTestId('set-add-phrase'));
  await register('  おはよう ', ' Good morning ');
  await screen.findByText('足しました');
  expect(screen.getByTestId('native-input').props.value).toBe('');
  expect(screen.getByTestId('target-input').props.value).toBe('');
  await fireEvent.press(screen.getByTestId('back-button'));
  expect(await screen.findByText('Good morning')).toBeTruthy();
  expect(screen.getByText('おはよう')).toBeTruthy();
  expect(screen.queryByText('最初の1枚から。')).toBeNull();
  await goHome();
  expect(screen.getByText('練習を始める')).toBeTruthy();
});

async function startPractice() {
  // Fake timers from the start, so the timers of the practice screen are the fake ones.
  jest.useFakeTimers();
  fakeTimers = true;
  await render(<App />);
  await screen.findByTestId('dashboard');
  await addPhrase('おはよう', 'Good morning');
  await screen.findByText('Good morning');
  await goHome();
  await fireEvent.press(screen.getByText('練習を始める'));
  await reveal();
}

test('the title is hidden during practice', async () => {
  await startPractice();
  expect(screen.queryByText('Hitokotome')).toBeNull();
  expect(screen.queryByText('言えるまで、口に出す。')).toBeNull();
  await fireEvent.press(screen.getByLabelText('やめる'));
  expect(await screen.findByText('練習を始める')).toBeTruthy();
  expect(screen.getByRole('header', { name: 'Hitokotome' })).toBeTruthy();
  expect(screen.queryByText('言えるまで、口に出す。')).toBeNull();
});

// R-30: the cards of a set show no leaf and no state; the count of 言えた is what follows a practice.
test('the list shows no leaf, and the count of 言えた after practice', async () => {
  setClock(0);
  await render(<App />);
  await screen.findByTestId('dashboard');
  await addPhrase('おはよう', 'Good morning');
  await screen.findByText('Good morning');
  setClock(1);
  await addPhrase('ありがとう', 'Thank you');
  await screen.findByText('Thank you');
  const noState = () => {
    expect(screen.queryAllByTestId(/^leaf-/, { includeHiddenElements: true })).toHaveLength(0);
    for (const label of ['言えた', 'もうちょい', 'まだ']) expect(screen.queryByLabelText(label)).toBeNull();
    for (const text of ['もうちょい', 'まだ']) expect(screen.queryByText(text)).toBeNull();
  };
  noState();
  expect(screen.queryByTestId('said-count')).toBeNull();
  // Oldest new phrase first: おはよう is said, so its card counts one 言えた and the other none.
  await goHome();
  await fireEvent.press(screen.getByText('練習を始める'));
  await reveal();
  await fireEvent.press(screen.getByText('言えた'));
  await reveal();
  await fireEvent.press(screen.getByLabelText('やめる'));
  await screen.findByText('練習を始める');
  await openMine();
  const count = await screen.findByTestId('said-count');
  expect(count.props.children).toBe('1回');
  expect(screen.getAllByTestId('said-count')).toHaveLength(1);
  const cards = screen.getAllByTestId('phrase-card');
  const morning = cards.find((c) => within(c).queryByText('おはよう'))!;
  expect(within(morning).getByTestId('said-count')).toBeTruthy();
  noState();
});

// Registers two phrases (おはよう first, then ありがとう) and starts practice, which begins with おはよう.
async function startPracticeOfTwo() {
  setClock(0);
  await render(<App />);
  await screen.findByTestId('dashboard');
  await addPhrase('おはよう', 'Good morning');
  await screen.findByText('Good morning');
  setClock(1);
  await addPhrase('ありがとう', 'Thank you');
  await screen.findByText('Thank you');
  await goHome();
  await fireEvent.press(screen.getByText('練習を始める'));
}

// R-30: the end screen has one list, 練習したフレーズ, and no 今日、言えた.
test('the end of practice lists every phrase once, with no 今日、言えた', async () => {
  await startPracticeOfTwo();
  // おはよう is said at once.
  await reveal();
  await fireEvent.press(screen.getByText('言えた'));
  // ありがとう is missed until it reaches the limit of 3 showings.
  for (let i = 0; i < 3; i++) {
    await reveal();
    await fireEvent.press(screen.getByText('言えなかった'));
  }
  expect(await screen.findByText('2フレーズ、口に出した！')).toBeTruthy();
  expect(screen.queryByText('今日、言えた')).toBeNull();
  expect(screen.queryByTestId('end-turned')).toBeNull();
  expect(screen.queryByText('おつかれさまでした')).toBeNull();
  expect(screen.queryByText('今日も口に出した。')).toBeNull();
  expect(screen.queryAllByTestId(/^leaf-/, { includeHiddenElements: true })).toHaveLength(0);
  const listed = within(screen.getByTestId('end-practised'));
  expect(listed.getByText('Good morning')).toBeTruthy();
  expect(listed.getByText('おはよう')).toBeTruthy();
  expect(listed.getByText('Thank you')).toBeTruthy();
  expect(listed.getByText('ありがとう')).toBeTruthy();
  expect(listed.getByTestId('end-mark-ok')).toBeTruthy();
  expect(listed.getByTestId('end-mark-ng')).toBeTruthy();
  expect(screen.getAllByText('Good morning')).toHaveLength(1);
  expect(screen.getAllByText('Thank you')).toHaveLength(1);
});

test('practice starts with ten phrases, the oldest new one first', async () => {
  setClock(0);
  await render(<App />);
  await screen.findByTestId('dashboard');
  for (let i = 0; i < 12; i++) {
    setClock(i);
    await addPhrase(`日本語${i}`, `English ${i}`);
  }
  await screen.findByText('English 11');
  await goHome();
  await fireEvent.press(screen.getByText('練習を始める'));
  // Spec 161 (#669): the top counts the ten sentences of the practice in place of 残り, the first one in front.
  expect(await screen.findByText(`1 / ${PRACTICE_SIZE}`)).toBeTruthy();
  expect(screen.getByText('日本語0')).toBeTruthy();
  // The words stand in the card from the start, hidden (spec 029).
  expect(screen.getAllByTestId('answer-word-hidden')).toHaveLength(2);
  expect(screen.queryByTestId('answer-word-shown')).toBeNull();
  await reveal();
  expect(screen.getByText('日本語0')).toBeTruthy();
  expect(screen.getByText('English 0')).toBeTruthy();
});

test('what was missed comes first next time', async () => {
  setClock(0);
  await render(<App />);
  await screen.findByTestId('dashboard');
  await addPhrase('おはよう', 'Good morning');
  await screen.findByText('Good morning');
  setClock(1);
  await addPhrase('ありがとう', 'Thank you');
  await screen.findByText('Thank you');
  setClock(2);
  await goHome();
  await fireEvent.press(screen.getByText('練習を始める'));
  // おはよう (oldest new) is said; ありがとう is missed until the limit of 3 showings.
  await reveal();
  expect(screen.getByText('おはよう')).toBeTruthy();
  await fireEvent.press(screen.getByText('言えた'));
  for (let i = 0; i < 3; i++) {
    await reveal();
    expect(screen.getByText('ありがとう')).toBeTruthy();
    await fireEvent.press(screen.getByText('言えなかった'));
  }
  await fireEvent.press(await screen.findByText('ホームに戻る'));
  await screen.findByText('もう少し練習する');
  setClock(3);
  await fireEvent.press(screen.getByText('もう少し練習する'));
  await reveal();
  expect(screen.getByText('ありがとう')).toBeTruthy();
  expect(screen.queryByText('おはよう')).toBeNull();
});

test('the end of practice with nothing said', async () => {
  await startPractice();
  await fireEvent.press(screen.getByText('言えなかった'));
  for (let i = 0; i < 2; i++) {
    await reveal();
    await fireEvent.press(screen.getByText('言えなかった'));
  }
  expect(await screen.findByText('1フレーズ、口に出した！')).toBeTruthy();
  expect(screen.queryByText('今日、言えた')).toBeNull();
  expect(screen.queryByTestId('end-turned')).toBeNull();
  expect(screen.queryByText('おつかれさまでした')).toBeNull();
  expect(within(screen.getByTestId('end-practised')).getByTestId('end-mark-ng')).toBeTruthy();
  expect(screen.queryAllByTestId(/^leaf-/, { includeHiddenElements: true })).toHaveLength(0);
});

test('a failed save adds no 言えた to the list', async () => {
  mockBeforeAdd = () => Promise.reject(new Error('disk full'));
  await startPractice();
  await fireEvent.press(screen.getByText('言えた'));
  await fireEvent.press(await screen.findByText('次へ'));
  expect(await screen.findByText('口に出した！')).toBeTruthy();
  expect(screen.queryByText('今日、言えた')).toBeNull();
  expect(screen.queryByText('Good morning')).toBeNull();
  await fireEvent.press(screen.getByText('ホームに戻る'));
  await openMine();
  expect(await screen.findByText('Good morning')).toBeTruthy();
  expect(screen.queryByTestId('said-count')).toBeNull();
});

test('the list shows the new count after practice', async () => {
  await startPractice();
  await fireEvent.press(screen.getByText('言えた'));
  expect(await screen.findByText('練習したフレーズ')).toBeTruthy();
  await fireEvent.press(screen.getByText('ホームに戻る'));
  expect(await screen.findByText('もう少し練習する')).toBeTruthy();
  await openMine();
  expect((await screen.findByTestId('said-count')).props.children).toBe('1回');
});

test('a phrase that could not be said has no count of 言えた', async () => {
  await startPractice();
  await fireEvent.press(screen.getByText('言えなかった'));
  // Once the save has finished, practice goes on at once (spec 133); the phrase comes back with its answer hidden.
  await reveal();
  await fireEvent.press(screen.getByLabelText('やめる'));
  await screen.findByText('もう少し練習する');
  await openMine();
  expect(await screen.findByText('Good morning')).toBeTruthy();
  expect(screen.queryByTestId('said-count')).toBeNull();
  expect(screen.queryByText('1フレーズ、口に出した！')).toBeNull();
});

test('no mark, no count', async () => {
  await startPractice();
  await fireEvent.press(screen.getByLabelText('やめる'));
  await screen.findByTestId('dashboard');
  await openMine();
  await screen.findByText('Good morning');
  expect(screen.queryByTestId('said-count')).toBeNull();
});

test('the list shows a result whose save finished after practice ended', async () => {
  let finishSave!: () => void;
  mockBeforeAdd = () =>
    new Promise<void>((resolve) => {
      finishSave = resolve;
    });
  await startPractice();
  await fireEvent.press(screen.getByText('言えた'));
  await fireEvent.press(screen.getByLabelText('やめる'));
  await screen.findByText('練習を始める');
  await openMine();
  expect(screen.queryByTestId('said-count')).toBeNull();
  await act(async () => {
    finishSave();
  });
  expect(await screen.findByTestId('said-count')).toBeTruthy();
});

// Pasting several phrases at once (spec 012).

// A double press must land before React re-renders; the handler is found the way fireEvent finds it.
type Fiber = { memoizedProps?: { onPress?: unknown }; return: Fiber | null };
function pressHandler(element: unknown): () => void {
  let fiber: Fiber | null = (element as { unstable_fiber: Fiber }).unstable_fiber;
  while (fiber && typeof fiber.memoizedProps?.onPress !== 'function') fiber = fiber.return;
  return fiber!.memoizedProps!.onPress as () => void;
}
const pressTwice = async (element: unknown) => {
  const press = pressHandler(element);
  await act(async () => {
    press();
    press();
  });
};

const THREE = [
  "聞き取れなかった / I didn't catch that.",
  'もう一度お願いします / Could you say that again?',
  '助かります / That helps.',
].join('\n');

async function openPaste() {
  if (screen.queryByTestId('dashboard')) await openMine();
  await fireEvent.press(screen.getByTestId('set-add-phrase'));
  await fireEvent.press(screen.getByText('まとめて足す'));
}

async function readText(text: string) {
  await fireEvent.changeText(screen.getByTestId('paste-input'), text);
  await fireEvent.press(screen.getByText('読み取る'));
}

// From a fresh app: opens the paste screen and reads the text, which shows the list of pairs.
async function previewOf(text: string) {
  await render(<App />);
  await screen.findByTestId('dashboard');
  await openPaste();
  await readText(text);
}

const nativesOnTop = () => screen.getAllByTestId('phrase-native').map((n) => n.props.children);

test('the registration screen offers pasting', async () => {
  await render(<App />);
  await screen.findByTestId('dashboard');
  await openMine();
  await fireEvent.press(screen.getByTestId('set-add-phrase'));
  expectButton('まとめて足す', 'secondary');
  const order = treeOrder();
  expect(order.indexOf('登録')).toBeGreaterThanOrEqual(0);
  expect(order.indexOf('登録')).toBeLessThan(order.indexOf('まとめて足す'));
  expect(order.indexOf('閉じる')).toBe(-1);
});

test('the paste screen', async () => {
  await render(<App />);
  await screen.findByTestId('dashboard');
  await openPaste();
  expect(screen.getByRole('header', { name: 'まとめて足す' })).toBeTruthy();
  expect(screen.getByText('日本語と英語を貼り付ける')).toBeTruthy();
  const input = screen.getByTestId('paste-input');
  expect(input.props.multiline).toBe(true);
  const style = styleOf(input);
  expect(Number(style.maxHeight ?? style.height)).toBeLessThanOrEqual(160);
  expectButton('読み取る', 'primary');
  expect(screen.queryByText('閉じる')).toBeNull();
  const order = treeOrder();
  expect(order.indexOf('日本語と英語を貼り付ける')).toBeLessThan(order.indexOf('#paste-input'));
  expect(order.indexOf('#paste-input')).toBeLessThan(order.indexOf('読み取る'));
  expect(screen.queryByTestId('native-input')).toBeNull();
  expect(screen.queryByTestId('target-input')).toBeNull();
  expect(screen.queryByText('Hitokotome')).toBeNull();
  expect(screen.queryByText('最初の1枚から。')).toBeNull();
  expect(screen.queryByTestId('phrase-native')).toBeNull();
});

test('the pairs are shown before saving', async () => {
  await render(<App />);
  await screen.findByTestId('dashboard');
  await addPhrase('了解です', 'Got it.');
  await screen.findByText('Got it.');
  await openPaste();
  await readText(['今日のフレーズ', THREE, '了解です / Got it.'].join('\n'));
  expect(screen.getByText('3組を読み取りました')).toBeTruthy();
  expect(screen.getByText('組にできなかったもの 1件')).toBeTruthy();
  expect(screen.getByText('重複していたもの 1組')).toBeTruthy();
  expect(screen.getAllByLabelText('外す')).toHaveLength(3);
  const order = treeOrder();
  const sentences = ['聞き取れなかった', "I didn't catch that.", 'もう一度お願いします', 'Could you say that again?', '助かります', 'That helps.'];
  const at = sentences.map((s) => order.indexOf(s));
  expect(at.every((i) => i >= 0)).toBe(true);
  expect([...at].sort((a, b) => a - b)).toEqual(at);
  expect(screen.getByText('3組を登録')).toBeTruthy();
  expect(screen.getByText('貼り直す')).toBeTruthy();
  expect(screen.queryByTestId('paste-input')).toBeNull();
  expect(screen.queryByText('読み取る')).toBeNull();
});

test('no count line without a count', async () => {
  await previewOf(THREE);
  expect(screen.getByText('3組を読み取りました')).toBeTruthy();
  expect(screen.queryByText(/組にできなかったもの/)).toBeNull();
  expect(screen.queryByText(/重複していたもの/)).toBeNull();
});

test('the register button is outside the scrolling list', async () => {
  const lines = Array.from({ length: 30 }, (_, i) => `日本語${i} / English ${i}`).join('\n');
  await previewOf(lines);
  expect(screen.getByText('30組を読み取りました')).toBeTruthy();
  type Node = { type: unknown; parent: Node | null };
  const insideScroll = (node: Node) => {
    for (let n = node.parent; n; n = n.parent) if (n.type === ScrollView || n.type === 'RCTScrollView') return true;
    return false;
  };
  expect(insideScroll(screen.getByText('日本語0') as never)).toBe(true);
  for (const name of ['30組を登録', '貼り直す']) {
    const button = screen.getByRole('button', { name });
    expect(insideScroll(button as never)).toBe(false);
    const style = styleOf(button);
    expect(Number(style.minHeight ?? style.height)).toBeGreaterThanOrEqual(56);
  }
});

test('a pair can be removed', async () => {
  await previewOf(THREE);
  await fireEvent.press(screen.getAllByLabelText('外す')[1]);
  expect(screen.getByText('2組を読み取りました')).toBeTruthy();
  expect(screen.getByText('2組を登録')).toBeTruthy();
  expect(screen.queryByText('もう一度お願いします')).toBeNull();
  expect(screen.getByText('聞き取れなかった')).toBeTruthy();
  expect(screen.getByText('助かります')).toBeTruthy();
  await fireEvent.press(screen.getAllByLabelText('外す')[0]);
  await fireEvent.press(screen.getAllByLabelText('外す')[0]);
  expect(screen.getByText('登録する組がありません')).toBeTruthy();
  expect(screen.queryByText(/組を登録/)).toBeNull();
});

test('the pairs are registered in pasted order', async () => {
  await render(<App />);
  await screen.findByTestId('dashboard');
  await addPhrase('了解です', 'Got it.');
  await screen.findByText('Got it.');
  await openPaste();
  await readText(THREE);
  await fireEvent.press(screen.getAllByLabelText('外す')[1]);
  await fireEvent.press(screen.getByText('2組を登録'));
  expect(await screen.findByText('That helps.')).toBeTruthy();
  expect(nativesOnTop()).toEqual(['聞き取れなかった', '助かります', '了解です']);
  expect(screen.getAllByTestId('phrase-card')).toHaveLength(3);
  await goHome();
  await screen.findByText('練習を始める');
  expect(screen.getByRole('header', { name: 'Hitokotome' })).toBeTruthy();
  expect(screen.queryByText('足しました')).toBeNull();
});

test('asks for one save of the batch', async () => {
  await previewOf(THREE);
  await pressTwice(screen.getByText('3組を登録'));
  await screen.findByText('That helps.');
  expect(mockAddManyCalls).toBe(1);
  expect(nativesOnTop()).toEqual(['聞き取れなかった', 'もう一度お願いします', '助かります']);
});

test('a failed save of the batch can be tried again', async () => {
  mockBeforeAddMany = () => Promise.reject(new Error('disk full'));
  await previewOf(THREE);
  await fireEvent.press(screen.getByText('3組を登録'));
  expect(await screen.findByText('登録できませんでした')).toBeTruthy();
  expect(screen.getByText('3組を登録')).toBeTruthy();
  expect(screen.getByText('聞き取れなかった')).toBeTruthy();
  expect(screen.getByText('助かります')).toBeTruthy();
  mockBeforeAddMany = null;
  await fireEvent.press(screen.getByText('3組を登録'));
  expect(screen.queryByText('登録できませんでした')).toBeNull();
  await screen.findByText('That helps.');
  expect(nativesOnTop()).toEqual(['聞き取れなかった', 'もう一度お願いします', '助かります']);
});

test('a failed save of the batch saves nothing', async () => {
  mockBeforeAddMany = () => Promise.reject(new Error('disk full'));
  await previewOf(THREE);
  await fireEvent.press(screen.getByText('3組を登録'));
  await screen.findByText('登録できませんでした');
  await fireEvent.press(screen.getByTestId('back-button'));
  expect(screen.getByRole('header', { name: 'フレーズを足す' })).toBeTruthy();
  await fireEvent.press(screen.getByTestId('back-button'));
  expect(await screen.findByText('最初の1枚から。')).toBeTruthy();
  expect(screen.queryByTestId('phrase-native')).toBeNull();
});

describe('nothing was read', () => {
  const cases: [string, string, string[]][] = [
    ['an empty field', '', []],
    ['English only', 'Hello.\nThanks!', ['組にできなかったもの 2件']],
    ['duplicates only', '了解です / Got it.', ['重複していたもの 1組']],
  ];
  test.each(cases)('%s', async (_name, text, countLines) => {
    await render(<App />);
    await screen.findByTestId('dashboard');
    await addPhrase('了解です', 'Got it.');
    await screen.findByText('Got it.');
    await openPaste();
    await readText(text);
    expect(screen.getByText('組を読み取れませんでした')).toBeTruthy();
    expect(screen.getByTestId('paste-input').props.value).toBe(text);
    expect(screen.queryByText(/組を登録/)).toBeNull();
    for (const line of countLines) expect(screen.getByText(line)).toBeTruthy();
    if (countLines.length === 0) {
      expect(screen.queryByText(/組にできなかったもの/)).toBeNull();
      expect(screen.queryByText(/重複していたもの/)).toBeNull();
    }
    await fireEvent.changeText(screen.getByTestId('paste-input'), text + 'x');
    expect(screen.queryByText('組を読み取れませんでした')).toBeNull();
    expect(screen.queryByText(/組にできなかったもの/)).toBeNull();
    expect(screen.queryByText(/重複していたもの/)).toBeNull();
  });
});

test('back to the text, and closing', async () => {
  await previewOf(THREE);
  await fireEvent.press(screen.getByText('貼り直す'));
  expect(screen.getByTestId('paste-input').props.value).toBe(THREE);
  expect(screen.queryByText(/読み取りました/)).toBeNull();
  await fireEvent.press(screen.getByTestId('back-button'));
  expect(screen.getByRole('header', { name: 'フレーズを足す' })).toBeTruthy();
  await fireEvent.press(screen.getByTestId('back-button'));
  expect(await screen.findByText('最初の1枚から。')).toBeTruthy();
  expect(screen.queryByTestId('phrase-native')).toBeNull();
  await openPaste();
  expect(screen.getByTestId('paste-input').props.value).toBe('');
  expect(screen.queryByText('組を読み取れませんでした')).toBeNull();
  await readText(THREE);
  await fireEvent.press(screen.getByTestId('back-button'));
  expect(screen.getByRole('header', { name: 'フレーズを足す' })).toBeTruthy();
  await fireEvent.press(screen.getByTestId('back-button'));
  expect(await screen.findByText('最初の1枚から。')).toBeTruthy();
  expect(screen.queryByTestId('phrase-native')).toBeNull();
  expect(mockAddManyCalls).toBe(0);
  await openPaste();
  expect(screen.getByTestId('paste-input').props.value).toBe('');
});

test('a failed save leaves no count of 言えた', async () => {
  mockBeforeAdd = () => Promise.reject(new Error('disk full'));
  await startPractice();
  await fireEvent.press(screen.getByText('言えた'));
  expect(await screen.findByText('記録できませんでした')).toBeTruthy();
  await fireEvent.press(screen.getByLabelText('やめる'));
  await screen.findByText('練習を始める');
  await act(async () => {});
  await openMine();
  expect(await screen.findByText('Good morning')).toBeTruthy();
  expect(screen.queryByTestId('said-count')).toBeNull();
});

// The new look (spec 013).

const FORTY = 'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれ';

test('the top screen has the new look', async () => {
  await render(<App />);
  await screen.findByTestId('dashboard');
  expect(rootBackground()).toBe(palette.ground);
  expect(screen.getByRole('header', { name: 'Hitokotome' })).toBeTruthy();
  expectText('Hitokotome', 'text', 'heavy');
  // One decorative leaf in the brand row, drawn as 言えた; it is hidden from accessibility. It is the only leaf on home (R-30).
  const brandMarks = () => within(screen.getByText('Hitokotome').parent!).getAllByTestId('leaf-mark', { includeHiddenElements: true });
  expect(brandMarks()).toHaveLength(1);
  expect(screen.getAllByTestId('leaf-mark', { includeHiddenElements: true })).toHaveLength(1);
  expect(propsUnder('leaf-mark').map((p) => p.d)).toContain('M19 30h10a5 5 0 0 1-10 0z');
  // react-native-svg turns a colour into { type: 0, payload: <number> } under Jest.
  const turned = { type: 0, payload: processColor(palette.leafTurned) };
  expect(propsUnder('leaf-mark').map((p) => p.fill)).toContainEqual(turned);
  expect(screen.queryByLabelText('言えた')).toBeNull();
  await addPhrase('おはよう', 'Good morning');
  await screen.findByText('Good morning');
  await goHome();
  expect(brandMarks()).toHaveLength(1);
});

test('the header is small and centred', async () => {
  await render(<App />);
  await screen.findByTestId('dashboard');
  const row = screen.getByText('Hitokotome').parent!;
  const rowStyle = styleOf(row);
  expect(rowStyle.flexDirection).toBe('row');
  expect(rowStyle.justifyContent).toBe('center');
  expect(rowStyle.gap).toBe(8);
  const mark = screen.getAllByTestId('leaf-mark', { includeHiddenElements: true })[0];
  expect(Number(mark.props.width)).toBe(30);
  const name = styleOf(screen.getByText('Hitokotome'));
  expect(name.fontSize).toBe(24);
  expectText('Hitokotome', 'text', 'heavy');
});

test('a phrase is a card', async () => {
  await render(<App />);
  await screen.findByTestId('dashboard');
  await addPhrase(FORTY, 'Good morning');
  await screen.findByText('Good morning');
  const card = screen.getByTestId('phrase-card');
  const style = styleOf(card);
  expect(style.backgroundColor).toBe(palette.sticker1);
  expect(Number(style.borderRadius)).toBe(RADIUS);
  expect(Number(style.minHeight)).toBeGreaterThanOrEqual(72);
  expect(style.height).toBeUndefined();
  const inside = within(card);
  expect(inside.queryAllByTestId(/^leaf-/, { includeHiddenElements: true })).toHaveLength(0);
  const native = inside.getByTestId('phrase-native');
  expect(native.props.children).toBe(FORTY);
  expect(native.props.numberOfLines).toBeUndefined();
  expect(inside.getByText('Good morning').props.numberOfLines).toBeUndefined();
});

test('the registration screen has the new look', async () => {
  await render(<App />);
  await screen.findByTestId('dashboard');
  await openMine();
  await fireEvent.press(screen.getByTestId('set-add-phrase'));
  expect(rootBackground()).toBe(palette.ground);
  for (const id of ['native-input', 'target-input']) {
    const style = styleOf(screen.getByTestId(id));
    expect(style.backgroundColor).toBe(palette.card);
    expect(style.borderColor).toBe(palette.line);
    expect(Number(style.borderWidth)).toBeGreaterThanOrEqual(2);
    expect(Number(style.borderRadius)).toBeGreaterThanOrEqual(12);
  }
  expect(screen.queryByRole('button', { name: '閉じる' })).toBeNull();
  // The gap keeps まとめて足す off the middle of the screen, where Maestro's hideKeyboard taps.
  expect(styleOf(screen.getByRole('button', { name: 'まとめて足す' })).marginTop).toBe(60);
});

test('the paste screen has the new look', async () => {
  await render(<App />);
  await screen.findByTestId('dashboard');
  await openPaste();
  expect(rootBackground()).toBe(palette.ground);
  const style = styleOf(screen.getByTestId('paste-input'));
  expect(style.backgroundColor).toBe(palette.card);
  expect(style.borderColor).toBe(palette.line);
  expect(Number(style.borderWidth)).toBeGreaterThanOrEqual(2);
  expect(Number(style.borderRadius)).toBeGreaterThanOrEqual(12);
});

test('a pair is a card', async () => {
  await previewOf(THREE);
  expect(rootBackground()).toBe(palette.ground);
  const cards = screen.getAllByTestId('pair-card');
  expect(cards).toHaveLength(3);
  for (const card of cards) {
    const style = styleOf(card);
    expect(style.backgroundColor).toBe(palette.card);
    expect(Number(style.borderRadius)).toBe(RADIUS);
    expect(Number(style.minHeight)).toBeGreaterThanOrEqual(72);
    expect(style.height).toBeUndefined();
    expect(within(card).queryByTestId('leaf-pale')).toBeNull();
    expect(within(card).getByLabelText('外す')).toBeTruthy();
  }
  expect(within(cards[0]).getByText('聞き取れなかった')).toBeTruthy();
  expect(within(cards[0]).getByText("I didn't catch that.")).toBeTruthy();
});

test('buttons of the top, registration and paste screens', async () => {
  await render(<App />);
  await screen.findByTestId('dashboard');
  expectBookButton();
  await addPhrase('おはよう', 'Good morning');
  await screen.findByText('Good morning');
  await goHome();
  expectBookButton();
  expectButton('練習を始める', 'primary');

  await openMine();
  await fireEvent.press(screen.getByTestId('set-add-phrase'));
  expectButton('登録', 'primary');
  expectButton('まとめて足す', 'secondary');
  expect(screen.queryByText('閉じる')).toBeNull();

  await fireEvent.press(screen.getByText('まとめて足す'));
  expectButton('読み取る', 'primary');
  expect(screen.queryByText('閉じる')).toBeNull();
  await readText(THREE);
  expectButton('3組を登録', 'primary');
  expectButton('貼り直す', 'secondary');
  expect(screen.queryByText('閉じる')).toBeNull();
  for (const button of screen.getAllByRole('button', { name: '外す' })) {
    const style = styleOf(button);
    expect(style.backgroundColor).toBe(palette.card);
    expect(style.borderColor).toBe(palette.accent);
    expect(style.borderWidth).toBe(2);
    expect(Number(style.minHeight)).toBeGreaterThanOrEqual(44);
    expect(style.borderRadius).toBe(16);
    expect(styleOf(within(button).getByText('外す')).color).toBe(palette.accent);
  }
});

test('every text has a palette colour and the typeface', async () => {
  // The empty top screen.
  await render(<App />);
  await screen.findByTestId('dashboard');
  expectEveryTextThemed();
  expectText('Hitokotome', 'text', 'heavy');
  await openMine();
  expectText('最初の1枚から。', 'textSoft', 'body');

  // The top screen with phrases.
  await addPhrase('おはよう', 'Good morning');
  await screen.findByText('Good morning');
  expectEveryTextThemed();
  expectText('おはよう', 'text', 'body');
  expectText('Good morning', 'textSoft', 'body');
  await goHome();
  expectText('練習を始める', 'onAccent', 'heavy');

  // The registration screen with each of its two messages.
  await openMine();
  await fireEvent.press(screen.getByTestId('set-add-phrase'));
  expectEveryTextThemed();
  expectText('フレーズを足す', 'text', 'heavy');
  expectText('母国語', 'textSoft', 'body');
  expectText('学習中の言語', 'textSoft', 'body');
  expectText('登録', 'onAccent', 'heavy');
  expectText('まとめて足す', 'accent', 'heavy');
  expect(screen.queryByText('閉じる')).toBeNull();
  await register('', '');
  await screen.findByText('両方の欄を入力してください');
  expectEveryTextThemed();
  expectText('両方の欄を入力してください', 'textSoft', 'body');
  await fireEvent.changeText(screen.getByTestId('native-input'), '入力した文');
  expectEveryTextThemed();
  expect(styleOf(screen.getByTestId('native-input')).color).toBe(palette.text);
  await register('ありがとう', 'Thank you');
  await screen.findByText('足しました');
  expectEveryTextThemed();
  expectText('足しました', 'textSoft', 'body');

  // The paste screen with 組を読み取れませんでした.
  await fireEvent.press(screen.getByText('まとめて足す'));
  expectEveryTextThemed();
  expectText('まとめて足す', 'text', 'heavy');
  expectText('日本語と英語を貼り付ける', 'textSoft', 'body');
  expectText('読み取る', 'onAccent', 'heavy');
  await readText('English only.');
  await screen.findByText('組を読み取れませんでした');
  expectEveryTextThemed();
  expectText('組を読み取れませんでした', 'textSoft', 'body');
  expectText('組にできなかったもの 1件', 'textSoft', 'body');

  // The list of pairs, with both count lines.
  await fireEvent.changeText(screen.getByTestId('paste-input'), `${THREE}\nただの文\nありがとう / Thank you`);
  await fireEvent.press(screen.getByText('読み取る'));
  expect(screen.getByText('3組を読み取りました')).toBeTruthy();
  expectEveryTextThemed();
  expectText('3組を読み取りました', 'textSoft', 'body');
  expectText('組にできなかったもの 1件', 'textSoft', 'body');
  expectText('重複していたもの 1組', 'textSoft', 'body');
  expectText('聞き取れなかった', 'text', 'body');
  expectText("I didn't catch that.", 'textSoft', 'body');
  expectText('3組を登録', 'onAccent', 'heavy');
  expectText('貼り直す', 'accent', 'heavy');
  expect(screen.queryByText('閉じる')).toBeNull();
  for (const label of screen.getAllByRole('button', { name: '外す' })) {
    expect(styleOf(within(label).getByText('外す')).color).toBe(palette.accent);
  }

  // The same list with 登録できませんでした.
  mockBeforeAddMany = () => Promise.reject(new Error('disk full'));
  await fireEvent.press(screen.getByText('3組を登録'));
  await screen.findByText('登録できませんでした');
  expectEveryTextThemed();
  expectText('登録できませんでした', 'textSoft', 'body');

  // The list with no pair left.
  for (let i = 0; i < 3; i++) await fireEvent.press(screen.getAllByLabelText('外す')[0]);
  expectEveryTextThemed();
  expectText('登録する組がありません', 'textSoft', 'body');
});

test('the status bar is dark', async () => {
  await render(<App />);
  await screen.findByTestId('dashboard');
  const bar = () => screen.getByTestId('status-bar').props.barStyle;
  expect(bar()).toBe('dark');
  await openMine();
  await fireEvent.press(screen.getByTestId('set-add-phrase'));
  expect(bar()).toBe('dark');
  await fireEvent.press(screen.getByText('まとめて足す'));
  expect(bar()).toBe('dark');
  await readText(THREE);
  expect(bar()).toBe('dark');
  await fireEvent.press(screen.getByTestId('back-button'));
  expect(screen.getByRole('header', { name: 'フレーズを足す' })).toBeTruthy();
  expect(bar()).toBe('dark');
  await fireEvent.press(screen.getByTestId('back-button'));
  await addPhraseAndPractice();
  expect(bar()).toBe('dark');
});

// Look A (spec 030).

test('phrases are stickers', async () => {
  await render(<App />);
  await screen.findByTestId('dashboard');
  for (let i = 1; i <= 7; i++) await addPhrase(`日本語${i}`, `English ${i}`);
  await screen.findByText('English 7');
  const cards = screen.getAllByTestId('phrase-card');
  expect(cards).toHaveLength(7);
  const expected = [palette.sticker1, palette.sticker2, palette.sticker3, palette.sticker4, palette.sticker5, palette.sticker1, palette.sticker2];
  cards.forEach((card, i) => {
    const style = styleOf(card);
    expect(style.backgroundColor).toBe(expected[i]);
    expect(style.borderWidth).toBe(2);
    expect(style.borderColor).toBe(palette.text);
    expect(Number(style.borderRadius)).toBe(RADIUS);
  });
});

test('closing まとめて足す shows フレーズを足す as it was left', async () => {
  await render(<App />);
  await screen.findByTestId('dashboard');
  await openMine();
  await fireEvent.press(screen.getByTestId('set-add-phrase'));
  await fireEvent.changeText(screen.getByTestId('native-input'), '書きかけ');
  await fireEvent.changeText(screen.getByTestId('target-input'), 'Half done');
  await fireEvent.press(screen.getByText('まとめて足す'));
  await fireEvent.press(screen.getByTestId('back-button'));
  expect(screen.getByRole('header', { name: 'フレーズを足す' })).toBeTruthy();
  expect(screen.getByTestId('native-input').props.value).toBe('書きかけ');
  expect(screen.getByTestId('target-input').props.value).toBe('Half done');
  expect(screen.queryByTestId('paste-input')).toBeNull();
  await fireEvent.press(screen.getByTestId('back-button'));
  expect(screen.getByTestId('set-contents')).toBeTruthy();
  expect(mockAddManyCalls).toBe(0);
  expect(screen.queryByText('書きかけ')).toBeNull();
});

test('pairs are white cards, with no border', async () => {
  const seven = Array.from({ length: 7 }, (_, i) => `日本語${i + 1} / English ${i + 1}`).join('\n');
  await previewOf(seven);
  const cards = screen.getAllByTestId('pair-card');
  expect(cards).toHaveLength(7);
  cards.forEach((card) => {
    const style = styleOf(card);
    expect(style.backgroundColor).toBe(palette.card);
    expect(style.borderWidth).toBeUndefined();
    expect(style.borderColor).toBeUndefined();
    expect(Number(style.borderRadius)).toBe(RADIUS);
  });
});

test('the fields', async () => {
  await render(<App />);
  await screen.findByTestId('dashboard');
  const check = (id: string) => {
    const style = styleOf(screen.getByTestId(id));
    expect(style.backgroundColor).toBe(palette.card);
    expect(style.borderColor).toBe(palette.line);
    expect(Number(style.borderWidth)).toBeGreaterThanOrEqual(2);
  };
  await addPhrase('おはよう', 'Good morning');
  await screen.findByText('Good morning');
  await fireEvent.press(screen.getByTestId('set-add-phrase'));
  check('native-input');
  check('target-input');
  await fireEvent.press(screen.getByText('まとめて足す'));
  check('paste-input');
  await fireEvent.press(screen.getByTestId('back-button'));
  await fireEvent.press(screen.getByTestId('back-button'));
  await fireEvent.press(screen.getByRole('button', { name: '直す' }));
  check('edit-native-input');
  check('edit-target-input');
});

// Correcting and removing a phrase (spec 018).

type Instance = { props: Record<string, unknown>; children: (Instance | string)[]; parent: Instance | null };

// Texts and testIDs under one element, in tree order.
function orderUnder(node: Instance | string, out: string[] = []): string[] {
  if (typeof node === 'string') {
    out.push(node);
    return out;
  }
  if (typeof node.props?.testID === 'string') out.push(`#${node.props.testID}`);
  node.children.forEach((c) => orderUnder(c, out));
  return out;
}

const cardAt = (i: number) => screen.getAllByTestId('phrase-card')[i];
const fixButtonOf = (i: number) => within(cardAt(i)).getByRole('button', { name: '直す' });

// A save or removal that finishes when the test says so.
function held() {
  let release!: () => void;
  let fail!: (e: Error) => void;
  const wait = () =>
    new Promise<void>((resolve, reject) => {
      release = resolve;
      fail = reject;
    });
  return { wait, release: () => release(), fail: (e: Error) => fail(e) };
}

// Two phrases, おはよう registered first, so ありがとう is the first card and おはよう the second.
async function twoPhrases() {
  setClock(0);
  await render(<App />);
  await screen.findByTestId('dashboard');
  await addPhrase('おはよう', 'Good morning');
  await screen.findByText('Good morning');
  setClock(1);
  await addPhrase('ありがとう', 'Thank you');
  await screen.findByText('Thank you');
}

async function onePhrase() {
  await render(<App />);
  await screen.findByTestId('dashboard');
  await addPhrase('おはよう', 'Good morning');
  await screen.findByText('Good morning');
}

test('a card is corrected with the pencil', async () => {
  await twoPhrases();
  const buttons = screen.getAllByRole('button', { name: '直す' });
  expect(buttons).toHaveLength(2);
  for (let i = 0; i < 2; i++) {
    const card = cardAt(i);
    const inside = within(card);
    expect(inside.queryByText('直す')).toBeNull();
    expect(inside.getAllByRole('button', { name: '直す' })).toHaveLength(1);
    const button = fixButtonOf(i);
    const style = styleOf(button);
    expect(Math.max(Number(style.width ?? 0), Number(style.minWidth ?? 0))).toBeGreaterThanOrEqual(44);
    expect(Math.max(Number(style.height ?? 0), Number(style.minHeight ?? 0))).toBeGreaterThanOrEqual(44);
    const pencil = within(button).getByTestId('icon-pencil', { includeHiddenElements: true });
    expect(pencil.props.width).toBe(22);
    expect(pencil.props.height).toBe(22);
    // react-native-svg turns a colour into { type: 0, payload: <number> } under Jest.
    const strokes: unknown[] = [];
    const collect = (n: Instance | string) => {
      if (typeof n === 'string') return;
      if (n.props?.stroke !== undefined) strokes.push(n.props.stroke);
      n.children.forEach(collect);
    };
    collect(pencil as unknown as Instance);
    expect(strokes.length).toBeGreaterThan(0);
    for (const stroke of strokes) expect(stroke).toEqual({ type: 0, payload: processColor(palette.text) });
    expect(card.props.accessibilityRole).toBeUndefined();
    expect(card.props.accessible).toBeFalsy();
    expect(inside.queryAllByTestId(/^leaf-/, { includeHiddenElements: true })).toHaveLength(0);
    const order = orderUnder(card as unknown as Instance);
    const native = i === 0 ? 'ありがとう' : 'おはよう';
    const target = i === 0 ? 'Thank you' : 'Good morning';
    expect(inside.getByTestId('phrase-native').props.children).toBe(native);
    expect(order.indexOf('#phrase-native')).toBeGreaterThanOrEqual(0);
    expect(order.indexOf('#phrase-native')).toBeLessThan(order.indexOf(target));
    expect(order.indexOf(target)).toBeLessThan(order.indexOf('#icon-pencil'));
  }
  // The pencil of the second card opens that phrase, and a correction comes back to the same card.
  await fireEvent.press(fixButtonOf(1));
  expect(screen.getByRole('header', { name: 'フレーズを直す' })).toBeTruthy();
  expect(screen.getByTestId('edit-native-input').props.value).toBe('おはよう');
  expect(screen.getByTestId('edit-target-input').props.value).toBe('Good morning');
  await fireEvent.changeText(screen.getByTestId('edit-target-input'), 'Good day');
  await fireEvent.press(screen.getByText('保存'));
  await screen.findByText('Good day');
  expect(within(cardAt(1)).getByText('Good day')).toBeTruthy();
  expect(within(cardAt(0)).getByText('Thank you')).toBeTruthy();
});

// The home screen over a database that already holds phrases and their results: [target, results], oldest first.
async function appWith(seed: [string, ('ok' | 'ng')[]][]) {
  const { createTestDatabase } = require('./storage/testDatabase');
  const { phraseRepository } = jest.requireActual('./storage/phraseRepository');
  const { attemptRepository } = jest.requireActual('./storage/attemptRepository');
  const db = await createTestDatabase();
  setClock(0);
  let minute = 0;
  for (const [target, results] of seed) {
    setClock(minute++);
    const phrase = await phraseRepository(db).add({ native: `n-${target}`, target });
    for (const r of results) await attemptRepository(db).add(phrase.id, r);
  }
  setClock(30);
  jest.spyOn(jest.requireMock('./storage/openDatabase'), 'openDatabase').mockImplementationOnce(async () => db);
  await render(<App />);
  await screen.findByTestId('dashboard');
  await openMine();
  await screen.findByText(seed[seed.length - 1][0]);
}

const sideOf = (i: number) => within(cardAt(i)).getByTestId('card-side');

test('the pencil at the top, the count at the bottom', async () => {
  await appWith([
    ['third', []],
    ['second', ['ng']],
    ['first', ['ok', 'ng', 'ok', 'ok']],
  ]);
  for (let i = 0; i < 3; i++) {
    const style = styleOf(sideOf(i));
    expect(style.alignSelf).toBe('stretch');
    expect(style.justifyContent).toBe('space-between');
    expect(style.alignItems).toBe('flex-end');
    expect(within(sideOf(i)).getAllByRole('button', { name: '直す' })).toHaveLength(1);
  }
  const order = orderUnder(sideOf(0) as unknown as Instance);
  expect(order.indexOf('#icon-pencil')).toBeGreaterThanOrEqual(0);
  expect(order.indexOf('#icon-pencil')).toBeLessThan(order.indexOf('#said-count'));
  expect(orderUnder(sideOf(1) as unknown as Instance)).not.toContain('#said-count');
});

test('the times said, as a number', async () => {
  await appWith([
    ['third', []],
    ['second', ['ng']],
    ['first', ['ok', 'ng', 'ok', 'ok']],
  ]);
  const count = within(sideOf(0)).getByTestId('said-count');
  expect(count.props.children).toBe('3回');
  expect(count.props.accessibilityLabel).toBe('言えた回数 3');
  const style = styleOf(count);
  expect(style.fontWeight).toBe(fonts.body.fontWeight);
  expect(style.color).toBe(palette.textSoft);
  expect(style.fontSize).toBe(14);
  const ids = orderUnder(sideOf(0) as unknown as Instance).filter((x) => x.startsWith('#icon-'));
  expect(ids).toEqual(['#icon-pencil']);
  expect(within(cardAt(1)).queryByTestId('said-count')).toBeNull();
  expect(within(cardAt(2)).queryByTestId('said-count')).toBeNull();
});

test('the count follows a practice', async () => {
  // startPractice written out, so the check below runs on the list of 自分のフレーズ before any practice.
  jest.useFakeTimers();
  fakeTimers = true;
  await render(<App />);
  await screen.findByTestId('dashboard');
  await addPhrase('おはよう', 'Good morning');
  await screen.findByText('Good morning');
  // Before any practice: no count yet.
  expect(screen.queryByTestId('said-count')).toBeNull();
  await goHome();
  await fireEvent.press(screen.getByText('練習を始める'));
  await reveal();
  await fireEvent.press(screen.getByText('言えた'));
  await fireEvent.press(await screen.findByText('ホームに戻る'));
  await screen.findByTestId('dashboard');
  await openMine();
  const count = await screen.findByTestId('said-count');
  expect(count.props.children).toBe('1回');
});

test('直す opens the phrase', async () => {
  await twoPhrases();
  await fireEvent.press(fixButtonOf(1));
  expect(screen.getByRole('header', { name: 'フレーズを直す' })).toBeTruthy();
  expect(screen.getByText('母国語')).toBeTruthy();
  expect(screen.getByText('学習中の言語')).toBeTruthy();
  const native = screen.getByTestId('edit-native-input');
  const target = screen.getByTestId('edit-target-input');
  expect(native.props.accessibilityLabel).toBe('母国語');
  expect(native.props.value).toBe('おはよう');
  expect(target.props.accessibilityLabel).toBe('学習中の言語');
  expect(target.props.value).toBe('Good morning');
  const order = treeOrder();
  expect(order.indexOf('母国語')).toBeLessThan(order.indexOf('#edit-native-input'));
  expect(order.indexOf('学習中の言語')).toBeLessThan(order.indexOf('#edit-target-input'));
  expectButton('保存', 'primary');
  expectButton('このフレーズを消す', 'outline');
  expect(screen.queryByText('閉じる')).toBeNull();
  expect(styleOf(screen.getByRole('button', { name: 'このフレーズを消す' })).marginTop).toBe(60);
  expect(order.indexOf('保存')).toBeLessThan(order.indexOf('このフレーズを消す'));
  expect(screen.queryByTestId('phrase-card')).toBeNull();
  expect(screen.queryByText('練習を始める')).toBeNull();
});

test('a corrected phrase keeps its place and its count', async () => {
  await twoPhrases();
  // おはよう, the older one, is said once, so its card counts one 言えた.
  await goHome();
  await fireEvent.press(screen.getByText('練習を始める'));
  await reveal();
  await fireEvent.press(screen.getByText('言えた'));
  await reveal();
  await fireEvent.press(screen.getByLabelText('やめる'));
  await openMine();
  await screen.findByTestId('said-count');
  expect(within(cardAt(1)).getByTestId('said-count')).toBeTruthy();

  await fireEvent.press(fixButtonOf(1));
  await fireEvent.changeText(screen.getByTestId('edit-native-input'), ' おはよう！ ');
  await fireEvent.changeText(screen.getByTestId('edit-target-input'), ' Morning! ');
  await fireEvent.press(screen.getByText('保存'));
  await screen.findByText('Morning!');
  expect(mockUpdateCalls).toEqual([[mockAddedIds[0], { native: 'おはよう！', target: 'Morning!' }]]);
  expect(screen.queryByTestId('edit-native-input')).toBeNull();
  expect(nativesOnTop()).toEqual(['ありがとう', 'おはよう！']);
  expect(within(cardAt(1)).getByText('Morning!')).toBeTruthy();
  expect(within(cardAt(1)).getByTestId('said-count')).toBeTruthy();
  expect(within(cardAt(0)).queryByTestId('said-count')).toBeNull();
  expect(screen.queryByText('Good morning')).toBeNull();
});

test('both fields are needed to save', async () => {
  await onePhrase();
  await fireEvent.press(fixButtonOf(0));
  await fireEvent.changeText(screen.getByTestId('edit-target-input'), '   ');
  await fireEvent.press(screen.getByText('保存'));
  expect(await screen.findByText('両方の欄を入力してください')).toBeTruthy();
  expect(mockUpdateCalls).toHaveLength(0);
  expect(screen.getByRole('header', { name: 'フレーズを直す' })).toBeTruthy();
  await fireEvent.changeText(screen.getByTestId('edit-target-input'), 'Good evening');
  expect(screen.queryByText('両方の欄を入力してください')).toBeNull();
  await fireEvent.changeText(screen.getByTestId('edit-native-input'), '   ');
  await fireEvent.press(screen.getByText('保存'));
  expect(await screen.findByText('両方の欄を入力してください')).toBeTruthy();
  expect(mockUpdateCalls).toHaveLength(0);
  expect(screen.getByRole('header', { name: 'フレーズを直す' })).toBeTruthy();
  await fireEvent.changeText(screen.getByTestId('edit-native-input'), 'こんばんは');
  expect(screen.queryByText('両方の欄を入力してください')).toBeNull();
});

test('closing saves nothing', async () => {
  await onePhrase();
  await fireEvent.press(fixButtonOf(0));
  await fireEvent.changeText(screen.getByTestId('edit-native-input'), '書きかけ');
  await fireEvent.changeText(screen.getByTestId('edit-target-input'), 'draft');
  await fireEvent.press(screen.getByTestId('back-button'));
  expect(screen.getByText('おはよう')).toBeTruthy();
  expect(screen.getByText('Good morning')).toBeTruthy();
  expect(screen.queryByText('書きかけ')).toBeNull();
  expect(mockUpdateCalls).toHaveLength(0);
  await fireEvent.press(fixButtonOf(0));
  expect(screen.getByTestId('edit-native-input').props.value).toBe('おはよう');
  expect(screen.getByTestId('edit-target-input').props.value).toBe('Good morning');
});

test('removing asks first', async () => {
  await onePhrase();
  await fireEvent.press(fixButtonOf(0));
  await fireEvent.press(screen.getByText('このフレーズを消す'));
  expect(mockRemoveCalls).toHaveLength(0);
  expect(screen.getByText('このフレーズを消しますか？')).toBeTruthy();
  expect(screen.getByText('練習の記録も消えます。元に戻せません。')).toBeTruthy();
  expectButton('消さない', 'primary');
  expectButton('消す', 'secondary');
  const order = treeOrder();
  expect(order.indexOf('消さない')).toBeLessThan(order.indexOf('消す'));
  expect(screen.queryByText('保存')).toBeNull();
  expect(screen.queryByText('このフレーズを消す')).toBeNull();
  expect(screen.queryByText('閉じる')).toBeNull();
  expect(screen.getByTestId('edit-native-input').props.value).toBe('おはよう');
  expect(screen.getByTestId('edit-target-input').props.value).toBe('Good morning');
  await fireEvent.press(screen.getByText('消さない'));
  expect(screen.getByText('保存')).toBeTruthy();
  expect(screen.getByText('このフレーズを消す')).toBeTruthy();
  expect(screen.queryByText('閉じる')).toBeNull();
  expect(screen.queryByText('このフレーズを消しますか？')).toBeNull();
  expect(screen.queryByText('練習の記録も消えます。元に戻せません。')).toBeNull();
  expect(screen.queryByText('消さない')).toBeNull();
  expect(mockRemoveCalls).toHaveLength(0);
});

test('a removed phrase leaves the list', async () => {
  await twoPhrases();
  await fireEvent.press(fixButtonOf(1));
  await fireEvent.press(screen.getByText('このフレーズを消す'));
  await fireEvent.press(screen.getByText('消す'));
  await goHome();
  await screen.findByText('練習を始める');
  await openMine();
  expect(mockRemoveCalls).toEqual([[mockAddedIds[0]]]);
  expect(nativesOnTop()).toEqual(['ありがとう']);
  expect(screen.queryByText('Good morning')).toBeNull();
  expect(screen.getByText('Thank you')).toBeTruthy();
});

test('removing the last phrase', async () => {
  await onePhrase();
  await fireEvent.press(fixButtonOf(0));
  await fireEvent.press(screen.getByText('このフレーズを消す'));
  await fireEvent.press(screen.getByText('消す'));
  expect(await screen.findByText('最初の1枚から。')).toBeTruthy();
  expect(screen.queryByText('練習を始める')).toBeNull();
  expect(screen.queryByTestId('phrase-card')).toBeNull();
});

test('a failed save of a correction', async () => {
  mockBeforeUpdate = () => Promise.reject(new Error('disk full'));
  await onePhrase();
  await fireEvent.press(fixButtonOf(0));
  await fireEvent.changeText(screen.getByTestId('edit-native-input'), 'おはよう！');
  await fireEvent.changeText(screen.getByTestId('edit-target-input'), 'Morning!');
  await fireEvent.press(screen.getByText('保存'));
  expect(await screen.findByText('保存できませんでした')).toBeTruthy();
  expect(screen.getByRole('header', { name: 'フレーズを直す' })).toBeTruthy();
  expect(screen.getByTestId('edit-native-input').props.value).toBe('おはよう！');
  expect(screen.getByTestId('edit-target-input').props.value).toBe('Morning!');
});

test('a failed removal', async () => {
  mockBeforeRemove = () => Promise.reject(new Error('disk full'));
  await onePhrase();
  await fireEvent.press(fixButtonOf(0));
  await fireEvent.press(screen.getByText('このフレーズを消す'));
  await fireEvent.press(screen.getByText('消す'));
  expect(await screen.findByText('消せませんでした')).toBeTruthy();
  expect(screen.getByText('このフレーズを消しますか？')).toBeTruthy();
  await fireEvent.press(screen.getByText('消さない'));
  await fireEvent.press(screen.getByTestId('back-button'));
  expect(screen.getByText('おはよう')).toBeTruthy();
  expect(screen.getByText('Good morning')).toBeTruthy();
  expect(screen.getAllByTestId('phrase-card')).toHaveLength(1);
});

test('two presses save once', async () => {
  const save = held();
  mockBeforeUpdate = save.wait;
  await onePhrase();
  await fireEvent.press(fixButtonOf(0));
  await fireEvent.changeText(screen.getByTestId('edit-native-input'), 'おはよう！');
  await pressTwice(screen.getByText('保存'));
  await act(async () => {
    save.release();
  });
  await screen.findByText('おはよう！');
  expect(mockUpdateCalls).toHaveLength(1);
});

test('two presses remove once', async () => {
  const removal = held();
  mockBeforeRemove = removal.wait;
  await onePhrase();
  await fireEvent.press(fixButtonOf(0));
  await fireEvent.press(screen.getByText('このフレーズを消す'));
  await pressTwice(screen.getByText('消す'));
  await act(async () => {
    removal.release();
  });
  await screen.findByText('最初の1枚から。');
  expect(mockRemoveCalls).toHaveLength(1);
});

test('the look of フレーズを直す', async () => {
  await onePhrase();
  await fireEvent.press(fixButtonOf(0));
  const checkScreen = () => {
    expect(rootBackground()).toBe(palette.ground);
    expectEveryTextThemed();
    for (const id of ['edit-native-input', 'edit-target-input']) {
      const style = styleOf(screen.getByTestId(id));
      expect(style.backgroundColor).toBe(palette.card);
      expect(style.borderColor).toBe(palette.line);
      expect(Number(style.borderWidth)).toBeGreaterThanOrEqual(2);
      expect(Number(style.borderRadius)).toBeGreaterThanOrEqual(12);
    }
  };
  checkScreen();
  expectText('フレーズを直す', 'text', 'heavy');
  expectText('母国語', 'textSoft', 'body');
  expectText('学習中の言語', 'textSoft', 'body');
  expectText('保存', 'onAccent', 'heavy');
  expectText('このフレーズを消す', 'accent', 'body');
  expect(screen.queryByText('閉じる')).toBeNull();
  await fireEvent.press(screen.getByText('このフレーズを消す'));
  checkScreen();
  expectText('このフレーズを消しますか？', 'text', 'body');
  expectText('練習の記録も消えます。元に戻せません。', 'textSoft', 'body');
  expectText('消さない', 'onAccent', 'heavy');
  expectText('消す', 'accent', 'heavy');
});

test('a failed share', async () => {
  const share = jest.spyOn(Share, 'share').mockRejectedValueOnce(new Error('no sheet'));
  try {
    await twoPhrases();
    expect(share).not.toHaveBeenCalled();
  } finally {
    share.mockRestore();
  }
});

async function addPhraseAndPractice() {
  await addPhrase('おはよう', 'Good morning');
  await screen.findByText('Good morning');
  await goHome();
  await fireEvent.press(screen.getByText('練習を始める'));
  await screen.findByText('答えを見る');
}

describe('the system back on Android', () => {
  // jest-expo runs as iOS, where BackHandler.addEventListener does nothing; this catches the handlers the app registers.
  let handlers: (() => boolean | null | undefined)[] = [];
  let spy: jest.SpyInstance;
  beforeEach(() => {
    handlers = [];
    spy = jest.spyOn(BackHandler, 'addEventListener').mockImplementation(((_name: string, h: () => boolean) => {
      handlers.push(h);
      return {
        remove: () => {
          handlers = handlers.filter((x) => x !== h);
        },
      };
    }) as never);
  });
  afterEach(() => spy.mockRestore());

  // Like the system: the latest handler first, and the first that returns true stops it.
  async function pressBack(): Promise<boolean> {
    let handled = false;
    await act(async () => {
      for (const h of [...handlers].reverse()) {
        if (h()) {
          handled = true;
          break;
        }
      }
    });
    return handled;
  }

  // The list is now in the contents of 自分のフレーズ; home is the dashboard.
  const expectList = () => {
    expect(screen.getByTestId('set-add-phrase')).toBeTruthy();
    expect(screen.getByTestId('set-contents')).toBeTruthy();
  };
  const expectHome = () => {
    expect(screen.getByTestId('dashboard')).toBeTruthy();
    expect(screen.getByRole('header', { name: 'Hitokotome' })).toBeTruthy();
    expect(screen.getByTestId('tab-sets')).toBeTruthy();
  };

  test('back on フレーズを足す shows the list', async () => {
    await render(<App />);
    await screen.findByTestId('dashboard');
    await openMine();
    await fireEvent.press(screen.getByTestId('set-add-phrase'));
    expect(screen.getByRole('header', { name: 'フレーズを足す' })).toBeTruthy();
    expect(await pressBack()).toBe(true);
    expectList();
    expect(screen.queryByTestId('native-input')).toBeNull();
  });

  test('back on まとめて足す, the text step, shows フレーズを足す, and back again the list', async () => {
    await render(<App />);
    await screen.findByTestId('dashboard');
    await openPaste();
    await fireEvent.changeText(screen.getByTestId('paste-input'), THREE);
    expect(await pressBack()).toBe(true);
    expect(screen.getByRole('header', { name: 'フレーズを足す' })).toBeTruthy();
    expect(await pressBack()).toBe(true);
    expectList();
    expect(mockAddManyCalls).toBe(0);
    expect(screen.queryByTestId('phrase-card')).toBeNull();
    expect(screen.getByText('最初の1枚から。')).toBeTruthy();
  });

  test('back on まとめて足す, the preview step, shows フレーズを足す, and back again the list', async () => {
    await previewOf(THREE);
    expect(screen.getByText('3組を登録')).toBeTruthy();
    expect(await pressBack()).toBe(true);
    expect(screen.getByRole('header', { name: 'フレーズを足す' })).toBeTruthy();
    expect(await pressBack()).toBe(true);
    expectList();
    expect(mockAddManyCalls).toBe(0);
    expect(screen.queryByTestId('phrase-card')).toBeNull();
    expect(screen.queryByTestId('pair-card')).toBeNull();
    expect(screen.getByText('最初の1枚から。')).toBeTruthy();
  });

  test('back on フレーズを直す shows the list with the phrase as before', async () => {
    await onePhrase();
    await fireEvent.press(fixButtonOf(0));
    await fireEvent.changeText(screen.getByTestId('edit-native-input'), '書きかけ');
    await fireEvent.changeText(screen.getByTestId('edit-target-input'), 'draft');
    expect(await pressBack()).toBe(true);
    expectList();
    expect(screen.getByText('おはよう')).toBeTruthy();
    expect(screen.getByText('Good morning')).toBeTruthy();
    expect(screen.queryByText('書きかけ')).toBeNull();
    expect(mockUpdateCalls).toHaveLength(0);
  });

  test('back on the question about removal closes the question', async () => {
    await onePhrase();
    await fireEvent.press(fixButtonOf(0));
    await fireEvent.press(screen.getByText('このフレーズを消す'));
    expect(screen.getByText('このフレーズを消しますか？')).toBeTruthy();
    expect(await pressBack()).toBe(true);
    expect(screen.queryByText('このフレーズを消しますか？')).toBeNull();
    expect(screen.getByRole('header', { name: 'フレーズを直す' })).toBeTruthy();
    expect(screen.getByText('保存')).toBeTruthy();
    expect(screen.getByTestId('edit-native-input').props.value).toBe('おはよう');
    expect(mockRemoveCalls).toHaveLength(0);
    // The form is back, so the next back leaves it.
    expect(await pressBack()).toBe(true);
    expectList();
    expect(screen.getByText('Good morning')).toBeTruthy();
  });

  test('back during practice shows the list and keeps the marked result', async () => {
    await startPracticeOfTwo();
    await reveal();
    await fireEvent.press(screen.getByText('言えた'));
    // The next phrase is shown, so the first result has been saved.
    await screen.findByText('答えを見る');
    expect(await pressBack()).toBe(true);
    expect(await screen.findByText('練習を始める')).toBeTruthy();
    expectHome();
    await openMine();
    expect(screen.getAllByTestId('phrase-card')).toHaveLength(2);
    expect(await screen.findByTestId('said-count')).toBeTruthy();
    expect(screen.getAllByTestId('said-count')).toHaveLength(1);
  });

  test('back at the end of practice shows the list', async () => {
    await startPracticeOfTwo();
    await reveal();
    await fireEvent.press(screen.getByText('言えた'));
    for (let i = 0; i < 3; i++) {
      await reveal();
      await fireEvent.press(screen.getByText('言えなかった'));
    }
    expect(await screen.findByText('練習したフレーズ')).toBeTruthy();
    expect(await pressBack()).toBe(true);
    expect(await screen.findByText('もう少し練習する')).toBeTruthy();
    expect(screen.queryByText('練習したフレーズ')).toBeNull();
    expectHome();
  });

  test('back during the 3-second challenge brings home back', async () => {
    stubAppState();
    const { db, spy: dbSpy } = await bothSetsDatabase();
    setNow(WEDNESDAY);
    await render(<App />);
    await openStep('step-challenge');
    await screen.findByTestId('challenge-card');
    const stop = jest.spyOn(speech, 'stopSpeaking');
    expect(await pressBack()).toBe(true);
    expect(screen.queryByTestId('challenge-card')).toBeNull();
    expect(stop).toHaveBeenCalled();
    expect(await attemptCount(db)).toBe(0);
    expect(screen.getByTestId('dashboard')).toBeTruthy();
    expect(await pressBack()).toBe(false);
    stop.mockRestore();
    dbSpy.mockRestore();
  });

  test('back on the list is not handled', async () => {
    await onePhrase();
    // On the contents the key closes them; on home it is left to the system.
    await goHome();
    expect(handlers.length).toBeGreaterThan(0);
    expect(await pressBack()).toBe(false);
    expectHome();
  });
});

// Spec 035: pattern practice from the home screen.
// A database with both sets, made by prepareDatabase as on a first launch; the next App to open the database gets it.
async function bothSetsDatabase() {
  const { DatabaseSync } = require('node:sqlite');
  const { prepareDatabase } = require('./storage/phraseSets');
  const { wrapDatabase } = require('./storage/testDatabase');
  const db = wrapDatabase(new DatabaseSync(':memory:'));
  await prepareDatabase(db);
  const spy = jest
    .spyOn(jest.requireMock('./storage/openDatabase'), 'openDatabase')
    .mockImplementationOnce(async () => db);
  return { db, spy };
}

const PATTERN_CARD_TEXT = 'この型を1回、声に出そう';
const passCard = () =>
  act(async () => {
    jest.advanceTimersByTime(3000);
  });

test('pattern practice starts from the home screen', async () => {
  const { db, spy } = await bothSetsDatabase();
  // Every phrase of the chunk set but the two of once-we-know has been said.
  const { chunkPhrases } = require('./storage/chunkSets');
  const entries: { chunkId: string; phrase: { id: string } }[] = await chunkPhrases(db);
  expect(entries).toHaveLength(CHUNK_SET.chunks.length * 2);
  const at = new Date(2026, 5, 1, 9).toISOString();
  let n = 0;
  for (const e of entries) {
    if (e.chunkId === 'once-we-know') continue;
    await db.runAsync('INSERT INTO attempts (id, phraseId, result, at) VALUES (?, ?, ?, ?)', [`seed-${n++}`, e.phrase.id, 'ok', at]);
  }
  jest.useFakeTimers();
  fakeTimers = true;
  await render(<App />);
  await screen.findByText('練習を始める');
  // Spec 186: 型をえらぶ is opened from the scene of 練習する場面, under 練習を始める; home has no 型をえらぶ of its own.
  expect(screen.queryByText('型をえらぶ')).toBeNull();
  const order = treeOrder();
  expect(order.indexOf('#home-scene-work')).toBeGreaterThan(order.indexOf('練習を始める'));

  await startPatternPractice();
  expect(await screen.findByText(PATTERN_CARD_TEXT)).toBeTruthy();
  expect(within(screen.getByTestId('pattern-card')).getByText("Once we know ~, I'll ~")).toBeTruthy();
  expect(screen.getByText('残り 10')).toBeTruthy();
  expect(screen.queryByText('Hitokotome')).toBeNull();

  // Spec 163 (#604): やめる goes back to 型をえらぶ; its back goes to the scene (spec 181), and the scene's back home.
  await fireEvent.press(screen.getByLabelText('やめる'));
  await screen.findByTestId('pattern-list');
  await fireEvent.press(screen.getByTestId('back-button'));
  await screen.findByTestId('scene-screen');
  await fireEvent.press(screen.getByTestId('back-button'));
  expect(await screen.findByText('練習を始める')).toBeTruthy();
  expect(screen.getByRole('header', { name: 'Hitokotome' })).toBeTruthy();
  spy.mockRestore();
});

test('no pattern practice without the chunk set', async () => {
  await render(<App />);
  await screen.findByTestId('dashboard');
  expect(screen.queryByTestId('home-scenes')).toBeNull();
  await addPhrase('おはよう', 'Good morning');
  await screen.findByText('Good morning');
  await goHome();
  expect(screen.getByText('練習を始める')).toBeTruthy();
  expect(screen.queryByTestId('home-scenes')).toBeNull();
  jest.useFakeTimers();
  fakeTimers = true;
  await fireEvent.press(screen.getByText('練習を始める'));
  await reveal();
  expect(screen.getByText('言えた')).toBeTruthy();
  expect(screen.getByTestId('native-sentence').props.children).toBe('おはよう');
  expect(screen.queryByTestId('pattern-card')).toBeNull();
});

test('pattern practice ends with the end screen', async () => {
  const { spy } = await bothSetsDatabase();
  jest.useFakeTimers();
  fakeTimers = true;
  await render(<App />);
  await screen.findByText('練習を始める');
  await startPatternPractice();
  for (let pattern = 0; pattern < 5; pattern++) {
    await screen.findByText(PATTERN_CARD_TEXT);
    await passCard();
    for (let phrase = 0; phrase < 2; phrase++) {
      await reveal();
      await fireEvent.press(screen.getByText('言えた'));
    }
  }
  expect(await screen.findByText('練習したフレーズ')).toBeTruthy();
  expect(screen.queryByText('今日、言えた')).toBeNull();
  const first = CHUNK_SET.chunks.slice(0, 5).flatMap((c) => c.phrases);
  expect(first).toHaveLength(10);
  expect(screen.getAllByTestId('end-mark-ok')).toHaveLength(10);
  for (const p of first) expect(screen.getByText(p.target)).toBeTruthy();

  await fireEvent.press(screen.getByText('ホームに戻る'));
  await screen.findByText('練習を始める');
  await openSet(CHUNK_SET.id);
  const cards = screen.getAllByTestId('phrase-card');
  for (const p of first) {
    const card = cards.find((c) => within(c).queryByText(p.target) !== null);
    expect(card).toBeTruthy();
    expect(within(card!).getByTestId('said-count').props.children).toBe('1回');
  }
  expect(screen.getAllByTestId('said-count')).toHaveLength(10);
  spy.mockRestore();
});

// Spec 040: the settings screen and the delay before the answer.
// One database for every App rendered in the test, so that a reload of the app can be checked.
async function sharedDatabase() {
  const db = await require('./storage/testDatabase').createTestDatabase();
  const spy = jest
    .spyOn(jest.requireMock('./storage/openDatabase'), 'openDatabase')
    .mockImplementation(async () => db);
  return { db, spy };
}

const openSettings = async () => fireEvent.press(screen.getByTestId('settings-button'));
const checkedDelays = () =>
  [3000, 5000, 7000, 9000].filter((ms) => screen.getByTestId(`delay-${ms}`).props.accessibilityState?.checked === true);
const deferredPromise = () => {
  let resolve!: () => void;
  let reject!: (e: Error) => void;
  const promise = new Promise<void>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
};

test('the gear opens the settings', async () => {
  await render(<App />);
  await screen.findByTestId('dashboard');
  const row = screen.getByText('Hitokotome').parent!;
  expect(styleOf(row).justifyContent).toBe('center');
  const gear = within(row).getByTestId('settings-button');
  expect(gear.props.accessibilityRole).toBe('button');
  expect(gear.props.accessibilityLabel).toBe('設定');
  expect(screen.getByRole('button', { name: '設定' })).toBe(gear);
  expect(styleOf(gear)).toMatchObject({ position: 'absolute', right: 0, top: 0, width: 44, height: 44, alignItems: 'center', justifyContent: 'center' });
  const icon = within(gear).getByTestId('icon-gear', { includeHiddenElements: true });
  expect(icon.props.width).toBe(24);
  expect(propsUnder('icon-gear').map((p) => p.stroke)).toContainEqual({ type: 0, payload: processColor(palette.textSoft) });
  expect(within(row).getByTestId('leaf-mark', { includeHiddenElements: true })).toBeTruthy();

  // Registering, pasting and editing do not have it.
  await addPhrase('おはよう', 'Good morning');
  await screen.findByText('Good morning');
  await goHome();
  expect(screen.getByTestId('settings-button')).toBeTruthy();
  await openMine();
  await fireEvent.press(screen.getByTestId('set-add-phrase'));
  expect(screen.queryByTestId('settings-button')).toBeNull();
  await fireEvent.press(screen.getByText('まとめて足す'));
  expect(screen.queryByTestId('settings-button')).toBeNull();
  await fireEvent.changeText(screen.getByTestId('paste-input'), 'こんにちは\nHello');
  await fireEvent.press(screen.getByText('読み取る'));
  expect(screen.getByText('1組を登録')).toBeTruthy();
  expect(screen.queryByTestId('settings-button')).toBeNull();
  await fireEvent.press(screen.getByTestId('back-button'));
  expect(screen.queryByTestId('settings-button')).toBeNull();
  await fireEvent.press(screen.getByTestId('back-button'));
  await fireEvent.press(screen.getByLabelText('直す'));
  expect(screen.queryByTestId('settings-button')).toBeNull();
  await fireEvent.press(screen.getByTestId('back-button'));
  await goHome();
  expect(screen.getByTestId('settings-button')).toBeTruthy();

  // Practising.
  jest.useFakeTimers();
  fakeTimers = true;
  await fireEvent.press(screen.getByText('練習を始める'));
  expect(screen.getByTestId('native-sentence')).toBeTruthy();
  expect(screen.queryByTestId('settings-button')).toBeNull();
});

test('the settings screen', async () => {
  await render(<App />);
  await screen.findByTestId('dashboard');
  await addPhrase('おはよう', 'Good morning');
  await screen.findByText('Good morning');
  await goHome();
  await openSettings();
  expect(screen.queryByText('フレーズ集')).toBeNull();

  const back = screen.getByTestId('back-button');
  expect(back.props.accessibilityRole).toBe('button');
  expect(back.props.accessibilityLabel).toBe('戻る');
  expect(styleOf(back)).toMatchObject({ width: 44, height: 44 });
  expect(within(back).getByTestId('icon-back', { includeHiddenElements: true }).props.width).toBe(24);
  expect(propsUnder('icon-back').map((p) => p.stroke)).toContainEqual({ type: 0, payload: processColor(palette.text) });
  const title = screen.getByRole('header', { name: '設定' });
  expect(styleOf(title)).toMatchObject({ ...fonts.heavy, color: palette.text, fontSize: 20 });
  expect(screen.getByText('答えが出るまでの時間')).toBeTruthy();
  expect(styleOf(screen.getByText('答えが出るまでの時間'))).toMatchObject({ ...fonts.heavy, fontSize: 16 });

  const radios = screen.getAllByRole('radio');
  expect(radios).toHaveLength(6);
  expect(radios.map((r) => r.props.testID)).toEqual(['delay-3000', 'delay-5000', 'delay-7000', 'delay-9000', 'judge-whole', 'judge-first']);
  for (const [ms, label] of [[3000, '3秒'], [5000, '5秒'], [7000, '7秒'], [9000, '9秒']] as const) {
    expect(within(screen.getByTestId(`delay-${ms}`)).getByText(label)).toBeTruthy();
  }
  expect(checkedDelays()).toEqual([7000]);
  for (const ms of [3000, 5000, 7000, 9000]) {
    const choice = screen.getByTestId(`delay-${ms}`);
    expect(choice.props.accessibilityRole).toBe('radio');
    expect(choice.props.accessibilityState).toMatchObject({ checked: ms === 7000 });
    expect(styleOf(choice)).toMatchObject({ minHeight: 48, borderRadius: PILL, flex: 1 });
  }
  const panel = screen.getByTestId('delay-3000').parent!;
  expect(styleOf(panel)).toMatchObject({ backgroundColor: palette.card, borderRadius: RADIUS, padding: 16, flexDirection: 'row' });
  expect(within(panel).getAllByRole('radio')).toHaveLength(4);
  const hint = screen.getByText('日本語が出てから、英語が流れはじめるまで。');
  expect(styleOf(hint)).toMatchObject(type.soft);

  expect(screen.queryByTestId('phrase-card')).toBeNull();
  expect(screen.queryByText('練習を始める')).toBeNull();
  expect(screen.queryByText('Hitokotome')).toBeNull();
  expect(screen.queryByTestId('settings-button')).toBeNull();
  expect(screen.queryByText('保存できませんでした')).toBeNull();

  const version = screen.getByTestId('app-version');
  expect(version).toHaveTextContent(versionLabel(Platform.OS));
  expect(styleOf(version)).toEqual({ ...type.soft, textAlign: 'center' });
  expect(version.props.accessibilityRole).not.toBe('button');
  expect(version.props.onPress).toBeUndefined();
  const order = treeOrder();
  expect(order.indexOf('日本語が出てから、英語が流れはじめるまで。')).toBeLessThan(order.indexOf('#app-version'));
});

describe('このアプリについて (#475, #478)', () => {
  const openAbout = async () => {
    await render(<App />);
    await screen.findByTestId('dashboard');
    await openSettings();
    await fireEvent.press(screen.getByTestId('about-button'));
  };

  test('the settings have a row for it, just above the version', async () => {
    await render(<App />);
    await screen.findByTestId('dashboard');
    await openSettings();
    const row = screen.getByTestId('about-button');
    expect(row.props.accessibilityRole).toBe('button');
    expect(within(row).getByText('このアプリについて')).toBeTruthy();
    expect(styleOf(row)).toMatchObject({ height: 48, borderRadius: PILL, backgroundColor: palette.card, borderWidth: 2 });
    const order = treeOrder();
    expect(order.indexOf('#about-button')).toBeLessThan(order.indexOf('#app-version'));
    expect(order.indexOf('#notice-note')).toBeLessThan(order.indexOf('#about-button'));
    // Below the title the screen scrolls, so the row and the version are reached on a small screen.
    const scroll = screen.getByTestId('settings-scroll');
    const scrollType: unknown = scroll.type;
    expect(scrollType === ScrollView || scrollType === 'RCTScrollView').toBe(true);
    expect(within(scroll).getByTestId('about-button')).toBeTruthy();
    expect(within(scroll).getByTestId('app-version')).toBeTruthy();
    expect(within(scroll).queryByRole('header', { name: '設定' })).toBeNull();
  });

  test('it opens the privacy policy and the support page, and back returns to the settings', async () => {
    const open = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
    await openAbout();
    expect(screen.getByRole('header', { name: 'このアプリについて' })).toBeTruthy();
    expect(screen.queryByText('答えが出るまでの時間')).toBeNull();
    const privacy = screen.getByTestId('about-privacy');
    expect(privacy.props.accessibilityRole).toBe('link');
    expect(within(privacy).getByText('プライバシーポリシー')).toBeTruthy();
    await fireEvent.press(privacy);
    expect(open).toHaveBeenLastCalledWith(PRIVACY_URL);
    const support = screen.getByTestId('about-support');
    expect(within(support).getByText('お問い合わせ')).toBeTruthy();
    await fireEvent.press(support);
    expect(open).toHaveBeenLastCalledWith(SUPPORT_URL);
    expect(open).toHaveBeenCalledTimes(2);
    expect(PRIVACY_URL).toBe('https://github.com/vtakaj/kotonoha/blob/main/docs/privacy-policy.ja.md');
    expect(SUPPORT_URL).toBe('https://github.com/vtakaj/kotonoha/blob/main/docs/support.ja.md');
    const back = screen.getByTestId('about-back');
    expect(back.props.accessibilityLabel).toBe('戻る');
    await fireEvent.press(back);
    expect(screen.getByRole('header', { name: '設定' })).toBeTruthy();
    expect(screen.queryByTestId('license-list')).toBeNull();
    open.mockRestore();
  });

  test('the licenses list the packages; one pressed shows its text, pressed again hides it', async () => {
    await openAbout();
    expect(screen.getByText('ライセンス')).toBeTruthy();
    expect(screen.getByTestId('license-list').props.data).toHaveLength(licenses.packages.length);
    const first = licenses.packages[0];
    const key = `${first.name}@${first.version}`;
    const item = screen.getByTestId(`license-${key}`);
    expect(within(item).getByText(`${first.name} ${first.version}`)).toBeTruthy();
    expect(within(item).getByText(first.license ?? 'ライセンスの記載なし')).toBeTruthy();
    expect(item.props.accessibilityState).toMatchObject({ expanded: false });
    expect(screen.queryByTestId('license-text')).toBeNull();
    await fireEvent.press(item);
    const text = screen.getByTestId('license-text');
    expect(text.props.children).toBe(first.text === null ? 'このパッケージには、ライセンスのファイルがありません。' : reflow(licenses.texts[first.text]));
    expect(screen.getByTestId(`license-${key}`).props.accessibilityState).toMatchObject({ expanded: true });
    await fireEvent.press(screen.getByTestId(`license-${key}`));
    expect(screen.queryByTestId('license-text')).toBeNull();
  });
});

test('back from the settings', async () => {
  let handlers: (() => boolean | null | undefined)[] = [];
  const spy = jest.spyOn(BackHandler, 'addEventListener').mockImplementation(((_name: string, h: () => boolean) => {
    handlers.push(h);
    return {
      remove: () => {
        handlers = handlers.filter((x) => x !== h);
      },
    };
  }) as never);
  const pressBack = async () => {
    let handled = false;
    await act(async () => {
      for (const h of [...handlers].reverse()) {
        if (h()) {
          handled = true;
          break;
        }
      }
    });
    return handled;
  };
  try {
    await render(<App />);
    await screen.findByTestId('dashboard');
    await addPhrase('おはよう', 'Good morning');
    await screen.findByText('Good morning');
    await goHome();

    await openSettings();
    expect(screen.getByTestId('back-button')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('back-button'));
    expect(screen.queryByTestId('back-button')).toBeNull();
    expect(screen.getByRole('header', { name: 'Hitokotome' })).toBeTruthy();
    expect(screen.getByTestId('dashboard')).toBeTruthy();
    expect(screen.getByText('練習を始める')).toBeTruthy();

    await openSettings();
    expect(await pressBack()).toBe(true);
    expect(screen.queryByTestId('back-button')).toBeNull();
    expect(screen.getByRole('header', { name: 'Hitokotome' })).toBeTruthy();
    expect(screen.getByTestId('dashboard')).toBeTruthy();
    // On the list the key is left to the system.
    expect(await pressBack()).toBe(false);
  } finally {
    spy.mockRestore();
  }
});

test('the chosen delay is used and kept', async () => {
  const { db, spy } = await sharedDatabase();
  jest.useFakeTimers();
  fakeTimers = true;
  await render(<App />);
  await screen.findByTestId('dashboard');
  await addPhrase('おはよう', 'Good morning');
  await screen.findByText('Good morning');
  await goHome();
  await openSettings();
  expect(checkedDelays()).toEqual([7000]);

  // It is shown chosen at once, before the save has finished.
  const save = deferredPromise();
  mockBeforeSetDelay = () => save.promise;
  await fireEvent.press(within(screen.getByTestId('delay-9000')).getByText('9秒'));
  expect(checkedDelays()).toEqual([9000]);
  expect(mockSetDelayCalls).toEqual([9000]);
  await act(async () => {
    save.resolve();
  });
  expect(checkedDelays()).toEqual([9000]);
  expect(await db.getAllAsync('SELECT key, value FROM settings', [])).toEqual([{ key: 'answerDelayMs', value: '9000' }]);

  await fireEvent.press(screen.getByTestId('back-button'));
  await fireEvent.press(screen.getByText('練習を始める'));
  expect(screen.getByTestId('native-sentence')).toBeTruthy();
  await act(async () => {
    jest.advanceTimersByTime(8999);
  });
  expect(screen.queryByTestId('answer-word-fresh')).toBeNull();
  await act(async () => {
    jest.advanceTimersByTime(1);
  });
  expect(screen.getAllByTestId('answer-word-fresh')).toHaveLength(1);
  await screen.unmount();

  // A new App on the same database.
  await render(<App />);
  await screen.findByTestId('dashboard');
  await openSettings();
  expect(checkedDelays()).toEqual([9000]);
  spy.mockRestore();
});

test('a practice started before the stored delay is read uses 7000', async () => {
  const { db, spy } = await sharedDatabase();
  await db.runAsync('INSERT INTO settings (key, value) VALUES (?, ?)', ['answerDelayMs', '3000']);
  await db.runAsync('INSERT INTO phrases (id, native, target, nativeLang, targetLang, createdAt) VALUES (?, ?, ?, ?, ?, ?)', [
    'p1',
    'おはよう',
    'Good morning',
    'ja',
    'en',
    '2026-01-01T00:00:00.000Z',
  ]);
  const read = deferredPromise();
  mockBeforeReadDelay = () => read.promise;
  jest.useFakeTimers();
  fakeTimers = true;
  await render(<App />);
  await fireEvent.press(await screen.findByText('練習を始める'));
  await act(async () => {
    jest.advanceTimersByTime(6999);
  });
  expect(screen.queryByTestId('answer-word-fresh')).toBeNull();
  await act(async () => {
    jest.advanceTimersByTime(1);
  });
  expect(screen.getAllByTestId('answer-word-fresh')).toHaveLength(1);
  await act(async () => {
    read.resolve();
  });
  spy.mockRestore();
});

test('a failed save of the delay', async () => {
  await render(<App />);
  await screen.findByTestId('dashboard');
  await openSettings();
  expect(checkedDelays()).toEqual([7000]);
  expect(screen.queryByText('保存できませんでした')).toBeNull();

  mockBeforeSetDelay = async () => {
    throw new Error('disk full');
  };
  await fireEvent.press(screen.getByTestId('delay-3000'));
  expect(await screen.findByText('保存できませんでした')).toBeTruthy();
  expect(styleOf(screen.getByText('保存できませんでした'))).toMatchObject(type.soft);
  expect(checkedDelays()).toEqual([7000]);
  const order = treeOrder();
  expect(order.indexOf('日本語が出てから、英語が流れはじめるまで。')).toBeLessThan(order.indexOf('保存できませんでした'));
  expect(order.indexOf('保存できませんでした')).toBeLessThan(order.indexOf('#app-version'));

  mockBeforeSetDelay = null;
  await fireEvent.press(screen.getByTestId('delay-5000'));
  await act(async () => {});
  expect(screen.queryByText('保存できませんでした')).toBeNull();
  expect(checkedDelays()).toEqual([5000]);
});

test('the look of the choices', async () => {
  await render(<App />);
  await screen.findByTestId('dashboard');
  await openSettings();
  await fireEvent.press(screen.getByTestId('delay-3000'));
  await act(async () => {});
  expect(checkedDelays()).toEqual([3000]);
  expectEveryTextThemed();
  const chosen = styleOf(screen.getByTestId('delay-3000'));
  expect(chosen.backgroundColor).toBe(palette.leafPale);
  expect(chosen.borderColor).toBe(palette.text);
  expect(styleOf(screen.getByText('3秒'))).toMatchObject({ color: palette.text, ...fonts.heavy });
  for (const [ms, label] of [[5000, '5秒'], [7000, '7秒'], [9000, '9秒']] as const) {
    const style = styleOf(screen.getByTestId(`delay-${ms}`));
    expect(style.backgroundColor).toBe(palette.card);
    expect(style.borderColor).toBe(palette.text);
    expect(style.borderWidth).toBe(2);
    expect(styleOf(screen.getByText(label)).color).toBe(palette.textSoft);
  }
  expectText('設定', 'text', 'heavy');
  expectText('答えが出るまでの時間', 'text', 'heavy');
  expectText('日本語が出てから、英語が流れはじめるまで。', 'textSoft', 'body');
});

// ---- Spec 041: the phrase sets screen ----

// The sets go to the real repository unless a test puts something in front of a call; the calls are counted.
let mockSetOnCalls: [string, boolean][] = [];
let mockBeforeSetOn: (() => Promise<void>) | null = null;
// Spec 049: making, changing and deleting a set of one's own are counted the same way; a test sets the error to make one fail.
let mockCreateCalls: unknown[][] = [];
let mockSetUpdateCalls: unknown[][] = [];
let mockSetDeleteCalls: unknown[][] = [];
let mockCreateError: Error | null = null;
let mockSetUpdateError: Error | null = null;
let mockSetDeleteError: Error | null = null;
jest.mock('./storage/phraseSetRepository', () => {
  const actual = jest.requireActual('./storage/phraseSetRepository');
  return {
    ...actual,
    phraseSetRepository: (db: unknown) => {
      const repo = actual.phraseSetRepository(db);
      return {
        ...repo,
        setOn: async (id: string, on: boolean) => {
          mockSetOnCalls.push([id, on]);
          if (mockBeforeSetOn) await mockBeforeSetOn();
          return repo.setOn(id, on);
        },
        create: async (...args: unknown[]) => {
          mockCreateCalls.push(args);
          if (mockCreateError) throw mockCreateError;
          return repo.create(...args);
        },
        update: async (...args: unknown[]) => {
          mockSetUpdateCalls.push(args);
          if (mockSetUpdateError) throw mockSetUpdateError;
          return repo.update(...args);
        },
        delete: async (...args: unknown[]) => {
          mockSetDeleteCalls.push(args);
          if (mockSetDeleteError) throw mockSetDeleteError;
          return repo.delete(...args);
        },
      };
    },
  };
});

afterEach(() => {
  mockSetOnCalls = [];
  mockBeforeSetOn = null;
});

afterEach(() => {
  mockCreateCalls = [];
  mockSetUpdateCalls = [];
  mockSetDeleteCalls = [];
  mockCreateError = null;
  mockSetUpdateError = null;
  mockSetDeleteError = null;
});

// A database as a first launch makes it (both sets in), shared with the test.
async function preparedDatabase() {
  const { db, spy } = await sharedDatabase();
  // The test database is migrated already, so prepareDatabase would add nothing; put the sets in as it does.
  const sets = require('./storage/phraseSets');
  await sets.addChunkSet(db, require('./phraseSets/chunkSet').CHUNK_SET);
  await sets.addPhraseSet(db, require('./phraseSets/defaultSet').DEFAULT_SET);
  return { db, spy };
}

const DEFAULT_FIRST = require('./phraseSets/defaultSet').DEFAULT_SET.phrases[0].native as string;
const openSets = async () => {
  await fireEvent.press(screen.getByTestId('tab-sets'));
};
const setCount = async (db: { getAllAsync: (s: string, p: (string | number)[]) => Promise<unknown[]> }, setId: string) =>
  ((await db.getAllAsync('SELECT COUNT(*) AS n FROM phrases WHERE setId = ?', [setId])) as { n: number }[])[0].n;

describe('the phrase sets screen', () => {
  let handlers: (() => boolean | null | undefined)[] = [];
  let spyBack: jest.SpyInstance;
  beforeEach(() => {
    handlers = [];
    spyBack = jest.spyOn(BackHandler, 'addEventListener').mockImplementation(((_name: string, h: () => boolean) => {
      handlers.push(h);
      return {
        remove: () => {
          handlers = handlers.filter((x) => x !== h);
        },
      };
    }) as never);
  });
  afterEach(() => spyBack.mockRestore());
  async function pressBack(): Promise<boolean> {
    let handled = false;
    await act(async () => {
      for (const h of [...handlers].reverse()) {
        if (h()) {
          handled = true;
          break;
        }
      }
    });
    return handled;
  }

  test('back from the phrase sets', async () => {
    const { spy } = await preparedDatabase();
    await render(<App />);
    await screen.findByTestId('dashboard');
    await openSets();
    expect(screen.queryByTestId('back-button')).toBeNull();
    await fireEvent.press(screen.getByTestId('tab-home'));
    expect(screen.getByTestId('dashboard')).toBeTruthy();

    await fireEvent.press(screen.getByTestId('tab-sets'));
    expect(screen.getByRole('header', { name: 'フレーズ集' })).toBeTruthy();
    expect(await pressBack()).toBe(true);
    expect(screen.getByTestId('dashboard')).toBeTruthy();
    expect(screen.queryByTestId('set-default')).toBeNull();
    spy.mockRestore();
  });

  test('the book opens the phrase sets', async () => {
    const { spy } = await preparedDatabase();
    await render(<App />);
    await screen.findByTestId('dashboard');
    const book = screen.getByRole('tab', { name: 'フレーズ集' });
    expect(book).toBe(screen.getByTestId('tab-sets'));
    expect(book.props.accessibilityLabel).toBe('フレーズ集');
    expect(within(book).getByTestId('icon-book', { includeHiddenElements: true }).props.width).toBe(22);
    expect(screen.queryByTestId('add-button')).toBeNull();

    await fireEvent.press(book);
    expect(screen.getByRole('header', { name: 'フレーズ集' })).toBeTruthy();
    expect(screen.getByTestId('set-default')).toBeTruthy();
    expect(screen.queryByTestId('dashboard')).toBeNull();
    await fireEvent.press(screen.getByTestId('tab-home'));
    expect(screen.getByTestId('dashboard')).toBeTruthy();
    expect(screen.queryByTestId('set-default')).toBeNull();

    // The Android back does the same.
    await fireEvent.press(screen.getByTestId('tab-sets'));
    expect(screen.getByTestId('set-default')).toBeTruthy();
    expect(await pressBack()).toBe(true);
    expect(screen.getByTestId('dashboard')).toBeTruthy();
    expect(screen.queryByTestId('set-default')).toBeNull();
    // On home the key is left to the system.
    expect(await pressBack()).toBe(false);
    spy.mockRestore();
  });

  // ---- Spec 044: tags on phrase sets ----

  const filterIds = () => screen.getAllByTestId(/^tag-filter-/).map((n) => n.props.testID as string);
  const expectChip = (chip: { props: { style?: unknown; accessibilityState?: unknown } }, on: boolean) => {
    const style = styleOf(chip);
    expect(style).toMatchObject({ height: 40, borderRadius: PILL });
    if (on) {
      expect(style).toMatchObject({ backgroundColor: palette.leafPale, borderWidth: 2, borderColor: palette.text });
    } else {
      expect(style).toMatchObject({ backgroundColor: palette.card, borderWidth: 2, borderColor: palette.text });
    }
  };
  const chipText = (chip: Parameters<typeof within>[0], text: string) => styleOf(within(chip).getByText(text));
  const openedSets = async () => {
    const made = await preparedDatabase();
    await render(<App />);
    await screen.findByTestId('dashboard');
    await openSets();
    return made;
  };

  test('the tag row', async () => {
    const { spy } = await openedSets();
    expect(filterIds()).toEqual(['tag-filter-all', 'tag-filter-ビジネス', 'tag-filter-会議', 'tag-filter-日常']);
    const all = screen.getByTestId('tag-filter-all');
    expect(all.props.accessibilityRole).toBe('button');
    expect(all.props.accessibilityState).toMatchObject({ selected: true });
    expectChip(all, true);
    expect(chipText(all, 'すべて')).toMatchObject({ ...fonts.heavy });
    for (const t of ['ビジネス', '会議', '日常']) {
      const chip = screen.getByTestId(`tag-filter-${t}`);
      expect(chip.props.accessibilityRole).toBe('button');
      expect(chip.props.accessibilityState).toMatchObject({ selected: false });
      expectChip(chip, false);
      expect(chipText(chip, t)).toMatchObject({ color: palette.textSoft });
    }
    expect(screen.queryByText(/のフレーズ集 \d+つ/)).toBeNull();
    const order = treeOrder();
    expect(order.indexOf('#tag-filter-all')).toBeGreaterThan(order.indexOf('フレーズ集'));
    expect(order.indexOf('#tag-filter-日常')).toBeLessThan(order.indexOf('#set-default'));
    spy.mockRestore();
  });

  // ---- Spec 047: ON/OFF per phrase set ----

  const SETS = [
    ['default', '会議のひとこと', '30フレーズ', palette.sticker4],
    ['chunks-1', '型で言う', '37の型・74フレーズ', palette.sticker5],
  ] as const;
  const isChecked = (id: string) => screen.getByTestId(`set-switch-${id}`).props.accessibilityState?.checked;
  const hasMask = (card: Parameters<typeof within>[0]) => within(card).queryByTestId('leaf-mask', { includeHiddenElements: true }) !== null;

  test('the sets in the app', async () => {
    const { spy } = await openedSets();
    for (const [id, name, size, colour] of SETS) {
      const card = screen.getByTestId(`set-${id}`);
      expect(styleOf(card)).toMatchObject({ backgroundColor: colour, borderColor: palette.text, borderWidth: 2, borderRadius: RADIUS });
      expect(styleOf(card).borderStyle).not.toBe('dashed');
      expect(within(card).getByTestId('leaf-mark', { includeHiddenElements: true })).toBeTruthy();
      expect(hasMask(card)).toBe(false);
      expect(within(card).getByTestId('leaf-body', { includeHiddenElements: true }).props.fill).toEqual({
        type: 0,
        payload: processColor(palette.leafTurning),
      });
      expect(styleOf(within(card).getByText(name))).toMatchObject({ ...fonts.heavy, fontSize: 18 });
      expect(styleOf(within(card).getByText(size))).toMatchObject({ ...type.soft, fontSize: 14 });
      expect(within(card).getByTestId(`set-tags-${id}`)).toBeTruthy();

      const sw = within(card).getByTestId(`set-switch-${id}`);
      expect(sw.props.accessibilityRole).toBe('switch');
      expect(sw.props.accessibilityLabel).toBe(name);
      expect(sw.props.accessibilityState).toMatchObject({ checked: true });
      expect(screen.getByRole('switch', { name })).toBe(sw);
      const hit = styleOf(sw);
      expect(Number(hit.width ?? hit.minWidth)).toBeGreaterThanOrEqual(44);
      expect(Number(hit.height ?? hit.minHeight)).toBeGreaterThanOrEqual(44);
      expect(styleOf(within(sw).getByTestId(`set-switch-track-${id}`))).toMatchObject({
        width: 48,
        height: 28,
        borderRadius: PILL,
        borderWidth: 2,
        borderColor: palette.line,
        backgroundColor: palette.leafTurned,
      });
      expect(styleOf(within(sw).getByTestId(`set-switch-knob-${id}`))).toMatchObject({
        width: 20,
        height: 20,
        borderRadius: PILL,
        backgroundColor: palette.card,
        borderWidth: 1.5,
        borderColor: palette.line,
        alignSelf: 'flex-end',
      });
    }
    for (const [id, name] of [['default', '会議のひとこと'], ['chunks-1', '型で言う'], ['mine', '自分のフレーズ']] as const) {
      const card = screen.getByTestId(`set-${id}`);
      const open = within(card).getByTestId(`set-open-${id}`);
      expect(open.props.accessibilityRole).toBe('button');
      expect(open.props.accessibilityLabel).toBe(`${name}を開く`);
      expect(screen.getByRole('button', { name: `${name}を開く` })).toBe(open);
      // The switch is beside the open button, not inside it.
      expect(within(open).queryByTestId(`set-switch-${id}`)).toBeNull();
      expect(within(card).getByTestId(`set-switch-${id}`)).toBeTruthy();
      const chevron = within(card).getByTestId('icon-chevron', { includeHiddenElements: true });
      expect(chevron.props.width).toBe(22);
    }
    const chevronStrokes = propsUnder('icon-chevron')
      .map((p) => p.stroke)
      .filter((s) => s !== undefined);
    expect(chevronStrokes.length).toBeGreaterThanOrEqual(3);
    for (const stroke of chevronStrokes) expect(stroke).toEqual({ type: 0, payload: processColor(palette.textSoft) });
    const leafTurning = { type: 0, payload: processColor(palette.leafTurning) };
    expect(within(screen.getByTestId('set-mine')).getByTestId('leaf-body', { includeHiddenElements: true }).props.fill).toEqual(leafTurning);
    const order = treeOrder();
    expect(order.indexOf('#set-default')).toBeLessThan(order.indexOf('#set-chunks-1'));
    expect(order.indexOf('#set-chunks-1')).toBeLessThan(order.indexOf('#set-mine'));
    for (const gone of ['入っているフレーズ集', '足せるフレーズ集', '自分で足したフレーズは、フレーズ集には入らず一覧に残ります。', 'ありません']) {
      expect(screen.queryByText(gone)).toBeNull();
    }
    for (const id of ['default', 'chunks-1']) {
      for (const prefix of ['remove-', 'add-', 'tags-']) expect(screen.queryByTestId(`${prefix}${id}`)).toBeNull();
    }
    expect(screen.queryByTestId('remove-dialog')).toBeNull();
    expect(screen.queryByTestId('tags-sheet')).toBeNull();
    spy.mockRestore();
  });

  test('the tags on the cards', async () => {
    const { spy } = await openedSets();
    // The chips of a card: each holds a layer first and the text after it.
    type Node = { props: Record<string, unknown>; children?: (Node | string)[] | null };
    function findTagChips(id: string) {
      let row: Node | null = null;
      const walk = (n: Node | string | null | undefined) => {
        if (!n || typeof n === 'string' || row) return;
        if (n.props.testID === `set-tags-${id}`) row = n;
        n.children?.forEach(walk);
      };
      [screen.toJSON()].flat().forEach((n) => walk(n as unknown as Node));
      return ((row as Node | null)?.children ?? []).map((c) => {
        const chip = c as Node;
        const [layer, text] = chip.children as Node[];
        return { chip: styleOf(chip), layer: styleOf(layer), textStyle: styleOf(text), text: (text.children as string[])[0] };
      });
    }
    const check = () => {
      for (const [id, tags] of [
        ['default', ['ビジネス', '会議']],
        ['chunks-1', ['ビジネス', '日常']],
      ] as const) {
        const chips = findTagChips(id);
        expect(chips.map((c) => c.text)).toEqual(tags);
        for (const c of chips) {
          expect(c.chip).toMatchObject({ borderRadius: PILL, overflow: 'hidden' });
          expect(c.layer).toMatchObject({ backgroundColor: palette.card, opacity: 0.7 });
          expect(c.textStyle).toMatchObject({ fontSize: 12, color: palette.textSoft });
        }
        const order = treeOrder();
        expect(order.indexOf(`#set-tags-${id}`)).toBeGreaterThan(order.indexOf(id === 'default' ? '30フレーズ' : '37の型・74フレーズ'));
      }
    };
    check();
    // A set that is off has them too.
    await fireEvent.press(screen.getByTestId('set-switch-default'));
    await act(async () => {});
    check();
    spy.mockRestore();
  });

  test('narrowing by a tag', async () => {
    const { spy } = await openedSets();
    await fireEvent.press(screen.getByTestId('tag-filter-会議'));
    expect(screen.getByTestId('tag-filter-会議').props.accessibilityState).toMatchObject({ selected: true });
    expect(screen.getByTestId('tag-filter-all').props.accessibilityState).toMatchObject({ selected: false });
    expectChip(screen.getByTestId('tag-filter-会議'), true);
    expect(screen.getByTestId('set-default')).toBeTruthy();
    expect(screen.getByTestId('set-switch-default')).toBeTruthy();
    expect(screen.queryByTestId('set-chunks-1')).toBeNull();
    expect(screen.queryByTestId('set-switch-chunks-1')).toBeNull();
    const count = screen.getByText('「会議」のフレーズ集 1つ');
    expect(styleOf(count)).toMatchObject(type.soft);
    const order = treeOrder();
    expect(order.indexOf('#tag-filter-日常')).toBeLessThan(order.indexOf('「会議」のフレーズ集 1つ'));
    expect(order.indexOf('「会議」のフレーズ集 1つ')).toBeLessThan(order.indexOf('#set-default'));

    await fireEvent.press(screen.getByTestId('tag-filter-会議'));
    expect(screen.getByTestId('set-default')).toBeTruthy();
    expect(screen.getByTestId('set-chunks-1')).toBeTruthy();
    expect(screen.queryByText(/のフレーズ集 \d+つ/)).toBeNull();
    expect(screen.getByTestId('tag-filter-all').props.accessibilityState).toMatchObject({ selected: true });

    await fireEvent.press(screen.getByTestId('tag-filter-ビジネス'));
    expect(screen.getByText('「ビジネス」のフレーズ集 2つ')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('tag-filter-日常'));
    expect(screen.queryByTestId('set-default')).toBeNull();
    expect(screen.getByText('「日常」のフレーズ集 1つ')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('tag-filter-all'));

    // With default off, 会議 still shows it, with its switch.
    await fireEvent.press(screen.getByTestId('set-switch-default'));
    await act(async () => {});
    await fireEvent.press(screen.getByTestId('tag-filter-会議'));
    expect(screen.getByTestId('set-default')).toBeTruthy();
    expect(isChecked('default')).toBe(false);
    expect(screen.queryByTestId('set-chunks-1')).toBeNull();
    expect(screen.queryByText('ありません')).toBeNull();
    // Pressing it from here turns it on.
    await fireEvent.press(screen.getByTestId('set-switch-default'));
    await act(async () => {});
    expect(isChecked('default')).toBe(true);
    spy.mockRestore();
  });

  test('no set', async () => {
    const { db, spy } = await preparedDatabase();
    await db.runAsync('DELETE FROM phrases WHERE setId IS NOT NULL', []);
    await render(<App />);
    await screen.findByTestId('dashboard');
    await openSets();
    // 自分のフレーズ is always there, so there is no 「ありません」.
    expect(screen.queryByText('ありません')).toBeNull();
    expect(within(screen.getByTestId('set-mine')).getByText('0フレーズ')).toBeTruthy();
    expect(screen.getAllByRole('switch')).toHaveLength(1);
    expect(screen.getByTestId('set-switch-mine')).toBeTruthy();
    expect(screen.queryByTestId('set-default')).toBeNull();
    expect(screen.queryByTestId('set-chunks-1')).toBeNull();
    spy.mockRestore();
  });

  test('turning a set off and on', async () => {
    const { db, spy } = await preparedDatabase();
    // One attempt on a phrase of the set, written before the app reads, so that its count can be checked after the set is off.
    const chunk = ((await db.getAllAsync('SELECT id, target FROM phrases WHERE setId = ? LIMIT 1', ['chunks-1'])) as { id: string; target: string }[])[0];
    await db.runAsync('INSERT INTO attempts (id, phraseId, result, at) VALUES (?, ?, ?, ?)', ['seed-1', chunk.id, 'ok', new Date().toISOString()]);
    await render(<App />);
    await screen.findByTestId('dashboard');
    await openSets();
    // The save is held back, so that what the screen shows meanwhile can be seen.
    const held = deferredPromise();
    mockBeforeSetOn = () => held.promise;
    await pressTwice(screen.getByTestId('set-switch-chunks-1'));
    expect(isChecked('chunks-1')).toBe(false);
    expect(mockSetOnCalls).toEqual([['chunks-1', false]]);
    // A press while the save runs does nothing.
    await fireEvent.press(screen.getByTestId('set-switch-default'));
    expect(mockSetOnCalls).toEqual([['chunks-1', false]]);
    expect(isChecked('default')).toBe(true);
    await act(async () => {
      held.resolve();
    });
    mockBeforeSetOn = null;
    expect(mockSetOnCalls).toEqual([['chunks-1', false]]);
    expect(await db.getAllAsync('SELECT setId FROM set_off', [])).toEqual([{ setId: 'chunks-1' }]);

    expect(isChecked('chunks-1')).toBe(false);
    expect(screen.getByRole('switch', { name: '型で言う' }).props.accessibilityState).toMatchObject({ checked: false });
    expect(styleOf(screen.getByTestId('set-switch-track-chunks-1'))).toMatchObject({ backgroundColor: palette.leafOff, width: 48, height: 28 });
    expect(styleOf(screen.getByTestId('set-switch-knob-chunks-1')).alignSelf).toBe('flex-start');
    const card = screen.getByTestId('set-chunks-1');
    expect(styleOf(card)).toMatchObject({ backgroundColor: palette.card, borderStyle: 'dashed', borderWidth: 2, borderColor: palette.textSoft, borderRadius: RADIUS });
    expect(styleOf(within(card).getByText('型で言う')).color).toBe(palette.textSoft);
    expect(styleOf(within(card).getByText('37の型・74フレーズ')).color).toBe(palette.textSoft);
    expect(hasMask(card)).toBe(true);
    expect(hasMask(screen.getByTestId('set-default'))).toBe(false);
    // The other set is as it was.
    expect(isChecked('default')).toBe(true);
    expect(styleOf(screen.getByTestId('set-default')).backgroundColor).toBe(palette.sticker4);

    // The contents: the phrases of the set keep their cards and count; a card has no leaf (R-30).
    await fireEvent.press(screen.getByTestId('tab-home'));
    await screen.findByTestId('dashboard');
    await openSet('chunks-1');
    const cards = () => screen.getAllByTestId('phrase-card');
    const chunkCard = () => cards().find((c) => within(c).queryByText(chunk.target) !== null)!;
    expect(within(chunkCard()).getByTestId('said-count').props.children).toBe('1回');
    expect(cards()).toHaveLength(74);
    expect(screen.queryAllByTestId(/^leaf-/, { includeHiddenElements: true })).toHaveLength(0);
    await goHome();
    await openSet('default');
    const defaultCard = cards().find((c) => within(c).queryByText(DEFAULT_FIRST) !== null)!;
    expect(within(defaultCard).queryAllByTestId(/^leaf-/, { includeHiddenElements: true })).toHaveLength(0);
    await goHome();

    // Turning the set on again.
    await openSets();
    await fireEvent.press(screen.getByTestId('set-switch-chunks-1'));
    await act(async () => {});
    expect(isChecked('chunks-1')).toBe(true);
    expect(mockSetOnCalls).toEqual([
      ['chunks-1', false],
      ['chunks-1', true],
    ]);
    expect(styleOf(screen.getByTestId('set-switch-track-chunks-1')).backgroundColor).toBe(palette.leafTurned);
    expect(styleOf(screen.getByTestId('set-switch-knob-chunks-1')).alignSelf).toBe('flex-end');
    expect(styleOf(screen.getByTestId('set-chunks-1')).backgroundColor).toBe(palette.sticker5);
    expect(hasMask(screen.getByTestId('set-chunks-1'))).toBe(false);
    await fireEvent.press(screen.getByTestId('tab-home'));
    await openSet('chunks-1');
    expect(screen.getAllByTestId('phrase-card')).toHaveLength(74);
    expect(await db.getAllAsync('SELECT setId FROM set_off', [])).toEqual([]);
    expect(await setCount(db, 'chunks-1')).toBe(74);
    spy.mockRestore();
  });

  test('a phrase of a set that is off keeps its count', async () => {
    const { db, spy } = await preparedDatabase();
    const chunk = ((await db.getAllAsync('SELECT id, target FROM phrases WHERE setId = ? LIMIT 1', ['chunks-1'])) as { id: string; target: string }[])[0];
    await db.runAsync('INSERT INTO attempts (id, phraseId, result, at) VALUES (?, ?, ?, ?)', ['seed-1', chunk.id, 'ok', new Date().toISOString()]);
    await db.runAsync('INSERT INTO set_off (setId) VALUES (?)', ['chunks-1']);
    await render(<App />);
    await screen.findByTestId('dashboard');
    await openSet('chunks-1');
    const card = screen.getAllByTestId('phrase-card').find((c) => within(c).queryByText(chunk.target) !== null)!;
    expect(within(card).queryAllByTestId(/^leaf-/, { includeHiddenElements: true })).toHaveLength(0);
    expect(within(card).getByTestId('said-count').props.children).toBe('1回');
    spy.mockRestore();
  });

  test('a failed switch', async () => {
    const { db, spy } = await openedSets();
    mockBeforeSetOn = async () => {
      throw new Error('disk full');
    };
    await fireEvent.press(screen.getByTestId('set-switch-chunks-1'));
    const failed = await screen.findByText('切り替えられませんでした');
    expect(styleOf(failed)).toMatchObject(type.soft);
    expect(isChecked('chunks-1')).toBe(true);
    expect(styleOf(screen.getByTestId('set-switch-track-chunks-1')).backgroundColor).toBe(palette.leafTurned);
    expect(styleOf(screen.getByTestId('set-chunks-1')).backgroundColor).toBe(palette.sticker5);
    expect(await db.getAllAsync('SELECT setId FROM set_off', [])).toEqual([]);
    const order = treeOrder();
    expect(order.indexOf('#set-chunks-1')).toBeLessThan(order.indexOf('切り替えられませんでした'));

    // A switch that works afterwards clears the message.
    mockBeforeSetOn = null;
    await fireEvent.press(screen.getByTestId('set-switch-chunks-1'));
    await act(async () => {});
    expect(screen.queryByText('切り替えられませんでした')).toBeNull();
    expect(isChecked('chunks-1')).toBe(false);
    spy.mockRestore();
  });

  describe('practice', () => {
    // Both sets in, no phrase of the default set, and one phrase of one's own.
    async function onlyChunksAndOwn() {
      const made = await preparedDatabase();
      await made.db.runAsync('DELETE FROM phrases WHERE setId = ?', ['default']);
      await made.db.runAsync(
        'INSERT INTO phrases (id, native, target, nativeLang, targetLang, createdAt) VALUES (?, ?, ?, ?, ?, ?)',
        ['own-1', 'おはよう', 'Good morning', 'ja', 'en', '2026-01-01T00:00:00.000Z'],
      );
      return made;
    }

    test('practice leaves out a set that is off', async () => {
      const { db, spy } = await onlyChunksAndOwn();
      await db.runAsync('INSERT INTO set_off (setId) VALUES (?)', ['chunks-1']);
      jest.useFakeTimers();
      fakeTimers = true;
      await render(<App />);
      await screen.findByText('練習を始める');
      expect(screen.queryByTestId('home-scenes')).toBeNull();
      await fireEvent.press(screen.getByText('練習を始める'));
      await reveal();
      expect(screen.getByTestId('native-sentence').props.children).toBe('おはよう');
      await fireEvent.press(screen.getByText('言えた'));
      // The only phrase that is on is done: no phrase of the set that is off came after it.
      expect(await screen.findByText('1フレーズ、口に出した！')).toBeTruthy();
      expect(screen.getAllByTestId('end-mark-ok')).toHaveLength(1);
      expect(screen.getByText('Good morning')).toBeTruthy();
      spy.mockRestore();
    });

    test('practice with the set on has both', async () => {
      const { spy } = await onlyChunksAndOwn();
      jest.useFakeTimers();
      fakeTimers = true;
      await render(<App />);
      await screen.findByText('練習を始める');
      expect(screen.getByTestId('home-scenes')).toBeTruthy();
      spy.mockRestore();
    });

    test('nothing to practise with every set off', async () => {
      const { db, spy } = await preparedDatabase();
      await db.runAsync('INSERT INTO set_off (setId) VALUES (?), (?)', ['default', 'chunks-1']);
      await render(<App />);
      await screen.findByTestId('dashboard');
      expect(screen.queryByText('練習を始める')).toBeNull();
      expect(screen.queryByTestId('home-scenes')).toBeNull();
      // The phrases are still in the contents.
      await openSet('default');
      expect(screen.getAllByTestId('phrase-card')).toHaveLength(30);
      await goHome();
      await openSet('chunks-1');
      expect(screen.getAllByTestId('phrase-card')).toHaveLength(74);
      await goHome();

      // Turning one on brings the buttons back, with no restart.
      await openSets();
      await fireEvent.press(screen.getByTestId('set-switch-default'));
      await act(async () => {});
      await fireEvent.press(screen.getByTestId('tab-home'));
      expect(screen.getByText('練習を始める')).toBeTruthy();
      expect(screen.queryByTestId('home-scenes')).toBeNull();
      spy.mockRestore();
    });

    test('a phrase of one\'s own keeps 練習する with every set off', async () => {
      const { db, spy } = await preparedDatabase();
      await db.runAsync('INSERT INTO set_off (setId) VALUES (?), (?)', ['default', 'chunks-1']);
      await db.runAsync(
        'INSERT INTO phrases (id, native, target, nativeLang, targetLang, createdAt) VALUES (?, ?, ?, ?, ?, ?)',
        ['own-1', 'おはよう', 'Good morning', 'ja', 'en', '2026-01-01T00:00:00.000Z'],
      );
      await render(<App />);
      await screen.findByTestId('dashboard');
      expect(screen.getByText('練習を始める')).toBeTruthy();
      expect(screen.queryByTestId('home-scenes')).toBeNull();
      spy.mockRestore();
    });
  });

  // ---- Spec 048: the contents of a phrase set, and 自分のフレーズ ----

  const OWN = [
    ['own-1', 'おはよう', 'Good morning', '2026-01-01T00:00:00.000Z'],
    ['own-2', 'ありがとう', 'Thank you', '2026-01-02T00:00:00.000Z'],
  ];
  async function withOwn() {
    const made = await preparedDatabase();
    for (const row of OWN) {
      await made.db.runAsync(
        'INSERT INTO phrases (id, native, target, nativeLang, targetLang, createdAt) VALUES (?, ?, ?, ?, ?, ?)',
        [...row.slice(0, 3), 'ja', 'en', row[3]],
      );
    }
    return made;
  }
  const openedMine = async () => {
    const made = await withOwn();
    await render(<App />);
    await screen.findByTestId('dashboard');
    await openSets();
    await fireEvent.press(screen.getByTestId('set-open-mine'));
    return made;
  };
  const saidOnce = async (db: Awaited<ReturnType<typeof preparedDatabase>>['db'], phraseId: string) =>
    db.runAsync('INSERT INTO attempts (id, phraseId, result, at) VALUES (?, ?, ?, ?)', [`seed-${phraseId}`, phraseId, 'ok', new Date().toISOString()]);
  const contentsNatives = () => screen.queryAllByTestId('phrase-native').map((n) => n.props.children);

  test('自分のフレーズ on the sets screen', async () => {
    const { spy } = await withOwn();
    await render(<App />);
    await screen.findByTestId('dashboard');
    await openSets();
    const card = screen.getByTestId('set-mine');
    expect(styleOf(card)).toMatchObject({ backgroundColor: palette.sticker1, borderColor: palette.text, borderWidth: 2, borderRadius: RADIUS });
    expect(within(card).getByText('自分のフレーズ')).toBeTruthy();
    expect(within(card).getByText('2フレーズ')).toBeTruthy();
    const sw = within(card).getByTestId('set-switch-mine');
    expect(sw.props.accessibilityLabel).toBe('自分のフレーズ');
    expect(screen.getByRole('switch', { name: '自分のフレーズ' })).toBe(sw);
    expect(sw.props.accessibilityState).toMatchObject({ checked: true });
    for (const gone of ['remove-mine', 'tags-mine', 'set-tags-mine']) expect(screen.queryByTestId(gone)).toBeNull();
    expect(within(card).queryByRole('button', { name: '直す' })).toBeNull();

    // A tag hides it.
    await fireEvent.press(screen.getByTestId('tag-filter-会議'));
    expect(screen.queryByTestId('set-mine')).toBeNull();
    await fireEvent.press(screen.getByTestId('tag-filter-all'));
    expect(screen.getByTestId('set-mine')).toBeTruthy();

    // Off: the look of a set that is off, and a masked leaf.
    await fireEvent.press(screen.getByTestId('set-switch-mine'));
    await act(async () => {});
    expect(isChecked('mine')).toBe(false);
    expect(styleOf(screen.getByTestId('set-mine'))).toMatchObject({ backgroundColor: palette.card, borderStyle: 'dashed', borderWidth: 2, borderColor: palette.textSoft });
    expect(hasMask(screen.getByTestId('set-mine'))).toBe(true);
    expect(mockSetOnCalls).toEqual([['mine', false]]);
    spy.mockRestore();
  });

  test('the contents of a set of the app', async () => {
    const { db, spy } = await withOwn();
    const first = ((await db.getAllAsync('SELECT id FROM phrases WHERE setId = ? ORDER BY createdAt DESC, rowid DESC LIMIT 1', ['default'])) as { id: string }[])[0];
    await saidOnce(db, first.id);
    await render(<App />);
    await screen.findByTestId('dashboard');
    await openSets();
    // The switch only switches.
    await fireEvent.press(screen.getByTestId('set-switch-default'));
    await act(async () => {});
    expect(screen.queryByTestId('set-contents')).toBeNull();
    await fireEvent.press(screen.getByTestId('set-switch-default'));
    await act(async () => {});
    expect(screen.queryByTestId('set-contents')).toBeNull();

    await fireEvent.press(screen.getByTestId('set-open-default'));
    expect(screen.getByRole('header', { name: '会議のひとこと' })).toBeTruthy();
    expect(styleOf(screen.getByRole('header', { name: '会議のひとこと' }))).toMatchObject({ ...fonts.heavy, fontSize: 20 });
    expect(screen.getByTestId('set-tags-default')).toBeTruthy();
    expect(screen.getByText('ビジネス')).toBeTruthy();
    expect(screen.getByText('会議')).toBeTruthy();
    const ids = (await require('./storage/phraseSetRepository').phraseSetRepository(db).phraseIds('default')) as string[];
    const cards = screen.getAllByTestId('phrase-card');
    expect(cards).toHaveLength(ids.length);
    expect(ids).toHaveLength(30);
    cards.forEach((c, i) => expect(styleOf(c).backgroundColor).toBe(stickerAt(i)));
    const rows = (await db.getAllAsync('SELECT id, native, target FROM phrases WHERE setId = ?', ['default'])) as { id: string; native: string; target: string }[];
    const row = (id: string) => rows.find((r) => r.id === id)!;
    ids.forEach((id, i) => {
      expect(within(cards[i]).getByTestId('phrase-native').props.children).toBe(row(id).native);
    });
    expect(within(cards[0]).getByText(row(ids[0]).target)).toBeTruthy();
    expect(within(cards[0]).getByTestId('said-count').props.children).toBe('1回');
    expect(screen.getAllByTestId('said-count')).toHaveLength(1);
    expect(screen.queryByRole('button', { name: '直す' })).toBeNull();
    expect(screen.queryByTestId('set-add-phrase')).toBeNull();
    expect(screen.queryByRole('switch')).toBeNull();
    expect(screen.getByText('アプリに入っているフレーズ集は、直したりフレーズを足したりできません。')).toBeTruthy();
    expect(styleOf(screen.getByText('アプリに入っているフレーズ集は、直したりフレーズを足したりできません。'))).toMatchObject(type.soft);
    // The phrases of one's own are not here.
    expect(screen.queryByText('ありがとう')).toBeNull();

    // The chevron opens it too.
    await fireEvent.press(screen.getByTestId('back-button'));
    expect(screen.queryByTestId('set-contents')).toBeNull();
    const chevron = within(screen.getByTestId('set-default')).getByTestId('icon-chevron', { includeHiddenElements: true });
    await fireEvent.press(chevron);
    expect(screen.getByRole('header', { name: '会議のひとこと' })).toBeTruthy();
    spy.mockRestore();
  });

  test('the contents of 自分のフレーズ', async () => {
    const { db, spy } = await openedMine();
    await saidOnce(db, 'own-1');
    expect(screen.getByRole('header', { name: '自分のフレーズ' })).toBeTruthy();
    expect(screen.queryByTestId('set-tags-mine')).toBeNull();
    // Newest first.
    expect(contentsNatives()).toEqual(['ありがとう', 'おはよう']);
    expect(screen.getAllByRole('button', { name: '直す' })).toHaveLength(2);
    expect(screen.getByTestId('set-add-phrase')).toBeTruthy();
    expect(screen.getByText('フレーズを足す')).toBeTruthy();
    expect(within(screen.getByTestId('set-add-phrase')).getByTestId('icon-plus', { includeHiddenElements: true })).toBeTruthy();
    expect(screen.queryByRole('switch')).toBeNull();
    expect(screen.queryByText('アプリに入っているフレーズ集は、直したりフレーズを足したりできません。')).toBeNull();
    expect(screen.queryByText('最初の1枚から。')).toBeNull();
    // Only the header's back button is at the top.
    expect(screen.queryByTestId('settings-button')).toBeNull();
    const back = screen.getByTestId('back-button');
    let top = back.parent;
    while (top && within(top).queryByRole('header', { name: '自分のフレーズ' }) === null) top = top.parent;
    expect(top).toBeTruthy();
    expect(within(top!).getAllByRole('button')).toEqual([back]);
    spy.mockRestore();
  });

  test('adding, editing and deleting from 自分のフレーズ', async () => {
    const { spy } = await openedMine();
    await fireEvent.press(screen.getByTestId('set-add-phrase'));
    expect(screen.getByRole('header', { name: 'フレーズを足す' })).toBeTruthy();
    await register('駅はどこですか', 'Where is the station?');
    await screen.findByText('足しました');
    await fireEvent.press(screen.getByTestId('back-button'));
    expect(screen.getByTestId('set-contents')).toBeTruthy();
    expect(contentsNatives()).toEqual(['駅はどこですか', 'ありがとう', 'おはよう']);

    await fireEvent.press(within(screen.getAllByTestId('phrase-card')[0]).getByRole('button', { name: '直す' }));
    expect(screen.getByRole('header', { name: 'フレーズを直す' })).toBeTruthy();
    await fireEvent.changeText(screen.getByTestId('edit-target-input'), "Where's the station?");
    await fireEvent.press(screen.getByText('保存'));
    expect(await screen.findByTestId('set-contents')).toBeTruthy();
    expect(screen.getByText("Where's the station?")).toBeTruthy();
    expect(screen.queryByText('Where is the station?')).toBeNull();

    await fireEvent.press(within(screen.getAllByTestId('phrase-card')[0]).getByRole('button', { name: '直す' }));
    await fireEvent.press(screen.getByText('このフレーズを消す'));
    await fireEvent.press(screen.getByText('消す'));
    expect(await screen.findByTestId('set-contents')).toBeTruthy();
    expect(contentsNatives()).toEqual(['ありがとう', 'おはよう']);
    spy.mockRestore();
  });

  test('adding several from 自分のフレーズ', async () => {
    const { spy } = await openedMine();
    await fireEvent.press(screen.getByTestId('set-add-phrase'));
    await fireEvent.press(screen.getByText('まとめて足す'));
    await readText('駅はどこですか / Where is the station?\nいくらですか / How much is it?');
    await fireEvent.press(screen.getByText('2組を登録'));
    expect(await screen.findByTestId('set-contents')).toBeTruthy();
    expect(contentsNatives()).toEqual(['駅はどこですか', 'いくらですか', 'ありがとう', 'おはよう']);
    spy.mockRestore();
  });

  test('an empty 自分のフレーズ', async () => {
    const { spy } = await preparedDatabase();
    await render(<App />);
    await screen.findByTestId('dashboard');
    await openSets();
    await fireEvent.press(screen.getByTestId('set-open-mine'));
    expect(styleOf(screen.getByText('最初の1枚から。'))).toMatchObject(type.soft);
    expect(screen.getByTestId('set-add-phrase')).toBeTruthy();
    expect(screen.queryByTestId('phrase-card')).toBeNull();
    spy.mockRestore();
  });

  test('the contents of a set that is off', async () => {
    const { db, spy } = await withOwn();
    await db.runAsync('INSERT INTO set_off (setId) VALUES (?)', ['chunks-1']);
    await render(<App />);
    await screen.findByTestId('dashboard');
    await openSets();
    await fireEvent.press(screen.getByTestId('set-open-chunks-1'));
    expect(screen.getAllByTestId('phrase-card')).toHaveLength(74);
    expect(screen.queryAllByTestId(/^leaf-/, { includeHiddenElements: true })).toHaveLength(0);
    await fireEvent.press(screen.getByTestId('back-button'));
    await fireEvent.press(screen.getByTestId('set-switch-mine'));
    await act(async () => {});
    await fireEvent.press(screen.getByTestId('set-open-mine'));
    expect(screen.getAllByTestId('phrase-card')).toHaveLength(2);
    expect(screen.queryAllByTestId(/^leaf-/, { includeHiddenElements: true })).toHaveLength(0);
    spy.mockRestore();
  });

  test('back from the contents', async () => {
    const { spy } = await withOwn();
    await render(<App />);
    await screen.findByTestId('dashboard');
    await openSets();
    await fireEvent.press(screen.getByTestId('set-open-default'));
    expect(screen.getByTestId('set-contents')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: '戻る' }));
    expect(screen.queryByTestId('set-contents')).toBeNull();
    expect(screen.getByTestId('set-default')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('set-open-mine'));
    expect(await pressBack()).toBe(true);
    expect(screen.queryByTestId('set-contents')).toBeNull();
    expect(screen.getByRole('header', { name: 'フレーズ集' })).toBeTruthy();
    expect(screen.getByTestId('set-mine')).toBeTruthy();
    spy.mockRestore();
  });

  test('back to the contents', async () => {
    const { spy } = await openedMine();
    await fireEvent.press(screen.getByTestId('set-add-phrase'));
    expect(await pressBack()).toBe(true);
    expect(screen.getByTestId('set-contents')).toBeTruthy();

    await fireEvent.press(screen.getByTestId('set-add-phrase'));
    await fireEvent.press(screen.getByText('まとめて足す'));
    expect(await pressBack()).toBe(true);
    expect(screen.getByRole('header', { name: 'フレーズを足す' })).toBeTruthy();
    expect(await pressBack()).toBe(true);
    expect(screen.getByTestId('set-contents')).toBeTruthy();

    await fireEvent.press(within(screen.getAllByTestId('phrase-card')[0]).getByRole('button', { name: '直す' }));
    expect(await pressBack()).toBe(true);
    expect(screen.getByTestId('set-contents')).toBeTruthy();
    expect(contentsNatives()).toEqual(['ありがとう', 'おはよう']);
    spy.mockRestore();
  });

  test('自分のフレーズ off', async () => {
    const { db, spy } = await preparedDatabase();
    await db.runAsync('DELETE FROM phrases WHERE setId = ?', ['chunks-1']);
    await db.runAsync('DELETE FROM phrases WHERE setId = ?', ['default']);
    await db.runAsync(
      'INSERT INTO phrases (id, native, target, nativeLang, targetLang, createdAt) VALUES (?, ?, ?, ?, ?, ?)',
      ['own-1', 'おはよう', 'Good morning', 'ja', 'en', '2026-01-01T00:00:00.000Z'],
    );
    jest.useFakeTimers();
    fakeTimers = true;
    await render(<App />);
    await screen.findByText('練習を始める');
    await openSets();
    await fireEvent.press(screen.getByTestId('set-switch-mine'));
    await act(async () => {});
    expect(await db.getAllAsync('SELECT setId FROM set_off', [])).toEqual([{ setId: 'mine' }]);
    await fireEvent.press(screen.getByTestId('tab-home'));
    // No phrase to practise; the phrase is still in the contents.
    expect(screen.queryByText('練習を始める')).toBeNull();
    await openMine();
    expect(screen.getAllByTestId('phrase-card')).toHaveLength(1);
    await goHome();

    // On again: practised.
    await openSets();
    await fireEvent.press(screen.getByTestId('set-switch-mine'));
    await act(async () => {});
    await fireEvent.press(screen.getByTestId('tab-home'));
    await openMine();
    expect(screen.getAllByTestId('phrase-card')).toHaveLength(1);
    await goHome();
    await fireEvent.press(screen.getByText('練習を始める'));
    await reveal();
    expect(screen.getByTestId('native-sentence').props.children).toBe('おはよう');
    spy.mockRestore();
  });

  test("自分のフレーズ off, the app's phrases on", async () => {
    const { db, spy } = await preparedDatabase();
    await db.runAsync('DELETE FROM phrases WHERE setId = ?', ['chunks-1']);
    // Older than every phrase of default: it would be first in the session if the switch were ignored.
    await db.runAsync(
      'INSERT INTO phrases (id, native, target, nativeLang, targetLang, createdAt) VALUES (?, ?, ?, ?, ?, ?)',
      ['own-1', 'おはよう', 'Good morning', 'ja', 'en', '2000-01-01T00:00:00.000Z'],
    );
    jest.useFakeTimers();
    fakeTimers = true;
    await render(<App />);
    await screen.findByText('練習を始める');
    await openSets();
    await fireEvent.press(screen.getByTestId('set-switch-mine'));
    await act(async () => {});
    expect(await db.getAllAsync('SELECT setId FROM set_off', [])).toEqual([{ setId: 'mine' }]);
    await fireEvent.press(screen.getByTestId('tab-home'));
    await fireEvent.press(screen.getByText('練習を始める'));
    for (let i = 0; i < PRACTICE_SIZE; i++) {
      await reveal();
      expect(screen.getByTestId('native-sentence').props.children).not.toBe('おはよう');
      await fireEvent.press(screen.getByText('言えた'));
    }
    expect(await screen.findByText(`${PRACTICE_SIZE}フレーズ、口に出した！`)).toBeTruthy();
    expect(screen.queryByTestId('native-sentence')).toBeNull();
    spy.mockRestore();
  });

  test('the contents look themed', async () => {
    const { spy } = await openedMine();
    expectEveryTextThemed();
    await fireEvent.press(screen.getByTestId('back-button'));
    await fireEvent.press(screen.getByTestId('set-open-default'));
    expectEveryTextThemed();
    spy.mockRestore();
  });

  test('the switches look themed', async () => {
    const { spy } = await openedSets();
    await fireEvent.press(screen.getByTestId('set-switch-chunks-1'));
    await act(async () => {});
    expect(isChecked('chunks-1')).toBe(false);
    expectEveryTextThemed();
    await fireEvent.press(screen.getByTestId('tag-filter-会議'));
    expectEveryTextThemed();
    spy.mockRestore();
  });

  // ---- Spec 049: phrase sets of one's own ----

  // Sets are made through the real gateway (not the counted one), before the app reads.
  const actualSets = (db: unknown) => jest.requireActual('./storage/phraseSetRepository').phraseSetRepository(db);
  const actualPhrases = (db: unknown) => jest.requireActual('./storage/phraseRepository').phraseRepository(db);
  async function seedSet(db: unknown, name: string, tags: string[] = [], phrases: [string, string][] = []): Promise<string> {
    const id = (await actualSets(db).create(name, tags)) as string;
    for (const [native, target] of phrases) await actualPhrases(db).add({ native, target }, id);
    return id;
  }
  const THREE_PHRASES: [string, string][] = [
    ['ひとつ', 'one'],
    ['ふたつ', 'two'],
    ['みっつ', 'three'],
  ];
  // Newest first.
  const THREE_NATIVES = ['みっつ', 'ふたつ', 'ひとつ'];
  const sheet = () => screen.getByTestId('set-sheet');
  const inSheet = () => within(sheet());
  const dialog = () => screen.getByTestId('set-delete-dialog');
  const choice = (tag: string) => screen.getByTestId(`tag-choice-${tag}`);
  const choiceIds = () => screen.getAllByTestId(/^tag-choice-/).map((n) => n.props.testID as string);
  const isOn = (tag: string) => choice(tag).props.accessibilityState?.checked;
  const typeName = (value: string) => fireEvent.changeText(screen.getByTestId('set-name-input'), value);
  const addTag = async (value: string) => {
    await fireEvent.changeText(screen.getByTestId('new-tag-input'), value);
    await fireEvent.press(screen.getByTestId('new-tag-add'));
  };
  const primary = (label: string) => inSheet().getByRole('button', { name: label });
  const isDisabled = (button: { props: { accessibilityState?: { disabled?: boolean } } }) => button.props.accessibilityState?.disabled === true;
  const phraseSetRows = async (db: { getAllAsync: (s: string, p: (string | number)[]) => Promise<unknown[]> }) =>
    (await db.getAllAsync('SELECT id, name FROM phrase_sets ORDER BY rowid', [])) as { id: string; name: string }[];
  const expectField = (testID: string) => {
    expect(styleOf(screen.getByTestId(testID))).toMatchObject({
      ...fonts.body,
      fontSize: 16,
      color: palette.text,
      minHeight: 48,
      paddingHorizontal: 16,
      backgroundColor: palette.card,
      borderWidth: 2,
      borderColor: palette.line,
      borderRadius: PILL,
    });
  };
  const expectChoice = (tag: string, on: boolean) => {
    const chip = choice(tag);
    expect(chip.props.accessibilityRole).toBe('checkbox');
    expect(chip.props.accessibilityState).toMatchObject({ checked: on });
    expect(styleOf(chip)).toMatchObject({ height: 40, borderRadius: PILL, paddingHorizontal: 16 });
    if (on) {
      expect(styleOf(chip)).toMatchObject({ backgroundColor: palette.leafPale, borderWidth: 2, borderColor: palette.text });
      expect(chipText(chip, tag)).toMatchObject({ ...fonts.heavy, fontSize: 15, color: palette.text });
    } else {
      expect(styleOf(chip)).toMatchObject({ borderWidth: 2, borderColor: palette.text });
      expect(styleOf(chip).backgroundColor).toBe(palette.card);
      expect(chipText(chip, tag)).toMatchObject({ ...fonts.body, fontSize: 15, color: palette.textSoft });
    }
  };
  // The contents of a set of one's own, from the top screen.
  const openedOwn = async (name = '旅行で使う', tags: string[] = ['日常'], phrases: [string, string][] = THREE_PHRASES) => {
    const made = await preparedDatabase();
    const id = await seedSet(made.db, name, tags, phrases);
    await render(<App />);
    await screen.findByTestId('dashboard');
    await openSets();
    await fireEvent.press(screen.getByTestId(`set-open-${id}`));
    return { ...made, id };
  };

  test('making a set', async () => {
    const { db, spy } = await openedSets();
    // 「フレーズ集をつくる」 is under the cards, with or without a tag.
    const create = screen.getByTestId('set-create');
    expect(create.props.accessibilityRole).toBe('button');
    expect(within(create).getByText('フレーズ集をつくる')).toBeTruthy();
    expect(within(create).getByTestId('icon-plus', { includeHiddenElements: true })).toBeTruthy();
    expect(styleOf(create)).toMatchObject({ backgroundColor: palette.card, borderColor: palette.accent, borderWidth: 2 });
    const order = treeOrder();
    expect(order.indexOf('#set-mine')).toBeLessThan(order.indexOf('#set-create'));
    await fireEvent.press(screen.getByTestId('tag-filter-会議'));
    expect(screen.queryByTestId('set-mine')).toBeNull();
    expect(screen.getByTestId('set-create')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('tag-filter-all'));

    // The sheet.
    expect(screen.queryByTestId('set-sheet')).toBeNull();
    await fireEvent.press(screen.getByTestId('set-create'));
    const s = styleOf(sheet());
    expect(s).toMatchObject({
      backgroundColor: palette.ground,
      borderTopLeftRadius: RADIUS,
      borderTopRightRadius: RADIUS,
      gap: 14,
      padding: 24,
      paddingBottom: 40,
    });
    expect(s.borderTopWidth).toBeUndefined();
    expect(s.borderTopColor).toBeUndefined();
    expect(styleOf(screen.getByTestId('set-shade'))).toMatchObject({ backgroundColor: palette.text, opacity: 0.45, position: 'absolute' });
    expect(styleOf(inSheet().getByText('新しいフレーズ集'))).toMatchObject({ ...fonts.heavy, fontSize: 18 });
    expect(inSheet().queryByText('フレーズ集を直す')).toBeNull();
    expect(styleOf(inSheet().getByText('名前'))).toMatchObject({ ...type.soft, fontSize: 14 });
    expect(styleOf(inSheet().getByText('タグ'))).toMatchObject({ ...type.soft, fontSize: 14 });
    const name = screen.getByTestId('set-name-input');
    expect(name.props.accessibilityLabel).toBe('名前');
    expect(name.props.placeholder).toBe('名前（例：旅行で使う）');
    expect(name.props.placeholderTextColor).toBe(palette.textSoft);
    expect(name.props.autoFocus).toBe(true);
    expect(name.props.value ?? '').toBe('');
    expectField('set-name-input');
    expect(choiceIds()).toEqual(['tag-choice-ビジネス', 'tag-choice-会議', 'tag-choice-日常']);
    for (const t of ['ビジネス', '会議', '日常']) expectChoice(t, false);
    const tagInput = screen.getByTestId('new-tag-input');
    expect(tagInput.props.accessibilityLabel).toBe('新しいタグ');
    expect(tagInput.props.placeholder).toBe('タグの名前（例：旅行）');
    expect(tagInput.props.placeholderTextColor).toBe(palette.textSoft);
    expectField('new-tag-input');
    const add = screen.getByTestId('new-tag-add');
    expect(add.props.accessibilityRole).toBe('button');
    expect(styleOf(add)).toMatchObject({ height: 40, borderRadius: PILL, borderWidth: 2, borderStyle: 'dashed', borderColor: palette.text });
    expect(styleOf(within(add).getByText('新しいタグ'))).toMatchObject({ color: palette.textSoft });
    expect(within(add).getByTestId('icon-plus', { includeHiddenElements: true }).props.width).toBe(16);
    expect(propsUnder('new-tag-add').map((p) => p.stroke)).toContainEqual({ type: 0, payload: processColor(palette.textSoft) });
    const make = primary('つくる');
    expect(isDisabled(make)).toBe(true);
    expect(styleOf(make)).toMatchObject({ backgroundColor: palette.accent, flex: 1 });
    expect(styleOf(primary('やめる'))).toMatchObject({ backgroundColor: palette.raised, flex: 1 });
    expect(inSheet().queryByTestId('set-delete')).toBeNull();
    expect(screen.queryByTestId('set-delete')).toBeNull();
    const sheetOrder = treeOrder();
    const at = (x: string) => sheetOrder.indexOf(x);
    expect(at('新しいフレーズ集')).toBeLessThan(at('名前'));
    expect(at('名前')).toBeLessThan(at('#set-name-input'));
    expect(at('#set-name-input')).toBeLessThan(at('タグ'));
    expect(at('タグ')).toBeLessThan(at('#tag-choice-ビジネス'));
    expect(at('#tag-choice-日常')).toBeLessThan(at('#new-tag-input'));
    expect(at('#new-tag-input')).toBeLessThan(at('#new-tag-add'));
    expect(at('#new-tag-add')).toBeLessThan(at('やめる'));
    expect(at('やめる')).toBeLessThan(at('つくる'));

    // A new tag is added on, once.
    await addTag('旅行');
    expect(choiceIds()).toEqual(['tag-choice-ビジネス', 'tag-choice-会議', 'tag-choice-日常', 'tag-choice-旅行']);
    expectChoice('旅行', true);
    expect(screen.getByTestId('new-tag-input').props.value ?? '').toBe('');
    await addTag('旅行');
    expect(screen.getAllByTestId('tag-choice-旅行')).toHaveLength(1);
    expect(isOn('旅行')).toBe(true);
    // Empty text adds nothing; a tag in the row is turned on, not added again.
    await addTag('');
    await addTag('   ');
    expect(choiceIds()).toHaveLength(4);
    await fireEvent.press(choice('旅行'));
    expectChoice('旅行', false);
    await addTag(' 旅行 ');
    expect(choiceIds()).toHaveLength(4);
    expect(isOn('旅行')).toBe(true);
    await addTag('日常');
    expect(choiceIds()).toHaveLength(4);
    expectChoice('日常', true);
    await fireEvent.press(choice('日常'));
    expectChoice('日常', false);

    // 「やめる」 saves nothing, and the sheet starts clean again.
    await fireEvent.press(inSheet().getByText('やめる'));
    expect(screen.queryByTestId('set-sheet')).toBeNull();
    expect(mockCreateCalls).toHaveLength(0);
    expect(await phraseSetRows(db)).toEqual([]);
    await fireEvent.press(screen.getByTestId('set-create'));
    expect(screen.getByTestId('set-name-input').props.value ?? '').toBe('');
    expect(choiceIds()).toEqual(['tag-choice-ビジネス', 'tag-choice-会議', 'tag-choice-日常']);
    for (const t of ['ビジネス', '会議', '日常']) expectChoice(t, false);
    await typeName('旅行で使う');
    expect(isDisabled(primary('つくる'))).toBe(false);
    await typeName('   ');
    expect(isDisabled(primary('つくる'))).toBe(true);
    await typeName('旅行で使う');

    // A save that fails keeps the sheet, with the message.
    mockCreateError = new Error('disk full');
    await fireEvent.press(inSheet().getByText('つくる'));
    expect(await screen.findByText('保存できませんでした')).toBeTruthy();
    expect(styleOf(screen.getByText('保存できませんでした'))).toMatchObject(type.soft);
    expect(screen.getByTestId('set-sheet')).toBeTruthy();
    expect(screen.queryByTestId('set-contents')).toBeNull();
    expect(screen.getByTestId('set-name-input').props.value).toBe('旅行で使う');
    expect(await phraseSetRows(db)).toEqual([]);
    mockCreateError = null;

    // A name that is used.
    await typeName('型で言う');
    await fireEvent.press(inSheet().getByText('つくる'));
    expect(await screen.findByText('同じ名前のフレーズ集があります')).toBeTruthy();
    expect(styleOf(screen.getByText('同じ名前のフレーズ集があります'))).toMatchObject(type.soft);
    expect(screen.queryByText('保存できませんでした')).toBeNull();
    expect(screen.getByTestId('set-sheet')).toBeTruthy();
    expect(await phraseSetRows(db)).toEqual([]);

    // Two presses make one set, and its contents open.
    await typeName('旅行で使う');
    await fireEvent.press(choice('日常'));
    expectChoice('日常', true);
    mockCreateCalls = [];
    await pressTwice(inSheet().getByText('つくる'));
    expect(await screen.findByTestId('set-contents')).toBeTruthy();
    expect(mockCreateCalls).toEqual([['旅行で使う', ['日常']]]);
    expect(screen.queryByTestId('set-sheet')).toBeNull();
    const rows = await phraseSetRows(db);
    expect(rows).toHaveLength(1);
    expect(rows[0].name).toBe('旅行で使う');
    const id = rows[0].id;
    expect(screen.getByRole('header', { name: '旅行で使う' })).toBeTruthy();
    expect(within(screen.getByTestId(`set-tags-${id}`)).getByText('日常')).toBeTruthy();
    expect(screen.getByText('最初の1枚から。')).toBeTruthy();
    expect(screen.getByTestId('set-add-phrase')).toBeTruthy();
    expect(screen.getByTestId('set-edit')).toBeTruthy();
    expect(screen.queryByTestId('phrase-card')).toBeNull();
    spy.mockRestore();
  });

  test('a set of one\'s own on the sets screen', async () => {
    const { db, spy } = await preparedDatabase();
    const names = ['旅行で使う', '会話', '仕事', '買い物', '食事'];
    const ids: string[] = [];
    for (const [i, n] of names.entries()) ids.push(await seedSet(db, n, i === 0 ? ['日常'] : []));
    await render(<App />);
    await screen.findByTestId('dashboard');
    await openSets();
    const order = treeOrder();
    const positions = ['#set-default', '#set-chunks-1', ...ids.map((id) => `#set-${id}`), '#set-mine', '#set-create'].map((x) => order.indexOf(x));
    expect(positions.every((p) => p >= 0)).toBe(true);
    expect([...positions].sort((a, b) => a - b)).toEqual(positions);
    const colours = [palette.sticker2, palette.sticker3, palette.sticker4, palette.sticker5, palette.sticker2];
    ids.forEach((id, i) => {
      const card = screen.getByTestId(`set-${id}`);
      expect(styleOf(card)).toMatchObject({ backgroundColor: colours[i], borderColor: palette.text, borderWidth: 2, borderRadius: RADIUS });
      expect(styleOf(card).backgroundColor).toBe(stickerAt(1 + (i % 4)));
      expect(styleOf(card).backgroundColor).not.toBe(palette.sticker1);
      expect(within(card).getByText(names[i])).toBeTruthy();
      expect(within(card).getByText('0フレーズ')).toBeTruthy();
      const sw = within(card).getByTestId(`set-switch-${id}`);
      expect(sw.props.accessibilityRole).toBe('switch');
      expect(sw.props.accessibilityLabel).toBe(names[i]);
      expect(sw.props.accessibilityState).toMatchObject({ checked: true });
      const open = within(card).getByTestId(`set-open-${id}`);
      expect(open.props.accessibilityLabel).toBe(`${names[i]}を開く`);
      expect(within(card).getByTestId('icon-chevron', { includeHiddenElements: true }).props.width).toBe(22);
    });
    expect(styleOf(screen.getByTestId('set-mine')).backgroundColor).toBe(palette.sticker1);
    expect(within(screen.getByTestId(`set-${ids[0]}`)).getByText('日常')).toBeTruthy();
    expect(within(screen.getByTestId(`set-${ids[1]}`)).queryByTestId(`set-tags-${ids[1]}`)).toBeNull();

    // A tag narrows them as the others.
    await fireEvent.press(screen.getByTestId('tag-filter-日常'));
    expect(screen.getByTestId(`set-${ids[0]}`)).toBeTruthy();
    expect(screen.getByTestId('set-chunks-1')).toBeTruthy();
    expect(screen.queryByTestId(`set-${ids[1]}`)).toBeNull();
    expect(screen.queryByTestId('set-default')).toBeNull();
    expect(screen.getByText('「日常」のフレーズ集 2つ')).toBeTruthy();
    expect(screen.getByTestId('set-create')).toBeTruthy();
    spy.mockRestore();
  });

  test('turning a set of one\'s own off', async () => {
    const { db, spy } = await preparedDatabase();
    // Nothing else to practise: only a phrase of 自分のフレーズ and two of the set.
    await db.runAsync('DELETE FROM phrases WHERE setId IS NOT NULL', []);
    await db.runAsync(
      'INSERT INTO phrases (id, native, target, nativeLang, targetLang, createdAt) VALUES (?, ?, ?, ?, ?, ?)',
      ['own-1', 'おはよう', 'Good morning', 'ja', 'en', '2026-01-01T00:00:00.000Z'],
    );
    const id = await seedSet(db, '旅行で使う', [], [THREE_PHRASES[0], THREE_PHRASES[1]]);
    jest.useFakeTimers();
    fakeTimers = true;
    await render(<App />);
    await screen.findByText('練習を始める');
    await openSets();
    expect(within(screen.getByTestId(`set-${id}`)).getByText('2フレーズ')).toBeTruthy();
    await fireEvent.press(screen.getByTestId(`set-switch-${id}`));
    await act(async () => {});
    expect(mockSetOnCalls).toEqual([[id, false]]);
    expect(isChecked(id)).toBe(false);
    expect(styleOf(screen.getByTestId(`set-${id}`))).toMatchObject({
      backgroundColor: palette.card,
      borderStyle: 'dashed',
      borderWidth: 2,
      borderColor: palette.textSoft,
      borderRadius: RADIUS,
    });
    expect(styleOf(within(screen.getByTestId(`set-${id}`)).getByText('旅行で使う')).color).toBe(palette.textSoft);
    expect(hasMask(screen.getByTestId(`set-${id}`))).toBe(true);
    expect(styleOf(screen.getByTestId(`set-switch-track-${id}`)).backgroundColor).toBe(palette.leafOff);
    expect(await db.getAllAsync('SELECT setId FROM set_off', [])).toEqual([{ setId: id }]);

    // The phrases keep their cards; practice leaves them out.
    await fireEvent.press(screen.getByTestId('tab-home'));
    await openSet(id);
    expect(screen.getAllByTestId('phrase-card')).toHaveLength(2);
    await goHome();
    await fireEvent.press(screen.getByText('練習を始める'));
    await reveal();
    expect(screen.getByTestId('native-sentence').props.children).toBe('おはよう');
    await fireEvent.press(screen.getByText('言えた'));
    expect(await screen.findByText('1フレーズ、口に出した！')).toBeTruthy();
    expect(screen.getAllByTestId('end-mark-ok')).toHaveLength(1);
    spy.mockRestore();
  });

  test('adding into a set of one\'s own', async () => {
    const { db, spy, id } = await openedOwn('旅行で使う', [], []);
    expect(screen.getByText('最初の1枚から。')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('set-add-phrase'));
    expect(screen.getByRole('header', { name: 'フレーズを足す' })).toBeTruthy();
    await register('駅はどこですか', 'Where is the station?');
    await screen.findByText('足しました');
    await fireEvent.press(screen.getByTestId('back-button'));
    expect(screen.getByTestId('set-contents')).toBeTruthy();
    expect(contentsNatives()).toEqual(['駅はどこですか']);

    await fireEvent.press(screen.getByTestId('set-add-phrase'));
    await fireEvent.press(screen.getByText('まとめて足す'));
    await readText('いくらですか / How much is it?\nトイレはどこですか / Where is the restroom?');
    await fireEvent.press(screen.getByText('2組を登録'));
    expect(await screen.findByTestId('set-contents')).toBeTruthy();
    expect(contentsNatives()).toEqual(['いくらですか', 'トイレはどこですか', '駅はどこですか']);
    expect(screen.queryByText('最初の1枚から。')).toBeNull();
    const setIds = await db.getAllAsync('SELECT setId FROM phrases WHERE native IN (?, ?, ?)', ['駅はどこですか', 'いくらですか', 'トイレはどこですか']);
    expect(setIds).toEqual([{ setId: id }, { setId: id }, { setId: id }]);
    expect(await db.getAllAsync('SELECT id FROM phrases WHERE setId IS NULL', [])).toEqual([]);

    // Not in 自分のフレーズ.
    await fireEvent.press(screen.getByTestId('back-button'));
    expect(within(screen.getByTestId(`set-${id}`)).getByText('3フレーズ')).toBeTruthy();
    expect(within(screen.getByTestId('set-mine')).getByText('0フレーズ')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('set-open-mine'));
    expect(contentsNatives()).toEqual([]);
    expect(screen.getByText('最初の1枚から。')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('back-button'));

    // 直す keeps the phrase in the set.
    await fireEvent.press(screen.getByTestId(`set-open-${id}`));
    await fireEvent.press(within(screen.getAllByTestId('phrase-card')[0]).getByRole('button', { name: '直す' }));
    expect(screen.getByRole('header', { name: 'フレーズを直す' })).toBeTruthy();
    await fireEvent.changeText(screen.getByTestId('edit-target-input'), 'How much?');
    await fireEvent.press(screen.getByText('保存'));
    expect(await screen.findByTestId('set-contents')).toBeTruthy();
    expect(contentsNatives()).toEqual(['いくらですか', 'トイレはどこですか', '駅はどこですか']);
    expect(screen.getByText('How much?')).toBeTruthy();
    expect(await db.getAllAsync('SELECT setId FROM phrases WHERE native = ?', ['いくらですか'])).toEqual([{ setId: id }]);
    await fireEvent.press(screen.getByTestId('back-button'));
    expect(within(screen.getByTestId('set-mine')).getByText('0フレーズ')).toBeTruthy();
    spy.mockRestore();
  });

  test('editing a set', async () => {
    const { db, spy, id } = await openedOwn();
    const edit = screen.getByTestId('set-edit');
    expect(edit.props.accessibilityRole).toBe('button');
    expect(edit.props.accessibilityLabel).toBe('フレーズ集を直す');
    expect(within(edit).getByTestId('icon-pencil', { includeHiddenElements: true }).props.width).toBe(22);
    expect(styleOf(edit)).toMatchObject({ width: 44, height: 44 });
    expect(contentsNatives()).toEqual(THREE_NATIVES);
    expect(screen.getAllByRole('button', { name: '直す' })).toHaveLength(3);

    await fireEvent.press(edit);
    expect(styleOf(inSheet().getByText('フレーズ集を直す'))).toMatchObject({ ...fonts.heavy, fontSize: 18 });
    expect(inSheet().queryByText('新しいフレーズ集')).toBeNull();
    expect(screen.getByTestId('set-name-input').props.value).toBe('旅行で使う');
    expect(choiceIds()).toEqual(['tag-choice-ビジネス', 'tag-choice-会議', 'tag-choice-日常']);
    expectChoice('日常', true);
    expectChoice('ビジネス', false);
    expectChoice('会議', false);
    expect(inSheet().queryByText('つくる')).toBeNull();
    expect(isDisabled(primary('保存'))).toBe(false);
    expect(styleOf(primary('保存'))).toMatchObject({ backgroundColor: palette.accent, flex: 1 });
    const del = screen.getByTestId('set-delete');
    expect(del.props.accessibilityRole).toBe('button');
    expect(styleOf(within(del).getByText('このフレーズ集を消す'))).toMatchObject({ ...fonts.heavy, fontSize: 15, color: palette.accentEdge });
    const order = treeOrder();
    expect(order.indexOf('保存')).toBeLessThan(order.indexOf('#set-delete'));

    // An empty name cannot be saved.
    await typeName('');
    expect(isDisabled(primary('保存'))).toBe(true);
    await typeName('   ');
    expect(isDisabled(primary('保存'))).toBe(true);

    // A used name keeps the sheet open.
    await typeName('型で言う');
    await fireEvent.press(inSheet().getByText('保存'));
    expect(await screen.findByText('同じ名前のフレーズ集があります')).toBeTruthy();
    expect(screen.getByTestId('set-sheet')).toBeTruthy();
    expect(screen.getByRole('header', { name: '旅行で使う' })).toBeTruthy();
    // Its own name is not a used name.
    await typeName('旅行で使う');

    // A new name and a new tag, two presses.
    await typeName('旅行');
    await addTag('会話');
    expect(choiceIds()).toEqual(['tag-choice-ビジネス', 'tag-choice-会議', 'tag-choice-日常', 'tag-choice-会話']);
    expectChoice('会話', true);
    mockSetUpdateCalls = [];
    await pressTwice(inSheet().getByText('保存'));
    expect(await screen.findByRole('header', { name: '旅行' })).toBeTruthy();
    expect(mockSetUpdateCalls).toEqual([[id, '旅行', ['日常', '会話']]]);
    expect(screen.queryByTestId('set-sheet')).toBeNull();
    const chips = within(screen.getByTestId(`set-tags-${id}`));
    expect(chips.getByText('日常')).toBeTruthy();
    expect(chips.getByText('会話')).toBeTruthy();
    expect(contentsNatives()).toEqual(THREE_NATIVES);
    expect(await db.getAllAsync('SELECT name FROM phrase_sets', [])).toEqual([{ name: '旅行' }]);

    // The sheet again shows the new tag on.
    await fireEvent.press(screen.getByTestId('set-edit'));
    expect(screen.getByTestId('set-name-input').props.value).toBe('旅行');
    expectChoice('会話', true);
    expectChoice('日常', true);
    await fireEvent.press(inSheet().getByText('やめる'));
    expect(screen.queryByTestId('set-sheet')).toBeNull();
    expect(mockSetUpdateCalls).toHaveLength(1);

    // The tag row of the sets screen has 会話, and narrowing by it shows only this set.
    await fireEvent.press(screen.getByTestId('back-button'));
    expect(filterIds()).toEqual(['tag-filter-all', 'tag-filter-ビジネス', 'tag-filter-会議', 'tag-filter-日常', 'tag-filter-会話']);
    expect(within(screen.getByTestId(`set-${id}`)).getByText('旅行')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('tag-filter-会話'));
    expect(screen.getByTestId(`set-${id}`)).toBeTruthy();
    expect(screen.queryByTestId('set-default')).toBeNull();
    expect(screen.queryByTestId('set-chunks-1')).toBeNull();
    expect(screen.getByText('「会話」のフレーズ集 1つ')).toBeTruthy();
    spy.mockRestore();
  });

  test('a failed edit of a set', async () => {
    const { db, spy, id } = await openedOwn();
    await fireEvent.press(screen.getByTestId('set-edit'));
    await typeName('旅行');
    mockSetUpdateError = new Error('disk full');
    await fireEvent.press(inSheet().getByText('保存'));
    expect(await screen.findByText('保存できませんでした')).toBeTruthy();
    expect(styleOf(screen.getByText('保存できませんでした'))).toMatchObject(type.soft);
    expect(screen.getByTestId('set-sheet')).toBeTruthy();
    expect(screen.getByTestId('set-name-input').props.value).toBe('旅行');
    expect(screen.getByRole('header', { name: '旅行で使う' })).toBeTruthy();
    expect(await db.getAllAsync('SELECT name FROM phrase_sets WHERE id = ?', [id])).toEqual([{ name: '旅行で使う' }]);
    // It can be tried again.
    mockSetUpdateError = null;
    await fireEvent.press(inSheet().getByText('保存'));
    expect(await screen.findByRole('header', { name: '旅行' })).toBeTruthy();
    expect(screen.queryByTestId('set-sheet')).toBeNull();
    expect(screen.queryByText('保存できませんでした')).toBeNull();
    spy.mockRestore();
  });

  test('deleting a set', async () => {
    const { db, spy, id } = await openedOwn('旅行');
    const phraseId = ((await db.getAllAsync('SELECT id FROM phrases WHERE setId = ? LIMIT 1', [id])) as { id: string }[])[0].id;
    await db.runAsync('INSERT INTO attempts (id, phraseId, result, at) VALUES (?, ?, ?, ?)', ['seed-a', phraseId, 'ok', new Date().toISOString()]);
    await fireEvent.press(screen.getByTestId('set-edit'));
    expect(screen.queryByTestId('set-delete-dialog')).toBeNull();
    await fireEvent.press(screen.getByTestId('set-delete'));
    const d = styleOf(dialog());
    expect(d).toMatchObject({ backgroundColor: palette.ground, borderRadius: RADIUS, gap: 14, padding: 24 });
    expect(d.borderWidth).toBeUndefined();
    expect(d.borderColor).toBeUndefined();
    expect(d.width).toBe('100%');
    expect(within(dialog()).getByText('「旅行」を消しますか？')).toBeTruthy();
    expect(within(dialog()).getByText('3フレーズと、言えた回数も消えます。元に戻せません。')).toBeTruthy();
    expect(within(dialog()).getByTestId('set-delete-confirm')).toBeTruthy();
    expect(screen.getByTestId('set-sheet')).toBeTruthy();
    const order = treeOrder();
    expect(order.indexOf('#set-sheet')).toBeLessThan(order.indexOf('#set-delete-dialog'));

    // 「やめる」 goes back to the sheet.
    await fireEvent.press(within(dialog()).getByText('やめる'));
    expect(screen.queryByTestId('set-delete-dialog')).toBeNull();
    expect(screen.getByTestId('set-sheet')).toBeTruthy();
    expect(mockSetDeleteCalls).toHaveLength(0);

    // Two presses delete once.
    await fireEvent.press(screen.getByTestId('set-delete'));
    await pressTwice(screen.getByTestId('set-delete-confirm'));
    expect(await screen.findByRole('header', { name: 'フレーズ集' })).toBeTruthy();
    expect(mockSetDeleteCalls).toEqual([[id]]);
    expect(screen.queryByTestId('set-sheet')).toBeNull();
    expect(screen.queryByTestId('set-delete-dialog')).toBeNull();
    expect(screen.queryByTestId('set-contents')).toBeNull();
    expect(screen.queryByTestId(`set-${id}`)).toBeNull();
    expect(screen.getByTestId('set-default')).toBeTruthy();
    expect(screen.getByTestId('set-mine')).toBeTruthy();
    expect(await phraseSetRows(db)).toEqual([]);
    expect(await setCount(db, id)).toBe(0);
    expect(await db.getAllAsync('SELECT id FROM attempts WHERE id = ?', ['seed-a'])).toEqual([]);
    expect(await setCount(db, 'default')).toBe(30);
    spy.mockRestore();
  });

  test('a failed delete of a set', async () => {
    const { db, spy, id } = await openedOwn('旅行');
    await fireEvent.press(screen.getByTestId('set-edit'));
    await fireEvent.press(screen.getByTestId('set-delete'));
    mockSetDeleteError = new Error('disk full');
    await fireEvent.press(screen.getByTestId('set-delete-confirm'));
    expect(await within(dialog()).findByText('消せませんでした')).toBeTruthy();
    expect(screen.getByTestId('set-delete-dialog')).toBeTruthy();
    expect(screen.getByTestId('set-sheet')).toBeTruthy();
    expect(await setCount(db, id)).toBe(3);
    expect(await phraseSetRows(db)).toHaveLength(1);
    // It can be tried again.
    mockSetDeleteError = null;
    await fireEvent.press(screen.getByTestId('set-delete-confirm'));
    expect(await screen.findByRole('header', { name: 'フレーズ集' })).toBeTruthy();
    expect(screen.queryByText('消せませんでした')).toBeNull();
    expect(await phraseSetRows(db)).toEqual([]);
    spy.mockRestore();
  });

  test('back from the sheet', async () => {
    const { spy } = await openedOwn('旅行');
    await fireEvent.press(screen.getByTestId('set-edit'));
    await fireEvent.press(screen.getByTestId('set-delete'));
    expect(screen.getByTestId('set-delete-dialog')).toBeTruthy();
    expect(await pressBack()).toBe(true);
    expect(screen.queryByTestId('set-delete-dialog')).toBeNull();
    expect(screen.getByTestId('set-sheet')).toBeTruthy();
    expect(mockSetDeleteCalls).toHaveLength(0);
    expect(await pressBack()).toBe(true);
    expect(screen.queryByTestId('set-sheet')).toBeNull();
    expect(screen.getByTestId('set-contents')).toBeTruthy();
    expect(mockSetUpdateCalls).toHaveLength(0);
    expect(await pressBack()).toBe(true);
    expect(screen.queryByTestId('set-contents')).toBeNull();
    expect(screen.getByRole('header', { name: 'フレーズ集' })).toBeTruthy();

    // The sheet that makes a set closes the same way.
    await fireEvent.press(screen.getByTestId('set-create'));
    expect(screen.getByTestId('set-sheet')).toBeTruthy();
    expect(await pressBack()).toBe(true);
    expect(screen.queryByTestId('set-sheet')).toBeNull();
    expect(mockCreateCalls).toHaveLength(0);
    expect(screen.getByRole('header', { name: 'フレーズ集' })).toBeTruthy();
    spy.mockRestore();
  });

  test('no pencil on the sets of the app', async () => {
    const { db, spy } = await withOwn();
    await seedSet(db, '旅行で使う');
    await render(<App />);
    await screen.findByTestId('dashboard');
    await openSets();
    for (const id of ['default', 'chunks-1', 'mine']) {
      await fireEvent.press(screen.getByTestId(`set-open-${id}`));
      expect(screen.getByTestId('set-contents')).toBeTruthy();
      expect(screen.queryByTestId('set-edit')).toBeNull();
      expect(screen.queryByRole('button', { name: 'フレーズ集を直す' })).toBeNull();
      await fireEvent.press(screen.getByTestId('back-button'));
    }
    spy.mockRestore();
  });

  test('the sheet looks themed', async () => {
    const { spy, id } = await openedOwn('旅行');
    await fireEvent.press(screen.getByTestId('back-button'));
    // Making.
    await fireEvent.press(screen.getByTestId('set-create'));
    await addTag('旅行');
    await typeName('旅行で使う');
    mockCreateError = new Error('disk full');
    await fireEvent.press(inSheet().getByText('つくる'));
    await screen.findByText('保存できませんでした');
    expectEveryTextThemed();
    await fireEvent.press(inSheet().getByText('やめる'));
    // Editing, and the dialog.
    await fireEvent.press(screen.getByTestId(`set-open-${id}`));
    await fireEvent.press(screen.getByTestId('set-edit'));
    expectEveryTextThemed();
    await fireEvent.press(screen.getByTestId('set-delete'));
    expectEveryTextThemed();
    mockSetDeleteError = new Error('disk full');
    await fireEvent.press(screen.getByTestId('set-delete-confirm'));
    await within(dialog()).findByText('消せませんでした');
    expectEveryTextThemed();
    spy.mockRestore();
  });
});

test('no screen shows kotonoha', async () => {
  const noOldName = () => expect(screen.queryByText(/kotonoha/i)).toBeNull();
  await onePhrase();
  noOldName();
  await goHome();
  noOldName();
  // Settings and the phrase sets.
  await openSettings();
  noOldName();
  await fireEvent.press(screen.getByTestId('back-button'));
  await openSets();
  noOldName();
  await fireEvent.press(screen.getByTestId('tab-home'));
  // Registering and pasting.
  await openMine();
  await fireEvent.press(screen.getByTestId('set-add-phrase'));
  noOldName();
  await fireEvent.press(screen.getByText('まとめて足す'));
  noOldName();
  await readText('こんにちは\nHello');
  noOldName();
  await fireEvent.press(screen.getByTestId('back-button'));
  noOldName();
  await fireEvent.press(screen.getByTestId('back-button'));
  // Editing.
  await screen.findByText('Good morning');
  await fireEvent.press(fixButtonOf(0));
  expect(screen.getByRole('header', { name: 'フレーズを直す' })).toBeTruthy();
  noOldName();
  await fireEvent.press(screen.getByTestId('back-button'));
  // Practice.
  await goHome();
  jest.useFakeTimers();
  fakeTimers = true;
  await fireEvent.press(screen.getByText('練習を始める'));
  await reveal();
  noOldName();
});

// ---- Spec 051: home is a dashboard ----

type TestDb = Awaited<ReturnType<typeof preparedDatabase>>['db'];
// A local time of 2026; months from 1.
const localIso = (month: number, day: number, hour = 12) => new Date(2026, month - 1, day, hour).toISOString();
// The clock of these tests: Wednesday 1 July 2026, noon. The week began on Monday 29 June.
const WEDNESDAY = new Date(2026, 6, 1, 12);
function setNow(now: Date) {
  if (!fakeTimers) jest.useFakeTimers();
  fakeTimers = true;
  jest.setSystemTime(now);
}
let attemptSeq = 0;
async function addPhraseRow(db: TestDb, id: string, setId: string | null = null) {
  await db.runAsync('INSERT INTO phrases (id, native, target, nativeLang, targetLang, createdAt, setId) VALUES (?, ?, ?, ?, ?, ?, ?)', [
    id,
    `n-${id}`,
    `t-${id}`,
    'ja',
    'en',
    '2026-01-01T00:00:00.000Z',
    setId as never,
  ]);
}
async function addAttemptRow(db: TestDb, phraseId: string, result: 'ok' | 'ng', at: string, times = 1) {
  for (let i = 0; i < times; i++) {
    await db.runAsync('INSERT INTO attempts (id, phraseId, result, at) VALUES (?, ?, ?, ?)', [`dash-${attemptSeq++}`, phraseId, result, at]);
  }
}
const textsIn = (testID: string) =>
  orderUnder(screen.getByTestId(testID) as unknown as Instance).filter((x) => !x.startsWith('#'));

// Five phrases of one's own: two turned (one of them this week), one turning, two pale.
// Today has 12 tries, 9 of them said; the run that ends today is 3 days, the longest is 5.
async function seedDashboard(db: TestDb) {
  for (const id of ['p1', 'p2', 'p3', 'p4', 'p5']) await addPhraseRow(db, id);
  // p1 turned before this week.
  await addAttemptRow(db, 'p1', 'ok', localIso(6, 25));
  await addAttemptRow(db, 'p1', 'ok', localIso(6, 26));
  // p4 stays pale, but its tries make a run of 5 days: 22 to 26 June.
  for (const day of [22, 23, 24, 25, 26]) await addAttemptRow(db, 'p4', 'ng', localIso(6, day));
  // p2 turned this week: 29 and 30 June and today.
  await addAttemptRow(db, 'p2', 'ok', localIso(6, 29));
  await addAttemptRow(db, 'p2', 'ok', localIso(6, 30));
  await addAttemptRow(db, 'p2', 'ok', localIso(7, 1, 9), 4);
  // p3 turning: said on one day only. p5 pale: its last try missed.
  await addAttemptRow(db, 'p3', 'ok', localIso(7, 1, 10), 5);
  await addAttemptRow(db, 'p5', 'ng', localIso(7, 1, 11), 3);
}

test('the dashboard', async () => {
  const { db, spy } = await sharedDatabase();
  await seedDashboard(db);
  setNow(WEDNESDAY);
  await render(<App />);
  await screen.findByTestId('dashboard');
  expect(screen.getByRole('header', { name: 'Hitokotome' })).toBeTruthy();
  expect(screen.getByTestId('settings-button')).toBeTruthy();

  // No panel of leaves (R-30), no title, and no list on home.
  for (const id of ['dash-leaves', 'dash-said', 'dash-almost', 'dash-not-yet', 'dash-leaves-bar', 'leaf-rules-button']) {
    expect(screen.queryByTestId(id)).toBeNull();
  }
  expect(screen.queryByTestId('dash-patterns')).toBeNull();
  expect(screen.queryByTestId('phrase-card')).toBeNull();
  expect(screen.queryByText('書き出す')).toBeNull();
  expect(screen.queryByTestId('add-button')).toBeNull();
  expect(screen.queryByText('最初の1枚から。')).toBeNull();

  for (const text of ['もうちょい', 'まだ', '復習する', '？', '2日以上つづけて', '1日だけ／やり直し', 'はじめて／言えず']) {
    expect(screen.queryByText(text)).toBeNull();
  }
  await openCalendar();
  expect(screen.queryByTestId('dash-gain')).toBeNull();
  expect(textsIn('dash-today')).toEqual(['今日', '12', '回練習']);
  expect(textsIn('dash-streak')).toEqual(['続けて', '3', '日']);
  expect(screen.getByTestId('month-title').props.children).toBe('2026年7月');
  expect(screen.getAllByTestId('dash-day')).toHaveLength(31);
  await screen.unmount();

  // Another database: the calendar counts its tries the same way.
  const second = await require('./storage/testDatabase').createTestDatabase();
  spy.mockImplementation(async () => second);
  await addPhraseRow(second, 'q1');
  await addAttemptRow(second, 'q1', 'ok', localIso(6, 25));
  await addAttemptRow(second, 'q1', 'ok', localIso(6, 26));
  await render(<App />);
  await screen.findByTestId('dashboard');
  expect(screen.queryByTestId('dash-leaves')).toBeNull();
  await openCalendar();
  expect(textsIn('dash-today')).toEqual(['今日', '0', '回練習']);
  expect(textsIn('dash-streak')).toEqual(['続けて', '0', '日']);
  spy.mockRestore();
});

test('the dashboard leaves out sets that are off', async () => {
  const { db, spy } = await preparedDatabase();
  // One phrase of the default set turned on 29 and 30 June. One of the chunk set, said on 30 June and today, is off with its set.
  const defaultPhrase = ((await db.getAllAsync('SELECT id FROM phrases WHERE setId = ? LIMIT 1', ['default'])) as { id: string }[])[0].id;
  const chunks = (await db.getAllAsync('SELECT id FROM phrases WHERE setId = ? ORDER BY rowid LIMIT 2', ['chunks-1'])) as { id: string }[];
  await addAttemptRow(db, defaultPhrase, 'ok', localIso(6, 29));
  await addAttemptRow(db, defaultPhrase, 'ok', localIso(6, 30));
  await addAttemptRow(db, chunks[0].id, 'ok', localIso(6, 30));
  await addAttemptRow(db, chunks[0].id, 'ok', localIso(7, 1, 9));
  await db.runAsync('INSERT INTO set_off (setId) VALUES (?)', ['chunks-1']);
  setNow(WEDNESDAY);
  await render(<App />);
  await screen.findByTestId('dashboard');
  // The set that is off gives no 型の練習; the calendar counts every try, also those of the set that is off.
  expect(screen.queryByTestId('home-scenes')).toBeNull();
  await openCalendar();
  expect(screen.queryByTestId('dash-gain')).toBeNull();
  expect(screen.queryByTestId('dash-patterns')).toBeNull();
  expect(textsIn('dash-today')).toEqual(['今日', '1', '回練習']);
  expect(textsIn('dash-streak')).toEqual(['続けて', '3', '日']);
  const label = (text: string) => screen.getAllByTestId('dash-day').find((d) => d.props.accessibilityLabel === text);
  expect(label('7月1日 1回')).toBeTruthy();
  await fireEvent.press(screen.getByTestId('month-back'));
  expect(label('6月29日 1回')).toBeTruthy();
  expect(label('6月30日 2回')).toBeTruthy();
  spy.mockRestore();
});

// The panels, cells and bars have the look of spec 051.
const dayCells = () => screen.getAllByTestId('dash-day');

test('the look of the dashboard', async () => {
  const { db, spy } = await preparedDatabase();
  const defaults = (await db.getAllAsync('SELECT id FROM phrases WHERE setId = ? ORDER BY rowid LIMIT 4', ['default'])) as { id: string }[];
  const chunk = ((await db.getAllAsync('SELECT id FROM phrases WHERE setId = ? ORDER BY rowid LIMIT 1', ['chunks-1'])) as { id: string }[])[0].id;
  // Tries on phrases of both sets.
  await addAttemptRow(db, defaults[0].id, 'ok', localIso(6, 10));
  await addAttemptRow(db, defaults[0].id, 'ok', localIso(6, 11));
  await addAttemptRow(db, chunk, 'ok', localIso(6, 9));
  await addAttemptRow(db, chunk, 'ok', localIso(6, 11));
  await addAttemptRow(db, defaults[1].id, 'ok', localIso(6, 14), 7);
  await addAttemptRow(db, defaults[3].id, 'ok', localIso(6, 30));
  await addAttemptRow(db, defaults[3].id, 'ok', localIso(7, 1, 9));
  // Tries per day for the cells: 9 June 1, 10 June 1, 11 June 4 (two above and two more), 12 June 5, 13 June 9,
  // 14 June 10 (seven above and three more), 15 June none.
  await addAttemptRow(db, defaults[2].id, 'ng', localIso(6, 11), 2);
  await addAttemptRow(db, defaults[2].id, 'ng', localIso(6, 12), 5);
  await addAttemptRow(db, defaults[2].id, 'ng', localIso(6, 13), 9);
  await addAttemptRow(db, defaults[2].id, 'ng', localIso(6, 14), 3);
  setNow(WEDNESDAY);
  await render(<App />);
  await screen.findByTestId('dashboard');

  // The panels only show numbers: flat (spec 089), with no edge. Home has no panel of leaves (R-30).
  const panel = { backgroundColor: palette.flat, borderRadius: RADIUS, paddingVertical: 10, paddingHorizontal: 16 };
  expect(screen.queryByTestId('dash-leaves')).toBeNull();
  expect(screen.queryByTestId('dash-leaves-bar')).toBeNull();
  expect(styleOf({ props: { style: screen.getByTestId('dashboard').props.contentContainerStyle } })).toMatchObject({ gap: 8 });

  // The calendar: today, the streak and the month, in that order; no gain of 言えた and no patterns said.
  await openCalendar();
  expect(styleOf(screen.getByTestId('dash-month'))).toMatchObject(panel);
  const panelOrder = treeOrder();
  const panelAt = ['#dash-today', '#dash-streak', '#dash-month'].map((id) => panelOrder.indexOf(id));
  expect([...panelAt].sort((a, b) => a - b)).toEqual(panelAt);
  expect(panelAt[0]).toBeGreaterThanOrEqual(0);
  for (const id of ['dash-gain-row', 'dash-gain', 'dash-patterns']) expect(screen.queryByTestId(id)).toBeNull();

  // Today and the streak: flat like the other panels (spec 093).
  for (const id of ['dash-today', 'dash-streak']) {
    expect(styleOf(screen.getByTestId(id))).toMatchObject({ ...panel, backgroundColor: palette.flat, flex: 1, paddingVertical: 10, paddingHorizontal: 14 });
    expect(styleOf(screen.getByTestId(id)).borderWidth).toBeUndefined();
  }
  expect(styleOf(screen.getByTestId('dash-today').parent!)).toMatchObject({ flexDirection: 'row', gap: 12 });
  const soft14 = { ...fonts.body, color: palette.textSoft, fontSize: 14 };
  expect(styleOf(within(screen.getByTestId('dash-today')).getByText('今日'))).toMatchObject(soft14);
  expect(styleOf(within(screen.getByTestId('dash-streak')).getByText('続けて'))).toMatchObject(soft14);
  expect(styleOf(screen.getByText('回練習'))).toMatchObject({ ...fonts.heavy, fontSize: 16, color: palette.text });
  expect(styleOf(within(screen.getByTestId('dash-streak')).getByText('日'))).toMatchObject({ ...fonts.heavy, fontSize: 16, color: palette.text });
  expect(styleOf(within(screen.getByTestId('dash-today')).getByText('1'))).toMatchObject({ ...fonts.heavy, fontSize: 30 });
  // #462: no longest run under the streak.
  expect(screen.queryByText(/いちばん長く/)).toBeNull();

  // July: today is the 1st, and the 30 days to come have no fill or border.
  const july = dayCells();
  expect(july).toHaveLength(31);
  const future = july.filter((c) => c.props.accessibilityLabel === undefined);
  expect(future).toHaveLength(30);
  for (const c of future) expect(styleOf(c)).toMatchObject({ backgroundColor: 'transparent', borderWidth: 0 });
  expect(styleOf(july.find((c) => c.props.accessibilityLabel === '7月1日 1回')!)).toMatchObject({
    height: 44,
    borderRadius: RADIUS,
    borderWidth: 3,
    borderColor: palette.accent,
    backgroundColor: palette.leafPale,
  });
  const blank = screen.getAllByTestId('month-blank')[0];
  expect(styleOf(blank.parent!.parent!)).toMatchObject({ gap: 5 });
  expect(styleOf(blank.parent!)).toMatchObject({ flexDirection: 'row', gap: 5 });
  for (const w of ['月', '火', '水', '木', '金', '土', '日']) {
    expect(styleOf(within(screen.getByTestId('dash-month')).getByText(w))).toMatchObject({ ...fonts.body, fontSize: 11, color: palette.textSoft, textAlign: 'center', flex: 1 });
  }

  // June, after ＜: the days with tries are read there.
  await fireEvent.press(screen.getByTestId('month-back'));
  const cells = dayCells();
  expect(cells).toHaveLength(30);
  const cell = (label: string) => styleOf(cells.find((c) => c.props.accessibilityLabel === label)!);
  const base = { height: 44, borderRadius: RADIUS };
  // 0 tries.
  expect(cell('6月15日 0回')).toMatchObject({ ...base, borderWidth: 1.5, backgroundColor: palette.card, borderColor: palette.leafOff });
  // 1 and 4 tries: pale; 5 and 9: turning; 10: turned. The edge of a cell with tries is the line colour.
  expect(cell('6月9日 1回')).toMatchObject({ backgroundColor: palette.leafPale, borderColor: palette.line, borderWidth: 1.5 });
  expect(cell('6月11日 4回')).toMatchObject({ backgroundColor: palette.leafPale, borderColor: palette.line, borderWidth: 1.5 });
  expect(cell('6月12日 5回')).toMatchObject({ backgroundColor: palette.leafTurning, borderColor: palette.line });
  expect(cell('6月13日 9回')).toMatchObject({ backgroundColor: palette.leafTurning, borderColor: palette.line });
  expect(cell('6月14日 10回')).toMatchObject({ backgroundColor: palette.leafTurned, borderColor: palette.line });
  expect(cell('6月10日 1回')).toMatchObject({ ...base, borderWidth: 1.5 });

  expect(screen.queryByText(/の型が言えた/)).toBeNull();
  expect(screen.queryByText('型をえらぶ')).toBeNull();
  spy.mockRestore();
});

test('the look of the dashboard with nothing in it', async () => {
  const { db, spy } = await preparedDatabase();
  await db.runAsync('DELETE FROM phrases', []);
  setNow(WEDNESDAY);
  await render(<App />);
  await screen.findByTestId('dashboard');
  // No phrase: no 練習する, and no bar of leaves.
  expect(screen.queryByTestId('dash-leaves-bar')).toBeNull();
  expect(screen.queryByText('練習を始める')).toBeNull();
  // The pattern set is on but has no phrase: no panel, and no chip.
  expect(screen.queryByTestId('home-scenes')).toBeNull();
  await openCalendar();
  expect(screen.queryByTestId('dash-patterns')).toBeNull();
  spy.mockRestore();
});

test('the dashboard reads aloud', async () => {
  const { db, spy } = await sharedDatabase();
  await seedDashboard(db);
  setNow(WEDNESDAY);
  await render(<App />);
  await screen.findByTestId('dashboard');
  // The only leaf is the logo, a mark with no label; no state is named or read (R-30).
  const marks = screen.getAllByTestId('leaf-mark', { includeHiddenElements: true });
  expect(marks).toHaveLength(1);
  expect(marks[0].props.accessible).toBe(false);
  expect(marks[0].props.accessibilityElementsHidden).toBe(true);
  expect(marks[0].props.importantForAccessibility).toBe('no-hide-descendants');
  expect(marks[0].props.accessibilityLabel).toBeUndefined();
  for (const state of ['pale', 'turning', 'turned']) expect(screen.queryByTestId(`leaf-${state}`, { includeHiddenElements: true })).toBeNull();
  for (const name of ['言えた', 'もうちょい', 'まだ']) {
    expect(screen.queryByText(name)).toBeNull();
    expect(screen.queryByLabelText(name)).toBeNull();
  }
  await openCalendar();
  const cells = dayCells();
  const labels = cells.map((c) => c.props.accessibilityLabel as string | undefined);
  expect(labels[0]).toBe('7月1日 12回');
  expect(labels.slice(1)).toEqual(Array(30).fill(undefined));
  for (const c of cells.slice(1)) {
    expect(c.props.accessible).toBeFalsy();
    expect(c.props.accessibilityRole).toBeUndefined();
  }
  await fireEvent.press(screen.getByTestId('month-back'));
  const june = dayCells().map((c) => c.props.accessibilityLabel as string | undefined);
  expect(june).toHaveLength(30);
  expect(june.slice(0, 3)).toEqual(['6月1日 0回', '6月2日 0回', '6月3日 0回']);
  expect(june).toContain('6月22日 1回');
  expect(june).toContain('6月29日 1回');
  expect(june).toContain('6月30日 1回');
  spy.mockRestore();
});

test('型の練習 is reached from a scene of home (spec 186), and the calendar has no patterns panel', async () => {
  const { spy } = await bothSetsDatabase();
  jest.useFakeTimers();
  fakeTimers = true;
  await render(<App />);
  await screen.findByTestId('dashboard');
  // Spec 186: no 型をえらぶ on home; it is a step of the scene screen. The patterns count is read on the calendar.
  expect(screen.queryByText('型をえらぶ')).toBeNull();
  expect(screen.getByTestId('home-scene-work')).toBeTruthy();
  await openCalendar();
  expect(screen.queryByTestId('dash-patterns')).toBeNull();
  expect(screen.queryByText(/の型が言えた/)).toBeNull();
  expect(screen.queryByText('型をえらぶ')).toBeNull();
  await openHome();
  await startPatternPractice();
  expect(await screen.findByText(PATTERN_CARD_TEXT)).toBeTruthy();
  expect(screen.getByTestId('pattern-card')).toBeTruthy();
  spy.mockRestore();
});

test('the dashboard looks themed', async () => {
  const { db, spy } = await preparedDatabase();
  const defaults = (await db.getAllAsync('SELECT id FROM phrases WHERE setId = ? ORDER BY rowid LIMIT 2', ['default'])) as { id: string }[];
  await addAttemptRow(db, defaults[0].id, 'ok', localIso(6, 29));
  await addAttemptRow(db, defaults[0].id, 'ok', localIso(6, 30));
  await addAttemptRow(db, defaults[1].id, 'ng', localIso(7, 1, 9), 2);
  setNow(WEDNESDAY);
  await render(<App />);
  await screen.findByTestId('dashboard');
  expect(rootBackground()).toBe(palette.ground);
  expectEveryTextThemed();
  await openCalendar();
  expect(screen.getByTestId('dash-month')).toBeTruthy();
  expect(rootBackground()).toBe(palette.ground);
  expectEveryTextThemed();
  spy.mockRestore();
});

// ---- Spec 057: home moves to the new day ----

// Counts the reads of the phrases, by wrapping the repository the gateway is made from.
function countPhraseReads() {
  const mod = jest.requireMock('./storage/phraseRepository');
  const make = mod.phraseRepository;
  const reads = { n: 0 };
  const spy = jest.spyOn(mod, 'phraseRepository').mockImplementation(((db: unknown) => {
    const repo = make(db);
    return {
      ...repo,
      list: async () => {
        reads.n++;
        return repo.list();
      },
    };
  }) as never);
  return { reads, spy };
}

// Catches the AppState listener the app adds, and the subscription it gets back.
function catchAppState() {
  const { AppState } = require('react-native');
  const remove = jest.fn();
  let handler: ((state: string) => void) | null = null;
  const spy = jest.spyOn(AppState, 'addEventListener').mockImplementation(((_name: string, h: (state: string) => void) => {
    handler = h;
    return { remove };
  }) as never);
  return { remove, spy, send: (state: string) => act(() => handler?.(state)) };
}

// The label of the highlighted cell of the four weeks.
const todayCellLabel = () => {
  const cell = screen
    .getAllByTestId('dash-day')
    .find((c) => styleOf(c).borderWidth === 3 && styleOf(c).borderColor === palette.accent);
  return cell?.props.accessibilityLabel as string | undefined;
};

test('home moves to the new day at midnight', async () => {
  const { db, spy } = await sharedDatabase();
  await addPhraseRow(db, 'p1');
  await addAttemptRow(db, 'p1', 'ok', localIso(7, 1, 10));
  const { reads, spy: readSpy } = countPhraseReads();
  setNow(new Date(2026, 6, 1, 23, 59));
  await render(<App />);
  await screen.findByTestId('dashboard');
  await openCalendar();
  expect(textsIn('dash-today')).toEqual(['今日', '1', '回練習']);
  expect(todayCellLabel()).toBe('7月1日 1回');
  const before = reads.n;
  expect(before).toBeGreaterThan(0);

  await act(async () => {
    jest.advanceTimersByTime(61 * 1000);
  });
  expect(textsIn('dash-today')).toEqual(['今日', '0', '回練習']);
  expect(todayCellLabel()).toBe('7月2日 0回');
  expect(reads.n).toBe(before);
  readSpy.mockRestore();
  spy.mockRestore();
});

test('home moves to the new day when the app comes back', async () => {
  const { db, spy } = await sharedDatabase();
  await addPhraseRow(db, 'p1');
  await addAttemptRow(db, 'p1', 'ok', localIso(7, 1, 10));
  const { reads, spy: readSpy } = countPhraseReads();
  const app = catchAppState();
  setNow(new Date(2026, 6, 1, 12));
  await render(<App />);
  await screen.findByTestId('dashboard');
  await openCalendar();
  expect(textsIn('dash-today')[1]).toBe('1');
  const before = reads.n;
  expect(before).toBeGreaterThan(0);

  // The same day: nothing is redone.
  await app.send('active');
  expect(textsIn('dash-today')[1]).toBe('1');
  expect(reads.n).toBe(before);

  // Two days later, without any timer run.
  jest.setSystemTime(new Date(2026, 6, 3, 23, 59));
  await app.send('active');
  expect(textsIn('dash-today')[1]).toBe('0');
  expect(textsIn('dash-streak')[1]).toBe('0');
  expect(todayCellLabel()).toBe('7月3日 0回');
  expect(reads.n).toBe(before);

  // The midnight timer was set again from the new now.
  await act(async () => {
    jest.advanceTimersByTime(61 * 1000);
  });
  expect(todayCellLabel()).toBe('7月4日 0回');
  app.spy.mockRestore();
  readSpy.mockRestore();
  spy.mockRestore();
});

test('the midnight timer and the AppState listener are removed on unmount', async () => {
  const { spy } = await sharedDatabase();
  const app = catchAppState();
  setNow(new Date(2026, 6, 1, 12));
  // A first render and unmount, so that a timer the first render leaves behind for good is in the count before.
  await render(<App />);
  await screen.findByTestId('dashboard');
  await screen.unmount();
  await act(async () => {
    jest.advanceTimersByTime(0);
  });
  app.remove.mockClear();
  const timersBefore = jest.getTimerCount();
  await render(<App />);
  await screen.findByTestId('dashboard');
  expect(jest.getTimerCount()).toBeGreaterThan(timersBefore);
  await screen.unmount();
  // What React and the test library leave behind runs first (zero delay only), so that only the app's own timer is counted.
  await act(async () => {
    jest.advanceTimersByTime(0);
  });
  expect(jest.getTimerCount()).toBe(timersBefore);
  expect(app.remove).toHaveBeenCalledTimes(1);
  app.spy.mockRestore();
  spy.mockRestore();
});

// ---- Spec 059: home opens with today's first words ----

// The chunk of WEDNESDAY (2026-07-01) with all 37 chunks on, and nothing said: since spec 178 it is one of the 27 patterns of
// 仕事, the scene recommended with nothing said (with all 37 patterns it was 「I'm looking forward to ~」; with the 32
// chunks before spec 157, 「I feel like ~」).
const walkYouThrough = () => CHUNK_SET.chunks.find((c) => c.id === 'walk-you-through')!;
const feelLike = () => CHUNK_SET.chunks.find((c) => c.id === 'feel-like')!;
// The AppState listener the tests of spec 057 caught is not given back by their restore, so these tests bring their own.
const stubAppState = () =>
  jest.spyOn(require('react-native').AppState, 'addEventListener').mockImplementation((() => ({ remove: () => {} })) as never);
const todayCard = () => screen.getByTestId('today-card');
const todayFirst = () => screen.getByTestId('today-first').props.children as string;

// Only the first `count` chunks of the set stay on the device.
async function onlyFirstChunks(db: Awaited<ReturnType<typeof bothSetsDatabase>>['db'], count: number) {
  const keep = CHUNK_SET.chunks.slice(0, count).map((c) => c.id);
  const marks = keep.map(() => '?').join(',');
  await db.runAsync(`DELETE FROM phrases WHERE chunkId IS NOT NULL AND chunkId NOT IN (${marks})`, keep);
}

test("home opens with today's first words", async () => {
  stubAppState();
  const { spy } = await bothSetsDatabase();
  setNow(WEDNESDAY);
  await render(<App />);
  await screen.findByTestId('today-card');
  const chunk = walkYouThrough();
  const card = within(todayCard());
  expect(card.getByText('今日の10問')).toBeTruthy();
  expect(card.queryByTestId('today-date')).toBeNull();
  expect(chunk.pattern).toBe("I'll walk you through ~");
  expect(todayFirst()).toBe("I'll walk you through...");
  expect(card.getByTestId('today-gloss').props.children).toBe(chunk.gloss);
  // #462: no Japanese of an example and no cheer on the card.
  expect(card.queryByText(chunk.phrases[0].native)).toBeNull();
  expect(card.queryByTestId('today-cheer')).toBeNull();
  expect(card.queryByText('はじめまして。出だしだけで十分だよ')).toBeNull();
  expect(card.getByTestId('icon-chevron', { includeHiddenElements: true })).toBeTruthy();
  // It is the first thing in the dashboard after the line of the day (spec 173, #730).
  const dashboard = screen.getByTestId('dashboard') as unknown as Instance;
  const contents = (dashboard.children[0] as Instance).children as Instance[];
  const indexOf = (id: string) => contents.findIndex((c) => c.props?.testID === id);
  expect(indexOf('home-hero')).toBe(0);
  expect(indexOf('today-card')).toBe(1);
  const order = treeOrder();
  expect(order.indexOf('#today-card')).toBeLessThan(order.indexOf('#home-bottom'));
  spy.mockRestore();
});

test("the card practises today's pattern", async () => {
  stubAppState();
  const { spy } = await bothSetsDatabase();
  setNow(WEDNESDAY);
  await render(<App />);
  await screen.findByTestId('today-card');
  const chunk = walkYouThrough();
  expect(todayFirst()).toBe("I'll walk you through...");
  const first = "I'll walk you through...";
  // Spec 130: the card is not a button; its buttons are 練習する (decision 011, items 1 and 7) and 聞く of the example.
  expect(todayCard().props.accessibilityRole).toBeUndefined();
  const button = within(todayCard()).getByRole('button', { name: '練習を始める' });
  expect(button.props.testID).toBe('practise-button');
  const buttonsInside = within(todayCard()).queryAllByRole('button', { includeHiddenElements: true }).filter((b) => b !== button);
  expect(buttonsInside.map((b) => b.props.testID)).toEqual(['today-example-listen']);

  await fireEvent.press(button);
  expect(await screen.findByText(PATTERN_CARD_TEXT)).toBeTruthy();
  expect(within(screen.getByTestId('pattern-card')).getByText(chunk.pattern)).toBeTruthy();
  expect(screen.getByTestId('sentence-count')).toBeTruthy();
  await passCard();
  for (let i = 0; i < PRACTICE_SIZE; i++) {
    await reveal();
    await passSwaps();
    await fireEvent.press(screen.getByText('言えた'));
  }
  expect(await screen.findByText('練習したフレーズ')).toBeTruthy();
  for (const p of chunk.phrases) expect(screen.getByText(p.target)).toBeTruthy();
  expect(screen.getAllByTestId('end-mark-ok')).toHaveLength(PRACTICE_SIZE);
  expect(screen.queryByTestId('pattern-card')).toBeNull();

  await fireEvent.press(screen.getByText('ホームに戻る'));
  await screen.findByTestId('today-card');
  expect(todayFirst()).toBe(first);
  expect(screen.queryByText('出だしが言えたら、もう半分できてる！')).toBeNull();
  expect(screen.queryByTestId('today-cheer')).toBeNull();
  spy.mockRestore();
});

test('no card without the chunk set', async () => {
  // A new install of this test database has the default set only: no chunk phrase is on.
  stubAppState();
  const { spy } = await sharedDatabase();
  await render(<App />);
  await screen.findByTestId('dashboard');
  expect(screen.queryByTestId('today-card')).toBeNull();
  expect(screen.queryByText('今日のひとこと目')).toBeNull();
  expect(screen.getByTestId('dashboard')).toBeTruthy();
  await openCalendar();
  expect(textsIn('dash-today')).toEqual(['今日', '0', '回練習']);
  await screen.unmount();

  // The chunk set switched off.
  const second = await bothSetsDatabase();
  await second.db.runAsync('INSERT INTO set_off (setId) VALUES (?)', ['chunks-1']);
  await render(<App />);
  await screen.findByTestId('dashboard');
  expect(screen.queryByTestId('today-card')).toBeNull();
  expect(screen.getByTestId('dashboard')).toBeTruthy();
  expect(screen.queryByTestId('home-scenes')).toBeNull();
  spy.mockRestore();
  second.spy.mockRestore();
});

test('the card moves to the next day at midnight', async () => {
  stubAppState();
  const { db, spy } = await bothSetsDatabase();
  await onlyFirstChunks(db, 3);
  const before = new Date(2026, 6, 1, 23, 59);
  setNow(before);
  await render(<App />);
  await screen.findByTestId('today-card');
  expect(todayFirst()).toBe("I'm still working on...");
  const firstDay = todayFirst();

  await act(async () => {
    // Past midnight, into 2 July.
    jest.advanceTimersByTime(61 * 1000);
  });
  expect(todayFirst()).toBe("I'm figuring out how to...");
  expect(todayFirst()).not.toBe(firstDay);
  spy.mockRestore();
});

test("the look of today's card", async () => {
  stubAppState();
  const { spy } = await bothSetsDatabase();
  setNow(WEDNESDAY);
  await render(<App />);
  await screen.findByTestId('today-card');
  // Spec 130: the card is only shown (white, no line); the first words take the colour of the pattern, the meaning is soft.
  expect(styleOf(todayCard())).toMatchObject({ backgroundColor: palette.card, borderRadius: RADIUS });
  expect(styleOf(todayCard()).borderWidth).toBeUndefined();
  // Spec 179: the first words beside the picture of the scene are 28 pt (were 36), the meaning 16 (was 18); no date.
  expect(styleOf(screen.getByTestId('today-first'))).toMatchObject({ ...fonts.heavy, fontSize: 28, lineHeight: 34, color: palette.pattern });
  expect(styleOf(screen.getByTestId('today-gloss'))).toMatchObject({ ...fonts.body, fontSize: 15, color: palette.textSoft });
  expect(screen.queryByTestId('today-date')).toBeNull();
  // The head holds no leaf.
  expect(within(todayCard()).queryAllByTestId('leaf-mark', { includeHiddenElements: true })).toHaveLength(0);
  // Every text of the card takes a palette colour and the typeface.
  type Json = { type: string; props: { testID?: string; style?: unknown }; children?: (Json | string)[] | null };
  const texts: Json[] = [];
  const walk = (n: Json | string | null | undefined, inside: boolean) => {
    if (!n || typeof n === 'string') return;
    const now = inside || n.props.testID === 'today-card';
    if (now && n.type === 'Text') texts.push(n);
    n.children?.forEach((c) => walk(c, now));
  };
  walk(screen.toJSON() as unknown as Json, false);
  // The label, the title and the minutes, the scene and the step (spec 179), then the first words and the meaning (#462:
  // no cheer); spec 130 adds the example and the button after them.
  const words = (t: Json) => (t.children ?? []).map((c) => (typeof c === 'string' ? c : '')).join('');
  expect(texts.slice(0, 7).map(words)).toEqual(["TODAY'S PRACTICE", '今日の10問', '約3分で練習できます', '仕事', '基本のひとこと', "I'll walk you through...", walkYouThrough().gloss]);
  expect(texts.length).toBeGreaterThan(7);
  for (const t of texts) {
    expect(Object.values(palette)).toContain(styleOf(t).color);
    expect([fonts.body.fontWeight, fonts.heavy.fontWeight]).toContain(styleOf(t).fontWeight);
  }
  expectEveryTextThemed();
  spy.mockRestore();
});

// ---- Spec 060: home shows the phrase said last ----

const lastSaidRow = () => screen.getByTestId('last-said');
const lastSaidIds = () => ['today-card', 'last-said', 'home-bottom'].map((id) => treeOrder().indexOf(`#${id}`));
// The id of a phrase of a set, in the order the database keeps them.
const phraseOfSet = async (db: Awaited<ReturnType<typeof bothSetsDatabase>>['db'], setId: string) =>
  ((await db.getAllAsync('SELECT id, target FROM phrases WHERE setId = ? ORDER BY rowid LIMIT 1', [setId])) as { id: string; target: string }[])[0];

test('home shows the phrase said last', async () => {
  stubAppState();
  const { db, spy } = await sharedDatabase();
  await addPhraseRow(db, 'p1');
  setNow(WEDNESDAY);
  await render(<App />);
  await screen.findByTestId('dashboard');
  expect(screen.queryByTestId('last-said')).toBeNull();

  await fireEvent.press(screen.getByText('練習を始める'));
  await reveal();
  await fireEvent.press(screen.getByText('言えた'));
  expect(await screen.findByText('練習したフレーズ')).toBeTruthy();
  await fireEvent.press(screen.getByText('ホームに戻る'));
  await screen.findByTestId('last-said');
  expect(screen.getByTestId('last-said-label').props.children).toBe('今日言えた');
  expect(screen.getByTestId('last-said-target').props.children).toBe('t-p1');
  spy.mockRestore();
});

test('no row before anything was said', async () => {
  stubAppState();
  const { db, spy } = await sharedDatabase();
  await addPhraseRow(db, 'p1');
  // A miss is not something said.
  await addAttemptRow(db, 'p1', 'ng', localIso(7, 1, 9));
  setNow(WEDNESDAY);
  await render(<App />);
  await screen.findByTestId('dashboard');
  expect(screen.queryByTestId('last-said')).toBeNull();
  expect(screen.queryByText('今日言えた')).toBeNull();
  spy.mockRestore();
});

test('a phrase of a set that is off is not shown', async () => {
  stubAppState();
  const { db, spy } = await bothSetsDatabase();
  const chunkPhrase = await phraseOfSet(db, 'chunks-1');
  await addAttemptRow(db, chunkPhrase.id, 'ok', localIso(7, 1, 9));
  setNow(WEDNESDAY);
  await render(<App />);
  await screen.findByTestId('last-said');
  expect(screen.getByTestId('last-said-target').props.children).toBe(chunkPhrase.target);

  await fireEvent.press(screen.getByTestId('tab-sets'));
  await fireEvent.press(await screen.findByTestId('set-switch-chunks-1'));
  await act(async () => {});
  await goHome();
  expect(screen.queryByTestId('last-said')).toBeNull();
  expect(screen.queryByText('今日言えた')).toBeNull();
  spy.mockRestore();
});

test("the row sits under today's card", async () => {
  stubAppState();
  const { db, spy } = await bothSetsDatabase();
  const chunkPhrase = await phraseOfSet(db, 'chunks-1');
  await addAttemptRow(db, chunkPhrase.id, 'ok', localIso(7, 1, 9));
  setNow(WEDNESDAY);
  await render(<App />);
  await screen.findByTestId('today-card');
  const [card, row, bottom] = lastSaidIds();
  expect(card).toBeGreaterThanOrEqual(0);
  expect(row).toBeGreaterThan(card);
  expect(bottom).toBeGreaterThan(row);
  // The same among the children of the dashboard.
  const dashboard = screen.getByTestId('dashboard') as unknown as Instance;
  const contents = ((dashboard.children[0] as Instance).children as Instance[]).map((c) => c.props?.testID);
  expect(contents.indexOf('last-said')).toBe(contents.indexOf('today-card') + 1);
  // Spec 180 (#730): 練習する場面 comes right after the row. Spec 186: the tiles left home, and この7日間 follows it.
  expect(contents.filter((id) => id !== undefined)).toEqual(['home-hero', 'today-card', 'last-said', 'home-scenes', 'dash-week']);
  expect(screen.queryByTestId('home-tiles')).toBeNull();
  await screen.unmount();

  // With the chunk set off there is no card, and the row is first.
  const second = await bothSetsDatabase();
  await second.db.runAsync('INSERT INTO set_off (setId) VALUES (?)', ['chunks-1']);
  const own = await phraseOfSet(second.db, 'default');
  await addAttemptRow(second.db, own.id, 'ok', localIso(7, 1, 9));
  await render(<App />);
  await screen.findByTestId('last-said');
  expect(screen.queryByTestId('today-card')).toBeNull();
  const order = treeOrder();
  expect(order.indexOf('#last-said')).toBeGreaterThanOrEqual(0);
  expect(order.indexOf('#last-said')).toBeLessThan(order.indexOf('#home-bottom'));
  const dashboard2 = screen.getByTestId('dashboard') as unknown as Instance;
  const contents2 = ((dashboard2.children[0] as Instance).children as Instance[]).map((c) => c.props?.testID);
  // The line of the day stays on top (spec 173, #730); the row comes right after it.
  expect(contents2.indexOf('home-hero')).toBe(0);
  expect(contents2.indexOf('last-said')).toBe(1);
  spy.mockRestore();
  second.spy.mockRestore();
});

test('the row moves to yesterday at midnight', async () => {
  stubAppState();
  const { db, spy } = await sharedDatabase();
  await addPhraseRow(db, 'p1');
  await addAttemptRow(db, 'p1', 'ok', localIso(7, 1, 10));
  setNow(new Date(2026, 6, 1, 23, 59));
  await render(<App />);
  await screen.findByTestId('last-said');
  expect(screen.getByTestId('last-said-label').props.children).toBe('今日言えた');

  await act(async () => {
    jest.advanceTimersByTime(61 * 1000);
  });
  expect(screen.getByTestId('last-said-label').props.children).toBe('昨日言えた');
  expect(screen.getByTestId('last-said-target').props.children).toBe('t-p1');
  spy.mockRestore();
});

test('the look of the row', async () => {
  stubAppState();
  const { db, spy } = await sharedDatabase();
  await addPhraseRow(db, 'p1');
  await addAttemptRow(db, 'p1', 'ok', localIso(7, 1, 10));
  setNow(WEDNESDAY);
  await render(<App />);
  await screen.findByTestId('last-said');
  expect(styleOf(lastSaidRow())).toMatchObject({ backgroundColor: palette.flat, borderRadius: RADIUS });
  expect(styleOf(lastSaidRow()).borderWidth).toBeUndefined();
  expect(styleOf(screen.getByTestId('last-said-label'))).toMatchObject({ ...fonts.body, color: palette.textSoft, fontSize: 13, lineHeight: 17 });
  const target = screen.getByTestId('last-said-target');
  expect(styleOf(target)).toMatchObject({ ...fonts.heavy, color: palette.text, fontSize: 20, lineHeight: 26 });
  expect(target.props.numberOfLines).toBe(1);
  expect(target.props.ellipsizeMode).toBe('tail');
  // The row holds no leaf.
  expect(within(lastSaidRow()).queryAllByTestId('leaf-mark', { includeHiddenElements: true })).toHaveLength(0);
  // Every text of the row takes a palette colour and the typeface.
  type Json = { type: string; props: { testID?: string; style?: unknown }; children?: (Json | string)[] | null };
  const texts: Json[] = [];
  const walk = (n: Json | string | null | undefined, inside: boolean) => {
    if (!n || typeof n === 'string') return;
    const here = inside || n.props.testID === 'last-said';
    if (here && n.type === 'Text') texts.push(n);
    n.children?.forEach((c) => walk(c, here));
  };
  walk(screen.toJSON() as unknown as Json, false);
  expect(texts).toHaveLength(2);
  for (const t of texts) {
    expect(Object.values(palette)).toContain(styleOf(t).color);
    expect([fonts.body.fontWeight, fonts.heavy.fontWeight]).toContain(styleOf(t).fontWeight);
  }
  // Nothing in the row is a button or can be pressed.
  expect(within(lastSaidRow()).queryAllByRole('button', { includeHiddenElements: true })).toHaveLength(0);
  for (const props of propsUnder('last-said')) {
    expect(props.accessibilityRole).not.toBe('button');
    expect(props.role).not.toBe('button');
    expect(props.onPress).toBeUndefined();
    expect(props.onClick).toBeUndefined();
    expect(props.onResponderRelease).toBeUndefined();
  }
  expectEveryTextThemed();
  spy.mockRestore();
});

// ---- Spec 061: the 3-second challenge on home ----

const dashboardChildren = () => {
  const dashboard = screen.getByTestId('dashboard') as unknown as Instance;
  return ((dashboard.children[0] as Instance).children as Instance[]).map((c) => c.props?.testID);
};
const attemptCount = async (db: TestDb) => ((await db.getAllAsync('SELECT COUNT(*) AS n FROM attempts', [])) as { n: number }[])[0].n;

test('3秒で言える？ is a step of the scene screen, not a tile of home, and opens the challenge (spec 186)', async () => {
  stubAppState();
  const { spy } = await bothSetsDatabase();
  setNow(WEDNESDAY);
  await render(<App />);
  await screen.findByTestId('home-scenes');
  expect(screen.queryByTestId('challenge-entry')).toBeNull();
  expect(screen.queryByText('3秒で言える？')).toBeNull();
  await fireEvent.press(screen.getByTestId('home-scene-work'));
  await screen.findByTestId('scene-screen');
  const entry = within(screen.getByTestId('scene-step-use')).getByRole('button', { name: '3秒で言える？' });
  expect(entry.props.testID).toBe('step-challenge');
  expect(within(entry).getByText('3秒で言える？')).toBeTruthy();
  // #462: the title only, with no line under it.
  expect(within(entry).queryByText('日本語を見て、出だしをすぐ口に')).toBeNull();

  await fireEvent.press(entry);
  expect(await screen.findByText('残り 5')).toBeTruthy();
  expect(screen.getByText('3秒で、出だしを言ってみよう')).toBeTruthy();
  expect(screen.queryByTestId('dashboard')).toBeNull();
  await fireEvent.press(screen.getByRole('button', { name: 'やめる' }));
  await screen.findByTestId('dashboard');
  expect(screen.queryByText('残り 5')).toBeNull();
  spy.mockRestore();
});

test('no challenge without the chunk set', async () => {
  stubAppState();
  const { spy } = await sharedDatabase();
  await render(<App />);
  await screen.findByTestId('dashboard');
  // Spec 186: no scene card, so no way to its steps.
  expect(screen.queryByTestId('home-scenes')).toBeNull();
  expect(screen.queryByText('3秒で言える？')).toBeNull();
  await screen.unmount();

  const second = await bothSetsDatabase();
  await second.db.runAsync('INSERT INTO set_off (setId) VALUES (?)', ['chunks-1']);
  await render(<App />);
  await screen.findByTestId('dashboard');
  expect(screen.queryByTestId('home-scenes')).toBeNull();
  expect(screen.getByTestId('dashboard')).toBeTruthy();
  spy.mockRestore();
  second.spy.mockRestore();
});

test('the challenge saves nothing', async () => {
  stubAppState();
  const { db, spy } = await bothSetsDatabase();
  setNow(WEDNESDAY);
  await render(<App />);
  await screen.findByTestId('home-scenes');
  // Today and the streak are on the calendar.
  const figures = async () => {
    await openCalendar();
    const seen = { today: textsIn('dash-today'), streak: textsIn('dash-streak') };
    await openHome();
    return seen;
  };
  const figuresBefore = await figures();
  expect(await attemptCount(db)).toBe(0);

  await openStep('step-challenge');
  await screen.findByText('残り 5');
  for (let i = 0; i < 5; i++) {
    await act(async () => {
      jest.advanceTimersByTime(3000);
    });
    await fireEvent.press(screen.getByRole('button', { name: i % 2 === 0 ? '言えた' : '言えなかった' }));
  }
  expect(screen.getByTestId('challenge-score').props.children).toBe('3 / 5 言えた');
  await fireEvent.press(screen.getByRole('button', { name: 'ホームへ' }));
  await screen.findByTestId('dashboard');
  expect(await attemptCount(db)).toBe(0);
  expect(await figures()).toEqual(figuresBefore);
  expect(screen.queryByTestId('last-said')).toBeNull();
  spy.mockRestore();
});

// ---- Spec 064: start from a scene ----

const sceneChipIds = () => {
  const row = screen.getByTestId('scene-row');
  return orderUnder(row as unknown as Instance)
    .filter((x) => x.startsWith('#scene-'))
    .filter((x) => x !== '#scene-row' && x !== '#scene-patterns' && x !== '#scene-all');
};
const sceneChip = (id: string) => ({ name: textsIn(`scene-${id}`)[0], count: String(textsIn(`scene-${id}`)[1]) });

test('型をえらぶ has the scenes', async () => {
  stubAppState();
  const { spy } = await bothSetsDatabase();
  setNow(WEDNESDAY);
  await render(<App />);
  // Spec 186: from the scene screen, the chips are the parts of that scene: 仕事, then 日常生活.
  await openPatterns('work');
  expect(within(screen.getByTestId('scene-row')).getByText('場面でしぼる')).toBeTruthy();
  expect(sceneChipIds()).toEqual(['#scene-meeting', '#scene-progress', '#scene-thoughts']);
  const chips = ['meeting', 'progress', 'thoughts'].map(sceneChip);
  expect(chips.map((c) => c.name)).toEqual(['会議で', '進み具合を伝える', '考えを伝える']);
  expect(chips.map((c) => c.count)).toEqual(['10', '11', '6']);
  await goHome();
  await openPatterns('daily');
  expect(sceneChipIds()).toEqual(['#scene-chat', '#scene-travel']);
  const daily = ['chat', 'travel'].map(sceneChip);
  expect(daily.map((c) => c.name)).toEqual(['雑談で', '旅行で']);
  expect(daily.map((c) => c.count)).toEqual(['5', '5']);
  spy.mockRestore();
});

test('a scene practises its patterns', async () => {
  stubAppState();
  const { spy } = await bothSetsDatabase();
  setNow(WEDNESDAY);
  jest.useFakeTimers();
  fakeTimers = true;
  await render(<App />);
  await startPatternPractice('chat');
  const seen: string[] = [];
  for (let i = 0; i < 5; i++) {
    await screen.findByText(PATTERN_CARD_TEXT);
    seen.push(...textsIn('pattern-card').filter((t) => t.includes('~')));
    await passCard();
    for (let phrase = 0; phrase < 2; phrase++) {
      await reveal();
      await fireEvent.press(screen.getByText('言えた'));
    }
  }
  const chat = ['came-across', 'recently-ive-been', 'looking-forward-to', 'feel-like', 'how-was'].map((id) => CHUNK_SET.chunks.find((c) => c.id === id)!.pattern);
  expect(seen).toEqual(chat);
  expect(await screen.findByText('練習したフレーズ')).toBeTruthy();
  await fireEvent.press(screen.getByText('ホームに戻る'));
  await screen.findByTestId('dashboard');
  expect(screen.queryByText('練習したフレーズ')).toBeNull();
  spy.mockRestore();
});

test('only scenes with phrases on', async () => {
  stubAppState();
  const first = await bothSetsDatabase();
  await onlyFirstChunks(first.db, 6);
  await render(<App />);
  await openPatterns();
  expect(sceneChipIds()).toEqual(['#scene-progress', '#scene-thoughts']);
  expect(sceneChip('progress')).toEqual({ name: '進み具合を伝える', count: '4' });
  expect(sceneChip('thoughts')).toEqual({ name: '考えを伝える', count: '2' });
  // Spec 143: a scene has its colour when it is chosen.
  await fireEvent.press(screen.getByTestId('scene-progress'));
  expect(styleOf(screen.getByTestId('scene-progress')).backgroundColor).toBe(palette.sticker3);
  await fireEvent.press(screen.getByTestId('scene-thoughts'));
  expect(styleOf(screen.getByTestId('scene-thoughts')).backgroundColor).toBe(palette.sticker5);
  await screen.unmount();
  first.spy.mockRestore();

  // 32 chunks: no travel.
  const second = await bothSetsDatabase();
  const travel = ['takes-about', 'first-time', 'recommendation-for', 'more-slowly', 'where-is'];
  await second.db.runAsync(`DELETE FROM phrases WHERE chunkId IN (${travel.map(() => '?').join(',')})`, travel);
  await render(<App />);
  await openPatterns();
  expect(sceneChipIds()).toEqual(['#scene-meeting', '#scene-progress', '#scene-thoughts']);
  expect(['meeting', 'progress', 'thoughts'].map((id) => sceneChip(id).count)).toEqual(['10', '11', '6']);
  // Spec 186: 雑談 and 旅行 are parts of 日常生活.
  await goHome();
  await openPatterns('daily');
  expect(sceneChipIds()).toEqual(['#scene-chat']);
  expect(sceneChip('chat').count).toBe('5');
  expect(screen.queryByTestId('scene-travel')).toBeNull();
  await screen.unmount();
  second.spy.mockRestore();

  // The chunk set off.
  const third = await bothSetsDatabase();
  await third.db.runAsync('INSERT INTO set_off (setId) VALUES (?)', ['chunks-1']);
  await render(<App />);
  await screen.findByTestId('dashboard');
  expect(screen.queryByTestId('scene-row')).toBeNull();
  expect(screen.queryByTestId('home-scenes')).toBeNull();
  third.spy.mockRestore();
});

test('the look of the scenes', async () => {
  stubAppState();
  const { spy } = await bothSetsDatabase();
  setNow(WEDNESDAY);
  await render(<App />);
  await openPatterns();
  let row = screen.getByTestId('scene-row');
  // Walk up from a chip: a horizontal ScrollView sits between it and the row.
  let up = (screen.getByTestId('scene-meeting') as unknown as Instance).parent;
  while (up && up !== (row as unknown as Instance) && up.props.horizontal !== true) up = up.parent;
  const upType = (up as unknown as { type: unknown } | null)?.type;
  expect(upType === ScrollView || upType === 'RCTScrollView').toBe(true);
  expect(up?.props.horizontal).toBe(true);
  expect(up).not.toBe(row);
  expect(styleOf(screen.getByText('場面でしぼる'))).toMatchObject({ ...fonts.heavy, fontSize: 15, lineHeight: 20, color: palette.text });
  const colours: Record<string, string> = {
    meeting: palette.sticker2,
    progress: palette.sticker3,
    thoughts: palette.sticker5,
    chat: palette.sticker1,
    travel: palette.sticker4,
  };
  for (const [id, colour] of Object.entries(colours)) {
    // Spec 186: 雑談 and 旅行 are chips of 型をえらぶ of 日常生活.
    if (id === 'chat') {
      await goHome();
      await openPatterns('daily');
      row = screen.getByTestId('scene-row');
    }
    // Spec 143: a scene has its colour when it is chosen.
    await fireEvent.press(screen.getByTestId(`scene-${id}`));
    const chip = screen.getByTestId(`scene-${id}`);
    expect(chip.props.accessibilityRole).toBe('button');
    expect(styleOf(chip)).toMatchObject({ backgroundColor: colour, borderColor: palette.text });
    // 38 high, with a hit slop of 3 above and below, so the place to press stays 44.
    expect(Number(styleOf(chip).minHeight) + Number((chip.props.hitSlop as { top: number }).top) * 2).toBeGreaterThanOrEqual(44);
    expect(styleOf(chip).borderStyle).not.toBe('dashed');
    const name = textsIn(`scene-${id}`)[0];
    const label = `${name}、${textsIn(`scene-${id}`)[1]}個の型`;
    expect(chip.props.accessibilityLabel).toBe(label);
    expect(screen.getByRole('button', { name: label })).toBe(chip);
    expect(styleOf(within(chip).getByText(name))).toMatchObject({ ...fonts.heavy, fontSize: 15, color: palette.text });
    const count = within(chip).getByText(String(textsIn(`scene-${id}`)[1]));
    // Spec 144 (#600): the count of the chosen chip is in the text colour.
    expect(styleOf(count)).toMatchObject({ ...fonts.body, fontSize: 13, color: palette.text });
  }
  expect(styleOf(row).borderStyle).not.toBe('dashed');
  expect(within(row).queryByText('案')).toBeNull();
  expectEveryTextThemed();
  spy.mockRestore();
});

// R-30: there is no 復習する; 練習する does that work. A phrase said on one day only (once もうちょい) changes nothing on home.
test('home has no 復習する', async () => {
  const { db, spy } = await sharedDatabase();
  for (const id of ['n1', 'g1', 't1', 't2', 'd1']) await addPhraseRow(db, id);
  await addAttemptRow(db, 'g1', 'ok', localIso(6, 20));
  await addAttemptRow(db, 'g1', 'ng', localIso(6, 21));
  await addAttemptRow(db, 't1', 'ok', localIso(6, 28));
  await addAttemptRow(db, 't2', 'ok', localIso(6, 25));
  await addAttemptRow(db, 'd1', 'ok', localIso(6, 24));
  await addAttemptRow(db, 'd1', 'ok', localIso(6, 26));
  setNow(WEDNESDAY);
  await render(<App />);
  await screen.findByTestId('dashboard');
  expect(screen.queryByTestId('almost-review')).toBeNull();
  expect(screen.queryByText('復習する')).toBeNull();
  expect(screen.queryByRole('button', { name: 'もうちょいを復習する' })).toBeNull();
  expect(screen.getByTestId('practise-button')).toBeTruthy();
  spy.mockRestore();
});

// ---- Spec 076: the contents of a set hide each answer until the card is tapped ----
describe('the answers in the list', () => {
  async function openedOwn() {
    const made = await preparedDatabase();
    for (const [id, native, target, at] of [
      ['own-1', 'おはよう', 'Good morning', '2026-01-01T00:00:00.000Z'],
      ['own-2', 'ありがとう', 'Thank you', '2026-01-02T00:00:00.000Z'],
    ]) {
      await made.db.runAsync(
        'INSERT INTO phrases (id, native, target, nativeLang, targetLang, createdAt) VALUES (?, ?, ?, ?, ?, ?)',
        [id, native, target, 'ja', 'en', at],
      );
    }
    await render(<App />);
    await screen.findByTestId('dashboard');
    await openSet('mine');
    return made;
  }
  const cardOf = (i: number) => screen.getAllByTestId('phrase-card')[i];
  const expectHidden = (card: ReturnType<typeof cardOf>, native: string, target: string) => {
    expect(styleOf(within(card).getByTestId('phrase-target')).opacity).toBe(0);
    expect(within(card).getByTestId('phrase-target').props.children).toBe(target);
    const hint = within(card).getByTestId('phrase-hint');
    expect(hint.props.children).toBe('タップで答え');
    expect(styleOf(hint)).toMatchObject({ position: 'absolute', top: 0, left: 0 });
    const reveal = within(card).getByTestId('phrase-reveal');
    expect(reveal.props.accessibilityLabel).toBe(`${native}の答えを見る`);
    expect(reveal.props.accessibilityState).toMatchObject({ expanded: false });
    expect(reveal.props.accessibilityRole).toBe('button');
  };

  test('a tap shows the answer of that card only, and a second tap hides it', async () => {
    const { spy } = await openedOwn();
    expectHidden(cardOf(0), 'ありがとう', 'Thank you');
    expectHidden(cardOf(1), 'おはよう', 'Good morning');
    for (const card of [cardOf(0), cardOf(1)]) {
      for (const id of ['phrase-hint', 'phrase-target']) {
        expect(styleOf(within(card).getByTestId(id))).toMatchObject({ ...fonts.body, color: palette.textSoft, fontSize: 14 });
      }
    }
    expectEveryTextThemed();

    await fireEvent.press(within(cardOf(1)).getByTestId('phrase-reveal'));
    expect(styleOf(within(cardOf(1)).getByTestId('phrase-target')).opacity).toBe(1);
    expect(within(cardOf(1)).queryByTestId('phrase-hint')).toBeNull();
    const shown = within(cardOf(1)).getByTestId('phrase-reveal');
    expect(shown.props.accessibilityLabel).toBe('おはようの答え Good morning');
    expect(shown.props.accessibilityState).toMatchObject({ expanded: true });
    expect(styleOf(within(cardOf(1)).getByTestId('phrase-target'))).toMatchObject({ ...fonts.body, color: palette.textSoft, fontSize: 14 });
    // The other card stays hidden.
    expectHidden(cardOf(0), 'ありがとう', 'Thank you');
    expectEveryTextThemed();

    await fireEvent.press(within(cardOf(1)).getByTestId('phrase-reveal'));
    expectHidden(cardOf(1), 'おはよう', 'Good morning');
    expectHidden(cardOf(0), 'ありがとう', 'Thank you');

    expect(mockUpdateCalls).toEqual([]);
    expect(mockRemoveCalls).toEqual([]);

    await fireEvent.press(within(cardOf(0)).getByRole('button', { name: '直す' }));
    expect(screen.getByRole('header', { name: 'フレーズを直す' })).toBeTruthy();
    spy.mockRestore();
  });

  test('the contents open with every answer hidden again', async () => {
    const { spy } = await openedOwn();
    await fireEvent.press(within(cardOf(0)).getByTestId('phrase-reveal'));
    expect(styleOf(within(cardOf(0)).getByTestId('phrase-target')).opacity).toBe(1);
    await goHome();
    await openSet('mine');
    expectHidden(cardOf(0), 'ありがとう', 'Thank you');
    expectHidden(cardOf(1), 'おはよう', 'Good morning');
    spy.mockRestore();
  });

  test('the sets of the app hide their answers too', async () => {
    const { db, spy } = await preparedDatabase();
    await render(<App />);
    await screen.findByTestId('dashboard');
    await openSet('default');
    const targets = screen.getAllByTestId('phrase-target');
    expect(targets.length).toBeGreaterThan(0);
    for (const t of targets) expect(styleOf(t).opacity).toBe(0);
    const ids = (await require('./storage/phraseSetRepository').phraseSetRepository(db).phraseIds('default')) as string[];
    const row = ((await db.getAllAsync('SELECT native, target FROM phrases WHERE id = ?', [ids[0]])) as { native: string; target: string }[])[0];
    expectHidden(cardOf(0), row.native, row.target);
    spy.mockRestore();
  });
});

describe('the back arrow on the screens under another', () => {
  // The top is the row that holds the arrow: the arrow, the header, and an empty view of the arrow's size.
  const expectTop = (title: string) => {
    const back = screen.getByTestId('back-button');
    expect(back.props.accessibilityRole).toBe('button');
    expect(back.props.accessibilityLabel).toBe('戻る');
    expect(styleOf(back)).toMatchObject({ width: 44, height: 44 });
    expect(within(back).getByTestId('icon-back', { includeHiddenElements: true }).props.width).toBe(24);
    expect(propsUnder('icon-back').map((p) => p.stroke)).toContainEqual({ type: 0, payload: processColor(palette.text) });
    const row = back.parent!;
    const kids = row.children.filter((c) => typeof c !== 'string');
    expect(kids[0]).toBe(back);
    const header = screen.getByRole('header', { name: title });
    expect(kids[1]).toBe(header);
    expect(styleOf(header)).toMatchObject({ fontSize: 20, flex: 1, textAlign: 'center' });
    const last = kids[kids.length - 1] as { props: { style?: unknown; children?: unknown } };
    expect(kids).toHaveLength(3);
    expect(styleOf(last)).toMatchObject({ width: 44, height: 44 });
    expect(last.props.children).toBeUndefined();
    expectEveryTextThemed();
  };

  test('フレーズを足す: the arrow shows the contents', async () => {
    await render(<App />);
    await screen.findByTestId('dashboard');
    await openMine();
    await fireEvent.press(screen.getByTestId('set-add-phrase'));
    expect(screen.getByTestId('native-input')).toBeTruthy();
    expectTop('フレーズを足す');
    await fireEvent.press(screen.getByTestId('back-button'));
    expect(screen.getByTestId('set-contents')).toBeTruthy();
    expect(screen.queryByTestId('native-input')).toBeNull();
  });

  test('まとめて足す: the arrow on both steps shows フレーズを足す, and saves nothing', async () => {
    await render(<App />);
    await screen.findByTestId('dashboard');
    await openPaste();
    expect(screen.getByTestId('paste-input')).toBeTruthy();
    expectTop('まとめて足す');
    await fireEvent.press(screen.getByTestId('back-button'));
    expect(screen.getByRole('header', { name: 'フレーズを足す' })).toBeTruthy();
    expect(screen.queryByTestId('paste-input')).toBeNull();

    await fireEvent.press(screen.getByText('まとめて足す'));
    expect(screen.getByTestId('paste-input')).toBeTruthy();
    expect(screen.queryByTestId('pair-card')).toBeNull();
    await readText(THREE);
    expect(screen.getAllByTestId('pair-card')).toHaveLength(3);
    expectTop('まとめて足す');
    await fireEvent.press(screen.getByTestId('back-button'));
    expect(screen.getByRole('header', { name: 'フレーズを足す' })).toBeTruthy();
    expect(screen.queryByTestId('pair-card')).toBeNull();
    expect(screen.queryByTestId('paste-input')).toBeNull();
    expect(mockAddManyCalls).toBe(0);
  });

  test('フレーズを直す: the arrow closes the question first, then the screen, saving nothing', async () => {
    await onePhrase();
    await fireEvent.press(fixButtonOf(0));
    expectTop('フレーズを直す');
    await fireEvent.changeText(screen.getByTestId('edit-native-input'), '書きかけ');
    await fireEvent.press(screen.getByText('このフレーズを消す'));
    expect(screen.getByText('このフレーズを消しますか？')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('back-button'));
    expect(screen.queryByText('このフレーズを消しますか？')).toBeNull();
    expect(screen.getByRole('header', { name: 'フレーズを直す' })).toBeTruthy();
    expectTop('フレーズを直す');
    await fireEvent.press(screen.getByTestId('back-button'));
    expect(screen.getByTestId('set-contents')).toBeTruthy();
    expect(screen.queryByTestId('edit-native-input')).toBeNull();
    expect(mockRemoveCalls).toEqual([]);
    expect(mockUpdateCalls).toEqual([]);
  });
});

// Spec 077
test('the settings say the time gets shorter as a phrase is said', async () => {
  await render(<App />);
  await screen.findByTestId('dashboard');
  await openSettings();
  const note = screen.getByTestId('delay-auto');
  expect(note).toHaveTextContent('言えた回数が増えると、フレーズごとに5秒・3秒・2秒と短くなります。');
  expect(styleOf(note)).toMatchObject(type.soft);
  const order = treeOrder();
  expect(order.indexOf('日本語が出てから、英語が流れはじめるまで。')).toBeGreaterThanOrEqual(0);
  expect(order.indexOf('#delay-auto')).toBeGreaterThan(order.indexOf('日本語が出てから、英語が流れはじめるまで。'));
  expectEveryTextThemed();
});

// ---- Spec 081: the set sheet rises above the keyboard on Android too ----
describe('the keyboard and the set sheet', () => {
  let listeners: Record<string, ((e: unknown) => void)[]> = {};
  let addSpy: jest.SpyInstance;
  let dbSpy: jest.SpyInstance;
  beforeEach(() => {
    listeners = {};
    const realAdd = Keyboard.addListener.bind(Keyboard);
    addSpy = jest.spyOn(Keyboard, 'addListener').mockImplementation(((name: string, cb: (e: unknown) => void) => {
      (listeners[name] ??= []).push(cb);
      return realAdd(name as never, cb as never);
    }) as never);
  });
  afterEach(() => {
    addSpy.mockRestore();
    dbSpy?.mockRestore();
    jest.restoreAllMocks();
  });

  const paddingOf = () => {
    const style = styleOf(screen.getByTestId('set-avoid')) as { paddingBottom?: number };
    return style.paddingBottom ?? 0;
  };
  const openSheet = async () => {
    const made = await preparedDatabase();
    dbSpy = made.spy;
    await render(<App />);
    await screen.findByTestId('dashboard');
    await openSets();
    await fireEvent.press(screen.getByTestId('set-create'));
  };
  const liftWith = async (eventName: string) => {
    await act(async () => {
      screen.getByTestId('set-avoid').props.onLayout({
        nativeEvent: { layout: { x: 0, y: 0, width: 400, height: 800 } },
        persist: () => {},
      });
    });
    await act(async () => {
      for (const cb of listeners[eventName] ?? []) cb({ endCoordinates: { screenY: 500, height: 300, screenX: 0, width: 400 }, duration: 0 });
    });
  };

  test('on Android the sheet is lifted above the keyboard', async () => {
    jest.replaceProperty(Platform, 'OS', 'android');
    await openSheet();
    const avoid = screen.getByTestId('set-avoid');
    expect(within(avoid).getByTestId('set-sheet')).toBeTruthy();
    expect(within(avoid).getByTestId('set-name-input')).toBeTruthy();
    expect(paddingOf()).toBe(0);
    await liftWith('keyboardDidShow');
    expect(paddingOf()).toBe(300);
  });

  test('on iOS the sheet is lifted as before', async () => {
    jest.replaceProperty(Platform, 'OS', 'ios');
    await openSheet();
    expect(paddingOf()).toBe(0);
    await liftWith('keyboardWillShow');
    expect(paddingOf()).toBe(300);
  });
});

// Spec 080: first-words mode, chosen in the settings.
describe('first-words mode in the settings', () => {
  const FIRST_NOTE = 'ひと言目だけ：答えは文の書き出しだけが出ます。判定のあとに全文が出ます。';
  const checkedJudge = () =>
    ['judge-whole', 'judge-first'].filter((id) => screen.getByTestId(id).props.accessibilityState?.checked === true);
  const storedFirstWords = async (db: { getAllAsync: <T>(sql: string, args: unknown[]) => Promise<T[]> }) =>
    (await db.getAllAsync<{ value: string }>('SELECT value FROM settings WHERE key = ?', ['firstWordsOnly'])).map((r) => r.value);

  test('it is chosen in the settings, kept, and given to practice', async () => {
    const { db, spy } = await sharedDatabase();
    jest.useFakeTimers();
    fakeTimers = true;
    await render(<App />);
    await screen.findByTestId('dashboard');
    await addPhrase('はじめまして', 'Nice to meet you');
    await screen.findByText('Nice to meet you');
    await goHome();
    await openSettings();

    expect(checkedJudge()).toEqual(['judge-whole']);
    const label = screen.getByText('判定するところ');
    expect(styleOf(label)).toEqual(styleOf(screen.getByText('答えが出るまでの時間')));
    expect(within(screen.getByTestId('judge-whole')).getByText('文ぜんぶ')).toBeTruthy();
    expect(within(screen.getByTestId('judge-first')).getByText('ひと言目だけ')).toBeTruthy();
    for (const id of ['judge-whole', 'judge-first']) {
      expect(screen.getByTestId(id).props.accessibilityRole).toBe('radio');
      expect(styleOf(screen.getByTestId(id))).toMatchObject({ minHeight: 48, borderRadius: PILL, flex: 1 });
    }
    const panel = screen.getByTestId('judge-whole').parent!;
    expect(styleOf(panel)).toMatchObject({ backgroundColor: palette.card, borderRadius: RADIUS, padding: 16, flexDirection: 'row' });
    expect(within(panel).getAllByRole('radio')).toHaveLength(2);
    expect(styleOf(screen.getByText(FIRST_NOTE))).toMatchObject(type.soft);
    const order = treeOrder();
    expect(order.indexOf('判定するところ')).toBeGreaterThan(order.indexOf('#delay-auto'));
    expect(order.indexOf('#judge-whole')).toBeGreaterThan(order.indexOf('判定するところ'));
    expect(order.indexOf('#judge-first')).toBeGreaterThan(order.indexOf('#judge-whole'));
    expect(order.indexOf(FIRST_NOTE)).toBeGreaterThan(order.indexOf('#judge-first'));
    expect(order.indexOf('#app-version')).toBeGreaterThan(order.indexOf(FIRST_NOTE));
    expectEveryTextThemed();

    await fireEvent.press(screen.getByTestId('judge-first'));
    await act(async () => {});
    expect(checkedJudge()).toEqual(['judge-first']);
    expect(await storedFirstWords(db)).toEqual(['1']);
    expect(styleOf(screen.getByTestId('judge-first')).backgroundColor).toBe(palette.leafPale);
    expectEveryTextThemed();

    await fireEvent.press(screen.getByTestId('back-button'));
    await fireEvent.press(screen.getByText('練習を始める'));
    expect(screen.getByTestId('native-sentence')).toBeTruthy();
    await act(async () => {
      jest.advanceTimersByTime(7720);
    });
    expect(screen.getAllByTestId('answer-word-shown')).toHaveLength(3);
    expect(screen.getAllByTestId('answer-word-hidden')).toHaveLength(1);
    expect(screen.getByRole('button', { name: '言えた' }).props.accessibilityState?.disabled).not.toBe(true);
    spy.mockRestore();
  });

  test('a stored 1 is read at the start', async () => {
    const { db, spy } = await sharedDatabase();
    await db.runAsync('INSERT INTO settings (key, value) VALUES (?, ?)', ['firstWordsOnly', '1']);
    await render(<App />);
    await screen.findByTestId('dashboard');
    await openSettings();
    expect(checkedJudge()).toEqual(['judge-first']);
    spy.mockRestore();
  });

  test('a failed save puts the stored choice back', async () => {
    const { db, spy } = await sharedDatabase();
    await render(<App />);
    await screen.findByTestId('dashboard');
    await openSettings();
    expect(screen.queryByTestId('judge-save-failed')).toBeNull();
    mockBeforeSetFirstWords = async () => {
      throw new Error('disk full');
    };
    await fireEvent.press(screen.getByTestId('judge-first'));
    expect(await screen.findByTestId('judge-save-failed')).toHaveTextContent('保存できませんでした');
    expect(styleOf(screen.getByTestId('judge-save-failed'))).toMatchObject(type.soft);
    expect(checkedJudge()).toEqual(['judge-whole']);
    expect(await storedFirstWords(db)).toEqual([]);
    const order = treeOrder();
    expect(order.indexOf('#judge-save-failed')).toBeGreaterThan(order.indexOf('#judge-first'));
    expect(order.indexOf('#judge-save-failed')).toBeLessThan(order.indexOf('#app-version'));

    mockBeforeSetFirstWords = null;
    await fireEvent.press(screen.getByTestId('judge-first'));
    await act(async () => {});
    expect(screen.queryByTestId('judge-save-failed')).toBeNull();
    expect(checkedJudge()).toEqual(['judge-first']);
    expect(await storedFirstWords(db)).toEqual(['1']);
    spy.mockRestore();
  });

  test('a choice made before the stored value is read wins', async () => {
    const { db, spy } = await sharedDatabase();
    await db.runAsync('INSERT INTO settings (key, value) VALUES (?, ?)', ['firstWordsOnly', '1']);
    const read = deferredPromise();
    mockBeforeReadFirstWords = () => read.promise;
    await render(<App />);
    await screen.findByTestId('dashboard');
    await openSettings();
    await fireEvent.press(screen.getByTestId('judge-whole'));
    await act(async () => {});
    await act(async () => {
      read.resolve();
    });
    expect(checkedJudge()).toEqual(['judge-whole']);
    expect(await storedFirstWords(db)).toEqual(['0']);
    spy.mockRestore();
  });
});

test('練習する puts a turned phrase not due yet after one that is due', async () => {
  const { db, spy } = await sharedDatabase();
  await addPhraseRow(db, 'later');
  await addPhraseRow(db, 'now');
  await db.runAsync('UPDATE phrases SET native = ?, target = ? WHERE id = ?', ['あとで', 'Later', 'later']);
  await db.runAsync('UPDATE phrases SET native = ?, target = ? WHERE id = ?', ['いま', 'Now', 'now']);
  // あとで: run of 3 days ending on day 3, due on day 10. いま: run of 2 days ending on day 5, due on day 8.
  for (const d of [1, 2, 3]) await addAttemptRow(db, 'later', 'ok', localIso(6, d));
  for (const d of [4, 5]) await addAttemptRow(db, 'now', 'ok', localIso(6, d));
  setNow(new Date(2026, 5, 9, 12));
  await render(<App />);
  await screen.findByTestId('dashboard');
  await fireEvent.press(screen.getByText('練習を始める'));
  // Spec 161 (#669): the top counts the sentences of the practice, いま first (あとで is not due).
  expect(await screen.findByText('1 / 2')).toBeTruthy();
  expect(screen.getByTestId('native-sentence').props.children).toBe('いま');
  expect(screen.queryByText('あとで')).toBeNull();
  spy.mockRestore();
});

// ---- Spec 085: the footer, and the calendar ----

describe('the footer and the calendar', () => {
  const stroke = (id: string) => ({ type: 0, payload: processColor(id) });
  const tabs = [
    { id: 'tab-home', label: 'ホーム', icon: 'icon-home' },
    { id: 'tab-calendar', label: 'カレンダー', icon: 'icon-calendar' },
    { id: 'tab-sets', label: 'フレーズ集', icon: 'icon-book' },
  ] as const;

  // The tab shown has the filled pill, the icon and the label in text; the others have neither fill nor border.
  function expectTabShown(shown: (typeof tabs)[number]['id'] | null) {
    for (const t of tabs) {
      const tab = screen.getByTestId(t.id);
      const on = t.id === shown;
      expect(tab.props.accessibilityState).toMatchObject({ selected: on });
      const pill = styleOf(screen.getByTestId(`${t.id}-pill`));
      expect(pill).toMatchObject({ width: 56, height: 30, borderRadius: PILL });
      if (on) expect(pill).toMatchObject({ backgroundColor: palette.sticker1, borderWidth: 2, borderColor: palette.text });
      else {
        expect([undefined, 'transparent']).toContain(pill.backgroundColor);
        expect(pill.borderWidth ?? 0).toBe(0);
      }
      expect(propsUnder(t.icon).map((p) => p.stroke)).toContainEqual(stroke(on ? palette.text : palette.textSoft));
      expect(styleOf(within(tab).getByText(t.label))).toMatchObject(
        on ? { ...fonts.heavy, color: palette.text, fontSize: 12 } : { ...fonts.body, color: palette.textSoft, fontSize: 12 },
      );
    }
  }

  // Both sets in; the phrases of the default set and of one pattern are said, so that home and the calendar have figures.
  // Wednesday 1 July 2026: the default phrase turned this week (29 and 30 June, and today), one pattern said on 9 and 11 June.
  async function seedCalendar(db: TestDb) {
    const defaults = (await db.getAllAsync('SELECT id FROM phrases WHERE setId = ? ORDER BY rowid LIMIT 2', ['default'])) as { id: string }[];
    const chunk = ((await db.getAllAsync('SELECT id FROM phrases WHERE setId = ? ORDER BY rowid LIMIT 1', ['chunks-1'])) as { id: string }[])[0].id;
    await addAttemptRow(db, defaults[0].id, 'ok', localIso(6, 29));
    await addAttemptRow(db, defaults[0].id, 'ok', localIso(6, 30));
    await addAttemptRow(db, defaults[0].id, 'ok', localIso(7, 1, 9));
    await addAttemptRow(db, chunk, 'ok', localIso(6, 9));
    await addAttemptRow(db, chunk, 'ok', localIso(6, 11));
    return defaults;
  }

  let handlers: (() => boolean | null | undefined)[] = [];
  let spyBack: jest.SpyInstance;
  beforeEach(() => {
    handlers = [];
    spyBack = jest.spyOn(BackHandler, 'addEventListener').mockImplementation(((_name: string, h: () => boolean) => {
      handlers.push(h);
      return {
        remove: () => {
          handlers = handlers.filter((x) => x !== h);
        },
      };
    }) as never);
  });
  afterEach(() => spyBack.mockRestore());
  async function pressBack(): Promise<boolean> {
    let handled = false;
    await act(async () => {
      for (const h of [...handlers].reverse()) {
        if (h()) {
          handled = true;
          break;
        }
      }
    });
    return handled;
  }

  test('the footer has ホーム, カレンダー and フレーズ集, with ホーム shown', async () => {
    stubAppState();
    const { db, spy } = await sharedDatabase();
    await addPhraseRow(db, 'p1');
    setNow(WEDNESDAY);
    await render(<App />);
    await screen.findByText('練習を始める');
    const bar = screen.getByTestId('tabbar');
    expect(bar.props.accessibilityRole).toBe('tabbar');
    expect(styleOf(bar)).toMatchObject({
      backgroundColor: palette.card,
      borderTopWidth: 2,
      borderTopColor: palette.line,
      marginHorizontal: -24,
      paddingTop: 4,
      paddingHorizontal: 12,
      paddingBottom: 18,
    });
    // Three tabs, in order, with role tab and their label.
    const found = screen.getAllByRole('tab');
    expect(found.map((t) => t.props.testID)).toEqual(['tab-home', 'tab-calendar', 'tab-sets']);
    expect(found.map((t) => t.props.accessibilityLabel)).toEqual(['ホーム', 'カレンダー', 'フレーズ集']);
    for (const t of tabs) {
      const tab = screen.getByTestId(t.id);
      expect(styleOf(tab)).toMatchObject({ flex: 1 });
      expect(Number(styleOf(tab).minHeight)).toBeGreaterThanOrEqual(44);
      const icon = within(tab).getByTestId(t.icon, { includeHiddenElements: true });
      expect(icon.props.width).toBe(22);
      expect(icon.props.height).toBe(22);
      // The icon is over the label: the pill comes first.
      const order = orderUnder(tab as unknown as Instance);
      expect(order.indexOf(`#${t.id}-pill`)).toBeLessThan(order.indexOf(t.label));
    }
    expectTabShown('tab-home');
    // At the foot of home, under 練習する.
    const order = treeOrder();
    expect(order.indexOf('練習を始める')).toBeLessThan(order.indexOf('#tabbar'));
    expect(order.indexOf('#tabbar')).toBeLessThan(order.indexOf('#tab-home'));
    expect(order.indexOf('#tab-home')).toBeLessThan(order.indexOf('#tab-calendar'));
    expect(order.indexOf('#tab-calendar')).toBeLessThan(order.indexOf('#tab-sets'));
    spy.mockRestore();
  });

  test('home keeps the ways into practice, has no leaves and no 復習する, and loses what moved to the calendar', async () => {
    stubAppState();
    const { db, spy } = await bothSetsDatabase();
    const defaults = await seedCalendar(db);
    // One more phrase said on one day only (once もうちょい), and it is the one said last.
    await addAttemptRow(db, defaults[1].id, 'ok', localIso(7, 1, 10));
    setNow(WEDNESDAY);
    await render(<App />);
    await screen.findByTestId('today-card');
    // Spec 186: the ways into the other practices are the scenes of 練習する場面.
    for (const id of ['today-card', 'last-said', 'home-scenes', 'settings-button']) {
      expect(screen.getByTestId(id)).toBeTruthy();
    }
    // Spec 143: the scenes moved to 型をえらぶ.
    expect(screen.queryByTestId('scene-row')).toBeNull();
    expect(screen.getByText('練習を始める')).toBeTruthy();
    expect(screen.getByRole('header', { name: 'Hitokotome' })).toBeTruthy();
    // R-30: no leaf states, no 復習する.
    for (const id of ['dash-leaves', 'dash-said', 'dash-almost', 'dash-not-yet', 'dash-leaves-bar', 'almost-review', 'leaf-rules-button']) {
      expect(screen.queryByTestId(id)).toBeNull();
    }
    for (const text of ['復習する', 'もうちょい', 'まだ', '？']) expect(screen.queryByText(text)).toBeNull();
    for (const id of ['dash-today', 'dash-streak', 'dash-month', 'day-list', 'dash-gain', 'dash-gain-row', 'dash-patterns', 'dash-day', 'sets-button', 'calendar']) {
      expect(screen.queryByTestId(id)).toBeNull();
    }
    // 今週 +N is not under 言えた, nor anywhere on home; 今週○日 of この7日間 (spec 147) is a count of days, not a gain.
    expect(screen.queryByText(/今週 ?\+/)).toBeNull();
    expect(screen.queryByText(/の型が言えた/)).toBeNull();
    spy.mockRestore();
  });

  test('練習する is full width, with no book beside it', async () => {
    stubAppState();
    const { db, spy } = await sharedDatabase();
    await addPhraseRow(db, 'p1');
    setNow(WEDNESDAY);
    await render(<App />);
    await screen.findByText('練習を始める');
    const practise = screen.getByRole('button', { name: '練習を始める' });
    expect(styleOf(practise).flex).toBe(1);
    expect(styleOf(practise).width).toBeUndefined();
    const row = screen.getByTestId('home-bottom');
    expect((row as unknown as Instance).children).toHaveLength(1);
    expect(within(row).getByRole('button', { name: '練習を始める' })).toBe(practise);
    expect(styleOf(row).marginBottom ?? 0).toBe(0);
    expect(screen.queryByTestId('sets-button')).toBeNull();
    await screen.unmount();
    spy.mockRestore();

    // With no phrase on, the row stays 56 points high and holds nothing.
    await render(<App />);
    await screen.findByTestId('dashboard');
    expect(screen.queryByText('練習を始める')).toBeNull();
    const empty = screen.getByTestId('home-bottom');
    expect(Number(styleOf(empty).minHeight)).toBe(56);
    expect(styleOf(empty).marginBottom ?? 0).toBe(0);
    expect((empty as unknown as Instance).children).toHaveLength(0);
    expect(screen.queryByTestId('sets-button')).toBeNull();
    expect(screen.getByTestId('tab-sets')).toBeTruthy();
  });

  test('the カレンダー tab opens the calendar, and ホーム brings home back', async () => {
    stubAppState();
    const { db, spy } = await bothSetsDatabase();
    await seedCalendar(db);
    setNow(WEDNESDAY);
    await render(<App />);
    await screen.findByTestId('dashboard');
    await openCalendar();
    expect(screen.queryByTestId('dashboard')).toBeNull();
    expect(screen.queryByTestId('today-card')).toBeNull();
    expect(screen.queryByText('練習を始める')).toBeNull();
    // The title: a header, heavy 22, centred in a row of 44 points.
    const title = screen.getByRole('header', { name: 'カレンダー' });
    expect(styleOf(title)).toMatchObject({ ...fonts.heavy, fontSize: 22, color: palette.text, textAlign: 'center' });
    expect(styleOf(title.parent!)).toMatchObject({ height: 44, alignItems: 'center', justifyContent: 'center' });
    expect(screen.queryByText('Hitokotome')).toBeNull();
    // No back arrow and no gear; the footer shows カレンダー.
    expect(screen.queryByTestId('back-button')).toBeNull();
    expect(screen.queryByTestId('settings-button')).toBeNull();
    expect(screen.getByTestId('tabbar')).toBeTruthy();
    expectTabShown('tab-calendar');

    await openHome();
    expect(screen.queryByTestId('calendar')).toBeNull();
    expect(screen.getByRole('header', { name: 'Hitokotome' })).toBeTruthy();
    expect(screen.getByTestId('settings-button')).toBeTruthy();
    expectTabShown('tab-home');
    spy.mockRestore();
  });

  test('the calendar shows what moved off home, in order, and only the days and the months can be pressed', async () => {
    stubAppState();
    const { db, spy } = await bothSetsDatabase();
    await seedCalendar(db);
    setNow(WEDNESDAY);
    await render(<App />);
    await screen.findByTestId('dashboard');
    await openCalendar();
    const order = treeOrder();
    const at = ['#dash-today', '#dash-streak', '#dash-month', '#day-list', '#tabbar'].map((id) => order.indexOf(id));
    expect(at.every((i) => i >= 0)).toBe(true);
    expect([...at].sort((a, b) => a - b)).toEqual(at);
    expect(order.indexOf('#calendar')).toBeLessThan(at[0]);
    expect(textsIn('dash-today')).toEqual(['今日', '1', '回練習']);
    expect(textsIn('dash-streak')).toEqual(['続けて', '3', '日']);
    expect(screen.getByTestId('month-title').props.children).toBe('2026年7月');
    expect(screen.getAllByTestId('dash-day')).toHaveLength(31);
    expect(todayCellLabel()).toBe('7月1日 1回');
    // R-30: no gain of 言えた leaves (今週 +N), no patterns said, and no leaf on the calendar.
    for (const id of ['dash-gain-row', 'dash-gain', 'dash-patterns', 'dash-patterns-bar']) expect(screen.queryByTestId(id)).toBeNull();
    expect(screen.queryByText(/今週/)).toBeNull();
    expect(screen.queryByText(/の型が言えた/)).toBeNull();
    expect(screen.queryAllByTestId('leaf-mark', { includeHiddenElements: true })).toHaveLength(0);
    // R-30 (#458): 言えた is nowhere on the calendar.
    expect(screen.queryAllByText(/言えた/)).toHaveLength(0);
    // Only the months and the days up to today are buttons.
    const buttons = screen.queryAllByRole('button', { includeHiddenElements: true }).map((b) => b.props.testID);
    expect(buttons).toEqual(['month-back', 'month-on', 'dash-day']);
    for (const id of ['dash-leaves', 'almost-review', 'scene-row', 'challenge-entry']) expect(screen.queryByTestId(id)).toBeNull();
    expect(screen.queryByText('復習する')).toBeNull();
    expect(screen.queryByText('型をえらぶ')).toBeNull();
    expectEveryTextThemed();
    spy.mockRestore();
  });

  test('the calendar has no gain line and no patterns when there are none', async () => {
    stubAppState();
    // The default set only: no pattern, and nothing said this week.
    const { spy } = await sharedDatabase();
    setNow(WEDNESDAY);
    await render(<App />);
    await screen.findByTestId('dashboard');
    await openCalendar();
    expect(textsIn('dash-today')).toEqual(['今日', '0', '回練習']);
    expect(screen.getByTestId('dash-month')).toBeTruthy();
    expect(screen.queryByTestId('dash-gain-row')).toBeNull();
    expect(screen.queryByTestId('dash-gain')).toBeNull();
    expect(screen.queryByTestId('dash-patterns')).toBeNull();
    expect(screen.queryByText(/今週/)).toBeNull();
    spy.mockRestore();
  });

  test('the 型の練習 chip counts the patterns on, and is not there without them', async () => {
    stubAppState();
    const first = await bothSetsDatabase();
    await onlyFirstChunks(first.db, 6);
    await render(<App />);
    // Spec 186: 型をえらぶ is a button of 基本のひとこと on the scene screen.
    await fireEvent.press(await screen.findByTestId('home-scene-work'));
    expect(textsIn('step-pattern')).toEqual(['型をえらぶ']);
    await screen.unmount();
    first.spy.mockRestore();

    // Chunk phrases on but no scene chip: 型をえらぶ shows, and the row of scenes does not (spec 130).
    const second = await bothSetsDatabase();
    await onlyFirstChunks(second.db, 6);
    mockNoScenes = true;
    try {
      await render(<App />);
      await fireEvent.press(await screen.findByTestId('home-scene-work'));
      expect(textsIn('step-pattern')).toEqual(['型をえらぶ']);
      await goHome();
      // Spec 143: nor does it on 型をえらぶ.
      await openPatterns();
      expect(screen.queryByTestId('scene-row')).toBeNull();
      await screen.unmount();
    } finally {
      mockNoScenes = false;
      second.spy.mockRestore();
    }

    // The chunk set off.
    const third = await bothSetsDatabase();
    await third.db.runAsync('INSERT INTO set_off (setId) VALUES (?)', ['chunks-1']);
    await render(<App />);
    await screen.findByTestId('dashboard');
    expect(screen.queryByTestId('home-scenes')).toBeNull();
    expect(screen.queryByTestId('scene-row')).toBeNull();
    await screen.unmount();
    third.spy.mockRestore();

    // No chunk set at all.
    const { spy } = await sharedDatabase();
    await render(<App />);
    await screen.findByTestId('dashboard');
    expect(screen.queryByTestId('home-scenes')).toBeNull();
    expect(screen.queryByTestId('scene-row')).toBeNull();
    spy.mockRestore();
  });

  test('the footer is not shown in practice, in the 3-second challenge, on the settings, or on the contents of a set', async () => {
    stubAppState();
    const { spy } = await bothSetsDatabase();
    setNow(WEDNESDAY);
    await render(<App />);
    await screen.findByTestId('home-scenes');
    expect(screen.getByTestId('tabbar')).toBeTruthy();

    // The 3-second challenge.
    await openStep('step-challenge');
    await screen.findByTestId('challenge-card');
    expect(screen.queryByTestId('tabbar')).toBeNull();
    await fireEvent.press(screen.getByLabelText('やめる'));
    await screen.findByTestId('dashboard');
    expect(screen.getByTestId('tabbar')).toBeTruthy();

    // Practice.
    await fireEvent.press(screen.getByText('練習を始める'));
    await screen.findByLabelText('やめる');
    expect(screen.queryByTestId('tabbar')).toBeNull();
    await fireEvent.press(screen.getByLabelText('やめる'));
    await screen.findByTestId('tabbar');

    // The settings.
    await fireEvent.press(screen.getByTestId('settings-button'));
    expect(screen.queryByTestId('tabbar')).toBeNull();
    await fireEvent.press(screen.getByTestId('back-button'));
    expect(screen.getByTestId('tabbar')).toBeTruthy();

    // The phrase sets, and the contents of a set opened from them.
    await fireEvent.press(screen.getByTestId('tab-sets'));
    await screen.findByTestId('set-default');
    expect(screen.getByTestId('tabbar')).toBeTruthy();
    await fireEvent.press(await screen.findByTestId('set-open-default'));
    await screen.findByTestId('set-contents');
    expect(screen.queryByTestId('tabbar')).toBeNull();
    await goHome();
    expect(screen.getByTestId('tabbar')).toBeTruthy();
    spy.mockRestore();
  });

  test('フレーズ集 opens the phrase sets from the calendar too, and the カレンダー tab comes back to the calendar', async () => {
    stubAppState();
    const { spy } = await preparedDatabase();
    setNow(WEDNESDAY);
    await render(<App />);
    await screen.findByTestId('dashboard');
    await openCalendar();

    // It opens the sets over the calendar, with フレーズ集 shown.
    await fireEvent.press(screen.getByTestId('tab-sets'));
    expect(screen.getByRole('header', { name: 'フレーズ集' })).toBeTruthy();
    expect(screen.getByTestId('set-default')).toBeTruthy();
    expect(screen.queryByTestId('calendar')).toBeNull();
    expectTabShown('tab-sets');
    await fireEvent.press(screen.getByTestId('tab-calendar'));
    expect(screen.getByTestId('calendar')).toBeTruthy();
    expect(screen.queryByTestId('dashboard')).toBeNull();
    expectTabShown('tab-calendar');

    // The Android back on the sets goes to home, and from the contents of a set it comes back to the sets first.
    await fireEvent.press(screen.getByTestId('tab-sets'));
    expect(screen.getByTestId('set-default')).toBeTruthy();
    expect(await pressBack()).toBe(true);
    expect(screen.getByTestId('dashboard')).toBeTruthy();
    expectTabShown('tab-home');
    await openCalendar();
    await fireEvent.press(screen.getByTestId('tab-sets'));
    await fireEvent.press(await screen.findByTestId('set-open-default'));
    await screen.findByTestId('set-contents');
    expect(await pressBack()).toBe(true);
    expect(screen.getByTestId('set-default')).toBeTruthy();
    expect(await pressBack()).toBe(true);
    expect(screen.getByTestId('dashboard')).toBeTruthy();
    expectTabShown('tab-home');

    // From home, ホーム brings home back.
    await fireEvent.press(screen.getByTestId('tab-sets'));
    await fireEvent.press(screen.getByTestId('tab-home'));
    expect(screen.getByTestId('dashboard')).toBeTruthy();
    expectTabShown('tab-home');
    spy.mockRestore();
  });

  describe('the footer on the phrase sets', () => {
    const opened = async () => {
      stubAppState();
      const made = await preparedDatabase();
      setNow(WEDNESDAY);
      await render(<App />);
      await screen.findByTestId('dashboard');
      await fireEvent.press(screen.getByTestId('tab-sets'));
      await screen.findByTestId('set-default');
      return made;
    };

    test('the phrase sets show the footer at their foot, with フレーズ集 shown, and no back arrow', async () => {
      const { spy } = await opened();
      expect(screen.getByRole('header', { name: 'フレーズ集' })).toBeTruthy();
      expect(screen.queryByTestId('back-button')).toBeNull();
      expect(screen.queryByRole('button', { name: '戻る' })).toBeNull();
      const bar = screen.getByTestId('tabbar');
      expect(bar.props.accessibilityRole).toBe('tabbar');
      expect(styleOf(bar)).toMatchObject({ backgroundColor: palette.card, borderTopWidth: 2, borderTopColor: palette.line, marginHorizontal: -24 });
      expectTabShown('tab-sets');
      const list = screen.getByTestId('sets-list');
      expect(list.type).toBe('RCTScrollView');
      expect(styleOf(list)).toMatchObject({ flex: 1 });
      expect(styleOf({ props: { style: list.props.contentContainerStyle } })).toMatchObject({ gap: 16 });
      expect(within(screen.getByTestId('sets-list')).queryByTestId('tabbar')).toBeNull();
      const order = treeOrder();
      expect(order.indexOf('#set-default')).toBeLessThan(order.indexOf('#tabbar'));
      expect(order.indexOf('#set-create')).toBeLessThan(order.indexOf('#tabbar'));
      spy.mockRestore();
    });

    test('from the phrase sets, ホーム and カレンダー go straight there', async () => {
      const { spy } = await opened();
      await fireEvent.press(screen.getByTestId('tab-home'));
      expect(await screen.findByTestId('dashboard')).toBeTruthy();
      expect(screen.queryByTestId('set-default')).toBeNull();
      expectTabShown('tab-home');
      await fireEvent.press(screen.getByTestId('tab-sets'));
      await screen.findByTestId('set-default');
      await fireEvent.press(screen.getByTestId('tab-calendar'));
      expect(await screen.findByTestId('calendar')).toBeTruthy();
      expect(screen.queryByTestId('set-default')).toBeNull();
      expectTabShown('tab-calendar');
      spy.mockRestore();
    });

    test('moving between the three tabs always shows the footer and the tab of the place', async () => {
      const { spy } = await opened();
      await fireEvent.press(screen.getByTestId('tab-sets'));
      const place = { 'tab-calendar': 'calendar', 'tab-sets': 'set-default', 'tab-home': 'dashboard' } as const;
      const route = ['tab-calendar', 'tab-sets', 'tab-home', 'tab-sets', 'tab-calendar', 'tab-home'] as const;
      for (const id of route) {
        await fireEvent.press(screen.getByTestId(id));
        expect(await screen.findByTestId(place[id])).toBeTruthy();
        expect(screen.getByTestId('tabbar')).toBeTruthy();
        expectTabShown(id);
      }
      spy.mockRestore();
    });

    test('pressing フレーズ集 on the phrase sets leaves them as they are', async () => {
      const { spy } = await opened();
      const expectTagChosen = () => {
        expect(screen.getByTestId('tag-filter-会議').props.accessibilityState).toMatchObject({ selected: true });
        expect(screen.getByText('「会議」のフレーズ集 1つ')).toBeTruthy();
        expect(screen.queryByTestId('set-chunks-1')).toBeNull();
      };
      await fireEvent.press(screen.getByTestId('tag-filter-会議'));
      expectTagChosen();
      await fireEvent.press(screen.getByTestId('tab-sets'));
      expect(screen.getByTestId('set-default')).toBeTruthy();
      expect(screen.queryByTestId('dashboard')).toBeNull();
      expect(screen.queryByTestId('calendar')).toBeNull();
      expectTabShown('tab-sets');
      expectTagChosen();
      spy.mockRestore();
    });

    test('the contents of a set have no footer, and their back arrow comes back to the phrase sets with the footer', async () => {
      const { spy } = await opened();
      await fireEvent.press(screen.getByTestId('set-open-default'));
      await screen.findByTestId('set-contents');
      expect(screen.queryByTestId('tabbar')).toBeNull();
      expect(screen.getByTestId('back-button')).toBeTruthy();
      await fireEvent.press(screen.getByTestId('back-button'));
      expect(screen.getByTestId('set-default')).toBeTruthy();
      expect(screen.queryByTestId('set-contents')).toBeNull();
      expectTabShown('tab-sets');
      spy.mockRestore();
    });

    test('the Android back on the phrase sets goes to home, whichever tab they were opened from', async () => {
      const { spy } = await opened();
      expect(await pressBack()).toBe(true);
      expect(screen.getByTestId('dashboard')).toBeTruthy();
      expect(screen.queryByTestId('set-default')).toBeNull();
      expectTabShown('tab-home');
      await openCalendar();
      await fireEvent.press(screen.getByTestId('tab-sets'));
      await screen.findByTestId('set-default');
      expect(await pressBack()).toBe(true);
      expect(screen.getByTestId('dashboard')).toBeTruthy();
      expect(screen.queryByTestId('calendar')).toBeNull();
      expectTabShown('tab-home');
      expect(await pressBack()).toBe(false);
      spy.mockRestore();
    });
  });

  test('the Android back on the calendar goes to home, and on home is left to the system', async () => {
    stubAppState();
    const { spy } = await sharedDatabase();
    setNow(WEDNESDAY);
    await render(<App />);
    await screen.findByTestId('dashboard');
    expect(await pressBack()).toBe(false);
    await openCalendar();
    expect(await pressBack()).toBe(true);
    expect(screen.getByTestId('dashboard')).toBeTruthy();
    expect(screen.queryByTestId('calendar')).toBeNull();
    expectTabShown('tab-home');
    expect(await pressBack()).toBe(false);
    spy.mockRestore();
  });
});

// ---- Spec 086: the calendar shows a month ----

describe('the month view of the calendar', () => {
  const strokeOf = (colour: string) => ({ type: 0, payload: processColor(colour) });
  const dayByLabel = (label: string) => screen.getAllByTestId('dash-day').find((d) => d.props.accessibilityLabel === label)!;
  const selectedDays = () => screen.getAllByTestId('dash-day').filter((d) => d.props.accessibilityState?.selected === true);
  const title = () => screen.getByTestId('month-title').props.children as string;
  const phraseTexts = () => textsIn('day-list');

  // Wednesday 15 July 2026, noon. July: 24 tries, 3 phrases said (p1, p2 and one of the chunk set, which is off).
  // June: 2 tries, 1 phrase said (p5), the first month of the records.
  const TODAY = new Date(2026, 6, 15, 12);
  let chunkPhrase: { id: string; native: string; target: string };
  async function seedMonth(db: TestDb) {
    for (const id of ['p1', 'p2', 'p3', 'p5']) await addPhraseRow(db, id);
    chunkPhrase = ((await db.getAllAsync('SELECT id, native, target FROM phrases WHERE setId = ? ORDER BY rowid LIMIT 1', ['chunks-1'])) as (typeof chunkPhrase)[])[0];
    await db.runAsync('INSERT INTO set_off (setId) VALUES (?)', ['chunks-1']);
    await addAttemptRow(db, 'p5', 'ok', localIso(6, 20));
    await addAttemptRow(db, 'p5', 'ng', localIso(6, 21));
    await addAttemptRow(db, 'p3', 'ng', localIso(7, 3), 1);
    await addAttemptRow(db, 'p3', 'ng', localIso(7, 4), 10);
    await addAttemptRow(db, 'p3', 'ng', localIso(7, 10), 6);
    await addAttemptRow(db, chunkPhrase.id, 'ok', localIso(7, 12), 2);
    // Today: p1 said at 9 and 11, p2 said at 10 and then missed, p3 missed.
    await addAttemptRow(db, 'p1', 'ok', localIso(7, 15, 9));
    await addAttemptRow(db, 'p2', 'ok', localIso(7, 15, 10));
    await addAttemptRow(db, 'p2', 'ng', new Date(2026, 6, 15, 10, 30).toISOString());
    await addAttemptRow(db, 'p1', 'ok', localIso(7, 15, 11));
    await addAttemptRow(db, 'p3', 'ng', localIso(7, 15, 8));
  }
  async function openMonth() {
    stubAppState();
    const { db, spy } = await preparedDatabase();
    await seedMonth(db);
    setNow(TODAY);
    await render(<App />);
    await screen.findByTestId('dashboard');
    await openCalendar();
    return spy;
  }

  test('the month: its title, the weekdays, the days filled by tries, today framed, the key and the total', async () => {
    const spy = await openMonth();
    const panel = { backgroundColor: palette.flat, borderRadius: RADIUS, paddingVertical: 10, paddingHorizontal: 16 };
    expect(styleOf(screen.getByTestId('dash-month'))).toMatchObject(panel);
    expect(styleOf(screen.getByTestId('dash-month')).borderWidth).toBeUndefined();
    expect(screen.queryByTestId('dash-weeks')).toBeNull();

    const heading = screen.getByRole('header', { name: '2026年7月' });
    expect(heading.props.testID).toBe('month-title');
    expect(title()).toBe('2026年7月');
    expect(styleOf(heading)).toMatchObject({ ...fonts.heavy, fontSize: 16, color: palette.text, textAlign: 'center', flex: 1 });
    // #462: no total of the month.
    expect(screen.queryByTestId('month-total')).toBeNull();

    // The head row, the total, the weekdays, the days, the key.
    const order = orderUnder(screen.getByTestId('dash-month') as unknown as Instance);
    const at = ['#month-back', '#month-title', '#month-on', '月', '日', '#month-blank', '#month-key'].map((x) => order.indexOf(x));
    expect(at.every((i) => i >= 0)).toBe(true);
    expect([...at].sort((a, b) => a - b)).toEqual(at);
    for (const w of ['月', '火', '水', '木', '金', '土', '日']) {
      expect(styleOf(within(screen.getByTestId('dash-month')).getByText(w))).toMatchObject({ ...fonts.body, fontSize: 11, color: palette.textSoft, textAlign: 'center', flex: 1 });
    }

    // July 2026 starts on Wednesday and ends on Friday: two blanks, 31 days, two blanks, in 5 rows.
    const cells = screen.getAllByTestId('dash-day');
    expect(cells).toHaveLength(31);
    const blanks = screen.getAllByTestId('month-blank');
    expect(blanks).toHaveLength(4);
    const month = orderUnder(screen.getByTestId('dash-month') as unknown as Instance).filter((x) => x === '#month-blank' || x === '#dash-day');
    expect(month.slice(0, 3)).toEqual(['#month-blank', '#month-blank', '#dash-day']);
    expect(month.slice(-3)).toEqual(['#dash-day', '#month-blank', '#month-blank']);
    for (const b of blanks) {
      const style = styleOf(b);
      expect(style.backgroundColor ?? 'transparent').toBe('transparent');
      expect(style.borderWidth ?? 0).toBe(0);
      expect((b as unknown as Instance).children).toHaveLength(0);
    }
    expect(styleOf(blanks[0].parent!)).toMatchObject({ flexDirection: 'row', gap: 5 });
    expect(styleOf(blanks[0].parent!.parent!)).toMatchObject({ gap: 5 });
    expect(blanks[0].parent!.parent!.children).toHaveLength(5);

    const base = { flex: 1, height: 44, borderRadius: RADIUS, borderWidth: 1.5 };
    expect(styleOf(dayByLabel('7月1日 0回'))).toMatchObject({ ...base, backgroundColor: palette.card, borderColor: palette.leafOff });
    expect(styleOf(dayByLabel('7月3日 1回'))).toMatchObject({ ...base, backgroundColor: palette.leafPale, borderColor: palette.line });
    expect(styleOf(dayByLabel('7月12日 2回'))).toMatchObject({ ...base, backgroundColor: palette.leafPale, borderColor: palette.line });
    expect(styleOf(dayByLabel('7月10日 6回'))).toMatchObject({ ...base, backgroundColor: palette.leafTurning, borderColor: palette.line });
    expect(styleOf(dayByLabel('7月4日 10回'))).toMatchObject({ ...base, backgroundColor: palette.leafTurned, borderColor: palette.line });
    // Today, with 5 tries: turning, and the 3-point frame.
    expect(styleOf(dayByLabel('7月15日 5回'))).toMatchObject({ ...base, borderWidth: 3, borderColor: palette.accent, backgroundColor: palette.leafTurning });
    for (const d of cells.filter((c) => c.props.accessibilityLabel !== undefined && !c.props.accessibilityLabel.startsWith('7月15日'))) {
      expect(styleOf(d).borderColor).not.toBe(palette.accent);
    }
    // The numbers: heavy 13.
    expect(styleOf(within(dayByLabel('7月3日 1回')).getByText('3'))).toMatchObject({ ...fonts.heavy, fontSize: 13, color: palette.text });

    // 16 days to come: the number only.
    const future = cells.filter((c) => c.props.accessibilityLabel === undefined);
    expect(future).toHaveLength(16);
    for (const c of future) {
      const style = styleOf(c);
      expect(style.backgroundColor).toBe('transparent');
      expect(style.borderWidth).toBe(0);
      expect(c.props.accessibilityRole).toBeUndefined();
      expect(c.props.accessible).toBeFalsy();
    }
    expect(styleOf(within(future[0]).getByText('16'))).toMatchObject({ ...fonts.body, fontSize: 11 + 2, color: palette.textSoft });
    expect(textsIn('month-key')).toEqual(['0回', '1〜4回', '5〜9回', '10回〜', '今日']);

    // The key: a swatch before each label.
    const swatches = screen.getAllByTestId('month-key-swatch');
    expect(swatches).toHaveLength(5);
    const looks = [
      { backgroundColor: palette.card, borderColor: palette.leafOff, borderWidth: 1.5 },
      { backgroundColor: palette.leafPale, borderColor: palette.line, borderWidth: 1.5 },
      { backgroundColor: palette.leafTurning, borderColor: palette.line, borderWidth: 1.5 },
      { backgroundColor: palette.leafTurned, borderColor: palette.line, borderWidth: 1.5 },
      { borderColor: palette.accent, borderWidth: 2.5 },
    ];
    swatches.forEach((s, i) => expect(styleOf(s)).toMatchObject({ width: 12, height: 12, borderRadius: 3, ...looks[i] }));
    const keyOrder = orderUnder(screen.getByTestId('month-key') as unknown as Instance);
    expect(keyOrder.filter((x) => x === '#month-key-swatch')).toHaveLength(5);
    expect(keyOrder.indexOf('#month-key-swatch')).toBeLessThan(keyOrder.indexOf('0回'));
    for (const label of ['0回', '1〜4回', '5〜9回', '10回〜', '今日']) {
      expect(styleOf(within(screen.getByTestId('month-key')).getByText(label))).toMatchObject({ ...fonts.body, fontSize: 11, color: palette.textSoft });
    }
    expectEveryTextThemed();
    spy.mockRestore();
  });

  test('＜ and ＞ go through the months, from the month of the first try to this month', async () => {
    const spy = await openMonth();
    const back = screen.getByRole('button', { name: '前の月' });
    const on = screen.getByRole('button', { name: '次の月' });
    expect(back.props.testID).toBe('month-back');
    expect(on.props.testID).toBe('month-on');
    for (const b of [back, on]) expect(styleOf(b)).toMatchObject({ width: 44, height: 44 });
    expect(within(back).getByTestId('icon-back', { includeHiddenElements: true }).props.width).toBe(22);
    expect(within(on).getByTestId('icon-chevron', { includeHiddenElements: true }).props.width).toBe(22);
    // ＞ is disabled in this month, in leafOff; ＜ is enabled, in text.
    expect(on.props.accessibilityState).toMatchObject({ disabled: true });
    expect(back.props.accessibilityState).toMatchObject({ disabled: false });
    expect(propsUnder('month-on').map((p) => p.stroke)).toContainEqual(strokeOf(palette.leafOff));
    expect(propsUnder('month-on').map((p) => p.stroke)).not.toContainEqual(strokeOf(palette.text));
    expect(propsUnder('month-back').map((p) => p.stroke)).toContainEqual(strokeOf(palette.text));
    await fireEvent.press(on);
    expect(title()).toBe('2026年7月');

    // June: no day is chosen, there is no list, and every day is past.
    await fireEvent.press(back);
    expect(title()).toBe('2026年6月');
    expect(screen.getAllByTestId('dash-day')).toHaveLength(30);
    expect(screen.getAllByTestId('dash-day').every((d) => d.props.accessibilityLabel !== undefined)).toBe(true);
    expect(screen.queryByTestId('day-chosen')).toBeNull();
    expect(selectedDays()).toHaveLength(0);
    expect(screen.queryByTestId('day-list')).toBeNull();
    expect(dayByLabel('6月20日 1回')).toBeTruthy();
    // The first try is in June: ＜ is disabled and a press does nothing; ＞ is enabled.
    const backNow = screen.getByRole('button', { name: '前の月' });
    expect(backNow.props.accessibilityState).toMatchObject({ disabled: true });
    expect(propsUnder('month-back').map((p) => p.stroke)).toContainEqual(strokeOf(palette.leafOff));
    await fireEvent.press(backNow);
    expect(title()).toBe('2026年6月');
    expect(screen.getByRole('button', { name: '次の月' }).props.accessibilityState).toMatchObject({ disabled: false });
    expect(propsUnder('month-on').map((p) => p.stroke)).toContainEqual(strokeOf(palette.text));

    // Back to this month: today is chosen again.
    await fireEvent.press(screen.getByRole('button', { name: '次の月' }));
    expect(title()).toBe('2026年7月');
    expect(selectedDays().map((d) => d.props.accessibilityLabel)).toEqual(['7月15日 5回']);
    expect(screen.getByTestId('day-list')).toBeTruthy();
    expect(screen.getByRole('button', { name: '次の月' }).props.accessibilityState).toMatchObject({ disabled: true });
    spy.mockRestore();
  });

  test('with no try at all, the month is this month and neither ＜ nor ＞ moves', async () => {
    stubAppState();
    const { spy } = await sharedDatabase();
    setNow(TODAY);
    await render(<App />);
    await screen.findByTestId('dashboard');
    await openCalendar();
    expect(title()).toBe('2026年7月');
    for (const name of ['前の月', '次の月']) {
      const button = screen.getByRole('button', { name });
      expect(button.props.accessibilityState).toMatchObject({ disabled: true });
      await fireEvent.press(button);
      expect(title()).toBe('2026年7月');
    }
    expect(textsIn('day-list')).toEqual(['7月15日', 'この日に練習したフレーズはありません', '練習 0回・0フレーズ']);
    spy.mockRestore();
  });

  test('today is chosen when the calendar opens, and its list shows the phrases practised, each once, the last practised first', async () => {
    const spy = await openMonth();
    const today = dayByLabel('7月15日 5回');
    expect(today.props.accessibilityState).toMatchObject({ selected: true });
    expect(selectedDays()).toHaveLength(1);
    const badges = screen.getAllByTestId('day-chosen');
    expect(badges).toHaveLength(1);
    expect(within(today).getByTestId('day-chosen')).toBe(badges[0]);
    expect(styleOf(badges[0])).toMatchObject({ width: 26, height: 26, borderRadius: PILL, backgroundColor: palette.line });
    expect(styleOf(within(badges[0]).getByText('15'))).toMatchObject({ ...fonts.heavy, fontSize: 13, color: palette.card });
    // Today keeps its frame while chosen.
    expect(styleOf(today)).toMatchObject({ borderWidth: 3, borderColor: palette.accent });

    // The list: after the month, before the footer, in the panel look.
    const order = treeOrder();
    const at = ['#dash-month', '#day-list', '#tabbar'].map((id) => order.indexOf(id));
    expect(at[0]).toBeGreaterThanOrEqual(0);
    expect(at[1]).toBeGreaterThan(at[0]);
    expect(at[2]).toBeGreaterThan(at[1]);
    expect(styleOf(screen.getByTestId('day-list'))).toMatchObject({
      backgroundColor: palette.flat,
      borderRadius: RADIUS,
      paddingVertical: 10,
      paddingHorizontal: 16,
      gap: 8,
    });
    expect(styleOf(screen.getByTestId('day-list')).borderWidth).toBeUndefined();
    expect(styleOf(screen.getByTestId('day-title'))).toMatchObject({ ...fonts.heavy, fontSize: 16, color: palette.text });
    // Every phrase practised, said or not (R-30, #458), each once, the last practised first: p1 at 11, p2 at 10:30
    // (missed), p3 at 8 (only missed).
    expect(phraseTexts()).toEqual(['7月15日', 't-p1', 'n-p1', 't-p2', 'n-p2', 't-p3', 'n-p3', '練習 5回・3フレーズ']);
    expect(screen.getAllByTestId('day-phrase')).toHaveLength(3);
    expect(styleOf(screen.getByText('t-p1'))).toMatchObject({ ...fonts.heavy, fontSize: 16, color: palette.text });
    expect(styleOf(screen.getByText('n-p1'))).toMatchObject({ ...fonts.body, fontSize: 13, color: palette.textSoft });
    expect(styleOf(screen.getByTestId('day-total'))).toMatchObject({ ...fonts.body, fontSize: 13, color: palette.textSoft });
    expect(screen.queryByText('この日に練習したフレーズはありません')).toBeNull();
    expectEveryTextThemed();
    spy.mockRestore();
  });

  test('pressing a day chooses it and shows its list; a day with nothing practised says so', async () => {
    const spy = await openMonth();
    // A day with tries and nothing said: what was practised is listed all the same (R-30, #458).
    await fireEvent.press(dayByLabel('7月10日 6回'));
    expect(selectedDays().map((d) => d.props.accessibilityLabel)).toEqual(['7月10日 6回']);
    expect(screen.getAllByTestId('day-chosen')).toHaveLength(1);
    expect(within(dayByLabel('7月10日 6回')).getByTestId('day-chosen')).toBeTruthy();
    expect(within(dayByLabel('7月15日 5回')).queryByTestId('day-chosen')).toBeNull();
    expect(styleOf(dayByLabel('7月15日 5回'))).toMatchObject({ borderWidth: 3, borderColor: palette.accent });
    expect(phraseTexts()).toEqual(['7月10日', 't-p3', 'n-p3', '練習 6回・1フレーズ']);
    // A day with no try says so.
    await fireEvent.press(dayByLabel('7月11日 0回'));
    expect(phraseTexts()).toEqual(['7月11日', 'この日に練習したフレーズはありません', '練習 0回・0フレーズ']);
    expect(styleOf(screen.getByText('この日に練習したフレーズはありません'))).toMatchObject({ ...fonts.body, fontSize: 14, color: palette.textSoft });
    expect(screen.queryAllByTestId('day-phrase')).toHaveLength(0);

    // A phrase of a set that is off, said that day, is in the list, and its tries count.
    await fireEvent.press(dayByLabel('7月12日 2回'));
    expect(phraseTexts()).toEqual(['7月12日', chunkPhrase.target, chunkPhrase.native, '練習 2回・1フレーズ']);

    // A day of a past month can be chosen.
    await fireEvent.press(screen.getByTestId('month-back'));
    await fireEvent.press(dayByLabel('6月20日 1回'));
    expect(selectedDays().map((d) => d.props.accessibilityLabel)).toEqual(['6月20日 1回']);
    expect(phraseTexts()).toEqual(['6月20日', 't-p5', 'n-p5', '練習 1回・1フレーズ']);
    await fireEvent.press(dayByLabel('6月21日 1回'));
    expect(phraseTexts()).toEqual(['6月21日', 't-p5', 'n-p5', '練習 1回・1フレーズ']);

    // ホーム and カレンダー again: this month, with today chosen.
    await openHome();
    await openCalendar();
    expect(title()).toBe('2026年7月');
    expect(selectedDays().map((d) => d.props.accessibilityLabel)).toEqual(['7月15日 5回']);

    // フレーズ集 over it, and back.
    await fireEvent.press(screen.getByTestId('month-back'));
    await fireEvent.press(dayByLabel('6月20日 1回'));
    await fireEvent.press(screen.getByTestId('tab-sets'));
    await screen.findByTestId('set-default');
    await fireEvent.press(screen.getByTestId('tab-calendar'));
    await screen.findByTestId('calendar');
    expect(title()).toBe('2026年7月');
    expect(selectedDays().map((d) => d.props.accessibilityLabel)).toEqual(['7月15日 5回']);
    spy.mockRestore();
  });

  test('the month and the day chosen follow the clock into a new month', async () => {
    stubAppState();
    const { db, spy } = await preparedDatabase();
    await seedMonth(db);
    setNow(new Date(2026, 6, 31, 23, 59));
    await render(<App />);
    await screen.findByTestId('dashboard');
    await openCalendar();
    expect(title()).toBe('2026年7月');
    expect(screen.getByTestId('day-title').props.children).toBe('7月31日');
    expect(screen.getByRole('button', { name: '次の月' }).props.accessibilityState).toMatchObject({ disabled: true });

    await act(async () => {
      jest.advanceTimersByTime(61 * 1000);
    });
    expect(title()).toBe('2026年8月');
    expect(screen.getByTestId('day-title').props.children).toBe('8月1日');
    expect(selectedDays().map((d) => d.props.accessibilityLabel)).toEqual(['8月1日 0回']);
    expect(screen.getByRole('button', { name: '前の月' }).props.accessibilityState).toMatchObject({ disabled: false });
    expect(screen.getByRole('button', { name: '次の月' }).props.accessibilityState).toMatchObject({ disabled: true });
    spy.mockRestore();
  });
});

// ---- R-30 (#385): no criteria of the leaves, no ？ and no sheet 葉の色の決まり (they were spec 087) ----

describe('no leaf criteria and no rules sheet', () => {
  const CRITERIA = ['2日以上つづけて', '1日だけ／やり直し', 'はじめて／言えず'];
  const NO_IDS = ['leaf-rules-button', 'leaf-rules-mark', 'leaf-rules', 'leaf-rules-sheet', 'leaf-rules-order', 'dash-said-criterion', 'dash-almost-criterion', 'dash-not-yet-criterion'];

  let handlers: (() => boolean | null | undefined)[] = [];
  let spyBack: jest.SpyInstance;
  beforeEach(() => {
    handlers = [];
    spyBack = jest.spyOn(BackHandler, 'addEventListener').mockImplementation(((_name: string, h: () => boolean) => {
      handlers.push(h);
      return {
        remove: () => {
          handlers = handlers.filter((x) => x !== h);
        },
      };
    }) as never);
  });
  afterEach(() => spyBack.mockRestore());
  async function pressBack(): Promise<boolean> {
    let handled = false;
    await act(async () => {
      for (const h of [...handlers].reverse()) {
        if (h()) {
          handled = true;
          break;
        }
      }
    });
    return handled;
  }

  const none = () => {
    for (const id of NO_IDS) expect(screen.queryByTestId(id, { includeHiddenElements: true })).toBeNull();
    for (const text of [...CRITERIA, '葉の色の決まり', '？']) expect(screen.queryByText(text, { includeHiddenElements: true })).toBeNull();
    expect(screen.queryByRole('button', { name: '葉の色の決まり' })).toBeNull();
    // The order line of 練習する named the states; it is gone with the sheet.
    expect(screen.queryByText(/の順に/, { includeHiddenElements: true })).toBeNull();
    expect(screen.queryByText(/はじめて →/, { includeHiddenElements: true })).toBeNull();
  };

  test('home has no criteria, no ？ and no sheet, whatever the leaves are, and back on home is left to the system', async () => {
    stubAppState();
    const { db, spy } = await sharedDatabase();
    // One phrase in each case: turned; said on one day; turned then missed; said on one day then missed; new; missed only.
    for (const id of ['c-turned', 'c-one', 'c-turned-missed', 'c-one-missed', 'c-new', 'c-missed']) await addPhraseRow(db, id);
    await addAttemptRow(db, 'c-turned', 'ok', localIso(6, 25));
    await addAttemptRow(db, 'c-turned', 'ok', localIso(6, 26));
    await addAttemptRow(db, 'c-one', 'ok', localIso(7, 1, 9));
    await addAttemptRow(db, 'c-turned-missed', 'ok', localIso(6, 25));
    await addAttemptRow(db, 'c-turned-missed', 'ok', localIso(6, 26));
    await addAttemptRow(db, 'c-turned-missed', 'ng', localIso(6, 27));
    await addAttemptRow(db, 'c-one-missed', 'ok', localIso(6, 30));
    await addAttemptRow(db, 'c-one-missed', 'ng', localIso(7, 1, 9));
    await addAttemptRow(db, 'c-missed', 'ng', localIso(7, 1, 10));
    setNow(WEDNESDAY);
    await render(<App />);
    await screen.findByTestId('dashboard');
    none();
    expect(await pressBack()).toBe(false);
    expect(screen.getByTestId('dashboard')).toBeTruthy();
    spy.mockRestore();
  });

  test('no ？ and no criteria on the calendar, in practice or in the 3-second challenge either', async () => {
    stubAppState();
    const { db, spy } = await bothSetsDatabase();
    await addPhraseRow(db, 'e1');
    setNow(WEDNESDAY);
    await render(<App />);
    await screen.findByTestId('home-scenes');
    none();
    await openCalendar();
    none();
    await openHome();
    await openStep('step-challenge');
    await screen.findByTestId('challenge-card');
    none();
    expect(await pressBack()).toBe(true);
    // Spec 124: 練習する starts with today's pattern, its card first.
    await fireEvent.press(screen.getByText('練習を始める'));
    await screen.findByText(PATTERN_CARD_TEXT);
    none();
    await passCard();
    await screen.findByTestId('native-sentence');
    none();
    spy.mockRestore();
  });
});

describe('what 練習する practises', () => {
  const ownPhrases = async (db: TestDb, ids: string[]) => {
    for (const id of ids) await addPhraseRow(db, id);
  };

  test('練習する gives the groups in order: new, missed, one try, due, then not due yet', async () => {
    stubAppState();
    const { db, spy } = await sharedDatabase();
    // Ids are not in the order they come in; the groups decide.
    await ownPhrases(db, ['f-notdue', 'e-due', 'd-one', 'c-missed-turned', 'b-missed-pale', 'a-new']);
    await addAttemptRow(db, 'b-missed-pale', 'ng', localIso(6, 20));
    await addAttemptRow(db, 'c-missed-turned', 'ok', localIso(6, 10));
    await addAttemptRow(db, 'c-missed-turned', 'ok', localIso(6, 11));
    await addAttemptRow(db, 'c-missed-turned', 'ng', localIso(6, 25));
    await addAttemptRow(db, 'd-one', 'ok', localIso(6, 30));
    await addAttemptRow(db, 'e-due', 'ok', localIso(6, 20));
    await addAttemptRow(db, 'e-due', 'ok', localIso(6, 21));
    // A run of 5 days, 15 to 19 June: due again on 19 July, and its last try is earlier than that of e-due (21 June).
    for (const day of [15, 16, 17, 18, 19]) await addAttemptRow(db, 'f-notdue', 'ok', localIso(6, day));
    setNow(WEDNESDAY);
    await render(<App />);
    await screen.findByText('練習を始める');
    await fireEvent.press(screen.getByText('練習を始める'));
    const shown: string[] = [];
    for (let i = 0; i < 6; i++) {
      await screen.findByText('答えを見る');
      shown.push(screen.getByTestId('native-sentence').props.children as string);
      await reveal();
      await fireEvent.press(screen.getByText('言えた'));
    }
    expect(shown).toEqual(['n-a-new', 'n-b-missed-pale', 'n-c-missed-turned', 'n-d-one', 'n-e-due', 'n-f-notdue']);
    spy.mockRestore();
  });
});

// ---- Spec 089: what can be tapped is raised, what is only shown is flat ----

describe('what can be tapped is raised, what is only shown is flat', () => {
  const EDGES = [
    'borderWidth', 'borderColor', 'borderTopWidth', 'borderBottomWidth', 'borderLeftWidth', 'borderRightWidth',
    'borderTopColor', 'borderBottomColor', 'borderLeftColor', 'borderRightColor',
  ];
  const expectFlat = (id: string, background: string) => {
    const style = styleOf(screen.getByTestId(id));
    expect(style).toMatchObject({ backgroundColor: background, borderRadius: RADIUS });
    for (const key of EDGES) expect(style[key]).toBeUndefined();
  };
  const expectTapped = (id: string, radius: number, background?: string) => {
    const style = styleOf(screen.getByTestId(id));
    expect(style).toMatchObject({ borderWidth: 2, borderColor: palette.text, borderRadius: radius });
    expect(style.borderBottomWidth).toBeUndefined();
    expect(style.borderBottomColor).toBeUndefined();
    if (background) expect(style.backgroundColor).toBe(background);
  };
  const hex = (colour: string) => parseInt(colour.slice(1), 16);
  const brightness = (colour: string) => (hex(colour) >> 16) + ((hex(colour) >> 8) & 255) + (hex(colour) & 255);

  // Both sets, so that every part of home is there: one phrase said on two days, one said on one day (and said last).
  async function seedHome() {
    const made = await bothSetsDatabase();
    const defaults = (await made.db.getAllAsync('SELECT id FROM phrases WHERE setId = ? ORDER BY rowid LIMIT 2', ['default'])) as { id: string }[];
    await addAttemptRow(made.db, defaults[0].id, 'ok', localIso(6, 29));
    await addAttemptRow(made.db, defaults[0].id, 'ok', localIso(6, 30));
    await addAttemptRow(made.db, defaults[1].id, 'ok', localIso(7, 1, 10));
    return made;
  }
  async function openHomeWithEverything() {
    stubAppState();
    const made = await seedHome();
    setNow(WEDNESDAY);
    await render(<App />);
    await screen.findByTestId('today-card');
    await screen.findByTestId('last-said');
    return made;
  }
  const upTo = (start: unknown, test: (style: Record<string, unknown>) => boolean) => {
    let node = start as Instance | null;
    while (node && !test(styleOf(node as never))) node = node.parent;
    return node;
  };

  test('a new palette colour for what is only shown, a little darker than the ground', () => {
    expect(palette.flat).toBe('#E5EFE8');
    expect(Object.keys(palette)).toHaveLength(22);
    expect(brightness(palette.flat)).toBeLessThan(brightness(palette.ground));
    expect(palette.flat).not.toBe(palette.leafPale);
    expect(palette.flat).not.toBe(palette.leafOff);
  });

  test('on home, the card of 今日のひとこと目 is only shown, and its 練習を始める and 聞く can be tapped; no tile (spec 186)', async () => {
    const { spy } = await openHomeWithEverything();
    // Spec 130: the card is only shown (white, no line), as the mock has it.
    const card = styleOf(todayCard());
    expect(card).toMatchObject({ backgroundColor: palette.card, borderRadius: RADIUS });
    for (const key of EDGES) expect(card[key]).toBeUndefined();
    // Spec 192: the Button of the design system, its 2-point border in the colour of its face and corners of 16.
    expect(styleOf(screen.getByTestId('practise-button'))).toMatchObject({ borderWidth: 2, borderColor: palette.accent, borderRadius: 16, backgroundColor: palette.accent });
    const listen = screen.getByTestId('today-example-listen');
    expect(styleOf(listen)).toMatchObject({ width: 44, height: 44, borderRadius: PILL, backgroundColor: palette.card, borderWidth: 2, borderColor: palette.text });
    expect(styleOf(listen).borderBottomWidth).toBeUndefined();
    expect(within(listen).getByTestId('icon-speaker', { includeHiddenElements: true }).props.width).toBe(20);

    // Spec 186: the four tiles left home; the buttons of the steps of the scene screen are tapped (spec 181).
    expect(screen.queryByTestId('home-tiles')).toBeNull();
    spy.mockRestore();
  });

  test('on 型をえらぶ, the small things that can be tapped have a 2-point border and no edge below: the chips', async () => {
    const { spy } = await openHomeWithEverything();
    // Spec 130: 型の練習 is a tile now; the chips are the scenes. Spec 143: they are on 型をえらぶ, after すべて.
    // Spec 186: 型をえらぶ of 仕事, whose chips are its parts.
    await openPatterns();
    const chips = ['scene-all', 'scene-meeting', 'scene-progress', 'scene-thoughts'];
    for (const id of chips) {
      expectTapped(id, PILL);
      expect(styleOf(screen.getByTestId(id)).minHeight).toBe(38);
      expect(screen.getByTestId(id).props.hitSlop).toMatchObject({ top: 3, bottom: 3 });
    }
    // 復習する and ？ are gone (R-30).
    expect(screen.queryByTestId('almost-review')).toBeNull();
    expect(screen.queryByTestId('leaf-rules-mark')).toBeNull();
    spy.mockRestore();
  });

  test('on home, the last-said row is flat with nothing to press, and there is no leaves panel', async () => {
    const { spy } = await openHomeWithEverything();
    expectFlat('last-said', palette.flat);
    expect(within(screen.getByTestId('last-said')).queryAllByRole('button', { includeHiddenElements: true })).toHaveLength(0);
    expect(screen.queryByTestId('dash-leaves')).toBeNull();
    expect(screen.queryByTestId('dash-leaves-bar')).toBeNull();
    spy.mockRestore();
  });

  test('the panels of the calendar are flat; the days stay as they were', async () => {
    stubAppState();
    const { db, spy } = await bothSetsDatabase();
    const defaults = (await db.getAllAsync('SELECT id FROM phrases WHERE setId = ? ORDER BY rowid LIMIT 1', ['default'])) as { id: string }[];
    const chunk = ((await db.getAllAsync('SELECT id FROM phrases WHERE setId = ? ORDER BY rowid LIMIT 1', ['chunks-1'])) as { id: string }[])[0].id;
    await addAttemptRow(db, defaults[0].id, 'ok', localIso(6, 29));
    await addAttemptRow(db, defaults[0].id, 'ok', localIso(6, 30));
    await addAttemptRow(db, defaults[0].id, 'ok', localIso(7, 1, 9));
    await addAttemptRow(db, chunk, 'ok', localIso(6, 9));
    setNow(WEDNESDAY);
    await render(<App />);
    await screen.findByTestId('dashboard');
    await openCalendar();
    for (const id of ['dash-today', 'dash-streak', 'dash-month', 'day-list']) expectFlat(id, palette.flat);
    expect(styleOf(screen.getByTestId('dash-today'))).toMatchObject({ paddingVertical: 10, paddingHorizontal: 14 });
    expect(styleOf(screen.getByTestId('dash-streak'))).toMatchObject({ paddingVertical: 10, paddingHorizontal: 14 });
    for (const id of ['dash-month', 'day-list']) {
      expect(styleOf(screen.getByTestId(id))).toMatchObject({ paddingVertical: 10, paddingHorizontal: 16 });
    }
    for (const id of ['dash-gain-row', 'dash-patterns', 'dash-patterns-bar']) expect(screen.queryByTestId(id)).toBeNull();
    const today = screen.getAllByTestId('dash-day').find((d) => d.props.accessibilityLabel === '7月1日 1回')!;
    expect(styleOf(today)).toMatchObject({ height: 44, borderRadius: RADIUS, borderWidth: 3, borderColor: palette.accent });
    spy.mockRestore();
  });

  test('the tab bar and the gear are the exceptions: neither raised nor flat', async () => {
    const { spy } = await openHomeWithEverything();
    const gear = styleOf(screen.getByTestId('settings-button'));
    for (const key of [...EDGES, 'backgroundColor']) expect(gear[key]).toBeUndefined();
    const bar = styleOf(screen.getByTestId('tabbar'));
    expect(bar).toMatchObject({ backgroundColor: palette.card, borderTopWidth: 2, borderTopColor: palette.line });
    for (const key of ['borderWidth', 'borderBottomWidth', 'borderLeftWidth', 'borderRightWidth', 'borderBottomColor']) expect(bar[key]).toBeUndefined();
    spy.mockRestore();
  });

  test('home takes the sizes of the mock (spec 186: with no tiles)', async () => {
    const { spy } = await openHomeWithEverything();
    // The screen and the list.
    const root = upTo(screen.getByTestId('dashboard'), (s) => s.paddingTop === 80);
    expect(styleOf(root as never)).toMatchObject({ gap: 8 });
    expect(styleOf({ props: { style: screen.getByTestId('dashboard').props.contentContainerStyle } })).toMatchObject({ gap: 8 });

    // 今日のひとこと目 (spec 130: the sizes of the ladder mock; spec 136: padding 16 and gap 10, no stairs): the head (spec
    // 179: the title with 今週 at its right), the first words, the meaning, the example and the button.
    expect(styleOf(todayCard())).toMatchObject({ padding: 16, gap: 10 });
    const title = screen.getByText('今日の10問');
    expect(styleOf(title.parent?.parent as never)).toMatchObject({ flexDirection: 'row', gap: 12 });
    const first = screen.getByTestId('today-first');
    expect(styleOf(first)).toMatchObject({ fontSize: 28, lineHeight: 34 });
    expect(styleOf(screen.getByTestId('today-example'))).toMatchObject({ paddingVertical: 12, paddingLeft: 16, paddingRight: 12, gap: 10, flexDirection: 'row' });

    // The last-said row: the label and the phrase on one line.
    expect(styleOf(screen.getByTestId('last-said'))).toMatchObject({ paddingVertical: 6, paddingHorizontal: 14, gap: 8 });
    const label = screen.getByTestId('last-said-label');
    const target = screen.getByTestId('last-said-target');
    expect(label.parent).toBe(target.parent);
    expect(styleOf(label.parent as never)).toMatchObject({ flexDirection: 'row', gap: 8, alignItems: 'baseline' });
    expect(styleOf(label)).toMatchObject({ fontSize: 13, lineHeight: 17 });
    expect(styleOf(target)).toMatchObject({ fontSize: 20, lineHeight: 26 });
    expect(target.props.numberOfLines).toBe(1);
    expect(target.props.ellipsizeMode).toBe('tail');

    // Spec 186: the tiles of spec 130 left home.
    expect(screen.queryByTestId('home-tiles')).toBeNull();

    // No leaves panel (R-30).
    expect(screen.queryByTestId('dash-leaves')).toBeNull();
    expectEveryTextThemed();

    // The scenes (on 型をえらぶ since spec 143): the name and the count of a chip on one line.
    await openPatterns();
    expect(styleOf(screen.getByTestId('scene-row'))).toMatchObject({ gap: 4 });
    expect(styleOf(screen.getByText('場面でしぼる'))).toMatchObject({ fontSize: 15, lineHeight: 20 });
    for (const id of ['scene-meeting']) {
      expect(styleOf(screen.getByTestId(id))).toMatchObject({ flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 14 });
    }
    spy.mockRestore();
  });

  test('the screen of the 3-second challenge has the gap of home too', async () => {
    stubAppState();
    const { spy } = await seedHome();
    setNow(WEDNESDAY);
    await render(<App />);
    await openStep('step-challenge');
    await screen.findByTestId('challenge-card');
    const root = upTo(screen.getByTestId('challenge-card'), (s) => s.paddingTop === 80);
    expect(styleOf(root as never)).toMatchObject({ gap: 8 });
    spy.mockRestore();
  });

  test('nothing on home is removed but the tiles, which left for the steps of the scene screen (spec 186)', async () => {
    const { spy } = await openHomeWithEverything();
    const order = treeOrder();
    // Spec 130: 練習する is on the card of 今日のひとこと目. Spec 186: the tiles left; 練習する場面 and この7日間 follow.
    const parts = ['#settings-button', '#today-card', '練習を始める', '#last-said', '#home-scenes', '#dash-week', '#tabbar'];
    expect(order.indexOf('#home-tiles')).toBe(-1);
    // Spec 143: the scenes moved to 型をえらぶ.
    expect(order.indexOf('#scene-row')).toBe(-1);
    const at = parts.map((p) => order.indexOf(p));
    expect(at.filter((i) => i < 0)).toEqual([]);
    expect([...at].sort((a, b) => a - b)).toEqual(at);
    spy.mockRestore();
  });
});

// ---- Spec 092: home is simpler ----

describe('home is simpler', () => {
  type Node = { type: string; props: { testID?: string; style?: unknown }; children?: (Node | string)[] | null };

  // Every host element of the rendered tree (hidden ones too) with the testIDs of the elements around it.
  const walkTree = (visit: (n: Node, above: string[]) => void) => {
    const go = (n: Node | string | null | undefined, above: string[]) => {
      if (!n || typeof n === 'string') return;
      visit(n, above);
      const next = n.props.testID ? [...above, n.props.testID] : above;
      n.children?.forEach((c) => go(c, next));
    };
    [screen.toJSON()].flat().forEach((n) => go(n as Node, []));
  };
  const nodeOf = (testID: string): Node => {
    let found: Node | null = null;
    walkTree((n) => {
      if (n.props.testID === testID) found = n;
    });
    if (!found) throw new Error(`no ${testID}`);
    return found;
  };

  // Both sets are on (more than PRACTICE_SIZE phrases), and a phrase was said today: 今日のひとこと目 and the last-said row are there.
  async function openHome() {
    stubAppState();
    const made = await bothSetsDatabase();
    const defaults = (await made.db.getAllAsync('SELECT id FROM phrases WHERE setId = ? ORDER BY rowid LIMIT 2', ['default'])) as { id: string }[];
    await addAttemptRow(made.db, defaults[0].id, 'ok', localIso(7, 1, 10));
    setNow(WEDNESDAY);
    await render(<App />);
    await screen.findByTestId('today-card');
    await screen.findByTestId('last-said');
    return made;
  }

  test('on home, the only leaf is the logo: none in the dashboard, on 今日のひとこと目 or on the last-said row', async () => {
    const { spy } = await openHome();
    const marks: { above: string[] }[] = [];
    walkTree((n, above) => {
      if (n.props.testID === 'leaf-mark') marks.push({ above });
    });
    expect(marks).toHaveLength(1);
    expect(marks[0].above).not.toContain('dashboard');
    expect(within(todayCard()).queryAllByTestId('leaf-mark', { includeHiddenElements: true })).toHaveLength(0);
    expect(within(lastSaidRow()).queryAllByTestId('leaf-mark', { includeHiddenElements: true })).toHaveLength(0);
    expect(within(todayCard()).getByText('今日の10問')).toBeTruthy();
    expect(screen.getByTestId('today-first')).toBeTruthy();
    expect(screen.getByTestId('last-said-label').props.children).toBe('今日言えた');
    expect(screen.getByTestId('last-said-target')).toBeTruthy();
    spy.mockRestore();
  });

  test("today's phrase is heavy 28 with line height 34, and the last-said phrase heavy 20 with line height 26 on one line", async () => {
    const { spy } = await openHome();
    const first = screen.getByTestId('today-first');
    // Spec 130: in the colour of the pattern, as the mock has it. Spec 179: 28 beside the picture of the scene (was 36).
    expect(styleOf(first)).toMatchObject({ ...fonts.heavy, fontSize: 28, lineHeight: 34, color: palette.pattern });
    expect(first.props.numberOfLines).toBeUndefined();
    const target = screen.getByTestId('last-said-target');
    expect(styleOf(target)).toMatchObject({ ...fonts.heavy, fontSize: 20, lineHeight: 26, color: palette.text });
    expect(target.props.numberOfLines).toBe(1);
    expect(styleOf(screen.getByTestId('last-said-label'))).toMatchObject({ ...fonts.body, fontSize: 13, lineHeight: 17, color: palette.textSoft });
    expectEveryTextThemed();
    spy.mockRestore();
  });

  test('there are no lines above 練習する; the button says how many questions, in the look of its label', async () => {
    const { spy } = await openHome();
    expect(screen.queryByTestId('practice-target')).toBeNull();
    expect(screen.queryByText(/オンのフレーズ集/)).toBeNull();
    expect(screen.queryByText(/→/)).toBeNull();
    // home-bottom is a child of the root, right after the dashboard; spec 130: with 今日のひとこと目, 練習する is the last
    // thing of its card, and home-bottom is empty.
    expect(nodeOf('home-bottom').children ?? []).toHaveLength(0);
    const card = nodeOf('today-card');
    const lastOfCard = (card.children as Node[])[(card.children as Node[]).length - 1];
    expect(lastOfCard.props.testID).toBe('practise-button');
    let root: Node | null = null;
    walkTree((n) => {
      if ((n.children as Node[] | null)?.some((c) => c.props?.testID === 'home-bottom')) root = n;
    });
    expect(styleOf(root as unknown as Node)).toMatchObject({ paddingTop: 80 });
    const kids = (root as unknown as Node).children as Node[];
    const at = kids.findIndex((c) => c.props?.testID === 'home-bottom');
    expect(kids[at - 1].props.testID).toBe('dashboard');
    // The button.
    expect(PRACTICE_SIZE).toBe(10);
    expectButton('練習を始める', 'primary');
    const order = treeOrder();
    const from = order.indexOf('#practise-button');
    // Spec 179: the chevron after the label, and no other icon.
    expect(order.indexOf('#icon-chevron', from)).toBeGreaterThan(order.indexOf('練習を始める', from));
    expect(within(screen.getByTestId('practise-button')).queryByTestId('icon-play', { includeHiddenElements: true })).toBeNull();
    // Decision 011, item 7: the button with no count.
    expect(textsIn('practise-button')).toEqual(['練習を始める']);
    expect(screen.queryByText(/^\d+問$/)).toBeNull();
    for (const text of ['練習を始める']) {
      expect(styleOf(screen.getByText(text))).toMatchObject({ ...fonts.heavy, fontSize: 18, color: palette.onAccent });
    }
    spy.mockRestore();
  });

  test('the count is the questions 練習する gives: PRACTICE_SIZE at most, fewer when fewer phrases are on', async () => {
    stubAppState();
    const { db, spy } = await sharedDatabase();
    for (const id of ['p1', 'p2', 'p3']) await addPhraseRow(db, id);
    setNow(WEDNESDAY);
    await render(<App />);
    await screen.findByText('練習を始める');
    expect(screen.queryByText('3問')).toBeNull();
    const button = screen.getByRole('button', { name: '練習を始める' });
    expect(button).toBeEnabled();
    await fireEvent.press(button);
    const shown: unknown[] = [];
    for (let i = 0; i < 3; i++) {
      await reveal();
      shown.push(screen.getByTestId('native-sentence').props.children);
      await fireEvent.press(screen.getByText('言えた'));
    }
    expect(new Set(shown).size).toBe(3);
    expect(await screen.findByText('3フレーズ、口に出した！')).toBeTruthy();
    spy.mockRestore();
  });

  test('with no phrase on there is no button and no count; the count is not shown on the calendar', async () => {
    stubAppState();
    const { db, spy } = await preparedDatabase();
    setNow(WEDNESDAY);
    await db.runAsync('INSERT INTO set_off (setId) VALUES (?), (?)', ['default', 'chunks-1']);
    await render(<App />);
    await screen.findByTestId('dashboard');
    expect(screen.queryByText('練習を始める')).toBeNull();
    expect(screen.queryByText(/^\d+問$/)).toBeNull();
    expect((screen.getByTestId('home-bottom') as unknown as Instance).children).toHaveLength(0);
    await screen.unmount();

    await db.runAsync('DELETE FROM set_off', []);
    await render(<App />);
    await screen.findByText('練習を始める');
    // Spec 130: no count on home either (decision 011, item 7).
    expect(screen.queryByText('10問')).toBeNull();
    await openCalendar();
    expect(screen.queryByText('10問')).toBeNull();
    expect(screen.queryByText('練習を始める')).toBeNull();
    spy.mockRestore();
  });

  test('the order of 練習する, which named the states, is told nowhere (R-30)', async () => {
    const { spy } = await openHome();
    expect(screen.queryByText(/の順/, { includeHiddenElements: true })).toBeNull();
    expect(screen.queryByText(/もうちょい/, { includeHiddenElements: true })).toBeNull();
    expect(screen.queryByTestId('leaf-rules-button')).toBeNull();
    expect(screen.queryByTestId('leaf-rules-order', { includeHiddenElements: true })).toBeNull();
    spy.mockRestore();
  });
});

// ---- Spec 093: one flat look on every screen ----

describe('one flat look on every screen', () => {
  const EDGES = ['borderWidth', 'borderColor', 'borderTopWidth', 'borderBottomWidth', 'borderLeftWidth', 'borderRightWidth'];
  const expectFlat = (id: string) => {
    const style = styleOf(screen.getByTestId(id));
    expect(style.backgroundColor).toBe(palette.flat);
    for (const key of EDGES) expect(style[key]).toBeUndefined();
  };
  const expectTapped = (id: string) => {
    const style = styleOf(screen.getByTestId(id));
    expect(style.borderWidth).toBe(2);
    expect(style.borderColor).toBe(palette.text);
    expect(style.borderBottomWidth).toBeUndefined();
  };
  // Same style but the face: the pair of 言えなかった and 言えた.
  const expectOnePair = () => {
    const ng = styleOf(screen.getByRole('button', { name: '言えなかった' }));
    const ok = styleOf(screen.getByRole('button', { name: '言えた' }));
    expect(ng.backgroundColor).not.toBe(ok.backgroundColor);
    expect({ ...ng, backgroundColor: undefined }).toEqual({ ...ok, backgroundColor: undefined });
  };
  const upTo = (start: unknown, test: (style: Record<string, unknown>) => boolean) => {
    let node = start as Instance | null;
    while (node && !test(styleOf(node as never))) node = node.parent;
    return node;
  };

  test('home, 型をえらぶ, the calendar and the settings: what is tapped has a face and a 2-point border, what is shown is flat', async () => {
    stubAppState();
    const { db, spy } = await bothSetsDatabase();
    const defaults = (await db.getAllAsync('SELECT id FROM phrases WHERE setId = ? ORDER BY rowid LIMIT 2', ['default'])) as { id: string }[];
    const chunk = ((await db.getAllAsync('SELECT id FROM phrases WHERE setId = ? ORDER BY rowid LIMIT 1', ['chunks-1'])) as { id: string }[])[0].id;
    await addAttemptRow(db, defaults[0].id, 'ok', localIso(6, 29));
    await addAttemptRow(db, defaults[0].id, 'ok', localIso(6, 30));
    await addAttemptRow(db, defaults[0].id, 'ok', localIso(7, 1, 9));
    await addAttemptRow(db, defaults[1].id, 'ok', localIso(7, 1, 10));
    await addAttemptRow(db, chunk, 'ok', localIso(6, 9));
    setNow(WEDNESDAY);
    await render(<App />);
    await screen.findByTestId('today-card');
    await screen.findByTestId('last-said');

    expect(expectOneFlatLook()).toBeGreaterThan(0);
    // Spec 186: no tiles; the buttons of the steps are checked on the scene screen (spec 181).
    expectTapped('today-example-listen');
    expectButton('練習を始める', 'primary');
    // Spec 130: the card of 今日のひとこと目 is only shown; 練習する and 聞く inside it are what is tapped.
    for (const key of EDGES) expect(styleOf(screen.getByTestId('today-card'))[key]).toBeUndefined();
    expectFlat('last-said');
    // No leaves panel, no 復習する and no ？ with its sheet (R-30).
    for (const id of ['dash-leaves', 'almost-review', 'leaf-rules-mark', 'leaf-rules-button']) expect(screen.queryByTestId(id)).toBeNull();

    // 型をえらぶ (spec 143): the chips and 練習する are tapped. Spec 163 (#604): a pattern is pressed to start from it, so it
    // is tapped too.
    await openPatterns();
    expect(expectOneFlatLook()).toBeGreaterThan(0);
    for (const id of ['scene-all', 'scene-meeting']) expectTapped(id);
    expectButton('練習する', 'primary');
    const rows = screen.getAllByTestId(/^pattern-/).map((n) => String(n.props.testID)).filter((id) => id !== 'pattern-list' && id !== 'pattern-note');
    expect(rows.length).toBeGreaterThan(0);
    for (const id of rows) expectTapped(id);
    await goHome();

    // The calendar.
    await openCalendar();
    expect(expectOneFlatLook()).toBeGreaterThan(0);
    for (const id of ['dash-today', 'dash-streak', 'dash-month', 'day-list']) expectFlat(id);

    // The settings.
    await openHome();
    await openSettings();
    await screen.findByTestId('delay-3000');
    expect(expectOneFlatLook()).toBeGreaterThan(0);
    spy.mockRestore();
  });

  test('the phrase sets, a set, its sheet and the delete dialog, registering, pasting and editing', async () => {
    const { spy } = await preparedDatabase();
    await render(<App />);
    await screen.findByTestId('dashboard');

    // The contents of 自分のフレーズ, registering, pasting, the pairs read, and editing a phrase.
    await addPhrase('おはよう', 'Good morning');
    await screen.findByText('Good morning');
    expect(screen.getAllByTestId('phrase-card').length).toBeGreaterThan(0);
    expect(expectOneFlatLook()).toBeGreaterThan(0);
    await fireEvent.press(screen.getByTestId('set-add-phrase'));
    expect(expectOneFlatLook()).toBeGreaterThan(0);
    await fireEvent.press(screen.getByText('まとめて足す'));
    expect(expectOneFlatLook()).toBeGreaterThan(0);
    await readText(THREE);
    expect(screen.getAllByTestId('pair-card')).toHaveLength(3);
    expect(expectOneFlatLook()).toBeGreaterThan(0);
    await goHome();
    await openMine();
    await fireEvent.press(screen.getByRole('button', { name: '直す' }));
    expect(expectOneFlatLook()).toBeGreaterThan(0);
    await goHome();

    // The phrase sets, the sheet that makes a set, and the set made.
    await openSets();
    expect(screen.getByTestId('set-mine')).toBeTruthy();
    expect(expectOneFlatLook()).toBeGreaterThan(0);
    await fireEvent.press(screen.getByTestId('set-create'));
    await screen.findByTestId('set-sheet');
    expect(expectOneFlatLook()).toBeGreaterThan(0);
    await fireEvent.changeText(screen.getByTestId('set-name-input'), '旅行で使う');
    await fireEvent.press(within(screen.getByTestId('set-sheet')).getByRole('button', { name: 'つくる' }));
    await screen.findByTestId('set-contents');
    await fireEvent.press(screen.getByTestId('set-add-phrase'));
    await register('ひとつ', 'one');
    await screen.findByText('足しました');
    await fireEvent.press(screen.getByTestId('back-button'));
    await screen.findByTestId('phrase-card');
    expect(expectOneFlatLook()).toBeGreaterThan(0);

    // The delete dialog over the sheet that changes the set.
    await fireEvent.press(screen.getByTestId('set-edit'));
    await screen.findByTestId('set-sheet');
    expect(expectOneFlatLook()).toBeGreaterThan(0);
    await fireEvent.press(screen.getByTestId('set-delete'));
    await screen.findByTestId('set-delete-dialog');
    expect(expectOneFlatLook()).toBeGreaterThan(0);
    spy.mockRestore();
  });

  test('practice and the 3-second challenge: 言えた and 言えなかった have one shape and differ only in colour', async () => {
    stubAppState();
    const { spy } = await bothSetsDatabase();
    setNow(WEDNESDAY);
    await render(<App />);
    await screen.findByTestId('today-card');

    // Practice, before and after the answer; spec 124: 練習する starts with the card of today's pattern.
    await fireEvent.press(screen.getByText('練習を始める'));
    await screen.findByText(PATTERN_CARD_TEXT);
    await passCard();
    await screen.findByText('答えを見る');
    expect(expectOneFlatLook()).toBeGreaterThan(0);
    await reveal();
    expect(expectOneFlatLook()).toBeGreaterThan(0);
    expectOnePair();
    expectButton('聞く', 'outline');
    expect(styleOf(screen.getByTestId('answer-card')).backgroundColor).toBe(palette.card);
    await fireEvent.press(screen.getByLabelText('やめる'));
    await screen.findByTestId('today-card');

    // The pattern card, a phrase of the pattern before the answer, and the end of practice (spec 130: from 練習する on
    // the card, as the card has no ▶ of its own).
    await fireEvent.press(screen.getByText('練習を始める'));
    expect(await screen.findByText(PATTERN_CARD_TEXT)).toBeTruthy();
    expect(expectOneFlatLook()).toBeGreaterThan(0);
    await passCard();
    await screen.findByText('答えを見る');
    expect(expectOneFlatLook()).toBeGreaterThan(0);
    for (let i = 0; i < PRACTICE_SIZE; i++) {
      await reveal();
      await passSwaps();
      await fireEvent.press(screen.getByText('言えた'));
    }
    expect(await screen.findByText('練習したフレーズ')).toBeTruthy();
    expect(expectOneFlatLook()).toBeGreaterThan(0);
    await fireEvent.press(screen.getByText('ホームに戻る'));
    await screen.findByTestId('home-scenes');

    // The 3-second challenge, before and after the time.
    await openStep('step-challenge');
    await screen.findByTestId('challenge-card');
    expect(expectOneFlatLook()).toBeGreaterThan(0);
    expectOnePair();
    await act(async () => {
      jest.advanceTimersByTime(3000);
    });
    expect(expectOneFlatLook()).toBeGreaterThan(0);
    expectOnePair();
    expectButton('聞く', 'outline');
    spy.mockRestore();
  });

  test('the bubble of 今日のひとこと目 and the track of the challenge bar are flat', async () => {
    stubAppState();
    const { spy } = await bothSetsDatabase();
    setNow(WEDNESDAY);
    await render(<App />);
    await screen.findByTestId('today-card');
    // Spec 179: the first words sit in the scene row of the card, and the card holds them.
    const bubble = styleOf(todayCard());
    expect(bubble.backgroundColor).toBe(palette.card);
    for (const key of EDGES) expect(bubble[key]).toBeUndefined();

    await openStep('step-challenge');
    await screen.findByTestId('challenge-card');
    const track = upTo(screen.getByTestId('challenge-bar').parent, (s) => s.height === 24);
    expect(track).not.toBeNull();
    expect(styleOf(track as never).backgroundColor).toBe(palette.flat);
    spy.mockRestore();
  });
});

describe('the sets of spec 094', () => {
  const { MORE_SETS } = require('./phraseSets/moreSets') as typeof import('./phraseSets/moreSets');
  const STICKERS = [palette.sticker2, palette.sticker3, palette.sticker4, palette.sticker5, palette.sticker2, palette.sticker3, palette.sticker4, palette.sticker5];

  // A new install: an empty database brought up by prepareDatabase, the real install path.
  const newInstall = bothSetsDatabase;
  const openedSets = async () => {
    const made = await newInstall();
    await render(<App />);
    await screen.findByTestId('dashboard');
    await fireEvent.press(screen.getByTestId('tab-sets'));
    await screen.findByTestId('set-default');
    return made;
  };
  const hasMask = (card: Parameters<typeof within>[0]) => within(card).queryByTestId('leaf-mask', { includeHiddenElements: true }) !== null;

  test('the phrase sets show the eight sets after the two, off, with their sizes and tags', async () => {
    const { spy } = await openedSets();
    const list = screen.getByTestId('sets-list');
    expect(list.type).toBe('RCTScrollView');
    expect(within(list).queryByTestId('tabbar')).toBeNull();
    const order = treeOrder();
    const ids = ['default', 'chunks-1', ...MORE_SETS.map((s) => s.id), 'feeling-unwell', 'mine'];
    const at = ids.map((id) => order.indexOf(`#set-${id}`));
    expect(at.every((i) => i >= 0)).toBe(true);
    expect([...at].sort((a, b) => a - b)).toEqual(at);
    expect(order.indexOf('#set-mine')).toBeLessThan(order.indexOf('#set-create'));
    expect(order.indexOf('#set-create')).toBeLessThan(order.indexOf('#tabbar'));
    for (const id of [...ids, 'create']) expect(within(list).getByTestId(`set-${id}`)).toBeTruthy();

    for (const s of MORE_SETS) {
      const card = within(list).getByTestId(`set-${s.id}`);
      expect(within(card).getByText(s.name)).toBeTruthy();
      expect(within(card).getByText(`${s.phrases.length}フレーズ`)).toBeTruthy();
      expect(within(card).getByTestId(`set-tags-${s.id}`)).toBeTruthy();
      for (const t of s.tags) expect(within(within(card).getByTestId(`set-tags-${s.id}`)).getByText(t)).toBeTruthy();
      expect(screen.getByTestId(`set-switch-${s.id}`).props.accessibilityState).toMatchObject({ checked: false });
      expect(styleOf(card)).toMatchObject({ backgroundColor: palette.card, borderStyle: 'dashed', borderWidth: 2, borderColor: palette.textSoft });
      expect(hasMask(card)).toBe(true);
    }
    // The two sets of the app are still on.
    for (const id of ['default', 'chunks-1']) expect(hasMask(screen.getByTestId(`set-${id}`))).toBe(false);

    expect(screen.getAllByTestId(/^tag-filter-/).map((n) => n.props.testID)).toEqual([
      'tag-filter-all',
      'tag-filter-ビジネス',
      'tag-filter-会議',
      'tag-filter-日常',
    ]);
    await fireEvent.press(screen.getByTestId('tag-filter-会議'));
    const left = screen.getAllByTestId(/^set-(?!switch|tags|open|create|mine)/);
    expect(left).toHaveLength(4);
    expect(left.map((n) => n.props.testID)).toEqual(['set-default', 'set-run-meetings', 'set-ask-and-check', 'set-give-opinions']);
    spy.mockRestore();
  });

  test('turned on, a set takes its colour and its phrases are practised', async () => {
    const { db, spy } = await newInstall();
    await db.runAsync('INSERT INTO set_off (setId) VALUES (?)', ['default']);
    await db.runAsync('INSERT INTO set_off (setId) VALUES (?)', ['chunks-1']);
    await render(<App />);
    await screen.findByTestId('dashboard');
    // The two sets off and the eight off: nothing to practise.
    expect(screen.queryByText('練習を始める')).toBeNull();
    await fireEvent.press(screen.getByTestId('tab-sets'));
    await screen.findByTestId('set-default');

    for (const [i, s] of MORE_SETS.entries()) {
      await fireEvent.press(screen.getByTestId(`set-switch-${s.id}`));
      await act(async () => {});
      const card = screen.getByTestId(`set-${s.id}`);
      expect(styleOf(card).backgroundColor).toBe(STICKERS[i]);
      expect(styleOf(card).borderStyle).not.toBe('dashed');
      expect(hasMask(card)).toBe(false);
      await fireEvent.press(screen.getByTestId(`set-switch-${s.id}`));
      await act(async () => {});
      expect(hasMask(screen.getByTestId(`set-${s.id}`))).toBe(true);
    }

    await fireEvent.press(screen.getByTestId('set-switch-family'));
    await act(async () => {});
    await fireEvent.press(screen.getByTestId('tab-home'));
    await screen.findByTestId('dashboard');
    expect(screen.getByRole('button', { name: '練習を始める' })).toBeTruthy();
    spy.mockRestore();
  });

  test('the contents of one of them list its phrases in order', async () => {
    const { spy } = await newInstall();
    await render(<App />);
    await screen.findByTestId('dashboard');
    await openSet('prepositions');
    const natives = screen.getAllByTestId('phrase-native').map((n) => n.props.children);
    expect(natives).toEqual([
      '帰る途中で',
      '朝に',
      '結局のところ／一日の終わりに',
      '今週中に',
      '駅の前で',
      'ドアの隣に',
      '銀行と郵便局の間に',
      '月曜日から金曜日まで',
      '2階に',
      '約10分後に',
    ]);
    spy.mockRestore();
  });
});

describe('the sets of spec 096', () => {
  const { MORE_SETS } = require('./phraseSets/moreSets') as typeof import('./phraseSets/moreSets');
  const { HEALTH_SET } = require('./phraseSets/healthSet') as typeof import('./phraseSets/healthSet');
  const hasMask = (card: Parameters<typeof within>[0]) => within(card).queryByTestId('leaf-mask', { includeHiddenElements: true }) !== null;

  // A device at version 9: both sets and the eight, without 体調が悪いとき; prepareDatabase brings it to 10 as on launch.
  async function upgradedFromNine() {
    const { versionNineDatabase } = require('./storage/testDatabase') as typeof import('./storage/testDatabase');
    const db = await versionNineDatabase();
    const [{ user_version }] = await db.getAllAsync<{ user_version: number }>('PRAGMA user_version', []);
    expect(user_version).toBe(9);
    expect(await setCount(db, 'feeling-unwell')).toBe(0);
    await require('./storage/phraseSets').prepareDatabase(db);
    expect(await setCount(db, 'feeling-unwell')).toBe(10);
    const spy = jest
      .spyOn(jest.requireMock('./storage/openDatabase'), 'openDatabase')
      .mockImplementationOnce(async () => db);
    return { db, spy };
  }

  async function expectListedOff() {
    await render(<App />);
    await screen.findByTestId('dashboard');
    await fireEvent.press(screen.getByTestId('tab-sets'));
    await screen.findByTestId('set-default');
    const order = treeOrder();
    const at = ['prepositions', 'feeling-unwell', 'mine'].map((id) => order.indexOf(`#set-${id}`));
    expect(at.every((i) => i >= 0)).toBe(true);
    expect([...at].sort((a, b) => a - b)).toEqual(at);
    const card = screen.getByTestId('set-feeling-unwell');
    expect(within(card).getByText('体調が悪いとき')).toBeTruthy();
    expect(within(card).getByText('10フレーズ')).toBeTruthy();
    expect(within(within(card).getByTestId('set-tags-feeling-unwell')).getByText('日常')).toBeTruthy();
    expect(screen.getByTestId('set-switch-feeling-unwell').props.accessibilityState).toMatchObject({ checked: false });
    expect(styleOf(card)).toMatchObject({ backgroundColor: palette.card, borderStyle: 'dashed', borderWidth: 2, borderColor: palette.textSoft });
    expect(hasMask(card)).toBe(true);
    await fireEvent.press(screen.getByTestId('tag-filter-日常'));
    const shown = screen.getAllByTestId(/^set-(?!switch|tags|open|create|mine)/).map((n) => n.props.testID);
    expect(shown).toEqual([
      'set-chunks-1',
      'set-small-talk',
      'set-family',
      'set-travel-trouble',
      'set-prepositions',
      'set-feeling-unwell',
      'set-make-plans',
      'set-family-mornings-and-nights',
      'set-restaurant',
      'set-getting-around',
      'set-hobbies',
    ]);
  }

  test('a new install shows 体調が悪いとき after the eight, off, with its size and tag', async () => {
    const { spy } = await bothSetsDatabase();
    await expectListedOff();
    spy.mockRestore();
  });

  test('an existing device upgraded from version 9 shows 体調が悪いとき after the eight, off, with its size and tag', async () => {
    const { spy } = await upgradedFromNine();
    await expectListedOff();
    spy.mockRestore();
  });

  test('turned on, 体調が悪いとき takes its colour and its 10 phrases are practised', async () => {
    const { db, spy } = await bothSetsDatabase();
    await db.runAsync('INSERT INTO set_off (setId) VALUES (?)', ['default']);
    await db.runAsync('INSERT INTO set_off (setId) VALUES (?)', ['chunks-1']);
    await render(<App />);
    await screen.findByTestId('dashboard');
    expect(screen.queryByText('練習を始める')).toBeNull();
    await fireEvent.press(screen.getByTestId('tab-sets'));
    await screen.findByTestId('set-default');
    await fireEvent.press(screen.getByTestId('set-switch-feeling-unwell'));
    await act(async () => {});
    const card = screen.getByTestId('set-feeling-unwell');
    expect(styleOf(card).backgroundColor).toBe(palette.sticker2);
    expect(styleOf(card).borderStyle).not.toBe('dashed');
    expect(hasMask(card)).toBe(false);
    for (const s of MORE_SETS) expect(hasMask(screen.getByTestId(`set-${s.id}`))).toBe(true);
    await fireEvent.press(screen.getByTestId('tab-home'));
    await screen.findByTestId('dashboard');
    expect(screen.getByRole('button', { name: '練習を始める' })).toBeTruthy();
    spy.mockRestore();
  });

  test('the contents of 体調が悪いとき list its phrases in order', async () => {
    const { spy } = await bothSetsDatabase();
    await render(<App />);
    await screen.findByTestId('dashboard');
    await openSet('feeling-unwell');
    const natives = screen.getAllByTestId('phrase-native').map((n) => n.props.children);
    expect(natives).toEqual(HEALTH_SET.phrases.map((p) => p.native));
    spy.mockRestore();
  });
});

describe('the sets of spec 145', () => {
  const { DAILY_SETS } = require('./phraseSets/dailySets') as typeof import('./phraseSets/dailySets');
  const hasMask = (card: Parameters<typeof within>[0]) => within(card).queryByTestId('leaf-mask', { includeHiddenElements: true }) !== null;
  const STICKERS = [palette.sticker3, palette.sticker4, palette.sticker5, palette.sticker2, palette.sticker3, palette.sticker4, palette.sticker5];

  test('the phrase sets show the seven sets after 体調が悪いとき and before 自分のフレーズ, off, with their sizes and tags (spec 145)', async () => {
    const { spy } = await bothSetsDatabase();
    await render(<App />);
    await screen.findByTestId('dashboard');
    await fireEvent.press(screen.getByTestId('tab-sets'));
    await screen.findByTestId('set-default');
    const order = treeOrder();
    const at = ['feeling-unwell', ...DAILY_SETS.map((s) => s.id), 'mine'].map((id) => order.indexOf(`#set-${id}`));
    expect(at.every((i) => i >= 0)).toBe(true);
    expect([...at].sort((a, b) => a - b)).toEqual(at);
    for (const s of DAILY_SETS) {
      const card = screen.getByTestId(`set-${s.id}`);
      expect(within(card).getByText(s.name)).toBeTruthy();
      expect(within(card).getByText('10フレーズ')).toBeTruthy();
      for (const t of s.tags) expect(within(within(card).getByTestId(`set-tags-${s.id}`)).getByText(t)).toBeTruthy();
      expect(screen.getByTestId(`set-switch-${s.id}`).props.accessibilityState).toMatchObject({ checked: false });
      expect(hasMask(card)).toBe(true);
    }
    spy.mockRestore();
  });

  test('turned on, each of the seven sets takes its colour (spec 145)', async () => {
    const { spy } = await bothSetsDatabase();
    await render(<App />);
    await screen.findByTestId('dashboard');
    await fireEvent.press(screen.getByTestId('tab-sets'));
    await screen.findByTestId('set-default');
    for (const [i, s] of DAILY_SETS.entries()) {
      await fireEvent.press(screen.getByTestId(`set-switch-${s.id}`));
      await act(async () => {});
      const card = screen.getByTestId(`set-${s.id}`);
      expect(styleOf(card).backgroundColor).toBe(STICKERS[i]);
      expect(hasMask(card)).toBe(false);
    }
    spy.mockRestore();
  });

  test('the contents of 趣味を話す list its phrases in order (spec 145)', async () => {
    const { spy } = await bothSetsDatabase();
    await render(<App />);
    await screen.findByTestId('dashboard');
    await openSet('hobbies');
    const natives = screen.getAllByTestId('phrase-native').map((n) => n.props.children);
    expect(natives).toEqual(DAILY_SETS[6].phrases.map((p) => p.native));
    spy.mockRestore();
  });
});

describe('the id of the 練習する button (spec 097)', () => {
  test('with phrases on, the 練習する button of home has the id practise-button', async () => {
    const { spy } = await bothSetsDatabase();
    await render(<App />);
    await screen.findByTestId('dashboard');
    const button = screen.getByRole('button', { name: '練習を始める' });
    expect(screen.getByTestId('practise-button')).toBe(button);
    spy.mockRestore();
  });

  test('with no phrase on, home has no element with the id practise-button', async () => {
    await render(<App />);
    await screen.findByTestId('dashboard');
    expect(screen.getByRole('header', { name: 'Hitokotome' })).toBeTruthy();
    expect(screen.queryByTestId('practise-button')).toBeNull();
  });
});

// ---- Spec 099: 続きを言う ----

describe('続きを言う', () => {
  const { firstOf } = require('./todayPattern') as typeof import('./todayPattern');
  const JAPANESE = /[぀-ヿ㐀-鿿]/;
  const FIXED = ['やめる', '自分の言葉で続けよう', '例を見る', '言えなかった', '言えた', 'おつかれさま', 'ホームへ'];
  const japaneseOutsideFixed = () =>
    treeOrder().filter((t) => !t.startsWith('#') && JAPANESE.test(t) && !FIXED.includes(t) && !/^残り \d+$/.test(t) && !/^\d+ \/ \d+ 言えた$/.test(t));
  const chunkOfExamples = (examples: unknown[]) => {
    const chunk = CHUNK_SET.chunks.find((c) => JSON.stringify(c.phrases.map((p) => p.target)) === JSON.stringify(examples));
    expect(chunk).toBeDefined();
    return chunk!;
  };
  const shownExamples = () => screen.getAllByTestId('continue-example').map((n) => n.props.children);

  test('続きを言う is a step of the scene screen, not a tile of home, and opens ten English openings (spec 186)', async () => {
    stubAppState();
    const { spy } = await bothSetsDatabase();
    setNow(WEDNESDAY);
    await render(<App />);
    await screen.findByTestId('home-scenes');
    expect(screen.queryByTestId('continue-entry')).toBeNull();
    expect(screen.queryByText('続きを言う')).toBeNull();
    await fireEvent.press(screen.getByTestId('home-scene-work'));
    await screen.findByTestId('scene-screen');
    const button = within(screen.getByTestId('scene-step-talk')).getByRole('button', { name: '続きを言う' });
    expect(button.props.testID).toBe('step-continue');
    expect(within(button).getByText('続きを言う')).toBeTruthy();
    expect(within(button).queryByText('英語の出だしから、自分の言葉で')).toBeNull();

    await fireEvent.press(button);
    expect(await screen.findByText('残り 10')).toBeTruthy();
    expect(screen.queryByTestId('dashboard')).toBeNull();
    expect(screen.queryByTestId('tabbar')).toBeNull();
    expect(screen.queryByRole('header', { name: 'Hitokotome' })).toBeNull();
    expect(japaneseOutsideFixed()).toEqual([]);
    await fireEvent.press(screen.getByRole('button', { name: '例を見る' }));
    const chunk = chunkOfExamples(shownExamples());
    expect(screen.getByTestId('continue-opening').props.children).toBe(firstOf(chunk.pattern));
    expect(japaneseOutsideFixed()).toEqual([]);

    await fireEvent.press(screen.getByRole('button', { name: 'やめる' }));
    await screen.findByTestId('dashboard');
    expect(screen.getByTestId('tabbar')).toBeTruthy();
    expect(screen.queryByText('残り 10')).toBeNull();
    spy.mockRestore();
  });

  test('a whole round: ten questions from ten chunks, the count of 言えた at the end, back to home, and nothing saved', async () => {
    stubAppState();
    const { db, spy } = await bothSetsDatabase();
    setNow(WEDNESDAY);
    await render(<App />);
    await screen.findByTestId('home-scenes');
    const figures = async () => {
      await openCalendar();
      const seen = { today: textsIn('dash-today'), streak: textsIn('dash-streak') };
      await openHome();
      return seen;
    };
    const before = await figures();
    expect(await attemptCount(db)).toBe(0);

    await openStep('step-continue');
    await screen.findByText('残り 10');
    const chunks: string[] = [];
    for (let i = 0; i < 10; i++) {
      expect(screen.getByText(`残り ${10 - i}`)).toBeTruthy();
      await fireEvent.press(screen.getByRole('button', { name: '例を見る' }));
      chunks.push(chunkOfExamples(shownExamples()).id);
      await fireEvent.press(screen.getByRole('button', { name: i < 7 ? '言えた' : '言えなかった' }));
    }
    expect(new Set(chunks).size).toBe(10);
    expect(chunks).not.toContain('turned-out-to-be');
    expect(screen.getByTestId('continue-score').props.children).toBe('7 / 10 言えた');
    await fireEvent.press(screen.getByRole('button', { name: 'ホームへ' }));
    await screen.findByTestId('dashboard');
    expect(await attemptCount(db)).toBe(0);
    expect(await figures()).toEqual(before);
    expect(screen.queryByTestId('last-said')).toBeNull();
    spy.mockRestore();
  });

  test('the back button closes it and brings home back', async () => {
    let handlers: (() => boolean | null | undefined)[] = [];
    const backSpy = jest.spyOn(BackHandler, 'addEventListener').mockImplementation(((_name: string, h: () => boolean) => {
      handlers.push(h);
      return { remove: () => (handlers = handlers.filter((x) => x !== h)) };
    }) as never);
    stubAppState();
    const { db, spy } = await bothSetsDatabase();
    setNow(WEDNESDAY);
    await render(<App />);
    await openStep('step-continue');
    await screen.findByTestId('continue-card');
    let handled = false;
    await act(async () => {
      for (const h of [...handlers].reverse()) {
        if (h()) {
          handled = true;
          break;
        }
      }
    });
    expect(handled).toBe(true);
    expect(screen.queryByTestId('continue-card')).toBeNull();
    expect(screen.getByTestId('dashboard')).toBeTruthy();
    expect(await attemptCount(db)).toBe(0);
    backSpy.mockRestore();
    spy.mockRestore();
  });

  test('no 続きを言う without the chunk set', async () => {
    stubAppState();
    const { spy } = await sharedDatabase();
    await render(<App />);
    await screen.findByTestId('dashboard');
    await addPhrase('おはよう', 'Good morning');
    await goHome();
    expect(screen.getByTestId('practise-button')).toBeTruthy();
    expect(screen.queryByTestId('home-scenes')).toBeNull();
    expect(screen.queryByText('続きを言う')).toBeNull();
    await screen.unmount();

    const second = await bothSetsDatabase();
    await second.db.runAsync('INSERT INTO set_off (setId) VALUES (?)', ['chunks-1']);
    await render(<App />);
    await screen.findByTestId('dashboard');
    expect(screen.queryByTestId('home-scenes')).toBeNull();
    expect(screen.getByTestId('dashboard')).toBeTruthy();
    spy.mockRestore();
    second.spy.mockRestore();
  });


  test('the screen of 続きを言う has one flat look; its tile and the look of the tile left home (spec 186)', async () => {
    stubAppState();
    const { spy } = await bothSetsDatabase();
    setNow(WEDNESDAY);
    await render(<App />);
    await screen.findByTestId('home-scenes');
    expectEveryTextThemed();
    expect(expectOneFlatLook()).toBeGreaterThan(0);

    await openStep('step-continue');
    await screen.findByTestId('continue-card');
    expect(expectOneFlatLook()).toBeGreaterThan(0);
    spy.mockRestore();
  });

  test('例を見る on the screen of 続きを言う shows the extension of the pattern of the opening first (spec 206)', async () => {
    stubAppState();
    const { spy } = await bothSetsDatabase();
    setNow(WEDNESDAY);
    await render(<App />);
    await screen.findByTestId('home-scenes');
    await openStep('step-continue');
    await screen.findByTestId('continue-card');
    expect(screen.queryByTestId('continue-model')).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: '例を見る' }));
    const chunk = chunkOfExamples(shownExamples());
    expect(screen.getByTestId('continue-opening').props.children).toBe(firstOf(chunk.pattern));
    expect(screen.getByTestId('continue-model').props.children).toBe(CHUNK_EXTENSIONS[chunk.id].target);
    // Spec 207 (#828): the model comes before the first of the two sentences.
    const panel = screen.getByTestId('continue-examples') as unknown as TreeNode;
    expect(placeIn(panel, screen.getByTestId('continue-model'))).toBeLessThan(placeIn(panel, screen.getAllByTestId('continue-example')[0]));
    expect(japaneseOutsideFixed()).toEqual([]);
    spy.mockRestore();
  });
});

// ---- Spec 101: 場面で言う ----

describe('場面で言う', () => {
  const { SCENE_QUESTIONS, SCENE_LOOKS, SAY_HEADING } = require('./sceneQuestions') as typeof import('./sceneQuestions');
  const JAPANESE = /[぀-ヿ㐀-鿿]/;
  // Spec 164: 英語で答えよう and the Japanese names of the scenes are fixed labels too.
  const FIXED = ['やめる', '例を見る', '言えなかった', '言えた', 'おつかれさま', 'ホームへ', SAY_HEADING, ...Object.values(SCENE_LOOKS).map((l) => l.label)];
  const japaneseOutsideFixed = () =>
    treeOrder().filter((t) => !t.startsWith('#') && JAPANESE.test(t) && !FIXED.includes(t) && !/^残り \d+$/.test(t) && !/^\d+ \/ \d+ 言えた$/.test(t));
  const questionNow = () => screen.getByTestId('say-question').props.children as string;
  const shownExamples = () => screen.getAllByTestId('say-example').map((n) => n.props.children as string);
  // Every example is a sentence of a chunk the question names.
  const expectExamplesOfQuestion = () => {
    const q = SCENE_QUESTIONS.find((x) => x.question === questionNow())!;
    expect(q).toBeDefined();
    const sentences = q.chunkIds.flatMap((id) => CHUNK_SET.chunks.find((c) => c.id === id)!.phrases.map((p) => p.target));
    expect(shownExamples()).toHaveLength(2);
    for (const example of shownExamples()) expect(sentences).toContain(example);
    expect(screen.getByTestId('say-scene-label').props.children).toBe(SCENE_LOOKS[q.sceneId].label);
  };

  test('質問に答える is a step of the scene screen, not a tile of home, and opens ten questions (spec 186)', async () => {
    stubAppState();
    const { spy } = await bothSetsDatabase();
    setNow(WEDNESDAY);
    await render(<App />);
    await screen.findByTestId('home-scenes');
    expect(screen.queryByTestId('say-entry')).toBeNull();
    expect(screen.queryByText('質問に答える')).toBeNull();
    // Spec 143: the scenes are no longer on home.
    expect(treeOrder()).not.toContain('#scene-row');
    await fireEvent.press(screen.getByTestId('home-scene-work'));
    await screen.findByTestId('scene-screen');
    const button = within(screen.getByTestId('scene-step-talk')).getByRole('button', { name: '質問に答える' });
    expect(button.props.testID).toBe('step-say');
    expect(within(button).getByText('質問に答える')).toBeTruthy();

    await fireEvent.press(button);
    expect(await screen.findByText('残り 10')).toBeTruthy();
    expect(screen.queryByTestId('dashboard')).toBeNull();
    expect(screen.queryByTestId('tabbar')).toBeNull();
    expect(screen.queryByRole('header', { name: 'Hitokotome' })).toBeNull();
    expect(japaneseOutsideFixed()).toEqual([]);
    await fireEvent.press(screen.getByRole('button', { name: '例を見る' }));
    expectExamplesOfQuestion();
    expect(japaneseOutsideFixed()).toEqual([]);

    await fireEvent.press(screen.getByRole('button', { name: 'やめる' }));
    await screen.findByTestId('dashboard');
    expect(screen.getByTestId('tabbar')).toBeTruthy();
    expect(screen.queryByText('残り 10')).toBeNull();
    spy.mockRestore();
  });

  test('a whole round: ten questions of the scenes, the count of 言えた at the end, back to home, and nothing saved', async () => {
    stubAppState();
    const { db, spy } = await bothSetsDatabase();
    setNow(WEDNESDAY);
    await render(<App />);
    await screen.findByTestId('home-scenes');
    const figures = async () => {
      await openCalendar();
      const seen = { today: textsIn('dash-today'), streak: textsIn('dash-streak') };
      await openHome();
      return seen;
    };
    const before = await figures();
    expect(await attemptCount(db)).toBe(0);

    await openStep('step-say');
    await screen.findByText('残り 10');
    const questions: string[] = [];
    for (let i = 0; i < 10; i++) {
      expect(screen.getByText(`残り ${10 - i}`)).toBeTruthy();
      questions.push(questionNow());
      await fireEvent.press(screen.getByRole('button', { name: '例を見る' }));
      expectExamplesOfQuestion();
      await fireEvent.press(screen.getByRole('button', { name: i < 4 ? '言えた' : '言えなかった' }));
    }
    expect(new Set(questions).size).toBe(10);
    for (const q of questions) expect(SCENE_QUESTIONS.map((x) => x.question)).toContain(q);
    expect(screen.getByTestId('say-score').props.children).toBe('4 / 10 言えた');
    await fireEvent.press(screen.getByRole('button', { name: 'ホームへ' }));
    await screen.findByTestId('dashboard');
    expect(await attemptCount(db)).toBe(0);
    expect(await figures()).toEqual(before);
    expect(screen.queryByTestId('last-said')).toBeNull();
    spy.mockRestore();
  });

  test('the back button closes it and brings home back', async () => {
    let handlers: (() => boolean | null | undefined)[] = [];
    const backSpy = jest.spyOn(BackHandler, 'addEventListener').mockImplementation(((_name: string, h: () => boolean) => {
      handlers.push(h);
      return { remove: () => (handlers = handlers.filter((x) => x !== h)) };
    }) as never);
    stubAppState();
    const { db, spy } = await bothSetsDatabase();
    setNow(WEDNESDAY);
    await render(<App />);
    await openStep('step-say');
    await screen.findByTestId('say-card');
    let handled = false;
    await act(async () => {
      for (const h of [...handlers].reverse()) {
        if (h()) {
          handled = true;
          break;
        }
      }
    });
    expect(handled).toBe(true);
    expect(screen.queryByTestId('say-card')).toBeNull();
    expect(screen.getByTestId('dashboard')).toBeTruthy();
    expect(await attemptCount(db)).toBe(0);
    backSpy.mockRestore();
    spy.mockRestore();
  });

  test('no 場面で言う without the chunk set', async () => {
    stubAppState();
    const { spy } = await sharedDatabase();
    await render(<App />);
    await screen.findByTestId('dashboard');
    expect(screen.queryByTestId('home-scenes')).toBeNull();
    expect(screen.queryByText('質問に答える')).toBeNull();
    await screen.unmount();

    const second = await bothSetsDatabase();
    await second.db.runAsync('INSERT INTO set_off (setId) VALUES (?)', ['chunks-1']);
    await render(<App />);
    await screen.findByTestId('dashboard');
    expect(screen.queryByTestId('home-scenes')).toBeNull();
    expect(screen.queryByText('質問に答える')).toBeNull();
    expect(screen.getByTestId('dashboard')).toBeTruthy();
    spy.mockRestore();
    second.spy.mockRestore();
  });

  test('the screen of 質問に答える has one flat look; its tile and the look of the tile left home (spec 186)', async () => {
    stubAppState();
    const { spy } = await bothSetsDatabase();
    setNow(WEDNESDAY);
    await render(<App />);
    await screen.findByTestId('home-scenes');
    // Spec 143: the heading of the scenes is not on home; the scenes are on 型をえらぶ.
    expect(screen.queryByTestId('scene-row')).toBeNull();
    expectEveryTextThemed();
    expect(expectOneFlatLook()).toBeGreaterThan(0);

    await openStep('step-say');
    await screen.findByTestId('say-card');
    expect(expectOneFlatLook()).toBeGreaterThan(0);
    spy.mockRestore();
  });
});

describe('the daily notification (R-35, #294)', () => {
  // 6 a.m. on WEDNESDAY: today's 8:00 is still ahead. Today's chunk is feel-like.
  const EARLY = new Date(2026, 6, 1, 6);
  const noticeSwitch = () => screen.getByTestId('notice-switch');
  const isOn = () => noticeSwitch().props.accessibilityState?.checked === true;
  const storedSettings = async (db: TestDb) =>
    Object.fromEntries(((await db.getAllAsync('SELECT key, value FROM settings', [])) as { key: string; value: string }[]).map((r) => [r.key, r.value]));
  const scheduledTimes = () => mockNotices.scheduled.map((n) => n.trigger.date.getTime());
  const at = (day: number, hour: number, minute = 0) => new Date(2026, 6, day, hour, minute).getTime();
  // Lets the read, the save and the replacement of the schedule finish.
  const settle = async () => {
    for (let i = 0; i < 5; i++) await act(async () => {});
  };

  test('the settings show 毎日の通知, off and at 8:00 until changed; nothing is asked or scheduled', async () => {
    await render(<App />);
    await screen.findByTestId('dashboard');
    await openSettings();
    expect(screen.getByText('毎日の通知')).toBeTruthy();
    expect(styleOf(screen.getByText('毎日の通知'))).toMatchObject({ ...fonts.heavy, fontSize: 16 });
    expect(noticeSwitch().props.accessibilityRole).toBe('switch');
    expect(noticeSwitch().props.accessibilityLabel).toBe('毎日の通知');
    expect(isOn()).toBe(false);
    expect(styleOf(screen.getByTestId('notice-switch-track')).backgroundColor).toBe(palette.leafOff);
    expect(screen.getByTestId('notice-label')).toHaveTextContent('今日のひとこと目を、1日1回');
    expect(screen.getByTestId('notice-time')).toHaveTextContent('8:00');
    expect(screen.getByRole('button', { name: '30分早く' })).toBeTruthy();
    expect(screen.getByRole('button', { name: '30分遅く' })).toBeTruthy();
    expect(screen.getByTestId('notice-note')).toHaveTextContent('英語のチャンクがそのまま届きます。その日に練習していれば届きません。');
    expect(screen.queryByTestId('notice-denied')).toBeNull();
    const order = treeOrder();
    expect(order.indexOf('毎日の通知')).toBeGreaterThan(order.indexOf('#judge-first'));
    expect(order.indexOf('#notice-note')).toBeLessThan(order.indexOf('#app-version'));
    expectEveryTextThemed();
    expect(expectOneFlatLook()).toBeGreaterThan(0);
    await settle();
    expect(mockNotices.asked).toBe(0);
    expect(mockNotices.scheduled).toEqual([]);
  });

  test('turned on and allowed: it is on, stored, and the next 7 days are scheduled with the English chunk at 8:00', async () => {
    stubAppState();
    const { db, spy } = await bothSetsDatabase();
    setNow(EARLY);
    await render(<App />);
    await screen.findByTestId('today-card');
    expect(todayFirst()).toBe("I'll walk you through...");
    await openSettings();
    await fireEvent.press(noticeSwitch());
    await settle();
    expect(mockNotices.asked).toBe(1);
    expect(isOn()).toBe(true);
    expect(styleOf(screen.getByTestId('notice-switch-track')).backgroundColor).toBe(palette.leafTurned);
    expect(await storedSettings(db)).toMatchObject({ dailyNotice: '1' });
    expect(scheduledTimes()).toEqual([1, 2, 3, 4, 5, 6, 7].map((d) => at(d, 8)));
    const first = mockNotices.scheduled[0];
    expect(first.content).toEqual({ title: '今日のひとこと目', body: "I'll walk you through ~", data: { chunkId: 'walk-you-through' } });
    expect(first.content.body).toBe(walkYouThrough().pattern);
    for (const n of mockNotices.scheduled) {
      expect(CHUNK_SET.chunks.find((c) => c.id === n.content.data.chunkId)?.pattern).toBe(n.content.body);
    }
    spy.mockRestore();
  });

  test('turned on and not allowed: the switch stays off with a short message, and nothing is stored or scheduled', async () => {
    stubAppState();
    const { db, spy } = await bothSetsDatabase();
    setNow(EARLY);
    mockNotices.answer = false;
    await render(<App />);
    await screen.findByTestId('today-card');
    await openSettings();
    await fireEvent.press(noticeSwitch());
    await settle();
    expect(mockNotices.asked).toBe(1);
    expect(isOn()).toBe(false);
    expect(screen.getByTestId('notice-denied')).toHaveTextContent('通知が許可されていません。端末の設定で許可してください');
    expect(styleOf(screen.getByTestId('notice-denied'))).toMatchObject(type.soft);
    expect((await storedSettings(db)).dailyNotice).toBeUndefined();
    expect(mockNotices.scheduled).toEqual([]);
    spy.mockRestore();
  });

  test('turned off: the schedule is emptied and the switch is stored off', async () => {
    stubAppState();
    const { db, spy } = await bothSetsDatabase();
    await db.runAsync('INSERT INTO settings (key, value) VALUES (?, ?)', ['dailyNotice', '1']);
    mockNotices.granted = true;
    setNow(EARLY);
    await render(<App />);
    await screen.findByTestId('today-card');
    await settle();
    // On from the start: scheduled when the app opens, with no question.
    expect(mockNotices.scheduled).toHaveLength(7);
    expect(mockNotices.asked).toBe(0);
    await openSettings();
    expect(isOn()).toBe(true);
    await fireEvent.press(noticeSwitch());
    await settle();
    expect(isOn()).toBe(false);
    expect(mockNotices.scheduled).toEqual([]);
    expect(await storedSettings(db)).toMatchObject({ dailyNotice: '0' });
    spy.mockRestore();
  });

  test('the time moves by 30 minutes, is stored, and the schedule follows it', async () => {
    stubAppState();
    const { db, spy } = await bothSetsDatabase();
    await db.runAsync('INSERT INTO settings (key, value) VALUES (?, ?)', ['dailyNotice', '1']);
    mockNotices.granted = true;
    setNow(EARLY);
    await render(<App />);
    await screen.findByTestId('today-card');
    await openSettings();
    await fireEvent.press(screen.getByTestId('notice-later'));
    await settle();
    expect(screen.getByTestId('notice-time')).toHaveTextContent('8:30');
    expect(await storedSettings(db)).toMatchObject({ noticeMinutes: '510' });
    expect(scheduledTimes()[0]).toBe(at(1, 8, 30));
    for (let i = 0; i < 3; i++) await fireEvent.press(screen.getByTestId('notice-earlier'));
    await settle();
    expect(screen.getByTestId('notice-time')).toHaveTextContent('7:00');
    expect(scheduledTimes()).toEqual([1, 2, 3, 4, 5, 6, 7].map((d) => at(d, 7)));
    // Earlier than now: today's is left out.
    for (let i = 0; i < 3; i++) await fireEvent.press(screen.getByTestId('notice-earlier'));
    await settle();
    expect(screen.getByTestId('notice-time')).toHaveTextContent('5:30');
    expect(scheduledTimes()).toEqual([2, 3, 4, 5, 6, 7].map((d) => at(d, 5, 30)));
    await screen.unmount();

    // The stored time is read back.
    const again = jest.spyOn(jest.requireMock('./storage/openDatabase'), 'openDatabase').mockImplementationOnce(async () => db);
    await render(<App />);
    await screen.findByTestId('today-card');
    await openSettings();
    await settle();
    expect(screen.getByTestId('notice-time')).toHaveTextContent('5:30');
    again.mockRestore();
    spy.mockRestore();
  });

  test('the time wraps between 0:00 and 23:30; a failed save keeps the stored time and says so', async () => {
    stubAppState();
    const { db, spy } = await bothSetsDatabase();
    await db.runAsync('INSERT INTO settings (key, value) VALUES (?, ?)', ['noticeMinutes', '0']);
    setNow(EARLY);
    await render(<App />);
    await screen.findByTestId('today-card');
    await openSettings();
    await settle();
    expect(screen.getByTestId('notice-time')).toHaveTextContent('0:00');
    await fireEvent.press(screen.getByTestId('notice-earlier'));
    await settle();
    expect(screen.getByTestId('notice-time')).toHaveTextContent('23:30');
    expect(await storedSettings(db)).toMatchObject({ noticeMinutes: '1410' });
    await fireEvent.press(screen.getByTestId('notice-later'));
    await settle();
    expect(screen.getByTestId('notice-time')).toHaveTextContent('0:00');
    expect(await storedSettings(db)).toMatchObject({ noticeMinutes: '0' });
    expect(screen.queryByTestId('notice-save-failed')).toBeNull();

    const write = jest.spyOn(db, 'runAsync').mockRejectedValueOnce(new Error('disk full'));
    await fireEvent.press(screen.getByTestId('notice-later'));
    await settle();
    write.mockRestore();
    expect(screen.getByTestId('notice-save-failed')).toHaveTextContent('保存できませんでした');
    expect(styleOf(screen.getByTestId('notice-save-failed'))).toMatchObject(type.soft);
    expect(screen.getByTestId('notice-time')).toHaveTextContent('0:00');
    expect(await storedSettings(db)).toMatchObject({ noticeMinutes: '0' });
    spy.mockRestore();
  });

  test('no notification on a day already practised: one saved attempt today leaves today out', async () => {
    stubAppState();
    const { db, spy } = await bothSetsDatabase();
    await db.runAsync('INSERT INTO settings (key, value) VALUES (?, ?)', ['dailyNotice', '1']);
    const some = ((await db.getAllAsync('SELECT id FROM phrases LIMIT 1', [])) as { id: string }[])[0].id;
    await addAttemptRow(db, some, 'ng', new Date(2026, 6, 1, 5, 30).toISOString());
    mockNotices.granted = true;
    setNow(EARLY);
    await render(<App />);
    await screen.findByTestId('today-card');
    await settle();
    expect(scheduledTimes()).toEqual([2, 3, 4, 5, 6, 7].map((d) => at(d, 8)));
    spy.mockRestore();
  });

  test("practice today takes today's notification away", async () => {
    stubAppState();
    const { db, spy } = await bothSetsDatabase();
    await db.runAsync('INSERT INTO settings (key, value) VALUES (?, ?)', ['dailyNotice', '1']);
    mockNotices.granted = true;
    setNow(EARLY);
    await render(<App />);
    await screen.findByTestId('today-card');
    await settle();
    expect(scheduledTimes()[0]).toBe(at(1, 8));
    // Spec 130: 練習する on the card practises today's pattern first.
    await fireEvent.press(within(todayCard()).getByText('練習を始める'));
    await screen.findByText(PATTERN_CARD_TEXT);
    await passCard();
    await reveal();
    await fireEvent.press(screen.getByText('言えた'));
    await settle();
    expect(scheduledTimes()[0]).toBe(at(2, 8));
    expect(scheduledTimes()).toHaveLength(6);
    spy.mockRestore();
  });

  test('the schedule is replaced at a new day: at midnight the plan counts from the new day', async () => {
    stubAppState();
    const { db, spy } = await bothSetsDatabase();
    await db.runAsync('INSERT INTO settings (key, value) VALUES (?, ?)', ['dailyNotice', '1']);
    mockNotices.granted = true;
    setNow(new Date(2026, 6, 1, 23, 59));
    await render(<App />);
    await screen.findByTestId('today-card');
    await settle();
    // Today's 8:00 is past: the next 6 days.
    expect(scheduledTimes()).toEqual([2, 3, 4, 5, 6, 7].map((d) => at(d, 8)));
    await act(async () => {
      jest.advanceTimersByTime(61 * 1000);
    });
    await settle();
    // The 2nd, now today at 0:01, is still ahead at 8:00, and the 8th has come into the week.
    expect(scheduledTimes()).toEqual([2, 3, 4, 5, 6, 7, 8].map((d) => at(d, 8)));
    spy.mockRestore();
  });

  test('the schedule is replaced when a phrase set is turned off and on: with no chunk on the device nothing is scheduled', async () => {
    stubAppState();
    const { db, spy } = await bothSetsDatabase();
    await db.runAsync('INSERT INTO settings (key, value) VALUES (?, ?)', ['dailyNotice', '1']);
    mockNotices.granted = true;
    setNow(EARLY);
    await render(<App />);
    await screen.findByTestId('today-card');
    await settle();
    expect(scheduledTimes()).toEqual([1, 2, 3, 4, 5, 6, 7].map((d) => at(d, 8)));
    await openSets();
    await fireEvent.press(screen.getByTestId('set-switch-chunks-1'));
    await settle();
    expect(screen.getByTestId('set-switch-chunks-1').props.accessibilityState?.checked).toBe(false);
    expect(mockNotices.scheduled).toEqual([]);
    await fireEvent.press(screen.getByTestId('set-switch-chunks-1'));
    await settle();
    expect(scheduledTimes()).toEqual([1, 2, 3, 4, 5, 6, 7].map((d) => at(d, 8)));
    spy.mockRestore();
  });

  test('a tapped notification closes the contents of a set and the フレーズ集, then starts the practice; home is where it ends', async () => {
    stubAppState();
    const { spy } = await bothSetsDatabase();
    setNow(EARLY);
    await render(<App />);
    await screen.findByTestId('today-card');
    // From the contents of a set (the フレーズ集 is under it).
    await openSet('chunks-1');
    await act(async () => mockTap(feelLike().id));
    expect(await screen.findByTestId('native-sentence')).toHaveTextContent(feelLike().phrases[0].native);
    expect(screen.queryByTestId('set-contents')).toBeNull();
    await fireEvent.press(screen.getAllByLabelText('やめる')[0]);
    await settle();
    expect(screen.queryByTestId('set-contents')).toBeNull();
    expect(screen.queryByTestId('set-open-chunks-1')).toBeNull();
    expect(screen.getByTestId('today-card')).toBeTruthy();

    // From the list of the フレーズ集 itself.
    await openSets();
    await screen.findByTestId('set-open-chunks-1');
    await act(async () => mockTap(feelLike().id));
    expect(await screen.findByTestId('native-sentence')).toHaveTextContent(feelLike().phrases[0].native);
    await fireEvent.press(screen.getAllByLabelText('やめる')[0]);
    await settle();
    expect(screen.queryByTestId('set-open-chunks-1')).toBeNull();
    expect(screen.getByTestId('today-card')).toBeTruthy();
    spy.mockRestore();
  });

  test('a tapped notification starts practice of its chunk at its first sentence, with no pattern card; today\'s share follows (spec 124)', async () => {
    stubAppState();
    const { spy } = await bothSetsDatabase();
    setNow(EARLY);
    await render(<App />);
    await screen.findByTestId('today-card');
    // From the settings, too: they close.
    await openSettings();
    const chunk = feelLike();
    await act(async () => mockTap(chunk.id));
    expect(await screen.findByTestId('native-sentence')).toHaveTextContent(chunk.phrases[0].native);
    expect(screen.queryByText(PATTERN_CARD_TEXT)).toBeNull();
    expect(screen.getByTestId('pattern-chip')).toBeTruthy();
    // Spec 125: a ladder has its own count in place of 残り; spec 161: 「N / T」, its sentences.
    expect(screen.getByTestId('sentence-count')).toBeTruthy();
    expect(screen.queryByTestId('remaining-pill')).toBeNull();
    expect(screen.queryByTestId('notice-switch')).toBeNull();
    // Handled once: the response is cleared.
    expect(mockNotices.response).toBeNull();
    spy.mockRestore();
  });

  test('a tap that opened the app starts the practice once the phrases are read', async () => {
    stubAppState();
    const { spy } = await bothSetsDatabase();
    setNow(EARLY);
    mockTap('feel-like');
    await render(<App />);
    expect(await screen.findByTestId('native-sentence')).toHaveTextContent(feelLike().phrases[0].native);
    expect(screen.queryByText(PATTERN_CARD_TEXT)).toBeNull();
    spy.mockRestore();
  });

  test('a tap during the 3-second challenge only opens the app: the challenge goes on', async () => {
    stubAppState();
    const { spy } = await bothSetsDatabase();
    setNow(EARLY);
    await render(<App />);
    await openStep('step-challenge');
    await screen.findByTestId('challenge-card');
    await act(async () => mockTap(feelLike().id));
    await settle();
    expect(screen.getByTestId('challenge-card')).toBeTruthy();
    expect(screen.queryByText(PATTERN_CARD_TEXT)).toBeNull();
    expect(mockNotices.response).toBeNull();
    // Nothing waits behind the challenge: やめる brings home, not a practice.
    await fireEvent.press(screen.getAllByLabelText('やめる')[0]);
    await settle();
    expect(screen.queryByTestId('challenge-card')).toBeNull();
    expect(screen.queryByText(PATTERN_CARD_TEXT)).toBeNull();
    expect(screen.getByTestId('today-card')).toBeTruthy();
    spy.mockRestore();
  });

  test('a tap for a chunk not on the device starts nothing', async () => {
    await render(<App />);
    await screen.findByTestId('dashboard');
    // The default set only: no chunk phrase is on.
    await act(async () => mockTap('feel-like'));
    await settle();
    expect(screen.getByTestId('dashboard')).toBeTruthy();
    expect(screen.queryByText(PATTERN_CARD_TEXT)).toBeNull();
    expect(mockNotices.response).toBeNull();
  });
});

// ---- Spec 124: 練習する climbs today's pattern first ----

// Spec 204: a ladder shows the extension of its pattern after its sentences, before the swaps; it is not among them either.
const EXTENSION_NATIVES = Object.values(CHUNK_EXTENSIONS).map((x) => x.native);
const onExtension = () => {
  const native = screen.queryByTestId('native-sentence');
  return native !== null && EXTENSION_NATIVES.includes(String(native.props.children));
};

// Spec 128: a ladder shows the cards of 替えて言う after the sentences of its pattern; they are not among its sentences.
async function passSwaps() {
  while (screen.queryByTestId('swap-label') !== null || onExtension()) {
    await fireEvent.press(screen.getByText('言えた'));
    await passTalks();
    await reveal();
  }
}

// Spec 129: a ladder shows the steps of 続きを言う and 場面で言う after the swaps; they are not among its sentences either.
async function passTalks() {
  while (screen.queryByTestId('talk-label') !== null) {
    await fireEvent.press(screen.getByText('言えた'));
  }
}

describe("練習する starts with today's pattern (spec 124)", () => {
  const nativeNow = () => String(screen.getByTestId('native-sentence').props.children);

  test("練習する shows the card of today's pattern, its sentences, then today's share: PRACTICE_SIZE sentences in all (spec 124)", async () => {
    stubAppState();
    const { spy } = await bothSetsDatabase();
    setNow(WEDNESDAY);
    await render(<App />);
    await screen.findByTestId('today-card');
    await fireEvent.press(screen.getByText('練習を始める'));
    await screen.findByText(PATTERN_CARD_TEXT);
    const card = within(screen.getByTestId('pattern-card'));
    const chunk = CHUNK_SET.chunks.find((c) => card.queryByText(c.pattern) !== null)!;
    expect(chunk).toBeTruthy();
    // Spec 125: a ladder has its own count in place of 残り; spec 161: 「N / T」, its sentences.
    expect(screen.getByTestId('sentence-count')).toBeTruthy();
    expect(screen.queryByTestId('remaining-pill')).toBeNull();
    await passCard();
    const shown: string[] = [];
    const chips: boolean[] = [];
    for (let i = 0; i < PRACTICE_SIZE; i++) {
      await reveal();
      await passSwaps();
      shown.push(nativeNow());
      chips.push(screen.queryByTestId('pattern-chip') !== null);
      await fireEvent.press(screen.getByText('言えた'));
    }
    expect(shown.slice(0, chunk.phrases.length)).toEqual(chunk.phrases.map((p) => p.native));
    expect(chips).toEqual(shown.map((_, i) => i < chunk.phrases.length));
    expect(new Set(shown).size).toBe(PRACTICE_SIZE);
    expect(await screen.findByText(`${PRACTICE_SIZE}フレーズ、口に出した！`)).toBeTruthy();
    spy.mockRestore();
  });

  test('the pattern of 練習する is the one on the card of 今日のひとこと目 (spec 124)', async () => {
    stubAppState();
    const { spy } = await bothSetsDatabase();
    setNow(WEDNESDAY);
    await render(<App />);
    // Spec 130: the card is not a button; its first words are those of the pattern 練習する on it climbs.
    const label = String((await screen.findByTestId('today-first')).props.children);
    await fireEvent.press(within(todayCard()).getByText('練習を始める'));
    await screen.findByText(PATTERN_CARD_TEXT);
    const chunk = CHUNK_SET.chunks.find((c) => within(screen.getByTestId('pattern-card')).queryByText(c.pattern) !== null)!;
    const { firstOf } = require('./todayPattern') as typeof import('./todayPattern');
    expect(label).toBe(firstOf(chunk.pattern));
    spy.mockRestore();
  });

  test('with no chunk on, 練習する starts at the first sentence with no pattern card (spec 124)', async () => {
    stubAppState();
    const { db, spy } = await sharedDatabase();
    await addPhraseRow(db, 'a-own');
    setNow(WEDNESDAY);
    await render(<App />);
    await screen.findByText('練習を始める');
    await fireEvent.press(screen.getByText('練習を始める'));
    await screen.findByTestId('native-sentence');
    expect(screen.queryByText(PATTERN_CARD_TEXT)).toBeNull();
    expect(screen.queryByTestId('pattern-chip')).toBeNull();
    spy.mockRestore();
  });

  test("the sentences of 練習する do not stay for the practice of today's pattern after it (spec 124)", async () => {
    stubAppState();
    const { db, spy } = await bothSetsDatabase();
    // Spec 130: the card has no ▶ of its own; with one chunk on, 型をえらぶ practises today's pattern alone.
    await onlyFirstChunks(db, 1);
    setNow(WEDNESDAY);
    await render(<App />);
    await screen.findByTestId('today-card');
    await fireEvent.press(screen.getByText('練習を始める'));
    await screen.findByText(PATTERN_CARD_TEXT);
    await fireEvent.press(screen.getAllByLabelText('やめる')[0]);
    await screen.findByTestId('today-card');
    await startPatternPractice();
    await screen.findByText(PATTERN_CARD_TEXT);
    expect(screen.getByText('残り 2')).toBeTruthy();
    spy.mockRestore();
  });
});

// ---- Spec 125: もう少し練習する (今日 N / M in practice until spec 161) ----

// Saves 言えなかった yesterday (of WEDNESDAY) for `count` phrases of the chunk set outside walk-you-through, today's pattern on
// that day (spec 178); returns their Japanese.
async function missedYesterday(db: TestDb, count: number): Promise<string[]> {
  const { chunkPhrases } = require('./storage/chunkSets') as typeof import('./storage/chunkSets');
  const entries = (await chunkPhrases(db as never)).filter((e) => e.chunkId !== 'walk-you-through').slice(0, count);
  expect(entries).toHaveLength(count);
  for (const e of entries) await addAttemptRow(db, e.phrase.id, 'ng', new Date(2026, 5, 30, 9).toISOString());
  return entries.map((e) => e.phrase.native);
}

describe('もう少し練習する (spec 125)', () => {
  const patternOnCard = () => CHUNK_SET.chunks.find((c) => within(screen.getByTestId('pattern-card')).queryByText(c.pattern) !== null)!;

  test('もう少し練習する climbs the next pattern, then today\'s share goes on (spec 125)', async () => {
    stubAppState();
    const { db, spy } = await bothSetsDatabase();
    // 20 phrases due, so that the first round leaves 8 or more of today's amount not tried.
    const due = await missedYesterday(db, 20);
    setNow(WEDNESDAY);
    await render(<App />);
    await screen.findByTestId('today-card');
    await fireEvent.press(screen.getByText('練習を始める'));
    await screen.findByText(PATTERN_CARD_TEXT);
    const firstPattern = patternOnCard();
    await passCard();
    const firstRound: string[] = [];
    for (let i = 0; i < PRACTICE_SIZE; i++) {
      await reveal();
      await passSwaps();
      firstRound.push(String(screen.getByTestId('native-sentence').props.children));
      await fireEvent.press(screen.getByText('言えた'));
    }
    expect(await screen.findByText(`${PRACTICE_SIZE}フレーズ、口に出した！`)).toBeTruthy();
    expectButton('もう少し練習する', 'primary');
    expectButton('ホームに戻る', 'outline');
    await fireEvent.press(screen.getByText('もう少し練習する'));
    expect(await screen.findByText(PATTERN_CARD_TEXT)).toBeTruthy();
    const second = patternOnCard();
    expect(second.id).not.toBe(firstPattern.id);
    expect(screen.getByTestId('sentence-count')).toBeTruthy();
    await passCard();
    await reveal();
    expect(screen.getByTestId('native-sentence').props.children).toBe(second.phrases[0].native);
    const round: string[] = [];
    for (let i = 0; i < PRACTICE_SIZE; i++) {
      if (i > 0) await reveal();
      await passSwaps();
      round.push(String(screen.getByTestId('native-sentence').props.children));
      await fireEvent.press(screen.getByText('言えた'));
      for (let j = 0; j < 3; j++) await act(async () => {});
    }
    // Ten sentences in all: the two of the pattern, then eight of today's amount not tried in the first round.
    expect(await screen.findByText(`${PRACTICE_SIZE}フレーズ、口に出した！`)).toBeTruthy();
    expect(round.slice(0, 2)).toEqual(second.phrases.map((p) => p.native));
    expect(new Set(round).size).toBe(PRACTICE_SIZE);
    for (const native of round.slice(2)) {
      expect(due).toContain(native);
      expect(firstRound).not.toContain(native);
    }
    spy.mockRestore();
  });

  test('the practice of today\'s pattern alone keeps 残り and ends with ホームに戻る only (spec 125)', async () => {
    stubAppState();
    const { db, spy } = await bothSetsDatabase();
    // Spec 130: the card has no ▶ of its own; with one chunk on, 型をえらぶ practises today's pattern alone.
    await onlyFirstChunks(db, 1);
    setNow(WEDNESDAY);
    await render(<App />);
    await screen.findByTestId('today-card');
    await startPatternPractice();
    await screen.findByText(PATTERN_CARD_TEXT);
    expect(screen.getByText('残り 2')).toBeTruthy();
    expect(screen.queryByTestId('sentence-count')).toBeNull();
    await passCard();
    for (let i = 0; i < 2; i++) {
      await reveal();
      await fireEvent.press(screen.getByText('言えた'));
    }
    expect(await screen.findByText('2フレーズ、口に出した！')).toBeTruthy();
    expect(screen.queryByText('もう少し練習する')).toBeNull();
    expectButton('ホームに戻る', 'primary');
    spy.mockRestore();
  });
});

// ---- Spec 161 (#669): practice counts its ten sentences, as home does, not today's amount ----

describe('the count of the ten sentences in 練習する (spec 161)', () => {
  test('練習する shows 「1 / 10」 on the pattern card and, at each sentence, which of the ten it is, the same 10 as 「10問・約3分」 of home; the swaps keep the number and nothing shows 今日 N / M (spec 161)', async () => {
    stubAppState();
    const { db, spy } = await bothSetsDatabase();
    setNow(WEDNESDAY);
    await render(<App />);
    await screen.findByTestId('today-card');
    expect([screen.getByTestId('today-title').props.children, screen.getByTestId('today-minutes').props.children]).toEqual([`今日の${PRACTICE_SIZE}問`, '約3分で練習できます']);
    expect(require('./practiceSelection').todayAmount(await jest.requireActual('./storage/phraseRepository').phraseRepository(db).list(), [], WEDNESDAY, require('./todayPattern').todayPattern({ entries: await require('./storage/chunkSets').chunkPhrases(db), attempts: [], now: WEDNESDAY }).phrases.map((p: { id: string }) => p.id)).phrases.length).toBeLessThan(PRACTICE_SIZE);
    await fireEvent.press(screen.getByText('練習を始める'));
    await screen.findByText(PATTERN_CARD_TEXT);
    const count = () => screen.getByTestId('sentence-count');
    const noToday = () => expect(screen.queryByText(/^今日 \d+ \/ \d+$/)).toBeNull();
    expect(count()).toHaveTextContent(`1 / ${PRACTICE_SIZE}`);
    expect(count().props.accessibilityLabel).toBe(`${PRACTICE_SIZE}問中1問目`);
    expect(screen.queryByTestId('remaining-pill')).toBeNull();
    noToday();
    await passCard();
    for (let i = 0; i < PRACTICE_SIZE; i++) {
      await reveal();
      while (screen.queryByTestId('swap-label') !== null || onExtension()) {
        // A swap, and the extension before the swaps (spec 204), keeps the number of the sentence before it.
        expect(count()).toHaveTextContent(`${i} / ${PRACTICE_SIZE}`);
        await fireEvent.press(screen.getByText('言えた'));
        while (screen.queryByTestId('talk-label') !== null) {
          expect(count()).toHaveTextContent(`${i} / ${PRACTICE_SIZE}`);
          await fireEvent.press(screen.getByText('言えた'));
        }
        await reveal();
      }
      expect(count()).toHaveTextContent(`${i + 1} / ${PRACTICE_SIZE}`);
      expect(count().props.accessibilityLabel).toBe(`${PRACTICE_SIZE}問中${i + 1}問目`);
      noToday();
      await fireEvent.press(screen.getByText('言えた'));
      if (i < PRACTICE_SIZE - 1) expect(await screen.findByText('答えを見る')).toBeTruthy();
    }
    // Today's amount is still kept behind: it ends within the ten, as spec 159 has it.
    expect(await screen.findByText(`${PRACTICE_SIZE}フレーズ、口に出した！`)).toBeTruthy();
    expect(screen.getByTestId('end-today').props.children).toBe('今日の分は終わり');
    expect(await attemptCount(db)).toBe(PRACTICE_SIZE);
    spy.mockRestore();
  });
});

// ---- Spec 128: 替えて言う in the ladder ----

describe('替えて言う after the sentences of the pattern (spec 128)', () => {
  // Spec 161: N of 「N / T」 at the top, the sentence in front.
  const countN = () => Number(/^(\d+) \//.exec(String(within(screen.getByTestId('sentence-count')).getByText(/ \/ /).props.children))![1]);
  const patternOnCard = () => CHUNK_SET.chunks.find((c) => within(screen.getByTestId('pattern-card')).queryByText(c.pattern) !== null)!;
  const nativeNow = () => String(screen.getByTestId('native-sentence').props.children);
  const markOk = async () => {
    await reveal();
    await fireEvent.press(screen.getByText('言えた'));
    for (let i = 0; i < 3; i++) await act(async () => {});
  };

  test('練習する shows the SWAP_CARDS swaps of today\'s pattern after its two sentences; they are not saved, do not move N / T, and are not among the ten (spec 128)', async () => {
    stubAppState();
    const { db, spy } = await bothSetsDatabase();
    setNow(WEDNESDAY);
    await render(<App />);
    await screen.findByTestId('today-card');
    await fireEvent.press(screen.getByText('練習を始める'));
    await screen.findByText(PATTERN_CARD_TEXT);
    const chunk = patternOnCard();
    const swaps = CHUNK_SWAPS[chunk.id].slice(0, SWAP_CARDS);
    expect(swaps).toHaveLength(SWAP_CARDS);
    await passCard();
    await markOk();
    await markOk();
    expect(await attemptCount(db)).toBe(2);
    const n = countN();
    // Spec 204: the extension of the pattern comes between its sentences and its swaps; it is not saved either.
    expect(nativeNow()).toBe(CHUNK_EXTENSIONS[chunk.id].native);
    await markOk();
    for (const swap of swaps) {
      await reveal();
      expect(nativeNow()).toBe(swap.native);
      expect(screen.getByTestId('swap-label')).toBeTruthy();
      expect(screen.getByTestId('pattern-chip')).toBeTruthy();
      await fireEvent.press(screen.getByText('言えた'));
      for (let i = 0; i < 3; i++) await act(async () => {});
    }
    expect(await attemptCount(db)).toBe(2);
    expect(countN()).toBe(n);
    await passTalks();
    // Today's share follows, with no label and no chip; the ten sentences are the two of the pattern and eight more.
    await reveal();
    expect(screen.queryByTestId('swap-label')).toBeNull();
    expect(screen.queryByTestId('pattern-chip')).toBeNull();
    await fireEvent.press(screen.getByText('言えた'));
    for (let i = 0; i < 3; i++) await act(async () => {});
    for (let i = 0; i < PRACTICE_SIZE - 3; i++) await markOk();
    expect(await screen.findByText(`${PRACTICE_SIZE}フレーズ、口に出した！`)).toBeTruthy();
    expect(await attemptCount(db)).toBe(PRACTICE_SIZE);
    expect(screen.queryByText(swaps[0].target)).toBeNull();
    spy.mockRestore();
  });

  test('a tapped notification shows the swaps of its chunk after its two sentences, with no pattern card (spec 128)', async () => {
    stubAppState();
    const { db, spy } = await bothSetsDatabase();
    setNow(new Date(2026, 6, 1, 6));
    await render(<App />);
    await screen.findByTestId('today-card');
    const chunk = feelLike();
    await act(async () => mockTap(chunk.id));
    expect(await screen.findByTestId('native-sentence')).toHaveTextContent(chunk.phrases[0].native);
    expect(screen.queryByText(PATTERN_CARD_TEXT)).toBeNull();
    await markOk();
    await markOk();
    expect(await attemptCount(db)).toBe(2);
    // Spec 204: the extension of the chunk comes first.
    expect(nativeNow()).toBe(CHUNK_EXTENSIONS[chunk.id].native);
    await markOk();
    const swaps = CHUNK_SWAPS[chunk.id].slice(0, SWAP_CARDS);
    expect(swaps).toHaveLength(3);
    for (const swap of swaps) {
      await reveal();
      expect(nativeNow()).toBe(swap.native);
      expect(screen.getByTestId('swap-label')).toBeTruthy();
      await fireEvent.press(screen.getByText('言えた'));
      for (let i = 0; i < 3; i++) await act(async () => {});
    }
    expect(screen.queryByTestId('swap-label')).toBeNull();
    expect(await attemptCount(db)).toBe(2);
    spy.mockRestore();
  });

  test('the practice of today\'s pattern alone shows no swaps (spec 128)', async () => {
    stubAppState();
    const { db, spy } = await bothSetsDatabase();
    // Spec 130: the card has no ▶ of its own; with one chunk on, 型をえらぶ practises today's pattern alone.
    await onlyFirstChunks(db, 1);
    setNow(WEDNESDAY);
    await render(<App />);
    await screen.findByTestId('today-card');
    await startPatternPractice();
    await screen.findByText(PATTERN_CARD_TEXT);
    await passCard();
    await markOk();
    await markOk();
    expect(await screen.findByText('2フレーズ、口に出した！')).toBeTruthy();
    expect(screen.queryByTestId('swap-label')).toBeNull();
    spy.mockRestore();
  });
});

// ---- Spec 129: 続きを言う and 場面で言う in the ladder ----

describe('続きを言う and 場面で言う after 替えて言う (spec 129)', () => {
  // Spec 161: N of 「N / T」 at the top, the sentence in front.
  const countN = () => Number(/^(\d+) \//.exec(String(within(screen.getByTestId('sentence-count')).getByText(/ \/ /).props.children))![1]);
  const patternOnCard = () => CHUNK_SET.chunks.find((c) => within(screen.getByTestId('pattern-card')).queryByText(c.pattern) !== null)!;
  const talkNow = () => {
    const label = within(screen.getByTestId('talk-label'));
    return [['続きを言う', '質問に答える'].find((t) => label.queryByText(t) !== null), String(screen.getByTestId('talk-prompt').props.children)];
  };
  const markOk = async () => {
    await reveal();
    await fireEvent.press(screen.getByText('言えた'));
    for (let i = 0; i < 3; i++) await act(async () => {});
  };

  test("練習する shows the opening of 続きを言う and the question of 場面で言う of today's pattern after its swaps; they are not saved, do not move N / T, and are not among the ten (spec 129)", async () => {
    stubAppState();
    const { db, spy } = await bothSetsDatabase();
    setNow(WEDNESDAY);
    await render(<App />);
    await screen.findByTestId('today-card');
    await fireEvent.press(screen.getByText('練習を始める'));
    await screen.findByText(PATTERN_CARD_TEXT);
    // The pattern of WEDNESDAY.
    expect(patternOnCard().id).toBe('walk-you-through');
    await passCard();
    // The two sentences, the extension (spec 204) and the swaps.
    for (let i = 0; i < 3 + SWAP_CARDS; i++) await markOk();
    expect(await attemptCount(db)).toBe(2);
    const n = countN();
    expect(talkNow()).toEqual(['続きを言う', "I'll walk you through..."]);
    expect(screen.queryByText('答えを見る')).toBeNull();
    await fireEvent.press(screen.getByText('言えた'));
    for (let i = 0; i < 3; i++) await act(async () => {});
    expect(talkNow()).toEqual(['質問に答える', 'Can you show us how it works?']);
    expect(countN()).toBe(n);
    await fireEvent.press(screen.getByText('言えた'));
    for (let i = 0; i < 3; i++) await act(async () => {});
    expect(await attemptCount(db)).toBe(2);
    // Spec 161: the steps kept the number of the second sentence; the third sentence, of today's share, is in front now.
    expect(countN()).toBe(n + 1);
    // Today's share follows; the ten sentences are the two of the pattern and eight more.
    await reveal();
    expect(screen.queryByTestId('talk-label')).toBeNull();
    expect(screen.queryByTestId('pattern-chip')).toBeNull();
    await fireEvent.press(screen.getByText('言えた'));
    for (let i = 0; i < 3; i++) await act(async () => {});
    for (let i = 0; i < PRACTICE_SIZE - 3; i++) await markOk();
    expect(await screen.findByText(`${PRACTICE_SIZE}フレーズ、口に出した！`)).toBeTruthy();
    expect(await attemptCount(db)).toBe(PRACTICE_SIZE);
    expect(screen.queryByText('Any plans for the weekend?')).toBeNull();
    spy.mockRestore();
  });

  test('a tapped notification shows the opening and the question of its chunk after its swaps (spec 129)', async () => {
    stubAppState();
    const { spy } = await bothSetsDatabase();
    setNow(new Date(2026, 6, 1, 6));
    await render(<App />);
    await screen.findByTestId('today-card');
    const chunk = feelLike();
    await act(async () => mockTap(chunk.id));
    expect(await screen.findByTestId('native-sentence')).toHaveTextContent(chunk.phrases[0].native);
    // The two sentences, the extension (spec 204) and the swaps.
    for (let i = 0; i < 3 + SWAP_CARDS; i++) await markOk();
    expect(talkNow()).toEqual(['続きを言う', 'I feel like...']);
    await fireEvent.press(screen.getByText('言えた'));
    expect(talkNow()).toEqual(['質問に答える', 'What do you want to do tonight?']);
    spy.mockRestore();
  });

  test("the practice of today's pattern alone shows no step of 続きを言う or 場面で言う (spec 129)", async () => {
    stubAppState();
    const { db, spy } = await bothSetsDatabase();
    // Spec 130: the card has no ▶ of its own; with one chunk on, 型をえらぶ practises today's pattern alone.
    await onlyFirstChunks(db, 1);
    setNow(WEDNESDAY);
    await render(<App />);
    await screen.findByTestId('today-card');
    await startPatternPractice();
    await screen.findByText(PATTERN_CARD_TEXT);
    await passCard();
    await markOk();
    await markOk();
    expect(await screen.findByText('2フレーズ、口に出した！')).toBeTruthy();
    expect(screen.queryByTestId('talk-label')).toBeNull();
    spy.mockRestore();
  });
});

// ---- Spec 131: a missed card of 替えて言う comes back with the sentence it is built on ----

describe('a missed step of the ladder comes back with one hint (spec 131)', () => {
  const patternOnCard = () => CHUNK_SET.chunks.find((c) => within(screen.getByTestId('pattern-card')).queryByText(c.pattern) !== null)!;
  const nativeNow = () => String(screen.getByTestId('native-sentence').props.children);
  const markOk = async () => {
    await reveal();
    await fireEvent.press(screen.getByText('言えた'));
    for (let i = 0; i < 3; i++) await act(async () => {});
  };

  test('練習する: a missed swap of today\'s pattern comes back after today\'s share with the sentence it is built on; it is not saved and the press is still ten sentences (spec 131)', async () => {
    stubAppState();
    const { db, spy } = await bothSetsDatabase();
    setNow(WEDNESDAY);
    await render(<App />);
    await screen.findByTestId('today-card');
    await fireEvent.press(screen.getByText('練習を始める'));
    await screen.findByText(PATTERN_CARD_TEXT);
    const chunk = patternOnCard();
    const first = swapCardsOf(chunk.id)[0];
    await passCard();
    await markOk();
    await markOk();
    // The extension of the pattern (spec 204).
    expect(nativeNow()).toBe(CHUNK_EXTENSIONS[chunk.id].native);
    await markOk();
    // The first swap, missed: no hint on its first showing.
    await reveal();
    expect(nativeNow()).toBe(first.phrase.native);
    expect(screen.queryByTestId('swap-hint')).toBeNull();
    await fireEvent.press(screen.getByText('言えなかった'));
    for (let i = 0; i < 3; i++) await act(async () => {});
    for (let i = 1; i < SWAP_CARDS; i++) await markOk();
    await passTalks();
    for (let i = 0; i < PRACTICE_SIZE - 2; i++) {
      expect(screen.queryByTestId('swap-hint')).toBeNull();
      await markOk();
    }
    // After the ten sentences, the swap comes back with the sentence of the pattern it is built on.
    expect(nativeNow()).toBe(first.phrase.native);
    expect(screen.getByTestId('swap-label')).toBeTruthy();
    expect(within(screen.getByTestId('swap-hint')).getByText(first.base)).toBeTruthy();
    expect(chunk.phrases.map((p) => p.target)).toContain(first.base);
    await markOk();
    expect(await screen.findByText(`${PRACTICE_SIZE}フレーズ、口に出した！`)).toBeTruthy();
    expect(await attemptCount(db)).toBe(PRACTICE_SIZE);
    spy.mockRestore();
  });
});

// ---- Spec 132: what stays after a practice, and the swaps of もう少し練習する ----

describe('after a practice ends by itself (spec 132)', () => {
  const nativeNow = () => String(screen.getByTestId('native-sentence').props.children);
  const flush = async () => {
    for (let i = 0; i < 3; i++) await act(async () => {});
  };
  const markOk = async () => {
    await reveal();
    await fireEvent.press(screen.getByText('言えた'));
    await flush();
  };
  // Says 言えた on every card of a ladder, to the end screen.
  const toTheEnd = async () => {
    if (screen.queryByTestId('pattern-card') !== null) await passCard();
    while (screen.queryByText('ホームに戻る') === null) {
      if (screen.queryByTestId('talk-label') !== null) {
        await fireEvent.press(screen.getByText('言えた'));
        await flush();
      } else await markOk();
    }
  };
  const goHome = async () => {
    await fireEvent.press(screen.getByText('ホームに戻る'));
    await flush();
    await screen.findByTestId('today-card');
  };
  const openApp = async () => {
    stubAppState();
    const made = await bothSetsDatabase();
    setNow(WEDNESDAY);
    await render(<App />);
    await screen.findByTestId('today-card');
    return made;
  };
  // Pattern practice of five patterns of two sentences: its card, 残り 10, and nothing of a ladder.
  const expectPatternPractice = async () => {
    expect(await screen.findByText(PATTERN_CARD_TEXT)).toBeTruthy();
    expect(screen.getByText('残り 10')).toBeTruthy();
    expect(screen.queryByTestId('sentence-count')).toBeNull();
  };

  test('pattern practice and scene practice after the practice of a notice has ended start with their card and nothing of the round before (spec 132)', async () => {
    const { spy } = await openApp();
    for (const scene of [undefined, 'meeting']) {
      await act(async () => mockTap(feelLike().id));
      await screen.findByTestId('native-sentence');
      expect(screen.queryByText(PATTERN_CARD_TEXT)).toBeNull();
      await toTheEnd();
      await goHome();
      await startPatternPractice(scene);
      await expectPatternPractice();
      // Spec 163 (#604): やめる goes back to 型をえらぶ; its back goes to the scene (spec 186), and the scene's back home.
      await fireEvent.press(screen.getByLabelText('やめる'));
      await screen.findByTestId('pattern-list');
      await fireEvent.press(screen.getByTestId('back-button'));
      await fireEvent.press(await screen.findByTestId('back-button'));
      await screen.findByTestId('today-card');
    }
    spy.mockRestore();
  });

  test('a notice practice after 練習する has ended starts at its own first sentence with no pattern card, and is ten sentences (spec 132)', async () => {
    const { spy } = await openApp();
    await fireEvent.press(screen.getByText('練習を始める'));
    await screen.findByText(PATTERN_CARD_TEXT);
    await toTheEnd();
    // Today's amount is done here. The app break this is meant to catch (spec 138): the share of a notice practice cut
    // to what is left of today's amount (`amount.left.length` in `startLadder`), which would make it the chunk's two
    // sentences alone. It does not guard `closePractice`: every start sets what a practice shows.
    expect(screen.getByTestId('end-today')).toBeTruthy();
    await goHome();
    // A chunk other than the one just climbed.
    const chunk = CHUNK_SET.chunks.find((c) => c.id === 'once-we-know')!;
    await act(async () => mockTap(chunk.id));
    expect(await screen.findByTestId('native-sentence')).toHaveTextContent(chunk.phrases[0].native);
    expect(screen.queryByText(PATTERN_CARD_TEXT)).toBeNull();
    await toTheEnd();
    expect(screen.getByText(`${PRACTICE_SIZE}フレーズ、口に出した！`)).toBeTruthy();
    spy.mockRestore();
  });

  test('もう少し練習する shows the swaps of the next pattern after its two sentences (spec 132)', async () => {
    const { spy } = await openApp();
    await fireEvent.press(screen.getByText('練習を始める'));
    await screen.findByText(PATTERN_CARD_TEXT);
    await toTheEnd();
    await fireEvent.press(screen.getByText('もう少し練習する'));
    await screen.findByText(PATTERN_CARD_TEXT);
    const chunk = CHUNK_SET.chunks.find((c) => within(screen.getByTestId('pattern-card')).queryByText(c.pattern) !== null)!;
    expect(chunk.id).not.toBe('walk-you-through');
    await passCard();
    await markOk();
    await markOk();
    // The extension of the pattern (spec 204).
    expect(nativeNow()).toBe(CHUNK_EXTENSIONS[chunk.id].native);
    await markOk();
    const swaps = CHUNK_SWAPS[chunk.id].slice(0, SWAP_CARDS);
    expect(swaps).toHaveLength(3);
    for (const swap of swaps) {
      await reveal();
      expect(screen.getByTestId('swap-label')).toBeTruthy();
      expect(nativeNow()).toBe(swap.native);
      await fireEvent.press(screen.getByText('言えた'));
      await flush();
    }
    spy.mockRestore();
  });
});

// ---- R-31: the study time and the phrases practised, on home and on the calendar ----

describe('study time (R-31)', () => {
  const NOTE = '時間を記録する前の練習は、時間に入っていません';
  let timedSeq = 0;
  // A try with the time of its card; `durationMs` null is a try saved before the time was recorded.
  async function addTimedRow(db: TestDb, phraseId: string, at: string, durationMs: number | null, result: 'ok' | 'ng' = 'ok') {
    await db.runAsync('INSERT INTO attempts (id, phraseId, result, at, durationMs) VALUES (?, ?, ?, ?, ?)', [
      `timed-${timedSeq++}`,
      phraseId,
      result,
      at,
      durationMs as never,
    ]);
  }
  async function openWith(seed: (db: TestDb, ids: string[]) => Promise<void>) {
    stubAppState();
    const { db, spy } = await bothSetsDatabase();
    const ids = ((await db.getAllAsync('SELECT id FROM phrases WHERE setId = ? ORDER BY rowid LIMIT 4', ['default'])) as { id: string }[]).map((r) => r.id);
    await seed(db, ids);
    setNow(WEDNESDAY);
    await render(<App />);
    await screen.findByTestId('dashboard');
    return { db, spy, ids };
  }
  const expectFlatPanel = (id: string) => {
    const style = styleOf(screen.getByTestId(id));
    expect(style).toMatchObject({ backgroundColor: palette.flat, borderRadius: RADIUS });
    expect(style.borderWidth ?? 0).toBe(0);
  };

  test('home shows the last 7 days in the place of the old leaves panel: the time, cut at 60 seconds a card, and the phrases, each once', async () => {
    const { spy } = await openWith(async (db, ids) => {
      await addTimedRow(db, ids[0], localIso(7, 1, 9), 30_000);
      await addTimedRow(db, ids[0], localIso(7, 1, 10), 150_000, 'ng');
      // 25 June 0:00 is the sixth day before Wednesday 1 July: inside.
      await addTimedRow(db, ids[1], new Date(2026, 5, 25, 0, 0).toISOString(), 45_000);
      // 24 June 23:59 is outside.
      await addTimedRow(db, ids[2], new Date(2026, 5, 24, 23, 59).toISOString(), 50_000);
    });
    // 30 + 60 (150 cut at 60) + 45 seconds = 2分 15秒; uncut it would be 3分 45秒. Two phrases.
    expect(textsIn('dash-week')).toEqual(['この7日間の成長', '今週1日', '木', '金', '土', '日', '月', '火', '水', '勉強時間', '2分', '口に出した', 'フレーズ', '2', 'フレーズ']);
    expect(screen.queryByTestId('week-untimed')).toBeNull();
    // After the scenes, where the leaves panel was (spec 104), with its padding. Spec 186: after 練習する場面.
    expect(dashboardChildren().slice(-2)).toEqual(['home-scenes', 'dash-week']);
    expectFlatPanel('dash-week');
    expect(styleOf(screen.getByTestId('dash-week'))).toMatchObject({ paddingVertical: 8, paddingHorizontal: 12 });
    expect(within(screen.getByTestId('dash-week')).queryAllByRole('button')).toHaveLength(0);
    expectEveryTextThemed();
    expect(expectOneFlatLook()).toBeGreaterThan(0);
    spy.mockRestore();
  });

  test('home shows 記録なし, not 0分, when no try in the 7 days has a time, with no note on it (#462)', async () => {
    const { spy } = await openWith(async (db, ids) => {
      await addTimedRow(db, ids[0], localIso(6, 30), null);
      await addTimedRow(db, ids[1], localIso(7, 1, 9), null);
    });
    expect(textsIn('dash-week')).toEqual(['この7日間の成長', '今週2日', '木', '金', '土', '日', '月', '火', '水', '勉強時間', '記録なし', '口に出した', 'フレーズ', '2', 'フレーズ']);
    expect(screen.queryByTestId('week-untimed')).toBeNull();
    expect(screen.queryByText(NOTE, { exact: false })).toBeNull();
    expectEveryTextThemed();
    spy.mockRestore();
  });

  test('home counts the time of the tries that have one, with no note for a try without time', async () => {
    const { spy } = await openWith(async (db, ids) => {
      await addTimedRow(db, ids[0], localIso(6, 30), null);
      await addTimedRow(db, ids[0], localIso(7, 1, 9), 125_000);
      await addTimedRow(db, ids[1], localIso(7, 1, 9), 70_000);
    });
    expect(textsIn('dash-week')).toEqual(['この7日間の成長', '今週2日', '木', '金', '土', '日', '月', '火', '水', '勉強時間', '2分', '口に出した', 'フレーズ', '2', 'フレーズ']);
    spy.mockRestore();
  });

  test('home with nothing in the last 7 days shows 0分 and 0, with no note', async () => {
    const { spy } = await openWith(async (db, ids) => {
      await addTimedRow(db, ids[0], localIso(6, 1), null);
    });
    expect(textsIn('dash-week')).toEqual(['この7日間の成長', '木', '金', '土', '日', '月', '火', '水', '勉強時間', '0分', '口に出した', 'フレーズ', '0', 'フレーズ']);
    spy.mockRestore();
  });

  test('a mark in practice saves the time from the card being shown to the mark, and home counts it', async () => {
    const { db, spy } = await openWith(async () => {});
    await fireEvent.press(screen.getByText('練習を始める'));
    // Spec 124: the card of today's pattern comes first; the time starts when the first sentence is shown.
    await screen.findByText(PATTERN_CARD_TEXT);
    await passCard();
    await reveal();
    await fireEvent.press(screen.getByText('言えた'));
    for (let i = 0; i < 3; i++) await act(async () => {});
    expect(await db.getAllAsync('SELECT durationMs FROM attempts', [])).toEqual([{ durationMs: 11500 }]);
    await fireEvent.press(screen.getByRole('button', { name: 'やめる' }));
    await screen.findByTestId('dashboard');
    expect(textsIn('dash-week')).toEqual(['この7日間の成長', '今週1日', '木', '金', '土', '日', '月', '火', '水', '勉強時間', '1分未満', '口に出した', 'フレーズ', '1', 'フレーズ', '1場面で使えました']);
    spy.mockRestore();
  });

  test('the calendar sums the chosen day, the month and its year, with no note on the time (#462)', async () => {
    const { spy } = await openWith(async (db, ids) => {
      await addTimedRow(db, ids[0], localIso(7, 1, 9), 30_000);
      await addTimedRow(db, ids[1], localIso(7, 1, 10), 120_000);
      await addTimedRow(db, ids[0], localIso(6, 15), null);
      await addTimedRow(db, ids[2], localIso(6, 10), 40_000);
      await addTimedRow(db, ids[3], localIso(3, 3), null);
    });
    await openCalendar();
    // Today is chosen: 30 + 60 seconds, two phrases; the year has four phrases and tries without time.
    expect(textsIn('dash-study')).toEqual([
      '勉強時間と口に出したフレーズ',
      '7月1日', '1分・2フレーズ',
      '7月', '1分・2フレーズ',
      '2026年', '2分・4フレーズ',
    ]);
    expect(screen.queryByTestId('study-untimed')).toBeNull();
    expect(screen.queryByText(NOTE, { exact: false })).toBeNull();
    // Between the month and the list of the day; the existing panels keep their order.
    const order = treeOrder();
    const at = ['#dash-month', '#dash-study', '#day-list'].map((id) => order.indexOf(id));
    expect([...at].sort((a, b) => a - b)).toEqual(at);
    expect(at[0]).toBeGreaterThanOrEqual(0);
    expectFlatPanel('dash-study');
    expectEveryTextThemed();
    expect(expectOneFlatLook()).toBeGreaterThan(0);

    // June: no day is chosen; 40 seconds and a try without time.
    await fireEvent.press(screen.getByTestId('month-back'));
    expect(textsIn('dash-study')).toEqual(['勉強時間と口に出したフレーズ', '6月', '1分未満・2フレーズ', '2026年', '2分・4フレーズ']);
    // A day with only a try without time shows 記録なし.
    await fireEvent.press(screen.getAllByTestId('dash-day').find((d) => d.props.accessibilityLabel === '6月15日 1回')!);
    expect(textsIn('dash-study').slice(1, 3)).toEqual(['6月15日', '記録なし・1フレーズ']);
    // March: every try without time.
    await fireEvent.press(screen.getByTestId('month-back'));
    await fireEvent.press(screen.getByTestId('month-back'));
    await fireEvent.press(screen.getByTestId('month-back'));
    expect(screen.getByTestId('month-title').props.children).toBe('2026年3月');
    expect(textsIn('dash-study').slice(1, 3)).toEqual(['3月', '記録なし・1フレーズ']);
    spy.mockRestore();
  });

  test('the calendar has no note when every try has a time, and 0分・0フレーズ on a day with no try', async () => {
    const { spy } = await openWith(async (db, ids) => {
      await addTimedRow(db, ids[0], localIso(6, 30), 61_000);
    });
    await openCalendar();
    expect(textsIn('dash-study')).toEqual([
      '勉強時間と口に出したフレーズ',
      '7月1日', '0分・0フレーズ',
      '7月', '0分・0フレーズ',
      '2026年', '1分・1フレーズ',
    ]);
    expect(screen.queryByTestId('study-untimed')).toBeNull();
    spy.mockRestore();
  });

  test('the calendar shows 記録なし when no try has a time yet, with no note', async () => {
    const { spy } = await openWith(async (db, ids) => {
      await addTimedRow(db, ids[0], localIso(7, 1, 9), null);
    });
    await openCalendar();
    expect(screen.queryByTestId('study-untimed')).toBeNull();
    expect(textsIn('dash-study').slice(1, 3)).toEqual(['7月1日', '記録なし・1フレーズ']);
    spy.mockRestore();
  });

  describe('この7日間の成長: a circle a day (spec 183) and a quiet 今週○日 (spec 147)', () => {
    const circle = (i: number) => styleOf(screen.getByTestId(`week-circle-${i}`));
    // Wednesday 1 July: the last 7 days are 25 June to 1 July; this week is Monday 29 June to today.
    const seedWeek = async (db: TestDb, ids: string[]) => {
      await addTimedRow(db, ids[0], new Date(2026, 5, 25, 0, 0).toISOString(), 30_000);
      await addTimedRow(db, ids[0], localIso(6, 27, 9), 60_000);
      await addTimedRow(db, ids[1], localIso(6, 27, 10), 90_000);
      // Sunday 28 June: a try with no time, in the last 7 days but not in this week.
      await addTimedRow(db, ids[2], localIso(6, 28), null);
      await addTimedRow(db, ids[1], localIso(6, 29), 60_000);
      await addTimedRow(db, ids[0], localIso(7, 1, 9), 30_000);
      // 24 June is outside the 7 days.
      await addTimedRow(db, ids[3], localIso(6, 24), 60_000);
    };

    // 25 June is a Thursday: the circles run 木 to 水, today.
    const DAYS = ['木', '金', '土', '日', '月', '火', '水'];

    test('この7日間の成長 shows a circle for each of the last 7 days between its title and its figures, under the initial of its weekday, the oldest left and today right: a day practised is filled, a day not is an open ring, never a mark of a miss (spec 183)', async () => {
      const { spy } = await openWith(seedWeek);
      expect(screen.queryByTestId('week-bars')).toBeNull();
      expect(screen.queryAllByTestId(/^week-bar-\d$/, { includeHiddenElements: true })).toHaveLength(0);
      const row = screen.getByTestId('week-circles');
      expect(styleOf(row)).toMatchObject({ flexDirection: 'row', gap: 6 });
      // Each day is a slot of its own, right under the row, and the slots share the width equally.
      const slots = [0, 1, 2, 3, 4, 5, 6].map((i) => screen.getByTestId(`week-day-${i}`));
      for (const slot of slots) {
        expect(slot.parent).toBe(row);
        expect(styleOf(slot)).toMatchObject({ flex: 1, alignItems: 'center' });
      }
      expect(slots.map((slot) => within(slot).getByText(/./).props.children)).toEqual(DAYS);
      // The weekday is above its circle, small; a circle is round, 20 across, with a ring of 2.
      for (let i = 0; i < 7; i++) {
        const order = orderUnder(slots[i] as unknown as Instance);
        expect(order).toEqual([`#week-day-${i}`, DAYS[i], `#week-circle-${i}`]);
        expect(circle(i)).toMatchObject({ width: 20, height: 20, borderRadius: PILL, borderWidth: 2 });
      }
      // Practised: 25, 27, 28 (a try with no time counts), 29 June and today; 26 and 30 June have no try.
      const practised = [true, false, true, true, true, false, true];
      const fills = practised.map((p) => (p ? palette.leafTurned : 'transparent'));
      expect([0, 1, 2, 3, 4, 5, 6].map((i) => circle(i).backgroundColor)).toEqual(fills);
      // The ring: the colour of the fill for a day practised, of what is off for a day not, the accent for today.
      const rings = [palette.leafTurned, palette.leafOff, palette.leafTurned, palette.leafTurned, palette.leafTurned, palette.leafOff, palette.accent];
      expect([0, 1, 2, 3, 4, 5, 6].map((i) => circle(i).borderColor)).toEqual(rings);
      // Only palette colours, and no circle holds a mark (no cross, no text): a day not practised is not a failure.
      for (let i = 0; i < 7; i++) {
        expect([...Object.values(palette), 'transparent']).toContain(circle(i).backgroundColor);
        expect(Object.values(palette)).toContain(circle(i).borderColor);
        expect((screen.getByTestId(`week-circle-${i}`) as unknown as Instance).children).toHaveLength(0);
      }
      expect(within(screen.getByTestId('dash-week')).queryByText(/[×✕✗]|休み|できなかった/)).toBeNull();
      // The order of the panel: the title, the circles, then the figures, which stay as they were.
      const order = orderUnder(screen.getByTestId('dash-week') as unknown as Instance);
      expect(order.indexOf('この7日間の成長')).toBeLessThan(order.indexOf('#week-circles'));
      expect(order.indexOf('#week-circles')).toBeLessThan(order.indexOf('#week-time'));
      expect(textsIn('week-time')).toEqual(['勉強時間', '4分']);
      expect(textsIn('week-phrases')).toEqual(['口に出した', 'フレーズ', '3', 'フレーズ']);
      expect(within(screen.getByTestId('dash-week')).queryAllByRole('button')).toHaveLength(0);
      expectEveryTextThemed();
      expect(expectOneFlatLook()).toBeGreaterThan(0);
      spy.mockRestore();
    });

    test("today's circle is ringed in the accent and its weekday is heavy, practised or not; the other weekdays are soft (spec 183)", async () => {
      const first = await openWith(seedWeek);
      const weekday = (i: number) => styleOf(within(screen.getByTestId(`week-day-${i}`)).getByText(/./));
      expect(weekday(6)).toMatchObject({ ...type.heavy, fontSize: 11 });
      for (let i = 0; i < 6; i++) expect(weekday(i)).toMatchObject({ ...type.soft, fontSize: 11 });
      expect(circle(6)).toMatchObject({ backgroundColor: palette.leafTurned, borderColor: palette.accent });
      await screen.unmount();
      first.spy.mockRestore();

      // Nothing yet today: today keeps the accent ring, open, and its weekday stays heavy.
      const second = await openWith(async (db, ids) => {
        await addTimedRow(db, ids[0], localIso(6, 30), 60_000);
      });
      expect(circle(6)).toMatchObject({ backgroundColor: 'transparent', borderColor: palette.accent });
      expect(circle(5)).toMatchObject({ backgroundColor: palette.leafTurned, borderColor: palette.leafTurned });
      expect(styleOf(within(screen.getByTestId('week-day-6')).getByText('水'))).toMatchObject({ ...type.heavy, fontSize: 11 });
      second.spy.mockRestore();
    });

    test('VoiceOver reads the circles as one sentence of the days practised, today as 今日; the figures keep their labels, and 今週○日 is read as it is written (spec 183)', async () => {
      const first = await openWith(seedWeek);
      const row = screen.getByTestId('week-circles');
      expect(row.props.accessible).toBe(true);
      expect(row.props.accessibilityLabel).toBe('この7日間は木曜、土曜、日曜、月曜、今日の5日練習しました');
      expect(screen.getByLabelText('この7日間は木曜、土曜、日曜、月曜、今日の5日練習しました')).toBe(row);
      expect(screen.getByLabelText('この7日間、勉強時間 4分')).toBe(screen.getByTestId('week-time'));
      expect(screen.getByLabelText('この7日間、口に出したフレーズ 3フレーズ')).toBe(screen.getByTestId('week-phrases'));
      expect(screen.getByText('今週2日')).toBe(screen.getByTestId('week-days'));
      await screen.unmount();
      first.spy.mockRestore();

      // Nothing in the 7 days: the row says so calmly, with no loss.
      const second = await openWith(async (db, ids) => {
        await addTimedRow(db, ids[0], localIso(6, 1), 60_000);
      });
      expect(screen.getByTestId('week-circles').props.accessibilityLabel).toBe('この7日間の練習はこれからです');
      second.spy.mockRestore();
    });

    test('今週○日 sits beside the title of この7日間, small and soft, counts the days with a try from Monday to today, and is not shown at 0 (spec 147)', async () => {
      const first = await openWith(seedWeek);
      // Monday 29 June and today; Sunday 28 June is last week.
      expect(textsIn('week-head')).toEqual(['この7日間の成長', '今週2日']);
      expect(styleOf(screen.getByTestId('week-head'))).toMatchObject({ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline' });
      expect(styleOf(screen.getByTestId('week-days'))).toMatchObject({ ...type.soft, fontSize: 13, lineHeight: 20 });
      expect(styleOf(screen.getByTestId('week-days')).color).not.toBe(palette.accent);
      expect(screen.queryByText(/途切れ|リセット/)).toBeNull();
      expectEveryTextThemed();
      await screen.unmount();
      first.spy.mockRestore();

      // Nothing this week (the last try is on Sunday): no 今週0日, only the title; the circles still show the last 7 days.
      const second = await openWith(async (db, ids) => {
        await addTimedRow(db, ids[0], localIso(6, 28), 60_000);
      });
      expect(screen.queryByTestId('week-days')).toBeNull();
      expect(screen.queryByText(/今週/)).toBeNull();
      expect(textsIn('week-head')).toEqual(['この7日間の成長']);
      expect(circle(3).backgroundColor).toBe(palette.leafTurned);
      second.spy.mockRestore();
    });

    test('今週○日 stops at MAX_FONT_SCALE as the title of この7日間 does, and the calendar keeps 続けて ○日 (spec 147)', async () => {
      const { spy } = await openWith(async (db, ids) => {
        await addTimedRow(db, ids[0], localIso(6, 29), 60_000);
        await addTimedRow(db, ids[0], localIso(6, 30), 60_000);
        await addTimedRow(db, ids[0], localIso(7, 1, 9), 60_000);
      });
      expect(screen.getByTestId('week-days').props.maxFontSizeMultiplier).toBe(MAX_FONT_SCALE);
      expect(screen.getByText('この7日間の成長').props.maxFontSizeMultiplier).toBe(MAX_FONT_SCALE);
      expect(textsIn('week-head')).toEqual(['この7日間の成長', '今週3日']);
      await openCalendar();
      expect(textsIn('dash-streak')).toEqual(['続けて', '3', '日']);
      spy.mockRestore();
    });
  });
});

// ---- R-33: today's amount on home and at the end of practice ----

describe("today's amount (R-33)", () => {
  const pid = (i: number) => `p${String(i).padStart(2, '0')}`;
  // `missed` phrases missed yesterday (30 June), in the order of their ids, then `fresh` phrases never tried.
  async function seed(db: TestDb, missed: number, fresh: number) {
    for (let i = 1; i <= missed + fresh; i++) await addPhraseRow(db, pid(i));
    for (let i = 1; i <= missed; i++) await addAttemptRow(db, pid(i), 'ng', new Date(2026, 5, 30, 9, i).toISOString());
  }
  async function openAt(now: Date, prepare: (db: TestDb) => Promise<void>) {
    stubAppState();
    const { db, spy } = await sharedDatabase();
    await prepare(db);
    setNow(now);
    await render(<App />);
    await screen.findByTestId('dashboard');
    return { db, spy };
  }
  async function sayAll(count: number) {
    for (let i = 0; i < count; i++) {
      await reveal();
      await fireEvent.press(screen.getByText('言えた'));
    }
    await screen.findByText('ホームに戻る');
  }

  test('home has no line of today\'s amount (#462): while some is left, the button is 練習する with the count of the round', async () => {
    const { spy } = await openAt(WEDNESDAY, async (db) => {
      await seed(db, 3, 6);
      // p01 was tried this morning: it is done, 言えた or not.
      await addAttemptRow(db, 'p01', 'ng', localIso(7, 1, 9));
    });
    expect(screen.queryByTestId('today-amount')).toBeNull();
    expect(screen.queryByText(/今日の分/)).toBeNull();
    expect(dashboardChildren()).not.toContain('today-amount');
    expectEveryTextThemed();
    expectButton('練習を始める', 'primary');
    // Spec 130 (decision 011, item 7): no count of the round on the button.
    expect(screen.queryByText(/^\d+問$/)).toBeNull();
    spy.mockRestore();
  });

  test('練習する gives what is left of the amount first; when a round leaves some, home still says 練習する and the end says nothing; the next round finishes it', async () => {
    const { spy } = await openAt(WEDNESDAY, (db) => seed(db, 12, 0));
    expectButton('練習を始める', 'primary');
    await fireEvent.press(screen.getByText('練習を始める'));
    await sayAll(10);
    expect(screen.queryByTestId('end-today')).toBeNull();
    await fireEvent.press(screen.getByText('ホームに戻る'));
    await screen.findByTestId('dashboard');
    // The amount does not grow with the tries of today: 12, 10 of them done, 2 left.
    expectButton('練習を始める', 'primary');
    await fireEvent.press(screen.getByText('練習を始める'));
    await reveal();
    expect(screen.getByText('n-p11')).toBeTruthy();
    await fireEvent.press(screen.getByText('言えた'));
    await reveal();
    expect(screen.getByText('n-p12')).toBeTruthy();
    await fireEvent.press(screen.getByText('言えた'));
    // The rest of the round is filled as before (spec 083).
    await sayAll(8);
    expect(screen.getByTestId('end-today').props.children).toBe('今日の分は終わり');
    const order = treeOrder();
    expect(order.indexOf('#end-counts')).toBeLessThan(order.indexOf('#end-today'));
    expect(order.indexOf('#end-today')).toBeLessThan(order.indexOf('#end-practised'));
    expectEveryTextThemed();
    await fireEvent.press(screen.getByText('ホームに戻る'));
    await screen.findByTestId('dashboard');
    expect(screen.queryByTestId('today-amount')).toBeNull();
    expectButton('もう少し練習する', 'primary');
    spy.mockRestore();
  });

  test('when the amount is done, the button is もう少し練習する, and it practises as 練習する did', async () => {
    const { spy } = await openAt(WEDNESDAY, async (db) => {
      await seed(db, 0, 2);
      await addAttemptRow(db, 'p01', 'ok', localIso(7, 1, 9));
      await addAttemptRow(db, 'p02', 'ng', localIso(7, 1, 10));
    });
    expect(screen.queryByText(/今日の分/)).toBeNull();
    expect(screen.queryByText(/あと/)).toBeNull();
    expect(screen.queryByText('練習を始める')).toBeNull();
    expectButton('もう少し練習する', 'primary');
    const button = screen.getByRole('button', { name: 'もう少し練習する' });
    expect(button.props.testID).toBe('practise-button');
    expect(within(button).getByTestId('icon-chevron', { includeHiddenElements: true })).toBeTruthy();
    expectEveryTextThemed();
    expect(expectOneFlatLook()).toBeGreaterThan(0);
    // The missed phrase first, as spec 083 has it.
    await fireEvent.press(button);
    await reveal();
    expect(screen.getByText('n-p02')).toBeTruthy();
    spy.mockRestore();
  });

  test('home with no phrase on has no line of the amount and no button', async () => {
    const { spy } = await openAt(WEDNESDAY, async () => {});
    expect(screen.queryByTestId('today-amount')).toBeNull();
    expect(screen.queryByTestId('practise-button')).toBeNull();
    spy.mockRestore();
  });

  test('a set turned off is not in the amount', async () => {
    stubAppState();
    const { db, spy } = await bothSetsDatabase();
    await db.runAsync('INSERT INTO set_off (setId) VALUES (?)', ['chunks-1']);
    const chunkIds = ((await db.getAllAsync('SELECT id FROM phrases WHERE setId = ? ORDER BY rowid LIMIT 3', ['chunks-1'])) as { id: string }[]).map((r) => r.id);
    for (const id of chunkIds) await addAttemptRow(db, id, 'ng', localIso(6, 30));
    // Every phrase on (the sets other than the chunk set) was tried this morning.
    const defaultIds = ((await db.getAllAsync('SELECT id FROM phrases WHERE setId IS NULL OR setId NOT IN (SELECT setId FROM set_off)', [])) as { id: string }[]).map((r) => r.id);
    expect(defaultIds.length).toBeGreaterThan(10);
    for (const id of defaultIds) await addAttemptRow(db, id, 'ok', localIso(7, 1, 9));
    setNow(WEDNESDAY);
    await render(<App />);
    await screen.findByTestId('dashboard');
    // The three missed chunk phrases are off: the amount has only what was tried, and it is done.
    expectButton('もう少し練習する', 'primary');
    await screen.unmount();
    spy.mockRestore();

    await db.runAsync('DELETE FROM set_off WHERE setId = ?', ['chunks-1']);
    const again = jest.spyOn(jest.requireMock('./storage/openDatabase'), 'openDatabase').mockImplementationOnce(async () => db);
    await render(<App />);
    await screen.findByTestId('dashboard');
    // With the chunk set on, its three missed phrases are left.
    expectButton('練習を始める', 'primary');
    again.mockRestore();
  });

  test('the amount moves to the new day at local midnight', async () => {
    const { spy } = await openAt(new Date(2026, 6, 1, 23, 59), async (db) => {
      await seed(db, 0, 2);
      await addAttemptRow(db, 'p01', 'ok', localIso(7, 1, 23));
      await addAttemptRow(db, 'p02', 'ok', localIso(7, 1, 23));
    });
    expect(screen.getByRole('button', { name: 'もう少し練習する' })).toBeTruthy();
    await act(async () => {
      jest.advanceTimersByTime(61 * 1000);
    });
    // Said on one day only, both are due again on 2 July.
    expect(screen.getByRole('button', { name: '練習を始める' })).toBeTruthy();
    spy.mockRestore();
  });
});

describe('a phrase from the share menu (R-34, #390)', () => {
  // An empty database the test can read; the next App to open the database gets it.
  async function shareDatabase() {
    const { createTestDatabase } = require('./storage/testDatabase');
    const db: TestDb = await createTestDatabase();
    const spy = jest.spyOn(jest.requireMock('./storage/openDatabase'), 'openDatabase').mockImplementationOnce(async () => db);
    return { db, spy };
  }
  const rows = async (db: TestDb) =>
    (await db.getAllAsync('SELECT native, target, setId FROM phrases ORDER BY rowid', [])) as { native: string; target: string; setId: string | null }[];
  const settle = async () => {
    for (let i = 0; i < 5; i++) await act(async () => {});
  };
  const meaningScreen = () => screen.getByRole('header', { name: '意味を足す' });

  test('a share saves the text as the English, with no Japanese, in 自分のフレーズ, and opens 意味を足す on it', async () => {
    const { db, spy } = await shareDatabase();
    await render(<App />);
    await screen.findByTestId('dashboard');
    await mockShare('  Let’s circle back\n  on this.  ');
    await screen.findByRole('header', { name: '意味を足す' });
    // Spaces and line breaks in a row are one space; the ends are cut.
    expect(await rows(db)).toEqual([{ native: '', target: 'Let’s circle back on this.', setId: null }]);
    expect(mockAddedIds).toHaveLength(1);
    expect(mockShares.resets).toBe(1);
    expect(screen.getByTestId('edit-native-input').props.value).toBe('');
    expect(screen.getByTestId('edit-target-input').props.value).toBe('Let’s circle back on this.');
    expect(screen.queryByTestId('share-message')).toBeNull();
    // Back keeps it as it was saved, in 自分のフレーズ.
    await fireEvent.press(screen.getByTestId('back-button'));
    await screen.findByTestId('dashboard');
    await openMine();
    expect(screen.getByText('Let’s circle back on this.')).toBeTruthy();
    spy.mockRestore();
  });

  test('on 意味を足す the meaning is added and the English is corrected, and the phrase can then be practised', async () => {
    const { db, spy } = await shareDatabase();
    await render(<App />);
    await screen.findByTestId('dashboard');
    await mockShare('Circle back on this - Business English https://example.com/circle-back');
    await screen.findByRole('header', { name: '意味を足す' });
    await fireEvent.changeText(screen.getByTestId('edit-native-input'), 'この件はまた後で話しましょう');
    await fireEvent.changeText(screen.getByTestId('edit-target-input'), ' Let’s circle back on this. ');
    await fireEvent.press(screen.getByText('保存'));
    await screen.findByTestId('dashboard');
    expect(mockUpdateCalls).toEqual([[mockAddedIds[0], { native: 'この件はまた後で話しましょう', target: 'Let’s circle back on this.' }]]);
    expect(await rows(db)).toEqual([{ native: 'この件はまた後で話しましょう', target: 'Let’s circle back on this.', setId: null }]);
    expect(screen.getByTestId('practise-button')).toBeTruthy();
    // With its Japanese, it is an ordinary phrase: the pencil opens フレーズを直す (#461).
    await openMine();
    await fireEvent.press(fixButtonOf(0));
    expect(screen.getByRole('header', { name: 'フレーズを直す' })).toBeTruthy();
    expect(screen.queryByRole('header', { name: '意味を足す' })).toBeNull();
    spy.mockRestore();
  });

  test('the Japanese may stay empty; the English may not; a phrase with no Japanese is not practised', async () => {
    const { db, spy } = await shareDatabase();
    await render(<App />);
    await screen.findByTestId('dashboard');
    await mockShare('Hold on a second.');
    await screen.findByRole('header', { name: '意味を足す' });
    await fireEvent.changeText(screen.getByTestId('edit-target-input'), '   ');
    await fireEvent.press(screen.getByText('保存'));
    expect(await screen.findByText('学習中の言語を入力してください')).toBeTruthy();
    expect(mockUpdateCalls).toHaveLength(0);
    expect(meaningScreen()).toBeTruthy();
    await fireEvent.changeText(screen.getByTestId('edit-target-input'), 'Hold on a sec.');
    await fireEvent.press(screen.getByText('保存'));
    await screen.findByTestId('dashboard');
    expect(await rows(db)).toEqual([{ native: '', target: 'Hold on a sec.', setId: null }]);
    // Nothing to show as the question: no 練習する while it is the only phrase.
    expect(screen.queryByTestId('practise-button')).toBeNull();
    // Opened again with the pencil, it is still 意味を足す.
    await openMine();
    await fireEvent.press(fixButtonOf(0));
    expect(meaningScreen()).toBeTruthy();
    spy.mockRestore();
  });

  test('the same text shared again says 「もうあります」 and saves nothing; the message goes after a few seconds', async () => {
    const { db, spy } = await shareDatabase();
    setClock(0);
    await render(<App />);
    await screen.findByTestId('dashboard');
    await mockShare('Good morning');
    await screen.findByRole('header', { name: '意味を足す' });
    await fireEvent.press(screen.getByTestId('back-button'));
    await screen.findByTestId('dashboard');
    // The same English with other spaces is the same.
    await mockShare(' Good \n morning ');
    await settle();
    expect(screen.getByTestId('share-message')).toHaveTextContent('もうあります');
    expect(styleOf(screen.getByTestId('share-message'))).toMatchObject(type.soft);
    // On its own line above the button, not in the row of the button, which keeps its width.
    expect(within(screen.getByTestId('home-bottom')).queryByTestId('share-message')).toBeNull();
    const order = treeOrder();
    expect(order.indexOf('#share-message')).toBeGreaterThanOrEqual(0);
    expect(order.indexOf('#share-message')).toBeLessThan(order.indexOf('#home-bottom'));
    expect(screen.queryByTestId('edit-target-input')).toBeNull();
    expect(mockAddedIds).toHaveLength(1);
    expect(await rows(db)).toEqual([{ native: '', target: 'Good morning', setId: null }]);
    expect(mockShares.resets).toBe(2);
    await act(async () => {
      jest.advanceTimersByTime(4000);
    });
    expect(screen.queryByTestId('share-message')).toBeNull();
    spy.mockRestore();
  });

  test('a phrase registered by hand, or in a bundled set, counts as already there; another case is another phrase', async () => {
    const { db, spy } = await shareDatabase();
    await db.runAsync('INSERT INTO phrases (id, native, target, nativeLang, targetLang, createdAt, setId) VALUES (?, ?, ?, ?, ?, ?, ?)', [
      'bundled',
      'よろしくお願いします',
      'Nice to meet you.',
      'ja',
      'en',
      '2026-01-01T00:00:00.000Z',
      'default',
    ]);
    await render(<App />);
    await screen.findByTestId('dashboard');
    await mockShare('Nice to meet you.');
    await settle();
    expect(screen.getByTestId('share-message')).toHaveTextContent('もうあります');
    expect(mockAddedIds).toHaveLength(0);
    await mockShare('nice to meet you.');
    await screen.findByRole('header', { name: '意味を足す' });
    expect(mockAddedIds).toHaveLength(1);
    spy.mockRestore();
  });

  test('an empty share, or one of spaces only, does nothing', async () => {
    const { db, spy } = await shareDatabase();
    await render(<App />);
    await screen.findByTestId('dashboard');
    await mockShare(' \n\t ');
    await settle();
    expect(mockShares.resets).toBe(1);
    expect(await rows(db)).toEqual([]);
    expect(screen.queryByTestId('edit-target-input')).toBeNull();
    expect(screen.queryByTestId('share-message')).toBeNull();
    expect(screen.getByTestId('dashboard')).toBeTruthy();
    spy.mockRestore();
  });

  test('a URL alone, which iOS gives as webUrl with no text, is the English', async () => {
    const { db, spy } = await shareDatabase();
    await render(<App />);
    await screen.findByTestId('dashboard');
    await mockShare(null, 'https://example.com/phrase');
    await screen.findByRole('header', { name: '意味を足す' });
    expect(await rows(db)).toEqual([{ native: '', target: 'https://example.com/phrase', setId: null }]);
    spy.mockRestore();
  });

  test('a share during practice waits: the practice goes on, and 意味を足す opens when it ends', async () => {
    await startPractice();
    await screen.findByText('言えた');
    await mockShare('Hold on a second.');
    await settle();
    expect(mockShares.resets).toBe(1);
    expect(screen.getByLabelText('やめる')).toBeTruthy();
    expect(screen.queryByTestId('edit-target-input')).toBeNull();
    expect(mockAddedIds).toHaveLength(1);
    await fireEvent.press(screen.getByLabelText('やめる'));
    await screen.findByRole('header', { name: '意味を足す' });
    expect(screen.getByTestId('edit-target-input').props.value).toBe('Hold on a second.');
    expect(mockAddedIds).toHaveLength(2);
  });

  test('a share while a phrase is being typed waits, so what is typed is kept', async () => {
    await render(<App />);
    await screen.findByTestId('dashboard');
    await openMine();
    await fireEvent.press(screen.getByTestId('set-add-phrase'));
    await fireEvent.changeText(screen.getByTestId('native-input'), 'おはよう');
    await mockShare('Hold on a second.');
    await settle();
    expect(screen.getByTestId('native-input').props.value).toBe('おはよう');
    expect(mockAddedIds).toHaveLength(0);
    await fireEvent.press(screen.getByTestId('back-button'));
    await screen.findByRole('header', { name: '意味を足す' });
    expect(mockAddedIds).toHaveLength(1);
    // From the contents of a set, the share goes home, and back comes back to it.
    await fireEvent.press(screen.getByTestId('back-button'));
    await screen.findByTestId('dashboard');
  });

  test('a share from the settings goes home and opens 意味を足す there', async () => {
    await render(<App />);
    await screen.findByTestId('dashboard');
    await openSettings();
    await mockShare('Hold on a second.');
    await screen.findByRole('header', { name: '意味を足す' });
    await fireEvent.press(screen.getByTestId('back-button'));
    await screen.findByTestId('dashboard');
  });

  test('when the save fails, home says so and nothing opens', async () => {
    mockBeforePhraseAdd = async () => {
      throw new Error('disk full');
    };
    setClock(0);
    await render(<App />);
    await screen.findByTestId('dashboard');
    await mockShare('Hold on a second.');
    await settle();
    expect(screen.getByTestId('share-message')).toHaveTextContent('追加できませんでした');
    expect(screen.queryByTestId('edit-target-input')).toBeNull();
    // Home stays, with nothing saved; the message goes after the same few seconds (#461).
    expect(screen.getByTestId('dashboard')).toBeTruthy();
    expect(mockAddedIds).toHaveLength(0);
    // Still there just before 4 seconds, gone at 4 seconds (#471).
    await act(async () => {
      jest.advanceTimersByTime(3999);
    });
    expect(screen.getByTestId('share-message')).toHaveTextContent('追加できませんでした');
    await act(async () => {
      jest.advanceTimersByTime(1);
    });
    expect(screen.queryByTestId('share-message')).toBeNull();
  });

  test('a phrase with no Japanese, among phrases that can be practised, is never a question and is not in today\'s amount', async () => {
    const { db, spy } = await shareDatabase();
    await db.runAsync('INSERT INTO phrases (id, native, target, nativeLang, targetLang, createdAt, setId) VALUES (?, ?, ?, ?, ?, ?, ?)', [
      'mine-1',
      'おはよう',
      'Good morning',
      'ja',
      'en',
      '2026-01-01T00:00:00.000Z',
      null,
    ]);
    setNow(WEDNESDAY);
    await render(<App />);
    await screen.findByTestId('dashboard');
    await mockShare('Hold on a second.');
    await screen.findByRole('header', { name: '意味を足す' });
    await fireEvent.press(screen.getByTestId('back-button'));
    await screen.findByTestId('dashboard');
    // Only おはよう counts: one question in the round and in today's amount.
    expectButton('練習を始める', 'primary');
    await fireEvent.press(screen.getByText('練習を始める'));
    await reveal();
    expect(screen.getByText('おはよう')).toBeTruthy();
    await fireEvent.press(screen.getByText('言えた'));
    await screen.findByText('ホームに戻る');
    await fireEvent.press(screen.getByText('ホームに戻る'));
    await screen.findByTestId('dashboard');
    // The amount is done with おはよう: the phrase with no Japanese is not left in it.
    expectButton('もう少し練習する', 'primary');
    spy.mockRestore();
  });
});

// ---- Spec 130: the shape of home (decision 011, item 8) ----

describe('the shape of home (spec 130)', () => {
  const { CHUNK_EXAMPLES } = require('./phraseSets/chunkExamples') as typeof import('./phraseSets/chunkExamples');
  const openHome = async () => {
    stubAppState();
    const made = await bothSetsDatabase();
    setNow(WEDNESDAY);
    await render(<App />);
    await screen.findByTestId('today-card');
    return made;
  };

  test('the card of 今日のひとこと目 shows the first words, the meaning, an example with the pattern words in the colour of the pattern, and 練習する with no count (spec 130)', async () => {
    const { spy } = await openHome();
    const chunk = walkYouThrough();
    const example = CHUNK_EXAMPLES[chunk.id];
    const card = within(todayCard());
    expect(card.getByTestId('today-first').props.children).toBe("I'll walk you through...");
    expect(card.getByTestId('today-gloss').props.children).toBe(chunk.gloss);
    expect(card.getByText('たとえば')).toBeTruthy();
    const words = card.getByTestId('today-example-target').props.children as { props: { children: string } }[];
    expect(words.map((w) => w.props.children).join('')).toBe(example.target);
    expect(card.getByTestId('today-example-native').props.children).toBe(example.native);
    // The pattern words (I'll walk you through) are heavy and purple; the rest is plain.
    const coloured = card.getAllByTestId('today-example-pattern');
    expect(coloured.map((t) => String(t.props.children).trim())).toEqual(["I'll", 'walk', 'you', 'through']);
    for (const t of coloured) expect(styleOf(t)).toMatchObject({ ...fonts.heavy, color: palette.pattern });
    // The example is not one of the sentences that practice asks (no answer shown before it is said).
    for (const p of chunk.phrases) {
      expect(card.queryByText(p.target)).toBeNull();
      expect(card.queryByText(p.native)).toBeNull();
    }
    // 練習する is the last thing of the card, with no count (decision 011, item 7).
    const button = card.getByRole('button', { name: '練習を始める' });
    expect(button.props.testID).toBe('practise-button');
    expect(screen.queryByText(/^\d+問$/)).toBeNull();
    expect((screen.getByTestId('home-bottom') as unknown as Instance).children).toHaveLength(0);
    expectEveryTextThemed();
    spy.mockRestore();
  });

  test('聞く reads the example in English and starts no practice (spec 130)', async () => {
    const speech = require('./speech') as typeof import('./speech');
    const said = jest.spyOn(speech, 'speak').mockImplementation(() => {});
    const { spy } = await openHome();
    const listen = screen.getByRole('button', { name: '例文を聞く' });
    expect(listen.props.testID).toBe('today-example-listen');
    expect(said).not.toHaveBeenCalled();
    await fireEvent.press(listen);
    expect(said).toHaveBeenCalledTimes(1);
    expect(said).toHaveBeenLastCalledWith(CHUNK_EXAMPLES['walk-you-through'].target, 'en');
    expect(screen.getByTestId('today-card')).toBeTruthy();
    expect(screen.queryByText(PATTERN_CARD_TEXT)).toBeNull();
    said.mockRestore();
    spy.mockRestore();
  });

  test('the steps of the scene screen open the screens the four tiles of spec 130 opened; home has no tile (spec 186)', async () => {
    const { spy } = await openHome();
    expect(screen.queryByTestId('home-tiles')).toBeNull();
    // Spec 173 (#730): the line of the day is above the card. Spec 186: 練習する場面 and この7日間 follow it.
    expect(dashboardChildren()).toEqual(['home-hero', 'today-card', 'home-scenes', 'dash-week']);
    // 型をえらぶ: pattern practice.
    await startPatternPractice();
    expect(await screen.findByText(PATTERN_CARD_TEXT)).toBeTruthy();
    expect(screen.getByText('残り 10')).toBeTruthy();
    // Spec 163 (#604): やめる goes back to 型をえらぶ, and its back to the scene (spec 181).
    await fireEvent.press(screen.getByLabelText('やめる'));
    await screen.findByTestId('pattern-list');
    await fireEvent.press(screen.getByTestId('back-button'));
    await screen.findByTestId('scene-screen');
    // 場面で言う: the questions of the scenes.
    await fireEvent.press(screen.getByTestId('step-say'));
    expect(await screen.findByRole('button', { name: '例を見る' })).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'やめる' }));
    // 続きを言う: the openings.
    await openStep('step-continue');
    expect(await screen.findByTestId('continue-card')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'やめる' }));
    // 3秒で言える？: the challenge.
    await openStep('step-challenge');
    expect(await screen.findByText('3秒で、出だしを言ってみよう')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'やめる' }));
    await screen.findByTestId('dashboard');
    spy.mockRestore();
  });

  test('no greeting and no ▶ of its own on home; the card is shown, not tapped, and says nothing of a state (spec 130)', async () => {
    const { spy } = await openHome();
    expect(screen.queryByText(/おはよう|こんにちは|こんばんは/)).toBeNull();
    expect(screen.queryByTestId('today-play')).toBeNull();
    expect(screen.queryByTestId('today-cheer')).toBeNull();
    const card = screen.getByTestId('today-card');
    expect(card.props.accessibilityRole).toBeUndefined();
    expect(card.props.onPress).toBeUndefined();
    expect(within(card).queryByText(/言えた|もうちょい|まだ|連続|日目/)).toBeNull();
    expect(within(card).queryAllByTestId('leaf-mark', { includeHiddenElements: true })).toHaveLength(0);
    spy.mockRestore();
  });

  test('with no chunk on, 練習する stays at the bottom of home with no count, and there is no card and no tile (spec 130)', async () => {
    stubAppState();
    const { db, spy } = await sharedDatabase();
    await addPhraseRow(db, 'p1');
    setNow(WEDNESDAY);
    await render(<App />);
    await screen.findByTestId('dashboard');
    expect(screen.queryByTestId('today-card')).toBeNull();
    expect(screen.queryByTestId('home-scenes')).toBeNull();
    const button = within(screen.getByTestId('home-bottom')).getByRole('button', { name: '練習を始める' });
    expect(button.props.testID).toBe('practise-button');
    expect(screen.queryByText('1問')).toBeNull();
    spy.mockRestore();
  });
});

// ---- Spec 133 (#549): 言えなかった goes on at once; no 言い直した ----

describe('言えなかった goes on at once (spec 133)', () => {
  const patternOnCard = () => CHUNK_SET.chunks.find((c) => within(screen.getByTestId('pattern-card')).queryByText(c.pattern) !== null)!;
  const nativeNow = () => String(screen.getByTestId('native-sentence').props.children);
  const flush = async () => {
    for (let i = 0; i < 3; i++) await act(async () => {});
  };
  const missNow = async () => {
    await reveal();
    await fireEvent.press(screen.getByText('言えなかった'));
    await flush();
  };
  const noRetry = () => {
    expect(screen.queryByText('言い直した')).toBeNull();
    expect(screen.queryByRole('button', { name: '次へ' })).toBeNull();
  };

  test('練習する: 言えなかった on every step of the ladder goes on to the next step at once; the sentences are saved as missed, and no step shows 言い直した (spec 133)', async () => {
    stubAppState();
    const { db, spy } = await bothSetsDatabase();
    setNow(WEDNESDAY);
    await render(<App />);
    await screen.findByTestId('today-card');
    await fireEvent.press(screen.getByText('練習を始める'));
    await screen.findByText(PATTERN_CARD_TEXT);
    const chunk = patternOnCard();
    const swaps = swapCardsOf(chunk.id);
    await passCard();
    // The two sentences of the pattern.
    expect(nativeNow()).toBe(chunk.phrases[0].native);
    await missNow();
    noRetry();
    expect(nativeNow()).toBe(chunk.phrases[1].native);
    expect(await db.getAllAsync('SELECT result FROM attempts', [])).toEqual([{ result: 'ng' }]);
    await missNow();
    noRetry();
    // The extension of the pattern (spec 204): missed, it goes on at once and is not saved.
    expect(nativeNow()).toBe(CHUNK_EXTENSIONS[chunk.id].native);
    await missNow();
    noRetry();
    // The swaps.
    for (let i = 0; i < SWAP_CARDS; i++) {
      expect(nativeNow()).toBe(swaps[i].phrase.native);
      await missNow();
      noRetry();
    }
    // 続きを言う, then 場面で言う, one card each: no examples come with the miss.
    for (const label of ['続きを言う', '質問に答える']) {
      expect(screen.getByTestId('talk-label')).toHaveTextContent(label);
      await fireEvent.press(screen.getByText('言えなかった'));
      await flush();
      expect(screen.queryByTestId('talk-examples')).toBeNull();
      noRetry();
    }
    expect(screen.queryByTestId('talk-label')).toBeNull();
    expect(screen.queryByTestId('pattern-chip')).toBeNull();
    expect(await attemptCount(db)).toBe(2);
    spy.mockRestore();
  });
});

// ---- Spec 134: what VoiceOver and Voice Control read, and the places to press (#509, #510, #511) ----

describe('names and places to press (spec 134)', () => {
  // Both sets and one phrase said on two days of this week, one more today: home has every part, and the calendar counts.
  // With `tookMs`, each of the three tries took that long, so the week has a study time (without it, 記録なし).
  async function openHomeSaid(tookMs?: number) {
    stubAppState();
    const made = await bothSetsDatabase();
    const ids = (await made.db.getAllAsync('SELECT id FROM phrases WHERE setId = ? ORDER BY rowid LIMIT 2', ['default'])) as { id: string }[];
    await addAttemptRow(made.db, ids[0].id, 'ok', localIso(6, 30));
    await addAttemptRow(made.db, ids[0].id, 'ok', localIso(7, 1, 9));
    await addAttemptRow(made.db, ids[1].id, 'ng', localIso(7, 1, 10));
    if (tookMs !== undefined) await made.db.runAsync('UPDATE attempts SET durationMs = ?', [tookMs]);
    setNow(WEDNESDAY);
    await render(<App />);
    await screen.findByTestId('today-card');
    return made;
  }
  const slopOf = (node: { props: { hitSlop?: unknown } }) => node.props.hitSlop as { top: number; bottom: number };

  test('3秒で言える？ is read and pressed by the words it shows; the buttons of the steps name what they show (spec 134, spec 186)', async () => {
    const { spy } = await openHomeSaid();
    // Spec 186: on the scene screen, where the tiles went.
    await fireEvent.press(screen.getByTestId('home-scene-work'));
    await screen.findByTestId('scene-screen');
    const entry = screen.getByTestId('step-challenge');
    expect(entry.props.accessibilityLabel).toBe('3秒で言える？');
    expect(within(entry).getByText('3秒で言える？')).toBeTruthy();
    expect(screen.getByRole('button', { name: '3秒で言える？' })).toBe(entry);
    expect(screen.queryByRole('button', { name: '3秒チャレンジ' })).toBeNull();
    for (const [id, name] of [
      ['step-say', '質問に答える'],
      ['step-continue', '続きを言う'],
      ['step-challenge', '3秒で言える？'],
    ]) {
      const tile = screen.getByTestId(id);
      expect(String(tile.props.accessibilityLabel).startsWith(name)).toBe(true);
      expect(within(tile).getByText(name)).toBeTruthy();
    }
    spy.mockRestore();
  });

  test('on home, each figure of この7日間 is one element read with its unit (spec 134)', async () => {
    // Three tries of 50 seconds: 2 minutes and a half, shown in whole minutes.
    const { spy } = await openHomeSaid(50_000);
    const phrases = screen.getByTestId('week-phrases');
    expect(phrases.props.accessible).toBe(true);
    expect(textsIn('week-phrases')).toEqual(['口に出した', 'フレーズ', '2', 'フレーズ']);
    expect(phrases.props.accessibilityLabel).toBe('この7日間、口に出したフレーズ 2フレーズ');
    expect(screen.getByLabelText('この7日間、口に出したフレーズ 2フレーズ')).toBe(phrases);
    const time = screen.getByTestId('week-time');
    expect(time.props.accessible).toBe(true);
    expect(textsIn('week-time')).toEqual(['勉強時間', '2分']);
    expect(time.props.accessibilityLabel).toBe('この7日間、勉強時間 2分');
    expect(screen.getByLabelText('この7日間、勉強時間 2分')).toBe(time);
    spy.mockRestore();
  });

  test('on the calendar, 今日 and 続けて are each one element read with the number and its unit (spec 134)', async () => {
    const { spy } = await openHomeSaid();
    await openCalendar();
    const today = screen.getByTestId('dash-today');
    const streak = screen.getByTestId('dash-streak');
    expect(textsIn('dash-today')).toEqual(['今日', '2', '回練習']);
    expect(textsIn('dash-streak')).toEqual(['続けて', '2', '日']);
    expect(today.props.accessible).toBe(true);
    expect(streak.props.accessible).toBe(true);
    expect(today.props.accessibilityLabel).toBe('今日 2回練習');
    expect(streak.props.accessibilityLabel).toBe('続けて 2日');
    expect(screen.getByLabelText('今日 2回練習')).toBe(today);
    expect(screen.getByLabelText('続けて 2日')).toBe(streak);
    spy.mockRestore();
  });

  test('on 型をえらぶ each scene chip is pressed over 44 inside a row as high as its slop (spec 134; spec 186: the tiles left home)', async () => {
    const { spy } = await openHomeSaid();
    // Spec 143: the chips are on 型をえらぶ, after すべて. Spec 186: of 仕事, its three parts.
    await openPatterns();
    const row = screen.getByTestId('home-scene-chips');
    const inner = (row.props.contentContainerStyle ?? {}) as { paddingVertical?: number };
    const chips = screen.getAllByTestId(/^scene-(all|meeting|progress|thoughts|chat|travel)$/);
    expect(chips).toHaveLength(4);
    for (const chip of chips) {
      const slop = slopOf(chip);
      expect(Number(styleOf(chip).minHeight) + slop.top + slop.bottom).toBeGreaterThanOrEqual(44);
      // A slop never reaches past the scroll view that holds the chips, so its content is padded by as much.
      expect(inner.paddingVertical).toBeGreaterThanOrEqual(Math.max(slop.top, slop.bottom));
    }
    // The padding is taken back outside, so the chips do not move.
    expect(styleOf(row).marginVertical).toBe(-Number(inner.paddingVertical));
    spy.mockRestore();
  });

  test('on フレーズ集, each filter is pressed over 44 inside a row as high as its slop, and looks as before (spec 134)', async () => {
    const { spy } = await preparedDatabase();
    await render(<App />);
    await screen.findByTestId('dashboard');
    await openSets();
    const filters = screen.getAllByTestId(/^tag-filter-/);
    expect(filters.map((f) => f.props.testID)).toEqual(['tag-filter-all', 'tag-filter-ビジネス', 'tag-filter-会議', 'tag-filter-日常']);
    const row = styleOf(screen.getByTestId('tag-filters'));
    for (const f of filters) {
      const slop = slopOf(f);
      expect(styleOf(f).height).toBe(40);
      expect(Number(styleOf(f).height) + slop.top + slop.bottom).toBeGreaterThanOrEqual(44);
      expect(Number(row.paddingVertical)).toBeGreaterThanOrEqual(Math.max(slop.top, slop.bottom));
    }
    expect(row.marginVertical).toBe(-Number(row.paddingVertical));
    spy.mockRestore();
  });
});

// ---- Spec 136: home fits on one screen (#560, #561, #562) ----

describe('home fits on one screen (spec 136)', () => {
  const openHome = async () => {
    stubAppState();
    const made = await bothSetsDatabase();
    setNow(WEDNESDAY);
    await render(<App />);
    await screen.findByTestId('today-card');
    return made;
  };

  test('the card of 今日のひとこと目 has no stairs: its title and date stand alone, with no picture and no names of the steps (spec 136)', async () => {
    const { spy } = await openHome();
    // #560: the stairs looked like progress and never changed; they are gone, with nothing in their place.
    expect(screen.queryByTestId('today-stairs', { includeHiddenElements: true })).toBeNull();
    // Spec 179: the head is TODAY'S PRACTICE, the title and the minutes (with nothing said this week, no 今週 beside them).
    const title = within(todayCard()).getByText('今日の10問');
    const head = title.parent?.parent as unknown as Instance;
    expect(styleOf(head as never)).toMatchObject({ flexDirection: 'row' });
    expect(head.children).toHaveLength(1);
    expect(textsIn('today-card').slice(0, 3)).toEqual(["TODAY'S PRACTICE", '今日の10問', '約3分で練習できます']);
    // Still no names of the steps on home (#462).
    for (const name of ['声に出す', '文で言う', '替えて言う', '続きを言う', '質問に答える']) {
      expect(within(todayCard()).queryByText(name, { includeHiddenElements: true })).toBeNull();
    }
    // The order of the card is unchanged: the title, the first words, the meaning, the example, the button.
    const order = treeOrder();
    expect(order.indexOf('今日の10問')).toBeLessThan(order.indexOf('#today-first'));
    expect(order.indexOf('#today-first')).toBeLessThan(order.indexOf('#today-example'));
    expect(order.indexOf('#today-example')).toBeLessThan(order.indexOf('#practise-button'));
    spy.mockRestore();
  });

  test('with 今日のひとこと目, the empty row under home takes no height, and the card is lower (spec 136; spec 186: no tiles)', async () => {
    const { spy } = await openHome();
    // #561: 練習する is on the card, so the row at the bottom is empty and has no height of its own.
    const bottom = screen.getByTestId('home-bottom');
    expect((bottom as unknown as Instance).children).toHaveLength(0);
    expect(Number(styleOf(bottom).minHeight ?? 0)).toBe(0);
    // The card: padding 16 and gap 10.
    expect(styleOf(todayCard())).toMatchObject({ padding: 16, gap: 10 });
    expect(screen.queryByTestId('home-tiles')).toBeNull();
    // What does not change: the sizes of the text (the first words 28 since spec 179), the button and この7日間.
    expect(styleOf(screen.getByTestId('today-first'))).toMatchObject({ fontSize: 28, lineHeight: 34 });
    expect(Number(styleOf(screen.getByTestId('practise-button')).minHeight)).toBe(56);
    expect(styleOf(screen.getByTestId('dash-week'))).toMatchObject({ paddingVertical: 8, paddingHorizontal: 12, gap: 4 });
    await screen.unmount();
    spy.mockRestore();

    // With no card (no chunk on), 練習する is in the row, which keeps its 56 points.
    const plain = await sharedDatabase();
    await addPhraseRow(plain.db, 'p1');
    setNow(WEDNESDAY);
    await render(<App />);
    await screen.findByText('練習を始める');
    expect(screen.queryByTestId('today-card')).toBeNull();
    const row = screen.getByTestId('home-bottom');
    expect(Number(styleOf(row).minHeight)).toBe(56);
    expect(within(row).getByRole('button', { name: '練習を始める' })).toBeTruthy();
    plain.spy.mockRestore();
  });

});

// ---- Spec 139: the text of what has a fixed size stops growing at MAX_FONT_SCALE (#508) ----

describe('text that keeps its place at large text sizes (spec 139)', () => {
  // MAX_FONT_SCALE of src/textStyles.ts, written out so that a missing cap is not read as undefined = undefined.
  const CAP = 1.4;
  type Node = { type: string; props: Record<string, unknown>; children?: (Node | string)[] | null };
  // Every text under the element of a testID, in tree order, with its own words and its cap (undefined: none).
  const capsIn = (testID: string) => {
    const out: { words: string; cap: unknown }[] = [];
    const walk = (n: Node | string | null | undefined, inside: boolean) => {
      if (!n || typeof n === 'string') return;
      const now = inside || n.props.testID === testID;
      if (now && n.type === 'Text') {
        const words = (n.children ?? []).filter((c): c is string => typeof c === 'string').join('');
        out.push({ words, cap: n.props.maxFontSizeMultiplier });
      }
      n.children?.forEach((c) => walk(c, now));
    };
    [screen.toJSON()].flat().forEach((n) => walk(n as Node, false));
    expect(out.length).toBeGreaterThan(0);
    return out;
  };
  const capOf = (node: { props: Record<string, unknown> }) => node.props.maxFontSizeMultiplier;
  const allCapped = (testID: string) => {
    for (const t of capsIn(testID)) expect([t.words, t.cap]).toEqual([t.words, CAP]);
  };
  const noneCapped = (testID: string) => {
    for (const t of capsIn(testID)) expect([t.words, t.cap]).toEqual([t.words, undefined]);
  };
  // Both sets and a phrase said today: home has the card, the row 「今日言えた」, the tiles, the scenes and この7日間.
  async function openHomeSaid() {
    stubAppState();
    const made = await bothSetsDatabase();
    const ids = (await made.db.getAllAsync('SELECT id FROM phrases WHERE setId = ? ORDER BY rowid LIMIT 2', ['default'])) as { id: string }[];
    await addAttemptRow(made.db, ids[0].id, 'ok', localIso(6, 30));
    await addAttemptRow(made.db, ids[0].id, 'ok', localIso(7, 1, 9));
    await addAttemptRow(made.db, ids[1].id, 'ng', localIso(7, 1, 10));
    setNow(WEDNESDAY);
    await render(<App />);
    await screen.findByTestId('today-card');
    return made;
  }

  test('on home, the app name, the title, date and first words of 今日のひとこと目, 練習する, この7日間 and the tab names stop at MAX_FONT_SCALE, and so do the heading and the chips of the scenes on 型をえらぶ (spec 139; spec 186: no tiles)', async () => {
    const { spy } = await openHomeSaid();
    expect(capOf(screen.getByRole('header', { name: 'Hitokotome' }))).toBe(CAP);
    // #508: 今日のひとこと目 was a narrow column, its date beside it. Spec 179: the title and 今週 beside it.
    expect(capOf(within(todayCard()).getByText('今日の10問'))).toBe(CAP);
    allCapped('today-week');
    // The first words are 36 pt: uncapped, a word was cut in the middle at the largest size.
    expect(capOf(screen.getByTestId('today-first'))).toBe(CAP);
    // この7日間: each figure and its label in half the panel.
    allCapped('dash-week');
    expect(capsIn('dash-week').map((t) => t.words)).toEqual(['この7日間の成長', '今週2日', '木', '金', '土', '日', '月', '火', '水', '勉強時間', '記録なし', '口に出した', 'フレーズ', '2', 'フレーズ']);
    // #508: 練習する ran off both sides of its button.
    allCapped('practise-button');
    // #508: the tab names wrapped into two lines.
    allCapped('tabbar');
    expect(capsIn('tabbar').map((t) => t.words)).toEqual(['ホーム', 'カレンダー', 'フレーズ集']);
    // The heading of the scenes left ぶ alone on a second line at the largest size (on 型をえらぶ since spec 143).
    await openPatterns();
    expect(capOf(screen.getByText('場面でしぼる'))).toBe(CAP);
    const chips = screen.getAllByTestId(/^scene-(all|meeting|progress|thoughts|chat|travel)$/);
    expect(chips).toHaveLength(4);
    for (const chip of chips) allCapped(chip.props.testID);
    spy.mockRestore();
  });

  test('on home, the meaning of the first words, the example and the phrase said last grow with the text size, with no cap (spec 139)', async () => {
    const { spy } = await openHomeSaid();
    for (const id of ['today-gloss', 'today-example-native', 'last-said-label', 'last-said-target']) {
      expect([id, capOf(screen.getByTestId(id))]).toEqual([id, undefined]);
    }
    // The example, with its words of the pattern, and its lead たとえば.
    noneCapped('today-example');
    spy.mockRestore();
  });

  test('on the calendar, the title, 今日 and 続けて, the month, the weekdays, the numbers of the days and the key stop at MAX_FONT_SCALE; the study and the phrases of the day do not (spec 139)', async () => {
    const { spy } = await openHomeSaid();
    await openCalendar();
    expect(capOf(screen.getByRole('header', { name: 'カレンダー' }))).toBe(CAP);
    expect(capOf(screen.getByTestId('month-title'))).toBe(CAP);
    const keys = ['0回', '1〜4回', '5〜9回', '10回〜', '今日'];
    const month = capsIn('dash-month').filter((t) => t.words !== '');
    // The weekdays and the days of the month, each in a cell of 44, and the key, each label beside a swatch of 12.
    expect(month.filter((t) => /^\d+$/.test(t.words)).length).toBeGreaterThanOrEqual(28);
    expect(month.filter((t) => ['月', '火', '水', '木', '金', '土', '日'].includes(t.words))).toHaveLength(7);
    expect(month.filter((t) => keys.includes(t.words)).map((t) => t.words)).toEqual(keys);
    for (const t of month) expect([t.words, t.cap]).toEqual([t.words, CAP]);
    // 今日 and 続けて: a figure and its unit in half the width.
    allCapped('dash-today');
    allCapped('dash-streak');
    noneCapped('dash-study');
    noneCapped('day-list');
    allCapped('tabbar');
    spy.mockRestore();
  });

  test('on フレーズ集, the title, the filters, the tags and つくる stop at MAX_FONT_SCALE, and so does the title of a screen opened over it; the names and sizes of the sets do not (spec 139)', async () => {
    const { db, spy } = await preparedDatabase();
    await render(<App />);
    await screen.findByTestId('dashboard');
    await openSets();
    expect(capOf(screen.getByRole('header', { name: 'フレーズ集' }))).toBe(CAP);
    allCapped('tag-filters');
    const tagRows = screen.getAllByTestId(/^set-tags-/);
    expect(tagRows.length).toBeGreaterThan(0);
    for (const row of tagRows) allCapped(row.props.testID);
    allCapped('set-create');
    // The sheet of a new set: its tag choices and 新しいタグ are chips.
    await fireEvent.press(screen.getByTestId('set-create'));
    const choices = screen.getAllByTestId(/^tag-choice-/);
    // #585: one choice for every tag of the seeded sets, no more and no fewer.
    const seeded = ((await db.getAllAsync('SELECT DISTINCT tag FROM set_tags', [])) as { tag: string }[]).map((r) => `tag-choice-${r.tag}`);
    expect(seeded.length).toBeGreaterThan(0);
    expect(choices).toHaveLength(seeded.length);
    expect(choices.map((c) => String(c.props.testID)).sort()).toEqual([...seeded].sort());
    for (const choice of choices) allCapped(choice.props.testID);
    allCapped('new-tag-add');
    expect(capsIn('new-tag-add').map((t) => t.words)).toEqual(['新しいタグ']);
    await fireEvent.press(within(screen.getByTestId('set-sheet')).getByText('やめる'));
    for (const open of screen.getAllByTestId(/^set-open-/)) {
      const id = String(open.props.testID).replace('set-open-', '');
      const tags = screen.queryByTestId(`set-tags-${id}`) ? capsIn(`set-tags-${id}`) : [];
      const texts = capsIn(open.props.testID);
      // The name and the size of the set, then its tags (capped above).
      const names = texts.slice(0, texts.length - tags.length);
      expect(names.length).toBe(2);
      for (const t of names) expect([t.words, t.cap]).toEqual([t.words, undefined]);
    }
    // A screen opened over another (BackTop): its title stands in a row of 44 between the back arrow and the other side.
    await fireEvent.press(await screen.findByTestId('set-open-mine'));
    await screen.findByTestId('set-contents');
    await fireEvent.press(screen.getByTestId('set-add-phrase'));
    expect(capOf(await screen.findByRole('header', { name: 'フレーズを足す' }))).toBe(CAP);
    spy.mockRestore();
  });

  test('the titles 意味を足す, フレーズを直す and, on both steps, まとめて足す stop at MAX_FONT_SCALE (spec 141)', async () => {
    const { spy } = await preparedDatabase();
    await render(<App />);
    await screen.findByTestId('dashboard');
    const expectTitleCapped = async (name: string) => {
      expect([name, capOf(await screen.findByRole('header', { name }))]).toEqual([name, CAP]);
    };
    // A share opens 意味を足す; once saved, the phrase is in 自分のフレーズ, where 直す opens フレーズを直す.
    await mockShare('Circle back on this.');
    await expectTitleCapped('意味を足す');
    await fireEvent.changeText(screen.getByTestId('edit-native-input'), 'また後で話しましょう');
    await fireEvent.press(screen.getByText('保存'));
    await screen.findByTestId('dashboard');
    await openMine();
    await fireEvent.press(within(screen.getByTestId('phrase-card')).getByRole('button', { name: '直す' }));
    await expectTitleCapped('フレーズを直す');
    await fireEvent.press(screen.getByTestId('back-button'));
    await fireEvent.press(screen.getByTestId('set-add-phrase'));
    await fireEvent.press(screen.getByText('まとめて足す'));
    expect(screen.getByTestId('paste-input')).toBeTruthy();
    await expectTitleCapped('まとめて足す');
    await readText('おはよう\nGood morning');
    expect(screen.getAllByTestId('pair-card')).toHaveLength(1);
    await expectTitleCapped('まとめて足す');
    spy.mockRestore();
  });
});

// ---- Spec 142: the settings at large text sizes (#586, #590) ----

describe('the settings at large text sizes (spec 142)', () => {
  // MAX_FONT_SCALE of src/textStyles.ts, written out so that a missing cap is not read as undefined = undefined.
  const CAP = 1.4;
  const capOf = (node: { props: Record<string, unknown> }) => node.props.maxFontSizeMultiplier;
  const CHOICES = [
    ['delay-3000', '3秒'],
    ['delay-5000', '5秒'],
    ['delay-7000', '7秒'],
    ['delay-9000', '9秒'],
    ['judge-whole', '文ぜんぶ'],
    ['judge-first', 'ひと言目だけ'],
  ] as const;
  const openSettingsScreen = async () => {
    await render(<App />);
    await screen.findByTestId('dashboard');
    await openSettings();
  };

  test('on the settings, the title, the labels of the choices, the steppers, the time and このアプリについて stop at MAX_FONT_SCALE; the headings, the notes, the label of 毎日の通知 and the version do not (spec 142)', async () => {
    await openSettingsScreen();
    // The title stands in a row of 44 between the back arrow and the other side, as the titles of spec 139.
    expect(capOf(screen.getByRole('header', { name: '設定' }))).toBe(CAP);
    // #586: the labels were cut at the top and the bottom of their pills at the largest size.
    for (const [id, label] of CHOICES) expect([id, capOf(within(screen.getByTestId(id)).getByText(label))]).toEqual([id, CAP]);
    // − and ＋ in circles of 48, and the time between them.
    expect(capOf(within(screen.getByTestId('notice-earlier')).getByText('−'))).toBe(CAP);
    expect(capOf(within(screen.getByTestId('notice-later')).getByText('＋'))).toBe(CAP);
    expect(capOf(screen.getByTestId('notice-time'))).toBe(CAP);
    // A row of 48.
    expect(capOf(within(screen.getByTestId('about-button')).getByText('このアプリについて'))).toBe(CAP);
    // What is read grows with the text size.
    // Spec 143 (#593): 時刻 too.
    for (const words of ['答えが出るまでの時間', '判定するところ', '毎日の通知', '日本語が出てから、英語が流れはじめるまで。', '今日のひとこと目を、', '1日1回', '時刻']) {
      expect([words, capOf(screen.getByText(words))]).toEqual([words, undefined]);
    }
    for (const id of ['delay-auto', 'notice-note', 'app-version']) expect([id, capOf(screen.getByTestId(id))]).toEqual([id, undefined]);
    // Spec 143 (#593): the messages, when they are shown: a failed save of the delay and of 判定するところ, and a
    // notification not allowed.
    mockBeforeSetDelay = async () => {
      throw new Error('disk full');
    };
    mockBeforeSetFirstWords = async () => {
      throw new Error('disk full');
    };
    mockNotices.answer = false;
    await fireEvent.press(screen.getByTestId('delay-3000'));
    await fireEvent.press(screen.getByTestId('judge-first'));
    await fireEvent.press(screen.getByTestId('notice-switch'));
    await screen.findByTestId('judge-save-failed');
    await screen.findByTestId('notice-denied');
    const failed = screen.getAllByText('保存できませんでした');
    expect(failed).toHaveLength(2);
    for (const message of failed) expect(capOf(message)).toBeUndefined();
    for (const id of ['judge-save-failed', 'notice-denied']) expect([id, capOf(screen.getByTestId(id))]).toEqual([id, undefined]);
  });

  test('the choices of 答えが出るまでの時間 and 判定するところ are at least 48 high and grow with their label; no fixed height cuts it (spec 142)', async () => {
    await openSettingsScreen();
    for (const [id] of CHOICES) {
      const style = styleOf(screen.getByTestId(id));
      expect([id, style.height, style.minHeight]).toEqual([id, undefined, 48]);
      // Spec 143 (#593): with the padding of item 2 of spec 142.
      expect([id, style.paddingVertical]).toEqual([id, 4]);
      expect(style).toMatchObject({ borderRadius: PILL, flex: 1, alignItems: 'center', justifyContent: 'center' });
    }
  });

  test('the label of 毎日の通知 holds 1日1回 as a word of its own, so it wraps to the next line whole, beside the switch (spec 142)', async () => {
    await openSettingsScreen();
    const label = screen.getByTestId('notice-label');
    expect(styleOf(label)).toMatchObject({ flex: 1, flexDirection: 'row', flexWrap: 'wrap' });
    const words = within(label).getAllByText(/./);
    expect(words.map((w) => w.props.children)).toEqual(['今日のひとこと目を、', '1日1回']);
    for (const w of words) expect(styleOf(w)).toMatchObject({ ...fonts.body, color: palette.text, fontSize: 15 });
    expect(label).toHaveTextContent('今日のひとこと目を、1日1回');
    // The switch is still beside the label, in the same row.
    expect(screen.getByTestId('notice-switch').parent).toBe(label.parent);
  });
});

// ---- Spec 143: the menu of home (#594) ----

describe('型をえらぶ with the scenes, and 質問に答える (spec 143)', () => {
  // MAX_FONT_SCALE of src/textStyles.ts, written out so that a missing cap is not read as undefined = undefined.
  const CAP = 1.4;
  const capOf = (node: { props: Record<string, unknown> }) => node.props.maxFontSizeMultiplier;
  const { SCENES } = jest.requireActual('./scenes') as typeof import('./scenes');
  const openHomeFull = async () => {
    stubAppState();
    const made = await bothSetsDatabase();
    setNow(WEDNESDAY);
    await render(<App />);
    await screen.findByTestId('today-card');
    return made;
  };
  // The patterns shown on 型をえらぶ, in their order on the screen.
  const shownPatterns = () =>
    orderUnder(screen.getByTestId('pattern-list') as unknown as Instance)
      .filter((x) => x.startsWith('#pattern-') && x !== '#pattern-list' && x !== '#pattern-note')
      .map((x) => x.slice('#pattern-'.length));
  // Every pattern of a scene (or all of them), in the order of CHUNK_SET. Spec 186: すべて on 型をえらぶ is every pattern
  // of the scene of #730 it was opened from, 仕事 unless another is given.
  const { PATH_SCENES } = require('./paths') as typeof import('./paths');
  const patternsIn = (sceneId?: string, pathScene = 'work') =>
    CHUNK_SET.chunks.filter((c) =>
      sceneId === undefined ? PATH_SCENES.find((p) => p.id === pathScene)!.chunkIds.includes(c.id) : SCENES.find((s) => s.id === sceneId)!.chunkIds.includes(c.id),
    );
  // Nothing is said yet, so practice takes the first five of them (selectPatterns, PATTERN_PRACTICE_SIZE).
  const patternsOf = (sceneId?: string, pathScene = 'work') => patternsIn(sceneId, pathScene).slice(0, 5);

  test('home has 練習する and 練習する場面, and no tile: no scene chips, no 場面からえらぶ (spec 143; spec 186)', async () => {
    const { spy } = await openHomeFull();
    expect(screen.getByTestId('practise-button')).toBeTruthy();
    expect(screen.getByTestId('home-scenes')).toBeTruthy();
    expect(screen.queryByTestId('home-tiles')).toBeNull();
    const order = treeOrder();
    for (const gone of ['#scene-row', '#home-scene-chips', '#scene-meeting', '#scene-all', '場面からえらぶ', '場面でしぼる', '場面で言う']) {
      expect([gone, order.includes(gone)]).toEqual([gone, false]);
    }
    // After 練習する場面 comes この7日間, the last part of home.
    const children = ((screen.getByTestId('dashboard') as unknown as Instance).children[0] as Instance).children.map((c) => (c as Instance).props?.testID);
    expect(children.slice(-2)).toEqual(['home-scenes', 'dash-week']);
    spy.mockRestore();
  });

  test('質問に答える: the button of 会話で使う is shown and read by that name, and opens the questions of the scenes as before (spec 143; spec 186)', async () => {
    const { spy } = await openHomeFull();
    await fireEvent.press(screen.getByTestId('home-scene-work'));
    await screen.findByTestId('scene-screen');
    const tile = screen.getByTestId('step-say');
    expect(tile.props.accessibilityLabel).toBe('質問に答える');
    expect(screen.getByRole('button', { name: '質問に答える' })).toBe(tile);
    expect(within(tile).getByText('質問に答える')).toBeTruthy();
    expect(screen.queryByRole('button', { name: '場面で言う' })).toBeNull();
    await fireEvent.press(tile);
    await screen.findByTestId('say-card');
    expect(screen.getByText('残り 10')).toBeTruthy();
    expect(screen.getByTestId('say-scene-label')).toBeTruthy();
    expect(screen.getByTestId('say-question')).toBeTruthy();
    spy.mockRestore();
  });

  test('型をえらぶ opens its screen: the title, すべて chosen, the five patterns practice takes next in its order, and 練習する starts them; back goes to the scene (spec 143; spec 186)', async () => {
    const { spy } = await openHomeFull();
    await fireEvent.press(screen.getByTestId('home-scene-work'));
    await screen.findByTestId('scene-screen');
    const tile = screen.getByTestId('step-pattern');
    expect(tile.props.accessibilityLabel).toBe('型をえらぶ');
    await fireEvent.press(tile);
    await screen.findByTestId('pattern-list');
    expect(screen.getByRole('header', { name: '型をえらぶ' })).toBeTruthy();
    expect(screen.queryByTestId('dashboard')).toBeNull();
    expect(screen.queryByTestId('tabbar')).toBeNull();
    // すべて first and chosen, then the scenes with their counts. Spec 186: the patterns of 仕事 and its parts.
    const chips = orderUnder(screen.getByTestId('home-scene-chips') as unknown as Instance).filter((x) => /^#scene-/.test(x));
    expect(chips).toEqual(['#scene-all', '#scene-meeting', '#scene-progress', '#scene-thoughts']);
    expect(textsIn('scene-all')).toEqual(['すべて', String(patternsIn().length)]);
    expect(screen.getByTestId('scene-all').props.accessibilityState).toEqual({ selected: true });
    expect(styleOf(screen.getByTestId('scene-all')).backgroundColor).toBe(palette.leafPale);
    for (const s of SCENES.filter((x) => ['meeting', 'progress', 'thoughts'].includes(x.id))) {
      expect(screen.getByTestId(`scene-${s.id}`).props.accessibilityState).toEqual({ selected: false });
      expect(styleOf(screen.getByTestId(`scene-${s.id}`)).backgroundColor).toBe(palette.card);
    }
    // The five patterns practice takes next, with their meanings, in its order; すべて counts every pattern on.
    // Spec 163 (#604): the note counts the sentences too, two a pattern.
    expect(screen.getByTestId('pattern-note')).toHaveTextContent('次の5つの型（10問）を練習します');
    expect(shownPatterns()).toEqual(patternsOf().map((c) => c.id));
    const first = patternsOf()[0];
    expect(textsIn(`pattern-${first.id}`)).toEqual([first.pattern, first.gloss]);
    expect(styleOf(within(screen.getByTestId(`pattern-${first.id}`)).getByText(first.pattern))).toMatchObject({ ...fonts.heavy, fontSize: 18, color: palette.pattern });
    expect(styleOf(within(screen.getByTestId(`pattern-${first.id}`)).getByText(first.gloss))).toMatchObject({ ...fonts.body, fontSize: 14, color: palette.textSoft });
    expectButton('練習する', 'primary');

    await fireEvent.press(screen.getByTestId('back-button'));
    await screen.findByTestId('scene-screen');
    expect(screen.queryByTestId('pattern-list')).toBeNull();

    await fireEvent.press(screen.getByTestId('step-pattern'));
    await screen.findByTestId('pattern-list');
    await fireEvent.press(screen.getByTestId('patterns-start'));
    expect(await screen.findByText(PATTERN_CARD_TEXT)).toBeTruthy();
    expect(within(screen.getByTestId('pattern-card')).getByText(first.pattern)).toBeTruthy();
    expect(screen.queryByTestId('pattern-list')).toBeNull();
    // Spec 163 (#604): やめる goes back to 型をえらぶ; its back goes to the scene, and the scene's back home.
    await fireEvent.press(screen.getByLabelText('やめる'));
    await screen.findByTestId('pattern-list');
    expect(screen.queryByTestId('dashboard')).toBeNull();
    await fireEvent.press(screen.getByTestId('back-button'));
    await screen.findByTestId('scene-screen');
    await fireEvent.press(screen.getByTestId('back-button'));
    await screen.findByTestId('dashboard');
    spy.mockRestore();
  });

  test('a scene on 型をえらぶ narrows the patterns to its own, and 練習する practises those only, as a scene chip of home did (spec 143)', async () => {
    jest.useFakeTimers();
    fakeTimers = true;
    const { spy } = await openHomeFull();
    // Spec 186: 型をえらぶ of 日常生活, whose parts are 雑談 and 旅行.
    await openPatterns('daily');
    await fireEvent.press(screen.getByTestId('scene-chat'));
    expect(screen.getByTestId('scene-chat').props.accessibilityState).toEqual({ selected: true });
    expect(screen.getByTestId('scene-all').props.accessibilityState).toEqual({ selected: false });
    expect(styleOf(screen.getByTestId('scene-chat')).backgroundColor).toBe(palette.sticker1);
    expect(styleOf(screen.getByTestId('scene-all')).backgroundColor).toBe(palette.card);
    const chat = patternsOf('chat');
    expect(chat.map((c) => c.id)).toEqual(['came-across', 'recently-ive-been', 'looking-forward-to', 'feel-like', 'how-was']);
    expect(shownPatterns()).toEqual(chat.map((c) => c.id));
    expect(screen.getByTestId('pattern-note')).toHaveTextContent('次の5つの型（10問）を練習します');
    // Another scene, then すべて again (the ten patterns of 日常生活, practice takes five).
    await fireEvent.press(screen.getByTestId('scene-travel'));
    expect(shownPatterns()).toEqual(patternsOf('travel').map((c) => c.id));
    expect(screen.getByTestId('pattern-note')).toHaveTextContent('次の5つの型（10問）を練習します');
    await fireEvent.press(screen.getByTestId('scene-all'));
    expect(patternsIn(undefined, 'daily')).toHaveLength(10);
    expect(shownPatterns()).toEqual(patternsOf(undefined, 'daily').map((c) => c.id));
    await fireEvent.press(screen.getByTestId('scene-chat'));

    await fireEvent.press(screen.getByTestId('patterns-start'));
    const seen: string[] = [];
    for (let i = 0; i < chat.length; i++) {
      await screen.findByText(PATTERN_CARD_TEXT);
      seen.push(...textsIn('pattern-card').filter((t) => t.includes('~')));
      await passCard();
      for (let phrase = 0; phrase < 2; phrase++) {
        await reveal();
        await fireEvent.press(screen.getByText('言えた'));
      }
    }
    expect(seen).toEqual(chat.map((c) => c.pattern));
    expect(await screen.findByText('練習したフレーズ')).toBeTruthy();
    spy.mockRestore();
  });

  test('on 型をえらぶ, the title, the heading, the chips and 練習する stop at MAX_FONT_SCALE; the patterns and their meanings do not (spec 143)', async () => {
    const { spy } = await openHomeFull();
    await openPatterns();
    expect(capOf(screen.getByRole('header', { name: '型をえらぶ' }))).toBe(CAP);
    expect(capOf(screen.getByText('場面でしぼる'))).toBe(CAP);
    for (const chip of screen.getAllByTestId(/^scene-(all|meeting|progress|thoughts|chat|travel)$/)) {
      for (const t of within(chip).getAllByText(/./)) expect([chip.props.testID, capOf(t)]).toEqual([chip.props.testID, CAP]);
    }
    expect(capOf(within(screen.getByTestId('patterns-start')).getByText('練習する'))).toBe(CAP);
    // Spec 144 (#602): the note stops too; the patterns and their meanings do not.
    const note = screen.getByTestId('pattern-note');
    for (const t of within(screen.getByTestId('pattern-list')).getAllByText(/./).filter((t) => t !== note)) {
      expect([t.props.children, capOf(t)]).toEqual([t.props.children, undefined]);
    }
    spy.mockRestore();
  });

  test('the system back on 型をえらぶ goes to the scene, and there home (spec 143; spec 186)', async () => {
    let handlers: (() => boolean | null | undefined)[] = [];
    const backSpy = jest.spyOn(BackHandler, 'addEventListener').mockImplementation(((_name: string, h: () => boolean) => {
      handlers.push(h);
      return { remove: () => (handlers = handlers.filter((x) => x !== h)) };
    }) as never);
    const { spy } = await openHomeFull();
    await openPatterns();
    let handled = false;
    await act(async () => {
      for (const h of [...handlers].reverse()) {
        if (h()) {
          handled = true;
          break;
        }
      }
    });
    expect(handled).toBe(true);
    expect(screen.queryByTestId('pattern-list')).toBeNull();
    expect(screen.getByTestId('scene-screen')).toBeTruthy();
    await act(async () => {
      [...handlers].reverse().some((h) => h());
    });
    expect(screen.getByTestId('dashboard')).toBeTruthy();
    backSpy.mockRestore();
    spy.mockRestore();
  });
});

// ---- Spec 144: 型をえらぶ and この7日間, read and drawn well at every size (#600, #601, #602) ----

// ---- Spec 163: 型をえらぶ chooses a pattern, counts its sentences, is gone back to after やめる and keeps its scene ----

describe('型をえらぶ: a pattern pressed, the count of the sentences, the way back and the scene kept (spec 163)', () => {
  const { SCENES } = jest.requireActual('./scenes') as typeof import('./scenes');
  // Nothing is said yet, so practice takes the first five patterns of a scene (selectPatterns, PATTERN_PRACTICE_SIZE).
  const firstFive = (sceneId: string) => CHUNK_SET.chunks.filter((c) => SCENES.find((s) => s.id === sceneId)!.chunkIds.includes(c.id)).slice(0, 5);
  const openWith = async (before?: (db: Awaited<ReturnType<typeof bothSetsDatabase>>['db']) => Promise<void>) => {
    stubAppState();
    const made = await bothSetsDatabase();
    if (before) await before(made.db);
    setNow(WEDNESDAY);
    await render(<App />);
    await screen.findByTestId('today-card');
    return made;
  };
  const chosenScene = () => {
    const on = screen.getAllByTestId(/^scene-(all|meeting|progress|thoughts|chat|travel)$/).filter((c) => c.props.accessibilityState?.selected);
    return on.map((c) => String(c.props.testID));
  };
  const storedScene = async (db: Awaited<ReturnType<typeof bothSetsDatabase>>['db']) =>
    ((await db.getAllAsync('SELECT value FROM settings WHERE key = ?', ['patternScene'])) as { value: string }[]).map((r) => r.value);
  // The pattern on the card in front, passed with fake timers, and its two sentences said.
  const sayPattern = async () => {
    await screen.findByText(PATTERN_CARD_TEXT);
    const shown = textsIn('pattern-card').find((t) => t.includes('~'));
    await passCard();
    for (let phrase = 0; phrase < 2; phrase++) {
      await reveal();
      await fireEvent.press(screen.getByText('言えた'));
    }
    return shown;
  };

  test('a pattern pressed on 型をえらぶ starts the practice from that pattern, and the others shown follow it in their order; the note counts the patterns and the sentences practice starts with (spec 163)', async () => {
    jest.useFakeTimers();
    fakeTimers = true;
    const { spy } = await openWith();
    await openPatterns('daily');
    await fireEvent.press(screen.getByTestId('scene-chat'));
    const chat = firstFive('chat');
    expect(screen.getByTestId('pattern-note')).toHaveTextContent(`次の${chat.length}つの型（${chat.length * 2}問）を練習します`);
    const third = chat[2];
    const row = screen.getByTestId(`pattern-${third.id}`);
    expect(row.props.accessibilityRole).toBe('button');
    expect(row.props.accessibilityLabel).toBe(`${third.pattern}、${third.gloss}。この型から練習する`);
    expect(screen.getByRole('button', { name: `${third.pattern}、${third.gloss}。この型から練習する` })).toBe(row);
    expect(within(row).getByTestId('icon-chevron', { includeHiddenElements: true })).toBeTruthy();
    await fireEvent.press(row);
    expect(await screen.findByText(PATTERN_CARD_TEXT)).toBeTruthy();
    // The practice is as long as the note said.
    expect(screen.getByText(`残り ${chat.length * 2}`)).toBeTruthy();
    const seen: (string | undefined)[] = [];
    for (let i = 0; i < chat.length; i++) seen.push(await sayPattern());
    expect(seen).toEqual([third, ...chat.filter((c) => c.id !== third.id)].map((c) => c.pattern));
    // ホームに戻る of the end screen goes home, not back to 型をえらぶ.
    expect(await screen.findByText('練習したフレーズ')).toBeTruthy();
    await fireEvent.press(screen.getByText('ホームに戻る'));
    await screen.findByTestId('today-card');
    expect(screen.queryByTestId('pattern-list')).toBeNull();
    spy.mockRestore();
  });

  test('やめる on a practice of 型をえらぶ, and the system back, go back to 型をえらぶ with the scene still chosen; やめる of 練習する still goes home (spec 163)', async () => {
    let handlers: (() => boolean | null | undefined)[] = [];
    const backSpy = jest.spyOn(BackHandler, 'addEventListener').mockImplementation(((_name: string, h: () => boolean) => {
      handlers.push(h);
      return { remove: () => (handlers = handlers.filter((x) => x !== h)) };
    }) as never);
    const systemBack = () =>
      act(async () => {
        for (const h of [...handlers].reverse()) if (h()) break;
      });
    const { spy } = await openWith();
    await openPatterns('daily');
    await fireEvent.press(screen.getByTestId('scene-travel'));
    await fireEvent.press(screen.getByTestId('patterns-start'));
    await screen.findByText(PATTERN_CARD_TEXT);
    await fireEvent.press(screen.getByLabelText('やめる'));
    await screen.findByTestId('pattern-list');
    expect(screen.getByRole('header', { name: '型をえらぶ' })).toBeTruthy();
    expect(chosenScene()).toEqual(['scene-travel']);
    expect(screen.queryByTestId('dashboard')).toBeNull();
    // A pattern pressed, then the system back: 型をえらぶ again.
    await fireEvent.press(screen.getByTestId(`pattern-${firstFive('travel')[1].id}`));
    await screen.findByText(PATTERN_CARD_TEXT);
    await systemBack();
    await screen.findByTestId('pattern-list');
    expect(chosenScene()).toEqual(['scene-travel']);
    // The back of 型をえらぶ goes to the scene (spec 186), and its back home; 練習する of home is not a practice of
    // 型をえらぶ, so its やめる goes home.
    await fireEvent.press(screen.getByTestId('back-button'));
    await screen.findByTestId('scene-screen');
    await fireEvent.press(screen.getByTestId('back-button'));
    await screen.findByTestId('today-card');
    await fireEvent.press(screen.getByTestId('practise-button'));
    await screen.findByTestId('sentence-count');
    await fireEvent.press(screen.getByLabelText('やめる'));
    await screen.findByTestId('today-card');
    expect(screen.queryByTestId('pattern-list')).toBeNull();
    backSpy.mockRestore();
    spy.mockRestore();
  });

  test('the scene last chosen is chosen again when 型をえらぶ opens, from home and after the app starts again; すべて is kept too, and a kept id that is no scene shows すべて (spec 163)', async () => {
    const { db, spy } = await openWith();
    // Spec 186: 型をえらぶ of 日常生活, whose parts are 雑談 and 旅行.
    await openPatterns('daily');
    expect(chosenScene()).toEqual(['scene-all']);
    expect(await storedScene(db)).toEqual([]);
    await fireEvent.press(screen.getByTestId('scene-chat'));
    expect(await storedScene(db)).toEqual(['chat']);
    await goHome();
    await screen.findByTestId('today-card');
    await openPatterns('daily');
    expect(chosenScene()).toEqual(['scene-chat']);
    expect(screen.getByTestId('pattern-note')).toHaveTextContent('次の5つの型（10問）を練習します');
    // The app starts again on the same database.
    await screen.unmount();
    jest.spyOn(jest.requireMock('./storage/openDatabase'), 'openDatabase').mockImplementationOnce(async () => db);
    await render(<App />);
    await screen.findByTestId('today-card');
    await openPatterns('daily');
    await screen.findByTestId('scene-chat');
    expect(chosenScene()).toEqual(['scene-chat']);
    // すべて is kept as well.
    await fireEvent.press(screen.getByTestId('scene-all'));
    expect(await storedScene(db)).toEqual(['']);
    await screen.unmount();
    // A kept id that is not a scene (or a scene with no pattern on) shows すべて.
    await db.runAsync('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', ['patternScene', 'nowhere']);
    jest.spyOn(jest.requireMock('./storage/openDatabase'), 'openDatabase').mockImplementationOnce(async () => db);
    await render(<App />);
    await screen.findByTestId('today-card');
    await openPatterns();
    expect(chosenScene()).toEqual(['scene-all']);
    // It is kept as it was until another chip is pressed.
    expect(await storedScene(db)).toEqual(['nowhere']);
    spy.mockRestore();
  });
});

describe('質問に答える names a scene as 型をえらぶ does, and says what to do (spec 164)', () => {
  test('each question of 質問に答える is under the name of its scene as a chip of 型をえらぶ shows it, in a ring of the colour that chip takes when chosen, with 英語で答えよう above the question and no English name of a scene (spec 164)', async () => {
    const { SCENES } = jest.requireActual('./scenes') as typeof import('./scenes');
    const { SCENE_QUESTIONS } = require('./sceneQuestions') as typeof import('./sceneQuestions');
    const english = ['At a meeting', 'Giving an update', 'Sharing your thoughts', 'Small talk', 'Traveling'];
    stubAppState();
    const { spy } = await bothSetsDatabase();
    setNow(WEDNESDAY);
    await render(<App />);
    await screen.findByTestId('today-card');
    // The name and the colour of each scene as 型をえらぶ shows them (a chip takes its colour when chosen). Spec 186: the
    // chips of 仕事, then those of 日常生活.
    const chips = new Map<string, unknown>();
    for (const pathScene of ['work', 'daily']) {
      await openPatterns(pathScene);
      for (const scene of SCENES.filter((s) => screen.queryByTestId(`scene-${s.id}`) !== null)) {
        const chip = screen.getByTestId(`scene-${scene.id}`);
        expect(within(chip).getByText(scene.name)).toBeTruthy();
        await fireEvent.press(chip);
        chips.set(scene.name, styleOf(screen.getByTestId(`scene-${scene.id}`)).backgroundColor);
      }
      await goHome();
    }
    expect(chips.size).toBe(SCENES.length);
    await openStep('step-say');
    expect(await screen.findByText('残り 10')).toBeTruthy();
    const seen = new Set<string>();
    for (let i = 0; i < 10; i++) {
      const name = String(screen.getByTestId('say-scene-label').props.children);
      expect(chips.has(name)).toBe(true);
      // The name is that of the question's own scene, not only of some chip (#692).
      const own = SCENE_QUESTIONS.find((q) => q.question === screen.getByTestId('say-question').props.children)!;
      expect(name).toBe(SCENES.find((s) => s.id === own.sceneId)!.name);
      expect(styleOf(screen.getByTestId('say-scene-mark')).borderColor).toBe(chips.get(name));
      expect(screen.getByTestId('say-heading').props.children).toBe('英語で答えよう');
      const order = treeOrder();
      expect(order.indexOf(name)).toBeLessThan(order.indexOf('英語で答えよう'));
      expect(order.indexOf('英語で答えよう')).toBeLessThan(order.indexOf(String(screen.getByTestId('say-question').props.children)));
      for (const e of english) expect(screen.queryByText(e)).toBeNull();
      seen.add(name);
      await fireEvent.press(screen.getByRole('button', { name: '言えた' }));
    }
    expect(seen.size).toBeGreaterThan(1);
    expect(screen.getByTestId('say-score')).toBeTruthy();
    spy.mockRestore();
  });
});

describe('型をえらぶ and この7日間 at large text, read well and cut at the screen edge (spec 144)', () => {
  // MAX_FONT_SCALE of src/textStyles.ts, written out so that a missing cap is not read as undefined = undefined.
  const CAP = 1.4;
  const { SCENES, SCENE_COLOURS } = jest.requireActual('./scenes') as typeof import('./scenes');
  const CHIP_IDS = /^scene-(all|meeting|progress|thoughts|chat|travel)$/;
  const openHomeFull = async () => {
    stubAppState();
    const made = await bothSetsDatabase();
    setNow(WEDNESDAY);
    await render(<App />);
    await screen.findByTestId('today-card');
    return made;
  };
  // Spec 186: 型をえらぶ of a scene of #730, 仕事 unless another is given.
  const openPick = (pathScene = 'work') => openPatterns(pathScene);
  // WCAG contrast of two colours #rrggbb.
  const luminance = (hex: string) => {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const contrast = (a: string, b: string) => {
    const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
  };
  const countOf = (id: string) => within(screen.getByTestId(`scene-${id}`)).getAllByText(/./)[1];

  test('on 型をえらぶ, the count of the chosen chip is in the text colour, at least 4.5:1 on its fill; the others stay soft (spec 144)', async () => {
    const { spy } = await openHomeFull();
    await openPick();
    // すべて is chosen when the screen opens: its count was textSoft, 3.43:1 on the accent (#600). Its fill is the pale green since spec 148.
    expect(styleOf(countOf('all')).color).toBe(palette.text);
    expect(contrast(palette.text, palette.leafPale)).toBeGreaterThanOrEqual(4.5);
    // #607: a chosen scene chip is filled with the colour of its scene, so the text colour must be readable on each.
    for (const s of SCENES) expect([s.id, contrast(palette.text, SCENE_COLOURS[s.id]) >= 4.5]).toEqual([s.id, true]);
    for (const s of SCENES.filter((x) => screen.queryByTestId(`scene-${x.id}`) !== null)) expect([s.id, styleOf(countOf(s.id)).color]).toEqual([s.id, palette.textSoft]);
    // A scene chosen: its count turns to the text colour, and that of すべて back to soft.
    await fireEvent.press(screen.getByTestId('scene-progress'));
    expect(styleOf(countOf('progress')).color).toBe(palette.text);
    expect(styleOf(countOf('all')).color).toBe(palette.textSoft);
    expect(styleOf(within(screen.getByTestId('scene-progress')).getAllByText(/./)[1])).toMatchObject({ ...fonts.body, fontSize: 13 });
    spy.mockRestore();
  });

  test('on 型をえらぶ, every chip is read 「<scene>、<n>個の型」, also a scene whose name ends in a verb, and keeps its selected state (spec 144)', async () => {
    const { spy } = await openHomeFull();
    await openPick();
    // Spec 186: すべて of 仕事 is its 27 patterns.
    expect(screen.getByTestId('scene-all').props.accessibilityLabel).toBe('すべて、27個の型');
    expect(screen.getByTestId('scene-progress').props.accessibilityLabel).toBe('進み具合を伝える、11個の型');
    expect(screen.getByTestId('scene-meeting').props.accessibilityLabel).toBe('会議で、10個の型');
    for (const chip of screen.getAllByTestId(CHIP_IDS)) {
      const [name, count] = within(chip).getAllByText(/./).map((t) => String(t.props.children));
      expect(chip.props.accessibilityLabel).toBe(`${name}、${count}個の型`);
      expect(chip.props.accessibilityLabel).not.toMatch(/の型 /);
      expect(screen.getByRole('button', { name: `${name}、${count}個の型` })).toBe(chip);
    }
    expect(screen.getByTestId('scene-all').props.accessibilityState).toEqual({ selected: true });
    await fireEvent.press(screen.getByTestId('scene-thoughts'));
    expect(screen.getByRole('button', { name: /^考えを伝える、\d+個の型$/, selected: true })).toBe(screen.getByTestId('scene-thoughts'));
    expect(screen.getByTestId('scene-all').props.accessibilityState).toEqual({ selected: false });
    spy.mockRestore();
  });

  test('on 型をえらぶ, the note 次のNつの型を練習します stops at MAX_FONT_SCALE, as the title does (spec 144)', async () => {
    const { spy } = await openHomeFull();
    await openPick();
    expect(screen.getByTestId('pattern-note').props.maxFontSizeMultiplier).toBe(CAP);
    expect(screen.getByRole('header', { name: '型をえらぶ' }).props.maxFontSizeMultiplier).toBe(CAP);
    await goHome();
    await openPick('daily');
    await fireEvent.press(screen.getByTestId('scene-chat'));
    expect(screen.getByTestId('pattern-note')).toHaveTextContent('次の5つの型（10問）を練習します');
    expect(screen.getByTestId('pattern-note').props.maxFontSizeMultiplier).toBe(CAP);
    spy.mockRestore();
  });

  test('on 型をえらぶ, the row of the chips runs to the screen edges: its margin takes back the side padding of the screen, and its content is padded by as much (spec 144)', async () => {
    const { spy } = await openHomeFull();
    await openPick();
    const row = screen.getByTestId('home-scene-chips');
    // The side padding of the screen: the nearest view above the row that has one.
    let up = row.parent;
    while (up && styleOf(up).paddingHorizontal === undefined) up = up.parent;
    expect(up).toBeTruthy();
    const side = Number(styleOf(up!).paddingHorizontal);
    expect(side).toBe(24);
    expect(styleOf(row).marginHorizontal).toBe(-side);
    const inner = (row.props.contentContainerStyle ?? {}) as { paddingHorizontal?: number; paddingVertical?: number; gap?: number };
    expect(inner.paddingHorizontal).toBe(side);
    // Spec 134 is kept: the slop above and below, and the gap between the chips.
    expect(styleOf(row).marginVertical).toBe(-Number(inner.paddingVertical));
    expect(inner.gap).toBe(8);
    // The heading and the list keep the side padding of the screen.
    expect(styleOf(screen.getByTestId('pattern-list')).marginHorizontal).toBeUndefined();
    spy.mockRestore();
  });

  test('on home, 口に出したフレーズ of この7日間 is two words in a row that wraps, so フレーズ moves down whole; it reads and is capped as before (spec 144)', async () => {
    const { spy } = await openHomeFull();
    const label = screen.getByTestId('week-phrases-label');
    expect(styleOf(label)).toMatchObject({ flexDirection: 'row', flexWrap: 'wrap' });
    const words = within(label).getAllByText(/./);
    expect(words.map((w) => w.props.children)).toEqual(['口に出した', 'フレーズ']);
    for (const w of words) {
      expect(styleOf(w)).toMatchObject({ ...fonts.body, fontSize: 13, lineHeight: 17, color: palette.textSoft });
      expect(w.props.maxFontSizeMultiplier).toBe(CAP);
    }
    expect(label).toHaveTextContent('口に出したフレーズ');
    // The figure is still one element, read as before; 勉強時間 keeps one text.
    const phrases = screen.getByTestId('week-phrases');
    expect(phrases.props.accessible).toBe(true);
    expect(phrases.props.accessibilityLabel).toMatch(/^この7日間、口に出したフレーズ \d+フレーズ$/);
    expect(label.parent).toBe(phrases);
    expect(within(screen.getByTestId('week-time')).getByText('勉強時間')).toBeTruthy();
    spy.mockRestore();
  });
});

// ---- Spec 146 (#608): one hero on home ----

describe('the hero of home: today\'s pattern with 練習する, 「10問・約3分」 before, 「できた！」 after; the tiles step back (spec 146)', () => {
  // MAX_FONT_SCALE of src/textStyles.ts, written out so that a missing cap is not read as undefined = undefined.
  const CAP = 1.4;
  const { CHUNK_EXAMPLES } = require('./phraseSets/chunkExamples') as typeof import('./phraseSets/chunkExamples');
  // Every phrase on is tried this morning, so today's amount (R-33) is done.
  const allTriedToday = (db: Awaited<ReturnType<typeof bothSetsDatabase>>['db']) =>
    db.runAsync("INSERT INTO attempts (id, phraseId, result, at) SELECT 'done-' || id, id, 'ok', ? FROM phrases", [localIso(7, 1, 9)]);
  const openHome = async (before?: (db: Awaited<ReturnType<typeof bothSetsDatabase>>['db']) => Promise<unknown>) => {
    stubAppState();
    const made = await bothSetsDatabase();
    if (before) await before(made.db);
    setNow(WEDNESDAY);
    await render(<App />);
    await screen.findByTestId('dashboard');
    return made;
  };

  test('before today\'s amount is done, the hero shows 「10問・約3分」 and 「10問で終わります」 right over 練習する, read as one element; no 「できた！」 (spec 146)', async () => {
    const { spy } = await openHome();
    const card = within(todayCard());
    // Spec 179: the size of the press is the title, 今日の10問, and how long it takes is under it; 「10問で終わります」 went.
    const size = card.getByTestId('today-title');
    const minutes = card.getByTestId('today-minutes');
    expect([size.props.children, minutes.props.children]).toEqual(['今日の10問', '約3分で練習できます']);
    expect(PRACTICE_SIZE).toBe(10);
    expect(screen.queryByText(/問で終わります/)).toBeNull();
    expect(styleOf(size)).toMatchObject({ ...fonts.heavy, fontSize: 26, color: palette.text });
    expect(styleOf(minutes)).toMatchObject({ ...fonts.body, fontSize: 14, color: palette.textSoft });
    // At the top of the card, above the example; 練習を始める is the last thing of the card and the one primary button.
    const order = treeOrder();
    expect(order.indexOf('#today-minutes')).toBeLessThan(order.indexOf('#today-example'));
    expect(order.indexOf('#today-example')).toBeLessThan(order.indexOf('#practise-button'));
    expect(card.getByTestId('practise-button')).toBeTruthy();
    expectButton('練習を始める', 'primary');
    expect(card.queryByTestId('today-done')).toBeNull();
    expect(screen.queryByText('できた！')).toBeNull();
    expectEveryTextThemed();
    spy.mockRestore();
  });

  test('once today\'s amount is done, the same card has a mark at its top right in place of 「できた！」 (spec 167), keeps today\'s first words, meaning and example with 聞く, and drops 「10問・約3分」 (spec 146)', async () => {
    const { spy } = await openHome(allTriedToday);
    const card = within(todayCard());
    // Spec 167 (#698): 「できた！」 read as the meaning of the pattern under it; a mark beside the title and the date says it.
    expect(card.queryByTestId('today-done')).toBeNull();
    expect(screen.queryByText('できた！')).toBeNull();
    const done = card.getByTestId('today-done-icon');
    // Spec 169 (#709): the mark is drawn (the leaf of the icon), no longer the 🎉 emoji, in the 34 points of its line.
    expect(styleOf(done)).toMatchObject({ width: 34, height: 34 });
    const drawn = within(done).getByTestId('praise-mark', { includeHiddenElements: true });
    expect([drawn.props.width, drawn.props.height]).toEqual([34, 34]);
    // Spec 179: at the top of the column at the right of the title, over 今週は N日: the top right of the card.
    expect(done.parent).toBe(card.getByTestId('today-side'));
    expect(card.getByTestId('today-side').parent).toBe(card.getByTestId('today-title').parent!.parent);
    expect(styleOf(card.getByTestId('today-side').parent!)).toMatchObject({ flexDirection: 'row' });
    const order = treeOrder();
    expect(order.indexOf('#today-title')).toBeLessThan(order.indexOf('#today-done-icon'));
    expect(order.indexOf('#today-done-icon')).toBeLessThan(order.indexOf('#today-week'));
    expect(order.indexOf('#today-done-icon')).toBeLessThan(order.indexOf('#today-first'));
    expect(textsIn('today-card').slice(0, 2)).toEqual(["TODAY'S PRACTICE", '今日の10問']);
    // Today's pattern stays, and its example is heard again with 聞く.
    expect(todayFirst()).toBe("I'll walk you through...");
    expect(card.getByTestId('today-gloss').props.children).toBe(walkYouThrough().gloss);
    const speak = jest.spyOn(speech, 'speak').mockImplementation(() => {});
    await fireEvent.press(card.getByRole('button', { name: '例文を聞く' }));
    expect(speak).toHaveBeenCalledTimes(1);
    expect(speak).toHaveBeenLastCalledWith(CHUNK_EXAMPLES['walk-you-through'].target, 'en');
    expect(screen.queryByText(PATTERN_CARD_TEXT)).toBeNull();
    speak.mockRestore();
    expect(card.queryByTestId('today-minutes')).toBeNull();
    expect(screen.queryByText(/約3分/)).toBeNull();
    expectEveryTextThemed();
    spy.mockRestore();
  });

  test('once done, the way to more practice on the card is the quiet outline 「もう少し練習する」, and it climbs today\'s pattern as 練習する does (spec 146)', async () => {
    const { spy } = await openHome(allTriedToday);
    const button = within(todayCard()).getByRole('button', { name: 'もう少し練習する' });
    expect(button.props.testID).toBe('practise-button');
    expectButton('もう少し練習する', 'outline');
    expect(within(button).getByTestId('icon-chevron', { includeHiddenElements: true })).toBeTruthy();
    expect(screen.queryByRole('button', { name: '練習を始める' })).toBeNull();
    // Nothing on home is primary any more.
    expect(screen.queryAllByRole('button').filter((b) => styleOf(b).backgroundColor === palette.accent)).toHaveLength(0);
    await fireEvent.press(button);
    expect(await screen.findByText(PATTERN_CARD_TEXT)).toBeTruthy();
    expect(within(screen.getByTestId('pattern-card')).getByText(walkYouThrough().pattern)).toBeTruthy();
    spy.mockRestore();
  });

  test('with no card (the chunk set off), 練習する at the bottom stays primary, also when the amount is done, and nothing says 「10問・約3分」 or 「できた！」 (spec 146)', async () => {
    const off = (db: Awaited<ReturnType<typeof bothSetsDatabase>>['db']) => db.runAsync('INSERT INTO set_off (setId) VALUES (?)', ['chunks-1']);
    const { spy } = await openHome(off);
    expect(screen.queryByTestId('today-card')).toBeNull();
    expectButton('練習を始める', 'primary');
    expect(screen.queryByTestId('today-minutes')).toBeNull();
    await screen.unmount();
    spy.mockRestore();

    const again = await openHome(async (db) => {
      await off(db);
      await allTriedToday(db);
    });
    expect(screen.queryByTestId('today-card')).toBeNull();
    expectButton('もう少し練習する', 'primary');
    expect(screen.queryByText('できた！')).toBeNull();
    expect(screen.queryByText(/約3分/)).toBeNull();
    again.spy.mockRestore();
  });

  test('「10問・約3分」, 「10問で終わります」 and the mark that took the place of 「できた！」 (spec 167) stop at MAX_FONT_SCALE, as the title of the card does (spec 146)', async () => {
    const { spy } = await openHome();
    expect(screen.getByTestId('today-minutes').props.maxFontSizeMultiplier).toBe(CAP);
    expect(within(todayCard()).getByText('今日の10問').props.maxFontSizeMultiplier).toBe(CAP);
    await screen.unmount();
    spy.mockRestore();

    const again = await openHome(allTriedToday);
    // Spec 169 (#709): the mark is a drawing of a fixed size, so it never grows: with jest's font scale of 2, past the cap,
    // it is still 34 points, under the 34 x CAP the 🎉 stopped at.
    expect(styleOf(screen.getByTestId('today-done-icon'))).toMatchObject({ width: 34, height: 34 });
    again.spy.mockRestore();
  });
});

// ---- Spec 148 (#608): the colours ----

describe('the colours of #608 on home: 練習する in deep green with a white label, and a small gold mark once today\'s amount is done (spec 148)', () => {
  // Every phrase on is tried this morning, so today's amount (R-33) is done (as in spec 146).
  const allTriedToday = (db: Awaited<ReturnType<typeof bothSetsDatabase>>['db']) =>
    db.runAsync("INSERT INTO attempts (id, phraseId, result, at) SELECT 'done-' || id, id, 'ok', ? FROM phrases", [localIso(7, 1, 9)]);
  const openHome = async (before?: (db: Awaited<ReturnType<typeof bothSetsDatabase>>['db']) => Promise<unknown>) => {
    stubAppState();
    const made = await bothSetsDatabase();
    if (before) await before(made.db);
    setNow(WEDNESDAY);
    await render(<App />);
    await screen.findByTestId('dashboard');
    return made;
  };

  test('練習する is the deep green with a white label and keeps its 2-point border, now in the deep green of its face (spec 192); once today\'s amount is done, the small gold mark went with 「できた！」 (spec 167) and the card has the mark only (spec 148)', async () => {
    const first = await openHome();
    const button = screen.getByRole('button', { name: '練習を始める' });
    expect(styleOf(button)).toMatchObject({ backgroundColor: palette.accent, borderWidth: 2, borderColor: palette.accent });
    expect(styleOf(within(button).getByText('練習を始める')).color).toBe(palette.onAccent);
    expect(screen.queryByTestId('today-done-mark')).toBeNull();
    await screen.unmount();
    first.spy.mockRestore();

    const again = await openHome(allTriedToday);
    // Spec 167 (#698): the mark sat under 「できた！」 and went with it; no view of the card is filled gold. (The sparkles of
    // the drawn mark of spec 169 are gold, drawn in the mark: checked in src/PraiseMark.test.tsx.)
    expect(screen.queryByTestId('today-done-mark')).toBeNull();
    expect(propsUnder('today-card').filter((q) => styleOf({ props: q }).backgroundColor === palette.gold)).toHaveLength(0);
    expect(within(todayCard()).getByTestId('today-done-icon')).toBeTruthy();
    expect(textsIn('today-card').slice(0, 2)).toEqual(["TODAY'S PRACTICE", '今日の10問']);
    expectEveryTextThemed();
    again.spy.mockRestore();
  });
});

// ---- Spec 167 (#698): home quiet, the end of a practice loud ----

describe('the end of today\'s amount: the praise on the end screen, a still mark on home (spec 167)', () => {
  test('a 練習する that finishes today\'s amount ends with the mark and its fireworks, and ホームに戻る works while they play; home then has no 「できた！」, a still mark at the top right of the card read as 今日の分は終わり, and もう少し練習する (spec 167)', async () => {
    const hidden = { includeHiddenElements: true };
    stubAppState();
    const { spy } = await bothSetsDatabase();
    setNow(WEDNESDAY);
    await render(<App />);
    await screen.findByTestId('today-card');
    expect(screen.queryByTestId('today-done-icon')).toBeNull();
    await fireEvent.press(screen.getByText('練習を始める'));
    await screen.findByText(PATTERN_CARD_TEXT);
    await passCard();
    for (let i = 0; i < PRACTICE_SIZE; i++) {
      await reveal();
      await passSwaps();
      await fireEvent.press(screen.getByText('言えた'));
      if (i < PRACTICE_SIZE - 1) expect(await screen.findByText('答えを見る')).toBeTruthy();
    }
    expect(await screen.findByText(`${PRACTICE_SIZE}フレーズ、口に出した！`)).toBeTruthy();
    await act(async () => {});
    // A new install: the first completion, a milestone, so the largest praise (spec 149's line is under it as before).
    expect(screen.getByTestId('end-milestone-line').props.children).toBe('はじめて、今日の分が終わった');
    const icon = screen.getByTestId('end-celebration-icon', hidden);
    // Spec 169 (#709): drawn, no longer the 🎉 emoji; spec 171 (#717): the leaf character, 148 points at a milestone.
    expect(within(icon).getByTestId('praise-buddy', hidden)).toBeTruthy();
    expect(styleOf(icon).width).toBe(148);
    expect(screen.getByTestId('end-celebration', hidden).props.pointerEvents).toBe('none');
    await act(async () => {
      jest.advanceTimersByTime(100);
    });
    // A milestone: two bursts of 16 dots.
    expect(screen.queryAllByTestId('end-celebration-spark', hidden)).toHaveLength(32);
    // While the fireworks play.
    await fireEvent.press(screen.getByText('ホームに戻る'));
    const card = within(await screen.findByTestId('today-card'));
    expect(screen.queryByTestId('end-celebration', hidden)).toBeNull();
    expect(screen.queryByText('できた！')).toBeNull();
    const done = card.getByTestId('today-done-icon');
    expect(within(done).getByTestId('praise-mark', hidden)).toBeTruthy();
    expect(done.props.accessible).toBe(true);
    expect(done.props.accessibilityRole).toBe('image');
    expect(done.props.accessibilityLabel).toBe('今日の分は終わり');
    expect(card.getByRole('image', { name: '今日の分は終わり' })).toBe(done);
    // Home is quiet: the mark does not move.
    expect(styleOf(done).transform).toBeUndefined();
    expect(styleOf(done).opacity).toBeUndefined();
    expect(card.getByRole('button', { name: 'もう少し練習する' })).toBeTruthy();
    expectButton('もう少し練習する', 'outline');
    spy.mockRestore();
  });
});

describe('first-run onboarding: one practised question with two lines, one bubble, and a line at the first tap of a tile (spec 153)', () => {
  type Db = Awaited<ReturnType<typeof bothSetsDatabase>>['db'];
  const rowsOf = async (db: Db) =>
    ((await db.getAllAsync("SELECT key, value FROM settings WHERE key = 'onboarding' OR key LIKE 'hintSeen.%' ORDER BY key", [])) as { key: string; value: string }[]).map(
      (r) => `${r.key}=${r.value}`,
    );
  // The decision is read with the other settings at the start; a few turns of the promises let it land.
  const settleStart = async () => {
    for (let i = 0; i < 5; i++) await act(async () => {});
  };
  // One database for every start of the App in a test, with the chunk set and the default set, and the clock on WEDNESDAY.
  async function install(before?: (db: Db) => Promise<unknown>) {
    stubAppState();
    mockOnboarding = true;
    const { db, spy } = await bothSetsDatabase();
    spy.mockImplementation(async () => db);
    if (before) await before(db);
    setNow(WEDNESDAY);
    return { db, spy };
  }
  async function start() {
    await render(<App />);
    await screen.findByTestId('dashboard');
    await settleStart();
  }
  const LINES = ['日本語を見て、英語を声に出そう', '間違えても大丈夫'];
  const BUBBLE = '噛んでも小さな声でも、言えたら「言えた」でOK';

  test('a new install starts from the hero as before (10問・約3分), gets the two lines over its first sentence and the bubble over its first marks, and neither again, after a restart included (spec 153)', async () => {
    const { db, spy } = await install();
    await start();
    // No screen of its own: home is home, with the hero's own words.
    expect([screen.getByTestId('today-title').props.children, screen.getByTestId('today-minutes').props.children]).toEqual([`今日の${PRACTICE_SIZE}問`, '約3分で練習できます']);
    expect(screen.queryByTestId('first-lines')).toBeNull();
    expect(await rowsOf(db)).toEqual(['onboarding=1']);

    await fireEvent.press(screen.getByTestId('practise-button'));
    // The first question is the first of ordinary practice: its pattern card, then its first sentence.
    expect(screen.getByText(PATTERN_CARD_TEXT)).toBeTruthy();
    expect(screen.queryByTestId('first-lines')).toBeNull();
    await passCard();
    expect(screen.getAllByTestId('first-lines-line').map((l) => l.props.children)).toEqual(LINES);
    await settleStart();
    expect(await rowsOf(db)).toEqual(['hintSeen.practice-lines=1', 'onboarding=1']);
    // The answer waits while the lines show (spec 162); 答えを見る shows it.
    await fireEvent.press(screen.getByText('答えを見る'));
    expect(within(screen.getByTestId('said-bubble')).getByText(BUBBLE)).toBeTruthy();
    await fireEvent.press(screen.getByText('言えた'));
    await settleStart();
    expect(screen.queryByTestId('said-bubble')).toBeNull();
    expect(screen.queryByTestId('first-lines')).toBeNull();
    expect(await rowsOf(db)).toEqual(['hintSeen.practice-lines=1', 'hintSeen.said-bubble=1', 'onboarding=1']);
    await reveal();
    expect(screen.getByText('言えた')).toBeTruthy();
    expect(screen.queryByTestId('said-bubble')).toBeNull();
    await fireEvent.press(screen.getByLabelText('やめる'));
    await screen.findByTestId('dashboard');

    // The next practice, and a new start of the App: neither comes back.
    await fireEvent.press(screen.getByTestId('practise-button'));
    await passCard();
    expect(screen.queryByTestId('first-lines')).toBeNull();
    await reveal();
    expect(screen.queryByTestId('said-bubble')).toBeNull();
    await fireEvent.press(screen.getByLabelText('やめる'));
    await screen.findByTestId('dashboard');
    await screen.unmount();
    await start();
    await fireEvent.press(screen.getByTestId('practise-button'));
    await passCard();
    expect(screen.queryByTestId('first-lines')).toBeNull();
    await reveal();
    expect(screen.queryByTestId('said-bubble')).toBeNull();
    expect(await rowsOf(db)).toEqual(['hintSeen.practice-lines=1', 'hintSeen.said-bubble=1', 'onboarding=1']);
    spy.mockRestore();
  });

  test('the first press on each step that a tile became opens its screen with the line of that tile over it, once; 閉じる takes the line away, and the second press shows none, after the first practice too (spec 153; spec 186)', async () => {
    const { db, spy } = await install();
    await start();
    expect(await rowsOf(db)).toEqual(['onboarding=1']);
    // Decided once: a try saved since (the first practice) does not turn the notes off at the next start.
    await addAttemptRow(db, (await phraseOfSet(db, 'chunks-1')).id, 'ok', localIso(7, 1, 9));
    await screen.unmount();
    await start();
    // Spec 186: the steps of the scene screen; the lines keep the names of the tiles they were shown on.
    const tiles = [
      { id: 'step-pattern', name: 'tile-patterns', line: '場面で型をしぼって、その型を練習します', screen: 'pattern-list' },
      { id: 'step-say', name: 'tile-say', line: '場面の質問に、自分の言葉で答えます', screen: 'say-scene-label' },
      { id: 'step-continue', name: 'tile-continue', line: '文の出だしに続けて、自分の言葉で言います', screen: 'continue-opening' },
      { id: 'step-challenge', name: 'tile-challenge', line: '日本語を見て、3秒で出だしを言います', screen: null },
    ];
    const close = async (id: string) => {
      if (id === 'step-pattern') await goHome();
      else await fireEvent.press(screen.getByRole('button', { name: 'やめる' }));
      await screen.findByTestId('dashboard');
    };
    const seen: string[] = [];
    for (const [i, t] of tiles.entries()) {
      await openStep(t.id);
      if (t.screen) expect(await screen.findByTestId(t.screen)).toBeTruthy();
      else expect(await screen.findByText('3秒で、出だしを言ってみよう')).toBeTruthy();
      expect(screen.getByTestId('tile-hint-line').props.children).toBe(t.line);
      expect(screen.getAllByTestId('tile-hint-line')).toHaveLength(1);
      expect(styleOf(screen.getByTestId('tile-hint-box')).backgroundColor).toBe(palette.flat);
      // At the top of the screen: under the back row on 型をえらぶ, above the row of やめる on the other three.
      const order = treeOrder();
      if (t.id === 'step-pattern') expect(order.indexOf('#tile-hint')).toBeGreaterThan(order.indexOf('#back-button'));
      else expect(order.indexOf('#tile-hint')).toBeLessThan(order.indexOf('やめる'));
      if (t.screen) expect(order.indexOf('#tile-hint')).toBeLessThan(order.indexOf(`#${t.screen}`));
      seen.push(`hintSeen.${t.name}=1`);
      await settleStart();
      expect(await rowsOf(db)).toEqual(expect.arrayContaining([...seen, 'onboarding=1']));
      // 閉じる is a button by its role and name inside the line (spec 155). Every other line closes with it; the screen stays.
      const closeButton = within(screen.getByTestId('tile-hint')).getByRole('button', { name: '説明を閉じる' });
      if (i % 2 === 0) {
        await fireEvent.press(closeButton);
        expect(screen.queryByTestId('tile-hint')).toBeNull();
        if (t.screen) expect(screen.getByTestId(t.screen)).toBeTruthy();
      }
      await close(t.id);
      await openStep(t.id);
      if (t.screen) await screen.findByTestId(t.screen);
      else await screen.findByText('3秒で、出だしを言ってみよう');
      expect(screen.queryByTestId('tile-hint')).toBeNull();
      await close(t.id);
    }
    expect(await rowsOf(db)).toHaveLength(5);
    spy.mockRestore();
  });

  test('an install with tries saved before the notes came (an update) is decided once to get none: no lines, no bubble, no line on a tile (spec 153)', async () => {
    const { db, spy } = await install(async (d) => addAttemptRow(d, (await phraseOfSet(d, 'chunks-1')).id, 'ok', localIso(6, 30, 9)));
    await start();
    expect(await rowsOf(db)).toEqual(['onboarding=0']);
    await fireEvent.press(screen.getByTestId('practise-button'));
    await passCard();
    expect(screen.queryByTestId('first-lines')).toBeNull();
    await reveal();
    expect(screen.queryByTestId('said-bubble')).toBeNull();
    await fireEvent.press(screen.getByLabelText('やめる'));
    await screen.findByTestId('dashboard');
    await openStep('step-challenge');
    await screen.findByText('3秒で、出だしを言ってみよう');
    expect(screen.queryByTestId('tile-hint')).toBeNull();
    // Kept as decided, even with every try gone.
    await screen.unmount();
    await db.runAsync('DELETE FROM attempts', []);
    await start();
    await fireEvent.press(screen.getByTestId('practise-button'));
    await passCard();
    expect(screen.queryByTestId('first-lines')).toBeNull();
    expect(await rowsOf(db)).toEqual(['onboarding=0']);
    spy.mockRestore();
  });
});

// ---- Spec 162 (#667): the timer waits while a first-run note shows ----

describe('a new install: the answer and the three seconds wait while a first-run note shows (spec 162)', () => {
  const settle = async () => {
    for (let i = 0; i < 5; i++) await act(async () => {});
  };
  const wait = (ms: number) =>
    act(async () => {
      jest.advanceTimersByTime(ms);
    });
  async function start() {
    stubAppState();
    mockOnboarding = true;
    const { spy } = await bothSetsDatabase();
    setNow(WEDNESDAY);
    await render(<App />);
    await screen.findByTestId('dashboard');
    await settle();
    return spy;
  }

  test('the first sentence of 練習する keeps its answer back under the two lines until 閉じる, and the next sentence waits 7 seconds as before (spec 162)', async () => {
    const spy = await start();
    await fireEvent.press(screen.getByTestId('practise-button'));
    await passCard();
    expect(screen.getByTestId('first-lines')).toBeTruthy();
    await wait(60000);
    expect(screen.queryByText('言えた')).toBeNull();
    expect(screen.queryAllByTestId('answer-word-hidden').length).toBeGreaterThan(0);
    expect(screen.queryAllByTestId('answer-word-fresh')).toHaveLength(0);
    await fireEvent.press(screen.getByRole('button', { name: '案内を閉じる' }));
    await wait(6900);
    expect(screen.queryAllByTestId('answer-word-fresh')).toHaveLength(0);
    await wait(100);
    // The first block of a sentence of the chunk set, in place of its first word (spec 200). Spec 201 (#813): its exact
    // length. 「I'll walk you through the steps.」 has no core, so the block is its six words.
    expect(screen.getAllByTestId('answer-word-fresh')).toHaveLength(6);
    await wait(11500);
    await fireEvent.press(screen.getByText('言えた'));
    await settle();
    // The next sentence: no lines, and the answer comes after 7 seconds.
    expect(screen.queryByTestId('first-lines')).toBeNull();
    await wait(6900);
    expect(screen.queryAllByTestId('answer-word-fresh')).toHaveLength(0);
    await wait(100);
    // The first block of a sentence of the chunk set, in place of its first word (spec 200). Spec 201 (#813): the next
    // sentence, 「I'll walk you through the changes.」, has no core either.
    expect(screen.getAllByTestId('answer-word-fresh')).toHaveLength(6);
    spy.mockRestore();
  });

  test('the first tap on 3秒で言える？ keeps the three seconds back under its line until 閉じる; the second tap starts them at once (spec 162)', async () => {
    const spy = await start();
    // Spec 186: 3秒で言える？ of 実践, on the scene screen.
    await openStep('step-challenge');
    await screen.findByText('3秒で、出だしを言ってみよう');
    expect(screen.getByTestId('tile-hint')).toBeTruthy();
    await wait(60000);
    expect(screen.queryByTestId('challenge-first')).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: '説明を閉じる' }));
    await wait(2900);
    expect(screen.queryByTestId('challenge-first')).toBeNull();
    await wait(100);
    expect(screen.getByText('出だしはこれ')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'やめる' }));
    await screen.findByTestId('dashboard');
    await openStep('step-challenge');
    await screen.findByText('3秒で、出だしを言ってみよう');
    expect(screen.queryByTestId('tile-hint')).toBeNull();
    await wait(2900);
    expect(screen.queryByTestId('challenge-first')).toBeNull();
    await wait(100);
    expect(screen.getByText('出だしはこれ')).toBeTruthy();
    spy.mockRestore();
  });
});

// ---- Spec 157: 疑問形 in 替えて言う, and the question patterns ----

describe('疑問形 and the question patterns (spec 157)', () => {
  const nativeNow = () => String(screen.getByTestId('native-sentence').props.children);
  const labelNow = () => String(within(screen.getByTestId('swap-label')).getByText(/替えて言う/).props.children);
  const markOk = async () => {
    await reveal();
    await fireEvent.press(screen.getByText('言えた'));
    for (let i = 0; i < 3; i++) await act(async () => {});
  };

  test('練習する shows the 疑問形 card of today\'s pattern second among its swaps, labelled 替えて言う・疑問形 with the 型 chip, and saves nothing (spec 157)', async () => {
    stubAppState();
    const { db, spy } = await bothSetsDatabase();
    setNow(WEDNESDAY);
    await render(<App />);
    await screen.findByTestId('today-card');
    await fireEvent.press(screen.getByText('練習を始める'));
    await screen.findByText(PATTERN_CARD_TEXT);
    const chunk = walkYouThrough();
    expect(within(screen.getByTestId('pattern-card')).getByText(chunk.pattern)).toBeTruthy();
    await passCard();
    await markOk();
    await markOk();
    expect(await attemptCount(db)).toBe(2);
    // The extension of the pattern comes before its swaps (spec 204).
    expect(nativeNow()).toBe(CHUNK_EXTENSIONS[chunk.id].native);
    await markOk();
    await reveal();
    expect(labelNow()).toBe('替えて言う・時');
    await fireEvent.press(screen.getByText('言えた'));
    for (let i = 0; i < 3; i++) await act(async () => {});
    await reveal();
    expect(labelNow()).toBe('替えて言う・疑問形');
    expect(nativeNow()).toBe('手順を順に説明してもらえますか');
    // The revealed answer asks, word for word (spec 158).
    expect(screen.getByText('Can you walk me through the steps?')).toBeTruthy();
    expect(within(screen.getByTestId('pattern-chip')).getByText(chunk.pattern)).toBeTruthy();
    await fireEvent.press(screen.getByText('言えた'));
    for (let i = 0; i < 3; i++) await act(async () => {});
    await reveal();
    expect(labelNow()).toBe('替えて言う・目的語');
    expect(await attemptCount(db)).toBe(2);
    spy.mockRestore();
  });

  test('型をえらぶ with 旅行で practises Where is ~ after the four patterns of the scene (spec 157)', async () => {
    stubAppState();
    const { spy } = await bothSetsDatabase();
    setNow(WEDNESDAY);
    await render(<App />);
    await startPatternPractice('travel');
    const seen: string[] = [];
    for (let i = 0; i < 5; i++) {
      await screen.findByText(PATTERN_CARD_TEXT);
      seen.push(...textsIn('pattern-card').filter((t) => t.includes('~')));
      await passCard();
      for (let phrase = 0; phrase < 2; phrase++) await markOk();
    }
    expect(seen).toEqual(['It takes about ~', 'This is our first time ~', 'Do you have a recommendation for ~', 'Please ~ more slowly', 'Where is ~']);
    expect(await screen.findByText('練習したフレーズ')).toBeTruthy();
    expect(screen.getByText('Where is the ticket office?')).toBeTruthy();
    spy.mockRestore();
  });
});

// ---- Spec 159 (#668): today's amount is taken when practice begins ----

describe('the end of the first practice of a new install (spec 159)', () => {
  test('a new install that finishes today\'s amount in its first 練習する ends with 今日の分は終わり, the mark and line of はじめて、今日の分が終わった, and one success tap (spec 159)', async () => {
    stubAppState();
    const { db, spy } = await bothSetsDatabase();
    setNow(WEDNESDAY);
    const done = jest.spyOn(haptics, 'doneTap');
    await render(<App />);
    await screen.findByTestId('today-card');
    await fireEvent.press(screen.getByText('練習を始める'));
    await screen.findByText(PATTERN_CARD_TEXT);
    // Today's amount of a new install fits in one practice: the two sentences of today's pattern and the new ones.
    await passCard();
    for (let i = 0; i < PRACTICE_SIZE; i++) {
      await reveal();
      await passSwaps();
      await fireEvent.press(screen.getByText('言えた'));
      // Each mark is saved and read back, as on a device: what is left of today's amount empties as it goes.
      // Spec 161 (#677): it waits until the practice moves on, which it does only once the mark is saved (the next card
      // with 答えを見る, or the end screen after the last), so the marks are counted after the save. The count at the top
      // is then the next sentence, or the one just marked while its swaps follow.
      if (i < PRACTICE_SIZE - 1) {
        expect(await screen.findByText('答えを見る')).toBeTruthy();
        // Spec 204: the extension of the pattern, before its swaps, keeps the number too.
        const next = screen.queryByTestId('swap-label') !== null || onExtension() ? i + 1 : i + 2;
        expect(screen.getByTestId('sentence-count')).toHaveTextContent(`${next} / ${PRACTICE_SIZE}`);
      } else expect(await screen.findByText(`${PRACTICE_SIZE}フレーズ、口に出した！`)).toBeTruthy();
      expect(await attemptCount(db)).toBe(i + 1);
    }
    expect(await screen.findByText(`${PRACTICE_SIZE}フレーズ、口に出した！`)).toBeTruthy();
    expect(screen.getByTestId('end-today').props.children).toBe('今日の分は終わり');
    // #668: with what is left read at each render, it was empty here, and neither the milestone nor the tap came.
    expect(screen.getByTestId('end-milestone-line').props.children).toBe('はじめて、今日の分が終わった');
    expect(screen.getByTestId('end-milestone-mark')).toBeTruthy();
    expect(done).toHaveBeenCalledTimes(1);
    done.mockRestore();
    spy.mockRestore();
  });
});

// ---- Spec 160 (#673): the practice of 型をえらぶ also takes today's amount when it begins ----

describe('the end of a practice of 型をえらぶ that finishes today\'s amount (spec 160)', () => {
  test('a practice started from 型をえらぶ that finishes today\'s amount ends with 今日の分は終わり, the mark and line of はじめて、今日の分が終わった, and one success tap (spec 160)', async () => {
    stubAppState();
    const { db, spy } = await bothSetsDatabase();
    // Only the first three patterns stay on the device, so today's amount is their six sentences, all of them in the
    // practice of 型をえらぶ (すべて), and nothing has been said before: the milestone is the first one.
    await db.runAsync('DELETE FROM phrases WHERE chunkId IS NULL', []);
    await onlyFirstChunks(db, 3);
    setNow(WEDNESDAY);
    const done = jest.spyOn(haptics, 'doneTap');
    await render(<App />);
    await screen.findByTestId('today-card');
    await startPatternPractice();
    const total = 6;
    expect(await screen.findByText(`残り ${total}`)).toBeTruthy();
    for (let n = 1; n <= total; n++) {
      if (n % 2 === 1) {
        await screen.findByText(PATTERN_CARD_TEXT);
        await passCard();
      }
      await reveal();
      await fireEvent.press(screen.getByText('言えた'));
      // Each mark is saved before the test goes on: the practice of 型をえらぶ shows nothing the App reads back, so the
      // test waits for it to move on (it does once the mark is saved) and counts the marks in the database.
      expect(await screen.findByText(n < total ? `残り ${total - n}` : `${total}フレーズ、口に出した！`)).toBeTruthy();
      expect(await attemptCount(db)).toBe(n);
    }
    expect(screen.getByTestId('end-today').props.children).toBe('今日の分は終わり');
    expect(screen.getByTestId('end-milestone-line').props.children).toBe('はじめて、今日の分が終わった');
    expect(screen.getByTestId('end-milestone-mark')).toBeTruthy();
    expect(done).toHaveBeenCalledTimes(1);
    done.mockRestore();
    spy.mockRestore();
  });
});

// ---- Spec 173 (#730): the line of the day at the top of home ----

describe('the line of the day at the top of home (spec 173)', () => {
  const lineOnHome = () => String(screen.getByTestId('home-hero-message').props.children);

  test('home opens with the line of the day above the card: おかえり after a break, encouragement after a missed day; the card and 練習する stay, and the calendar has no line (spec 173)', async () => {
    stubAppState();
    const { HERO_LINES } = require('./heroMessage') as typeof import('./heroMessage');
    const lines = (kind: keyof typeof HERO_LINES) => HERO_LINES[kind].map((l) => l(0));
    // Practised on 29 June, not on 30 June (yesterday): back after a break.
    const { db, spy } = await bothSetsDatabase();
    await addAttemptRow(db, (await phraseOfSet(db, 'chunks-1')).id, 'ok', localIso(6, 29));
    setNow(WEDNESDAY);
    await render(<App />);
    await screen.findByTestId('today-card');
    expect(dashboardChildren().slice(0, 2)).toEqual(['home-hero', 'today-card']);
    expect(lines('back')).toContain(lineOnHome());
    expect(screen.getByTestId('home-hero').props.accessibilityLabel).toBe(lineOnHome());
    expect(within(todayCard()).getByTestId('practise-button')).toBeTruthy();
    const order = treeOrder();
    expect(order.indexOf('#settings-button')).toBeLessThan(order.indexOf('#home-hero'));
    expect(order.indexOf('#home-hero')).toBeLessThan(order.indexOf('#today-card'));
    expectEveryTextThemed();
    await openCalendar();
    expect(screen.queryByTestId('home-hero', { includeHiddenElements: true })).toBeNull();
    await screen.unmount();
    spy.mockRestore();

    // Yesterday was all 言えなかった: a word of encouragement.
    const second = await bothSetsDatabase();
    await addAttemptRow(second.db, (await phraseOfSet(second.db, 'chunks-1')).id, 'ng', localIso(6, 30), 3);
    await render(<App />);
    await screen.findByTestId('today-card');
    expect(lines('missed')).toContain(lineOnHome());
    second.spy.mockRestore();
  });
});

// ---- Spec 178 (#730): 今日の練習 follows the chosen scene ----

describe('今日の練習 follows the chosen scene (spec 178)', () => {
  const stepRows = (db: TestDb) => db.getAllAsync('SELECT sceneId, stepId, count FROM step_progress ORDER BY sceneId, stepId', []);
  const markOne = async () => {
    await reveal();
    await fireEvent.press(screen.getByText('言えた'));
    for (let i = 0; i < 3; i++) await act(async () => {});
  };
  const startToday = async () => {
    await fireEvent.press(within(todayCard()).getByText('練習を始める'));
    await screen.findByText(PATTERN_CARD_TEXT);
    await passCard();
  };
  const quit = () => fireEvent.press(screen.getByLabelText('やめる'));

  test("today's pattern is one of the scene saved, here 日常生活, and 練習する climbs it (spec 178)", async () => {
    stubAppState();
    const { db, spy } = await bothSetsDatabase();
    await jest.requireActual('./storage/settingsRepository').settingsRepository(db).setPathScene('daily');
    setNow(WEDNESDAY);
    await render(<App />);
    await screen.findByTestId('today-card');
    const chunk = CHUNK_SET.chunks.find((c) => c.id === 'first-time')!;
    expect(todayFirst()).toBe('This is our first time...');
    await fireEvent.press(within(todayCard()).getByText('練習を始める'));
    await screen.findByText(PATTERN_CARD_TEXT);
    expect(within(screen.getByTestId('pattern-card')).getByText(chunk.pattern)).toBeTruthy();
    spy.mockRestore();
  });

  test('a practice of 練習する that ends with a mark counts for the first step of the scene not yet practised; one with no mark counts for nothing (spec 178)', async () => {
    stubAppState();
    const { db, spy } = await bothSetsDatabase();
    setNow(WEDNESDAY);
    await render(<App />);
    await screen.findByTestId('today-card');
    await startToday();
    await markOne();
    await quit();
    await screen.findByTestId('today-card');
    expect(await stepRows(db)).toEqual([{ sceneId: 'work', stepId: 'basic', count: 1 }]);
    await startToday();
    await quit();
    await screen.findByTestId('today-card');
    expect(await stepRows(db)).toEqual([{ sceneId: 'work', stepId: 'basic', count: 1 }]);
    await startToday();
    await markOne();
    await quit();
    await screen.findByTestId('today-card');
    expect(await stepRows(db)).toEqual([
      { sceneId: 'work', stepId: 'basic', count: 1 },
      { sceneId: 'work', stepId: 'widen', count: 1 },
    ]);
    spy.mockRestore();
  });

  test('a practice started anywhere else than 今日の練習 counts for no step (spec 178)', async () => {
    stubAppState();
    const { db, spy } = await bothSetsDatabase();
    setNow(WEDNESDAY);
    await render(<App />);
    await screen.findByTestId('today-card');
    await startPatternPractice();
    await screen.findByText(PATTERN_CARD_TEXT);
    await passCard();
    await markOne();
    await quit();
    await screen.findByTestId('pattern-list');
    expect(await attemptCount(db)).toBe(1);
    expect(await stepRows(db)).toEqual([]);
    spy.mockRestore();
  });
});

// ---- Spec 179 (#730): the card of 今日の練習 ----

describe('the card of 今日の練習 (spec 179)', () => {
  const { PATH_SCENES } = require('./paths') as typeof import('./paths');
  const stepRows = (db: TestDb) => db.getAllAsync('SELECT sceneId, stepId FROM step_progress ORDER BY sceneId, stepId', []);
  const stepOnCard = () => screen.getByTestId('today-step').props.accessibilityLabel as string;
  const startMarkQuit = async () => {
    await fireEvent.press(within(todayCard()).getByText('練習を始める'));
    await screen.findByText(PATTERN_CARD_TEXT);
    await passCard();
    await reveal();
    await fireEvent.press(screen.getByText('言えた'));
    for (let i = 0; i < 3; i++) await act(async () => {});
    await fireEvent.press(screen.getByLabelText('やめる'));
    await screen.findByTestId('today-card');
  };

  test("the card shows TODAY'S PRACTICE, 今日の10問 and 約3分で練習できます, the scene and today's step beside a drawn picture of the scene, and 練習を始める across the card with a chevron and no microphone (spec 179)", async () => {
    stubAppState();
    const { spy } = await bothSetsDatabase();
    setNow(WEDNESDAY);
    await render(<App />);
    await screen.findByTestId('today-card');
    const card = within(todayCard());
    const label = card.getByText("TODAY'S PRACTICE");
    expect(label.props.accessibilityLabel).toBe('今日の練習');
    expect(styleOf(card.getByTestId('today-label'))).toMatchObject({ backgroundColor: palette.leafPale, borderRadius: PILL });
    expect(card.getByTestId('today-title').props.children).toBe('今日の10問');
    expect(card.getByTestId('today-minutes').props.children).toBe('約3分で練習できます');
    // The scene of spec 176 (仕事, recommended with nothing said) and the step of spec 178, read as one element.
    expect(stepOnCard()).toBe('仕事、基本のひとこと');
    expect(card.getByTestId('today-step').props.accessible).toBe(true);
    expect([card.getByTestId('today-step-scene').props.children, card.getByTestId('today-step-name').props.children]).toEqual(['仕事', '基本のひとこと']);
    // No photo: the icon of the scene, drawn on the flat colour, hidden from VoiceOver.
    const picture = card.getByTestId('today-scene-picture', { includeHiddenElements: true });
    expect(picture.props.accessibilityElementsHidden).toBe(true);
    expect(within(picture).getByTestId(`icon-${PATH_SCENES[0].icon}`, { includeHiddenElements: true })).toBeTruthy();
    expect(styleOf(picture)).toMatchObject({ backgroundColor: palette.flat, borderRadius: RADIUS });
    expect(card.queryByTestId('home-hero-photo')).toBeNull();
    // The button runs across the card, in deep green, with the chevron at its end and no other icon.
    const button = card.getByRole('button', { name: '練習を始める' });
    expect(styleOf(button)).toMatchObject({ flex: 1, backgroundColor: palette.accent, borderRadius: 16 });
    const trail = within(button).getByTestId('practise-button-trail', { includeHiddenElements: true });
    expect(within(trail).getByTestId('icon-chevron', { includeHiddenElements: true })).toBeTruthy();
    expect(styleOf(trail)).toMatchObject({ position: 'absolute', right: 12 });
    const icons = propsUnder('practise-button').map((q) => q.testID).filter((id) => typeof id === 'string' && id.startsWith('icon-'));
    expect(icons).toEqual(['icon-chevron']);
    // Calm: no shadow anywhere on the card (spec 093), and every text in the palette.
    for (const q of propsUnder('today-card')) {
      const look = styleOf({ props: q });
      for (const key of ['shadowColor', 'shadowOpacity', 'shadowRadius', 'elevation']) expect([key, look[key as keyof typeof look]]).toEqual([key, undefined]);
    }
    expectEveryTextThemed();
    spy.mockRestore();
  });

  test('今週は N日 続いています sits at the right of the title, read as one element, and is not shown at 0; この7日間 keeps its 今週○日 (spec 179)', async () => {
    stubAppState();
    const first = await bothSetsDatabase();
    setNow(WEDNESDAY);
    await render(<App />);
    await screen.findByTestId('today-card');
    expect(screen.queryByTestId('today-week')).toBeNull();
    expect(screen.queryByTestId('today-side')).toBeNull();
    expect(screen.queryByText('続いています')).toBeNull();
    await screen.unmount();
    first.spy.mockRestore();

    // Monday 29 June and today: two days this week; Sunday 28 June is last week.
    const { db, spy } = await bothSetsDatabase();
    const id = (await phraseOfSet(db, 'default')).id;
    for (const day of [28, 29]) await addAttemptRow(db, id, 'ok', localIso(6, day));
    await addAttemptRow(db, id, 'ok', localIso(7, 1, 9));
    await render(<App />);
    await screen.findByTestId('today-card');
    const week = within(todayCard()).getByTestId('today-week');
    expect(week.props.accessible).toBe(true);
    expect(week.props.accessibilityLabel).toBe('今週は2日続いています');
    expect(textsIn('today-week')).toEqual(['今週は', '2', '日', '続いています']);
    expect(styleOf(within(week).getByText('2'))).toMatchObject({ ...fonts.heavy, fontSize: 26 });
    // At the right of the title, apart from it by a line of 1 point (not a border: what is only shown has none).
    const side = within(todayCard()).getByTestId('today-side');
    expect(side.parent).toBe(within(todayCard()).getByTestId('today-title').parent!.parent);
    expect(styleOf(within(todayCard()).getByTestId('today-rule'))).toMatchObject({ width: 1, backgroundColor: palette.leafOff });
    expect(screen.getByTestId('week-days').props.children).toBe('今週2日');
    expect(expectOneFlatLook()).toBeGreaterThan(0);
    spy.mockRestore();
  });

  test('the step on the card is the one 練習を始める counts for: 表現を広げる once 基本のひとこと is practised, and that of the scene saved, here 日常生活 (spec 179)', async () => {
    stubAppState();
    const { db, spy } = await bothSetsDatabase();
    setNow(WEDNESDAY);
    await render(<App />);
    await screen.findByTestId('today-card');
    expect(stepOnCard()).toBe('仕事、基本のひとこと');
    await startMarkQuit();
    expect(await stepRows(db)).toEqual([{ sceneId: 'work', stepId: 'basic' }]);
    expect(stepOnCard()).toBe('仕事、表現を広げる');
    await screen.unmount();
    spy.mockRestore();

    await jest.requireActual('./storage/settingsRepository').settingsRepository(db).setPathScene('daily');
    const again = jest.spyOn(jest.requireMock('./storage/openDatabase'), 'openDatabase').mockImplementationOnce(async () => db);
    await render(<App />);
    await screen.findByTestId('today-card');
    expect(stepOnCard()).toBe('日常生活、基本のひとこと');
    expect(within(screen.getByTestId('today-scene-picture', { includeHiddenElements: true })).getByTestId(`icon-${PATH_SCENES[1].icon}`, { includeHiddenElements: true })).toBeTruthy();
    again.mockRestore();
  });

  test('with fewer phrases on than ten, the title counts the sentences 練習を始める runs, the T of its N / T, and the minutes follow (spec 179)', async () => {
    stubAppState();
    const { db, spy } = await bothSetsDatabase();
    await db.runAsync('INSERT INTO set_off (setId) VALUES (?)', ['default']);
    await onlyFirstChunks(db, 2);
    const on = ((await db.getAllAsync("SELECT COUNT(*) AS n FROM phrases WHERE setId = 'chunks-1'", [])) as { n: number }[])[0].n;
    expect(on).toBeLessThan(PRACTICE_SIZE);
    setNow(WEDNESDAY);
    await render(<App />);
    await screen.findByTestId('today-card');
    expect(screen.getByTestId('today-title').props.children).toBe('今日の4問');
    expect(screen.getByTestId('today-minutes').props.children).toBe('約1分で練習できます');
    await fireEvent.press(within(todayCard()).getByText('練習を始める'));
    await screen.findByText(PATTERN_CARD_TEXT);
    expect(screen.getByTestId('sentence-count')).toHaveTextContent(`1 / ${on}`);
    spy.mockRestore();
  });

  test('with no pattern of the scene on, the card shows no scene and no step, and a practice from it counts for no step (spec 179)', async () => {
    stubAppState();
    const { db, spy } = await bothSetsDatabase();
    const work = PATH_SCENES[0].chunkIds;
    await db.runAsync(`DELETE FROM phrases WHERE chunkId IN (${work.map(() => '?').join(',')})`, work);
    setNow(WEDNESDAY);
    await render(<App />);
    await screen.findByTestId('today-card');
    expect(screen.queryByTestId('today-step')).toBeNull();
    expect(screen.queryByTestId('today-scene-picture', { includeHiddenElements: true })).toBeNull();
    // Today's pattern is still there, from every pattern on (spec 178), and the head stays.
    expect(screen.getByTestId('today-title').props.children).toBe('今日の10問');
    await fireEvent.press(within(todayCard()).getByText('練習を始める'));
    await screen.findByText(PATTERN_CARD_TEXT);
    const climbed = CHUNK_SET.chunks.filter((c) => within(screen.getByTestId('pattern-card')).queryByText(c.pattern) !== null);
    expect(climbed).toHaveLength(1);
    expect(work).not.toContain(climbed[0].id);
    await passCard();
    await reveal();
    await fireEvent.press(screen.getByText('言えた'));
    for (let i = 0; i < 3; i++) await act(async () => {});
    await fireEvent.press(screen.getByLabelText('やめる'));
    await screen.findByTestId('today-card');
    expect(await attemptCount(db)).toBe(1);
    expect(await stepRows(db)).toEqual([]);
    spy.mockRestore();
  });
});

// ---- Spec 180 (#730): 練習する場面 on home ----

describe('練習する場面 on home (spec 180)', () => {
  const { PATH_SCENES } = require('./paths') as typeof import('./paths');
  const card = (id: string) => screen.getByTestId(`home-scene-${id}`);
  const chosen = () => PATH_SCENES.filter((s) => card(s.id).props.accessibilityState?.selected).map((s) => s.id);
  const savedScene = async (db: TestDb) =>
    ((await db.getAllAsync("SELECT value FROM settings WHERE key = 'pathScene'", [])) as { value: string }[]).map((r) => r.value);
  const settle = async () => {
    for (let i = 0; i < 3; i++) await act(async () => {});
  };

  test('練習する場面 comes after today\'s card: the scenes of PATH_SCENES two to a row, each with its drawn icon, its name and the steps practised; the scene 今日の練習 follows is chosen, and there is no すべて見る (spec 180)', async () => {
    stubAppState();
    const { db, spy } = await bothSetsDatabase();
    await db.runAsync('INSERT INTO step_progress (sceneId, stepId, count, lastAt) VALUES (?, ?, ?, ?)', ['daily', 'basic', 2, localIso(6, 30)]);
    setNow(WEDNESDAY);
    await render(<App />);
    await screen.findByTestId('home-scenes');
    const children = dashboardChildren();
    expect(children.indexOf('home-scenes')).toBe(children.indexOf('today-card') + 1);
    expect(screen.getByTestId('home-scenes-title').props.children).toBe('練習する場面');
    expect(screen.queryByText('すべて見る')).toBeNull();
    // Two scenes: one row of two halves, nothing to fill.
    const rows = screen.getAllByTestId('home-scenes-row');
    expect(rows).toHaveLength(1);
    expect(styleOf(rows[0])).toMatchObject({ flexDirection: 'row', gap: 8 });
    expect(screen.queryByTestId('home-scenes-gap')).toBeNull();
    expect(PATH_SCENES.map((s) => [screen.getByTestId(`home-scene-${s.id}-name`).props.children, screen.getByTestId(`home-scene-${s.id}-line`).props.children])).toEqual([
      ['仕事', '0 / 4 ステップ'],
      ['日常生活', '1 / 4 ステップ'],
    ]);
    for (const s of PATH_SCENES) {
      const picture = screen.getByTestId(`home-scene-${s.id}-picture`, { includeHiddenElements: true });
      expect(within(picture).getByTestId(`icon-${s.icon}`, { includeHiddenElements: true })).toBeTruthy();
      expect(card(s.id).props.accessibilityLabel).toBe(`${s.name}、${screen.getByTestId(`home-scene-${s.id}-line`).props.children}`);
      // As easy to press as a tile (spec 136), and tapped: a face and the 2-point border, no shadow (spec 093).
      expect(styleOf(card(s.id))).toMatchObject({ flex: 1, minHeight: 76, borderWidth: 2, borderColor: palette.text, borderRadius: RADIUS });
    }
    // Nothing saved: the recommended scene (spec 176), the one on today's card, has the pale green face.
    expect(chosen()).toEqual(['work']);
    expect(styleOf(card('work')).backgroundColor).toBe(palette.leafPale);
    expect(styleOf(card('daily')).backgroundColor).toBe(palette.card);
    expect(screen.getByTestId('today-step-scene').props.children).toBe('仕事');
    expect(expectOneFlatLook()).toBeGreaterThan(0);
    expectEveryTextThemed();
    spy.mockRestore();
  });

  test('a press on a scene card keeps it, and today\'s card follows it at once and after a restart (spec 180)', async () => {
    stubAppState();
    const { db, spy } = await bothSetsDatabase();
    setNow(WEDNESDAY);
    await render(<App />);
    await screen.findByTestId('home-scenes');
    expect(todayFirst()).not.toBe('This is our first time...');
    await fireEvent.press(card('daily'));
    await settle();
    // Spec 181: the press also opens the screen of the scene; back shows home.
    await fireEvent.press(screen.getByTestId('back-button'));
    expect(chosen()).toEqual(['daily']);
    expect(screen.getByTestId('today-step-scene').props.children).toBe('日常生活');
    expect(todayFirst()).toBe('This is our first time...');
    expect(await savedScene(db)).toEqual(['daily']);
    await screen.unmount();
    spy.mockRestore();

    const again = jest.spyOn(jest.requireMock('./storage/openDatabase'), 'openDatabase').mockImplementationOnce(async () => db);
    await render(<App />);
    await screen.findByTestId('home-scenes');
    expect(chosen()).toEqual(['daily']);
    expect(todayFirst()).toBe('This is our first time...');
    again.mockRestore();
  });

  test('a failed save of the scene leaves the scene that is kept (spec 180)', async () => {
    stubAppState();
    const { db, spy } = await bothSetsDatabase();
    setNow(WEDNESDAY);
    await render(<App />);
    await screen.findByTestId('home-scenes');
    const write = jest.spyOn(db, 'runAsync').mockRejectedValueOnce(new Error('disk full'));
    await fireEvent.press(card('daily'));
    await settle();
    write.mockRestore();
    await fireEvent.press(screen.getByTestId('back-button'));
    expect(await savedScene(db)).toEqual([]);
    expect(chosen()).toEqual(['work']);
    expect(screen.getByTestId('today-step-scene').props.children).toBe('仕事');
    spy.mockRestore();
  });

  test('with no pattern on there is no card of today and no 練習する場面 (spec 180)', async () => {
    stubAppState();
    const { db, spy } = await bothSetsDatabase();
    await db.runAsync('INSERT INTO set_off (setId) VALUES (?)', ['chunks-1']);
    setNow(WEDNESDAY);
    await render(<App />);
    await screen.findByText('練習を始める');
    expect(screen.queryByTestId('today-card')).toBeNull();
    expect(screen.queryByTestId('home-scenes')).toBeNull();
    expect(screen.queryByText('練習する場面')).toBeNull();
    spy.mockRestore();
  });
});

// ---- Spec 181 (#730): the scene screen ----

describe('the scene screen (spec 181)', () => {
  const { PATH_SCENES, STEPS } = require('./paths') as typeof import('./paths');
  const { selectContinue, selectSceneSay } = require('./practiceSelection') as typeof import('./practiceSelection');
  const daily = PATH_SCENES.find((s) => s.id === 'daily')!;
  const dailyNatives = CHUNK_SET.chunks.filter((c) => daily.chunkIds.includes(c.id)).flatMap((c) => c.phrases.map((p) => p.native));
  // What the selections read of an entry is its chunk; the phrase is not looked at.
  const entriesOf = (chunkIds: string[]) => chunkIds.map((chunkId) => ({ chunkId, phrase: {} as never }));
  const allChunkIds = CHUNK_SET.chunks.map((c) => c.id);
  const settle = async () => {
    for (let i = 0; i < 3; i++) await act(async () => {});
  };
  const openDaily = async () => {
    await screen.findByTestId('home-scenes');
    await fireEvent.press(screen.getByTestId('home-scene-daily'));
    await settle();
    await screen.findByTestId('scene-screen');
  };
  const buttonsOf = (stepId: string) => within(screen.getByTestId(`scene-step-${stepId}`)).getAllByRole('button');
  const start = async () => {
    stubAppState();
    const { db, spy } = await bothSetsDatabase();
    setNow(WEDNESDAY);
    return { db, spy };
  };

  test('a press on a scene card opens its screen: its name as the title, its drawn icon, the steps practised, and the four steps of STEPS in their order, all open, each with how often it was practised and a button for each of its practices (spec 181)', async () => {
    const { db, spy } = await start();
    await db.runAsync('INSERT INTO step_progress (sceneId, stepId, count, lastAt) VALUES (?, ?, ?, ?)', ['daily', 'talk', 3, localIso(6, 30)]);
    await db.runAsync('INSERT INTO step_progress (sceneId, stepId, count, lastAt) VALUES (?, ?, ?, ?)', ['work', 'basic', 1, localIso(6, 30)]);
    await render(<App />);
    await openDaily();
    expect(screen.queryByTestId('dashboard')).toBeNull();
    expect(screen.queryByTestId('tab-home')).toBeNull();
    expect(screen.getByRole('header', { name: '日常生活' })).toBeTruthy();
    const picture = screen.getByTestId('scene-screen-picture', { includeHiddenElements: true });
    expect(within(picture).getByTestId(`icon-${daily.icon}`, { includeHiddenElements: true })).toBeTruthy();
    expect(screen.getByTestId('scene-screen-line').props.children).toBe('1 / 4 ステップを練習しました');
    // The steps in the order of STEPS; only the step of this scene counts.
    expect(screen.getAllByTestId(/^scene-step-[a-z]+$/).map((s) => s.props.testID)).toEqual(STEPS.map((s) => `scene-step-${s.id}`));
    expect(STEPS.map((s) => screen.getByTestId(`scene-step-${s.id}-name`).props.children)).toEqual(['基本のひとこと', '表現を広げる', '会話で使う', '実践']);
    expect(STEPS.map((s) => screen.getByTestId(`scene-step-${s.id}-line`).props.children)).toEqual([
      'まだ練習していません',
      'まだ練習していません',
      '3回 練習しました',
      'まだ練習していません',
    ]);
    expect(STEPS.map((s) => styleOf(screen.getByTestId(`scene-step-${s.id}-number`)).backgroundColor)).toEqual([palette.card, palette.card, palette.leafPale, palette.card]);
    // One button for each practice of a step, none locked or turned off.
    expect(STEPS.map((s) => buttonsOf(s.id).map((b) => b.props.accessibilityLabel))).toEqual([['型をえらぶ'], ['替えて言う'], ['続きを言う', '質問に答える'], ['3秒で言える？']]);
    for (const s of STEPS) {
      // A step is only shown: flat. Its buttons are tapped: a face and the 2-point border, 48 high (spec 136).
      expect(styleOf(screen.getByTestId(`scene-step-${s.id}`))).toMatchObject({ backgroundColor: palette.flat, borderRadius: RADIUS });
      expect(styleOf(screen.getByTestId(`scene-step-${s.id}`)).borderWidth).toBeUndefined();
      for (const b of buttonsOf(s.id)) {
        expect(b.props.accessibilityState?.disabled).toBeFalsy();
        expect(styleOf(b)).toMatchObject({ minHeight: 48, borderWidth: 2, borderColor: palette.text, backgroundColor: palette.card, borderRadius: RADIUS });
      }
    }
    expect(screen.queryByText(/ロック/)).toBeNull();
    expect(expectOneFlatLook()).toBeGreaterThan(0);
    expectEveryTextThemed();
    spy.mockRestore();
  });

  test('back and the system back on the scene screen go home, where the scene pressed is the one 今日の練習 follows (spec 181)', async () => {
    let handlers: (() => boolean | null | undefined)[] = [];
    const back = jest.spyOn(BackHandler, 'addEventListener').mockImplementation(((_name: string, h: () => boolean) => {
      handlers.push(h);
      return { remove: () => (handlers = handlers.filter((x) => x !== h)) };
    }) as never);
    const { spy } = await start();
    await render(<App />);
    await openDaily();
    await fireEvent.press(screen.getByTestId('back-button'));
    await screen.findByTestId('dashboard');
    expect(screen.queryByTestId('scene-screen')).toBeNull();
    expect(screen.getByTestId('today-step-scene').props.children).toBe('日常生活');
    await openDaily();
    let handled = false;
    await act(async () => {
      handled = [...handlers].reverse().some((h) => h());
    });
    expect(handled).toBe(true);
    await screen.findByTestId('dashboard');
    expect(screen.queryByTestId('scene-screen')).toBeNull();
    back.mockRestore();
    spy.mockRestore();
  });

  test('型をえらぶ of 基本のひとこと has the patterns of the scene and its parts as chips; back goes to the scene, then home (spec 181)', async () => {
    const { spy } = await start();
    await render(<App />);
    await openDaily();
    await fireEvent.press(screen.getByTestId('step-pattern'));
    await screen.findByTestId('pattern-list');
    const chips = within(screen.getByTestId('scene-row')).getAllByRole('button').map((b) => b.props.testID);
    expect(chips).toEqual(['scene-all', 'scene-chat', 'scene-travel']);
    const shown = screen.getAllByTestId(/^pattern-/).map((p) => String(p.props.testID).slice('pattern-'.length)).filter((id) => allChunkIds.includes(id));
    expect(shown.length).toBeGreaterThan(0);
    expect(shown.every((id) => daily.chunkIds.includes(id))).toBe(true);
    await fireEvent.press(screen.getByTestId('back-button'));
    await screen.findByTestId('scene-screen');
    await fireEvent.press(screen.getByTestId('back-button'));
    await screen.findByTestId('dashboard');
    spy.mockRestore();
  });

  test('替えて言う of 表現を広げる practises a pattern of the scene, its sentences and then its swaps; やめる goes home (spec 181)', async () => {
    const { db, spy } = await start();
    await render(<App />);
    await openDaily();
    await fireEvent.press(screen.getByTestId('step-swap'));
    await screen.findByText(PATTERN_CARD_TEXT);
    const chunk = CHUNK_SET.chunks.find((c) => within(screen.getByTestId('pattern-card')).queryByText(c.pattern) !== null)!;
    expect(daily.chunkIds).toContain(chunk.id);
    await passCard();
    for (let i = 0; i < chunk.phrases.length; i++) {
      await reveal();
      expect(screen.queryByTestId('swap-label')).toBeNull();
      await fireEvent.press(screen.getByText('言えた'));
      await settle();
    }
    // The extension of the pattern, between its sentences and its swaps (spec 204), with no label.
    await reveal();
    expect(screen.queryByTestId('swap-label')).toBeNull();
    expect(String(screen.getByTestId('native-sentence').props.children)).toBe(CHUNK_EXTENSIONS[chunk.id].native);
    await fireEvent.press(screen.getByText('言えた'));
    await settle();
    await reveal();
    expect(screen.getByTestId('swap-label')).toBeTruthy();
    expect(String(screen.getByTestId('native-sentence').props.children)).toBe(CHUNK_SWAPS[chunk.id][0].native);
    expect(await attemptCount(db)).toBe(chunk.phrases.length);
    await fireEvent.press(screen.getByLabelText('やめる'));
    await screen.findByTestId('dashboard');
    spy.mockRestore();
  });

  test('続きを言う, 質問に答える and 3秒で言える？ ask of the scene only, and each goes home when it closes (spec 181)', async () => {
    const { spy } = await start();
    await render(<App />);
    const firstOpening = selectContinue(entriesOf(daily.chunkIds), () => 0)[0].opening;
    const firstQuestion = selectSceneSay(entriesOf(daily.chunkIds), () => 0)[0].question;
    // Of every pattern, the first would be another one: the scene is what makes these the first.
    expect(selectContinue(entriesOf(allChunkIds), () => 0)[0].opening).not.toBe(firstOpening);
    expect(selectSceneSay(entriesOf(allChunkIds), () => 0)[0].question).not.toBe(firstQuestion);
    const random = jest.spyOn(Math, 'random').mockReturnValue(0);
    await openDaily();
    await fireEvent.press(screen.getByTestId('step-continue'));
    expect((await screen.findByTestId('continue-opening')).props.children).toBe(firstOpening);
    await fireEvent.press(screen.getByLabelText('やめる'));
    await screen.findByTestId('dashboard');
    await openDaily();
    await fireEvent.press(screen.getByTestId('step-say'));
    expect((await screen.findByTestId('say-question')).props.children).toBe(firstQuestion);
    await fireEvent.press(screen.getByLabelText('やめる'));
    await screen.findByTestId('dashboard');
    random.mockRestore();
    await openDaily();
    await fireEvent.press(screen.getByTestId('step-challenge'));
    await screen.findByText('3秒で、出だしを言ってみよう');
    expect(dailyNatives).toContain(within(screen.getByTestId('challenge-card')).getAllByText(/./)[0].props.children);
    await fireEvent.press(screen.getByLabelText('やめる'));
    await screen.findByTestId('dashboard');
    spy.mockRestore();
  });

  test('the first press on a step opens its practice with the line of its tile over it (spec 153), once (spec 181)', async () => {
    mockOnboarding = true;
    const { spy } = await start();
    await render(<App />);
    await screen.findByTestId('dashboard');
    for (let i = 0; i < 5; i++) await act(async () => {});
    await openDaily();
    await fireEvent.press(screen.getByTestId('step-continue'));
    await screen.findByTestId('continue-opening');
    expect(screen.getByTestId('tile-hint-line').props.children).toBe('文の出だしに続けて、自分の言葉で言います');
    await fireEvent.press(screen.getByLabelText('やめる'));
    await screen.findByTestId('dashboard');
    await openDaily();
    await fireEvent.press(screen.getByTestId('step-continue'));
    await screen.findByTestId('continue-opening');
    expect(screen.queryByTestId('tile-hint')).toBeNull();
    spy.mockRestore();
  });
});

// ---- Spec 185: what the verifier noted on specs 178, 179 and 180 ----

describe('the follow-ups of specs 178, 179 and 180 (spec 185)', () => {
  const { PATH_SCENES } = require('./paths') as typeof import('./paths');
  const stepRows = (db: TestDb) => db.getAllAsync('SELECT sceneId, stepId, count FROM step_progress ORDER BY sceneId, stepId', []);
  const flush = async () => {
    for (let i = 0; i < 3; i++) await act(async () => {});
  };
  const markOk = async () => {
    await reveal();
    await fireEvent.press(screen.getByText('言えた'));
    await flush();
  };
  const startToday = async () => {
    await fireEvent.press(within(todayCard()).getByText('練習を始める'));
    await screen.findByText(PATTERN_CARD_TEXT);
    await passCard();
  };

  test('a step that cannot be saved shows nothing: the practice closes to home and its mark stays saved (spec 185)', async () => {
    stubAppState();
    const { db, spy } = await bothSetsDatabase();
    const alert = jest.spyOn(Alert, 'alert');
    setNow(WEDNESDAY);
    await render(<App />);
    await screen.findByTestId('today-card');
    const run = db.runAsync.bind(db);
    let refused = 0;
    const write = jest.spyOn(db, 'runAsync').mockImplementation(async (...args: unknown[]) => {
      if (!String(args[0]).includes('step_progress')) return run(...args);
      refused++;
      throw new Error('disk full');
    });
    await startToday();
    await markOk();
    await fireEvent.press(screen.getByLabelText('やめる'));
    await flush();
    expect(refused).toBe(1);
    expect(screen.getByTestId('today-card')).toBeTruthy();
    expect(screen.queryByText(/できません|失敗/)).toBeNull();
    // Spec 182 (#755): no error or alert element at all, and no system alert.
    expect(screen.queryAllByRole('alert', { includeHiddenElements: true })).toHaveLength(0);
    expect(screen.queryAllByTestId(/error|fail/i, { includeHiddenElements: true })).toHaveLength(0);
    expect(alert).not.toHaveBeenCalled();
    expect(screen.getByTestId('today-step-name').props.children).toBe('基本のひとこと');
    expect(await attemptCount(db)).toBe(1);
    expect(await stepRows(db)).toEqual([]);
    alert.mockRestore();
    write.mockRestore();
    spy.mockRestore();
  });

  test('練習する followed by もう少し練習する counts one practice of one step, when the sitting ends (spec 185)', async () => {
    stubAppState();
    const { db, spy } = await bothSetsDatabase();
    setNow(WEDNESDAY);
    await render(<App />);
    await screen.findByTestId('today-card');
    await startToday();
    // 言えた on every card of the ladder, to its end screen.
    while (screen.queryByText('もう少し練習する') === null) {
      if (screen.queryByTestId('talk-label') !== null) {
        await fireEvent.press(screen.getByText('言えた'));
        await flush();
      } else await markOk();
    }
    await fireEvent.press(screen.getByText('もう少し練習する'));
    await screen.findByText(PATTERN_CARD_TEXT);
    await flush();
    expect(await stepRows(db)).toEqual([]);
    await passCard();
    await markOk();
    await fireEvent.press(screen.getByLabelText('やめる'));
    await screen.findByTestId('today-card');
    expect(await stepRows(db)).toEqual([{ sceneId: 'work', stepId: 'basic', count: 1 }]);
    spy.mockRestore();
  });

  test('the daily notifications follow the scene saved, here 日常生活, as the card does (spec 185)', async () => {
    stubAppState();
    const { db, spy } = await bothSetsDatabase();
    await jest.requireActual('./storage/settingsRepository').settingsRepository(db).setPathScene('daily');
    await db.runAsync('INSERT INTO settings (key, value) VALUES (?, ?)', ['dailyNotice', '1']);
    mockNotices.granted = true;
    // 6 a.m. on WEDNESDAY: today's 8:00 is still ahead.
    setNow(new Date(2026, 6, 1, 6));
    await render(<App />);
    await screen.findByTestId('today-card');
    for (let i = 0; i < 5; i++) await act(async () => {});
    expect(mockNotices.scheduled).toHaveLength(7);
    const chunk = CHUNK_SET.chunks.find((c) => c.id === 'first-time')!;
    expect(todayFirst()).toBe('This is our first time...');
    expect(mockNotices.scheduled[0].content).toEqual({ title: '今日のひとこと目', body: chunk.pattern, data: { chunkId: 'first-time' } });
    // Spec 182 (#755): the chunk of the first notification is the chunk the card shows (found by its gloss).
    const onCard = CHUNK_SET.chunks.filter((c) => c.gloss === screen.getByTestId('today-gloss').props.children);
    expect(onCard.map((c) => c.id)).toEqual([mockNotices.scheduled[0].content.data.chunkId]);
    const daily = PATH_SCENES.find((s) => s.id === 'daily')!;
    for (const n of mockNotices.scheduled) expect(daily.chunkIds).toContain(n.content.data.chunkId);
    spy.mockRestore();
  });

  test.each([
    [5, '約2分で練習できます'],
    [2, '約1分で練習できます'],
  ])('with %i sentences to practise, the card says %s (spec 185)', async (count, minutes) => {
    stubAppState();
    const { db, spy } = await bothSetsDatabase();
    await db.runAsync('INSERT INTO set_off (setId) VALUES (?)', ['default']);
    await onlyFirstChunks(db, 3);
    await db.runAsync("DELETE FROM phrases WHERE id IN (SELECT id FROM phrases WHERE setId = 'chunks-1' ORDER BY rowid DESC LIMIT ?)", [6 - count]);
    setNow(WEDNESDAY);
    await render(<App />);
    await screen.findByTestId('today-card');
    expect(screen.getByTestId('today-title').props.children).toBe(`今日の${count}問`);
    expect(screen.getByTestId('today-minutes').props.children).toBe(minutes);
    spy.mockRestore();
  });

  test('練習する場面 has a heavy 15 / 20 heading read as a header, and each card a chevron, with its name and line on one line each and held at large text sizes (spec 185)', async () => {
    stubAppState();
    const { spy } = await bothSetsDatabase();
    setNow(WEDNESDAY);
    await render(<App />);
    await screen.findByTestId('home-scenes');
    expect(screen.getByRole('header', { name: '練習する場面' })).toBeTruthy();
    expect(styleOf(screen.getByTestId('home-scenes-title'))).toMatchObject({ ...fonts.heavy, fontSize: 15, lineHeight: 20 });
    for (const s of PATH_SCENES) {
      const card = within(screen.getByTestId(`home-scene-${s.id}`));
      expect(card.getByTestId('icon-chevron', { includeHiddenElements: true })).toBeTruthy();
      for (const part of ['name', 'line']) {
        const { numberOfLines, maxFontSizeMultiplier } = screen.getByTestId(`home-scene-${s.id}-${part}`).props;
        expect([part, numberOfLines, maxFontSizeMultiplier]).toEqual([part, 1, MAX_FONT_SCALE]);
      }
    }
    spy.mockRestore();
  });
});

// ---- Spec 186: the four tiles leave home; the steps of the scene screen are the way in ----

describe('the steps of the scene screen are the way into the practices of the tiles (spec 186)', () => {
  const { PATH_SCENES } = require('./paths') as typeof import('./paths');
  const daily = PATH_SCENES.find((s) => s.id === 'daily')!;
  const settle = async () => {
    for (let i = 0; i < 3; i++) await act(async () => {});
  };
  const markOk = async () => {
    await reveal();
    await fireEvent.press(screen.getByText('言えた'));
    await settle();
  };
  const start = async () => {
    stubAppState();
    const made = await bothSetsDatabase();
    setNow(WEDNESDAY);
    return made;
  };

  test('替えて言う of 表現を広げる takes the first 2 patterns of the scene in the order of pattern practice: the swaps of the first, then the card of the second (spec 186, #752)', async () => {
    const { spy } = await start();
    await render(<App />);
    // Nothing is said yet, so pattern practice takes the patterns of the scene in the order of CHUNK_SET.
    const [first, second] = CHUNK_SET.chunks.filter((c) => daily.chunkIds.includes(c.id));
    await openStep('step-swap', 'daily');
    await screen.findByText(PATTERN_CARD_TEXT);
    expect(within(screen.getByTestId('pattern-card')).getByText(first.pattern)).toBeTruthy();
    await passCard();
    for (let i = 0; i < first.phrases.length; i++) await markOk();
    // The extension of the first pattern (spec 204).
    expect(String(screen.getByTestId('native-sentence').props.children)).toBe(CHUNK_EXTENSIONS[first.id].native);
    await markOk();
    const swaps = swapCardsOf(first.id);
    expect(swaps).toHaveLength(SWAP_CARDS);
    for (const swap of swaps) {
      await reveal();
      expect(screen.getByTestId('swap-label')).toBeTruthy();
      expect(String(screen.getByTestId('native-sentence').props.children)).toBe(swap.phrase.native);
      await fireEvent.press(screen.getByText('言えた'));
      await settle();
    }
    await screen.findByText(PATTERN_CARD_TEXT);
    expect(within(screen.getByTestId('pattern-card')).getByText(second.pattern)).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('やめる'));
    await screen.findByTestId('dashboard');
    spy.mockRestore();
  });

  test('with none of the patterns of the scene on, its steps take every pattern on (spec 186, #752)', async () => {
    const { db, spy } = await start();
    await db.runAsync(`DELETE FROM phrases WHERE chunkId IN (${daily.chunkIds.map(() => '?').join(',')})`, daily.chunkIds);
    const onIds = CHUNK_SET.chunks.map((c) => c.id).filter((id) => !daily.chunkIds.includes(id));
    await render(<App />);
    const random = jest.spyOn(Math, 'random').mockReturnValue(0);
    await openStep('step-continue', 'daily');
    // Spec 198 (#758): the opening is written out, not taken from the selection under test. With Math.random at 0, the second
    // pattern still on, in the order of CHUNK_SET, comes first after the shuffle: 「I'm still working on ~」.
    expect(onIds).toContain('still-working-on');
    expect((await screen.findByTestId('continue-opening')).props.children).toBe("I'm still working on...");
    await fireEvent.press(screen.getByLabelText('やめる'));
    await screen.findByTestId('dashboard');
    random.mockRestore();
    // 型をえらぶ: すべて is every pattern on, and the chips are the scenes that have them.
    await openPatterns('daily');
    expect(textsIn('scene-all')).toEqual(['すべて', String(onIds.length)]);
    expect(screen.queryByTestId('scene-chat')).toBeNull();
    expect(screen.getByTestId('scene-meeting')).toBeTruthy();
    spy.mockRestore();
  });

  test('a line of spec 153 seen on a tile before the tiles left is not shown again from its step (spec 186)', async () => {
    mockOnboarding = true;
    const { db, spy } = await start();
    await db.runAsync('INSERT INTO settings (key, value) VALUES (?, ?)', ['onboarding', '1']);
    for (const name of ['tile-patterns', 'tile-say', 'tile-continue', 'tile-challenge']) {
      await db.runAsync('INSERT INTO settings (key, value) VALUES (?, ?)', [`hintSeen.${name}`, '1']);
    }
    await render(<App />);
    await screen.findByTestId('dashboard');
    await settle();
    await openStep('step-pattern');
    await screen.findByTestId('pattern-list');
    expect(screen.queryByTestId('tile-hint')).toBeNull();
    await goHome();
    for (const [step, shown] of [
      ['step-say', 'say-card'],
      ['step-continue', 'continue-card'],
      ['step-challenge', 'challenge-card'],
    ]) {
      await openStep(step);
      await screen.findByTestId(shown);
      expect([step, screen.queryByTestId('tile-hint')]).toEqual([step, null]);
      await fireEvent.press(screen.getByLabelText('やめる'));
      await screen.findByTestId('dashboard');
    }
    spy.mockRestore();
  });
});

// ---- Spec 182 (#730): progress as the scenes the patterns said were used in ----

describe('progress as the scenes the patterns said were used in (spec 182)', () => {
  const { PATH_SCENES } = require('./paths') as typeof import('./paths');
  const work = PATH_SCENES.find((s) => s.id === 'work')!;
  const daily = PATH_SCENES.find((s) => s.id === 'daily')!;
  const settle = async () => {
    for (let i = 0; i < 3; i++) await act(async () => {});
  };
  // One saved try of the first sentence of each pattern given, at `at`.
  const said = async (db: TestDb, chunkIds: string[], at: string, result: 'ok' | 'ng' = 'ok') => {
    const { chunkPhrases } = require('./storage/chunkSets');
    const entries: { chunkId: string; phrase: { id: string } }[] = await chunkPhrases(db);
    for (const id of chunkIds) {
      const e = entries.find((x) => x.chunkId === id)!;
      await db.runAsync('INSERT INTO attempts (id, phraseId, result, at) VALUES (?, ?, ?, ?)', [`used-${id}-${at}`, e.phrase.id, result, at]);
    }
  };
  const openScene = async (sceneId: string) => {
    await screen.findByTestId('home-scenes');
    await fireEvent.press(screen.getByTestId(`home-scene-${sceneId}`));
    await settle();
    await screen.findByTestId('scene-screen');
  };

  test('the scene screen says how many of the patterns of the scene were said, 「この場面で使えた型 N / M」, in the soft words of its line; a miss alone does not count (spec 182)', async () => {
    stubAppState();
    const { db, spy } = await bothSetsDatabase();
    await said(db, daily.chunkIds.slice(0, 2), localIso(3, 1));
    await said(db, [daily.chunkIds[2]], localIso(6, 30), 'ng');
    setNow(WEDNESDAY);
    await render(<App />);
    await openScene('daily');
    const used = screen.getByTestId('scene-screen-used');
    expect(used.props.children).toBe(`この場面で使えた型 2 / ${daily.chunkIds.length}`);
    expect(used.props.maxFontSizeMultiplier).toBe(MAX_FONT_SCALE);
    expect(styleOf(used)).toMatchObject({ color: palette.textSoft, fontSize: 14, lineHeight: 20 });
    expect(styleOf(screen.getByTestId('scene-screen-line'))).toMatchObject({ color: palette.textSoft, fontSize: 14, lineHeight: 20 });
    expect(within(screen.getByTestId('scene-screen-head')).queryAllByRole('button')).toHaveLength(0);
    expect(screen.queryByText(/ポイント|XP|レベル|連続/)).toBeNull();
    await fireEvent.press(screen.getByTestId('back-button'));
    await openScene('work');
    expect(screen.getByTestId('scene-screen-used').props.children).toBe(`この場面で使えた型 0 / ${work.chunkIds.length}`);
    expectEveryTextThemed();
    spy.mockRestore();
  });

  test('この7日間 on home says in how many scenes a pattern was said in the last 7 days, read with この7日間, and says nothing at 0 (spec 182)', async () => {
    stubAppState();
    const { db, spy } = await bothSetsDatabase();
    // 8 days before WEDNESDAY: not in the last 7 days.
    await said(db, [daily.chunkIds[0]], localIso(6, 23));
    setNow(WEDNESDAY);
    // Spec 198 (#762): at 0 it says nothing, neither as a line nor in a label.
    await render(<App />);
    await screen.findByTestId('dash-week');
    expect(screen.queryByTestId('week-scenes')).toBeNull();
    expect(screen.queryByText(/場面で使えました/)).toBeNull();
    expect(screen.queryByLabelText(/場面で使えました/)).toBeNull();
    await screen.unmount();
    await said(db, [work.chunkIds[0], work.chunkIds[1]], localIso(6, 25));
    // The new App opens the same database.
    spy.mockImplementationOnce(async () => db);
    await render(<App />);
    await screen.findByTestId('dash-week');
    const line = screen.getByTestId('week-scenes');
    expect(line.props.children).toBe('1場面で使えました');
    expect(screen.getByLabelText('この7日間、1場面で使えました')).toBe(line);
    expect(line.props.maxFontSizeMultiplier).toBe(MAX_FONT_SCALE);
    // Quiet, as 今週○日 beside the title (spec 147): soft words, 13 / 20.
    expect(styleOf(line)).toMatchObject({ color: palette.textSoft, fontSize: 13, lineHeight: 20 });
    expect(textsIn('dash-week').slice(-1)).toEqual(['1場面で使えました']);
    expect(screen.queryByText(/ポイント|XP|レベル/)).toBeNull();
    spy.mockRestore();
  });

  test('with no pattern said in the last 7 days, この7日間 has no line of the scenes (spec 182)', async () => {
    stubAppState();
    const { db, spy } = await bothSetsDatabase();
    await said(db, [daily.chunkIds[0]], localIso(6, 24));
    await said(db, [work.chunkIds[0]], localIso(6, 30), 'ng');
    setNow(WEDNESDAY);
    await render(<App />);
    await screen.findByTestId('dash-week');
    expect(screen.queryByTestId('week-scenes')).toBeNull();
    expect(screen.queryByText(/場面で使えました/)).toBeNull();
    spy.mockRestore();
  });
});
