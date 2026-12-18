import * as fs from 'fs';
import * as path from 'path';
import { act, fireEvent, render, screen, within } from '@testing-library/react-native';
import { BackHandler, processColor, ScrollView, Share } from 'react-native';
import App from './App';
import { exportText } from './exportText';
import { leafState } from './leafState';
import { expectButton, expectEveryTextThemed, expectText, propsUnder, rootBackground, styleOf } from './lookHelpers.testutil';
import { CHUNK_SET } from './phraseSets/chunkSet';
import { fonts, palette, stickerAt } from './theme';
import { type } from './textStyles';

// A stand-in that shows which style the app asks for.
jest.mock('expo-status-bar', () => {
  const { View } = require('react-native');
  return { StatusBar: (props: { style?: string }) => <View testID="status-bar" barStyle={props.style} /> };
});

// Each App gets its own empty in-memory database; the real one needs the native module.
jest.mock('./storage/openDatabase', () => ({
  openDatabase: () => require('./storage/testDatabase').createTestDatabase(),
}));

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
jest.mock('./storage/settingsRepository', () => {
  const actual = jest.requireActual('./storage/settingsRepository');
  return {
    ...actual,
    settingsRepository: (db: unknown) => {
      const repo = actual.settingsRepository(db);
      return {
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
jest.mock('./storage/phraseRepository', () => {
  const actual = jest.requireActual('./storage/phraseRepository');
  return {
    phraseRepository: (db: unknown) => {
      const repo = actual.phraseRepository(db);
      return {
        ...repo,
        add: async (...args: unknown[]) => {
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

afterEach(() => {
  mockBeforeAddMany = null;
  mockAddManyCalls = 0;
  mockBeforeUpdate = null;
  mockBeforeRemove = null;
  mockUpdateCalls = [];
  mockRemoveCalls = [];
  mockAddedIds = [];
  mockBeforeAdd = null;
  mockBeforeReadDelay = null;
  mockBeforeSetDelay = null;
  mockSetDelayCalls = [];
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

// Waits for a phrase on the practice screen, then lets its answer flow in with fake timers (2000 + 240 ms a word;
// 6000 ms covers every phrase of these tests).
async function reveal() {
  await screen.findByText('言えた');
  if (!fakeTimers) jest.useFakeTimers();
  fakeTimers = true;
  await act(async () => {
    jest.advanceTimersByTime(6000);
  });
}

// Fills the registration screen and presses 登録.
async function register(native: string, target: string) {
  await fireEvent.changeText(screen.getByTestId('native-input'), native);
  await fireEvent.changeText(screen.getByTestId('target-input'), target);
  await fireEvent.press(screen.getByText('登録'));
}

// From the top screen: opens the registration screen, registers one phrase and closes it again.
async function addPhrase(native: string, target: string) {
  await fireEvent.press(screen.getByLabelText('フレーズを足す'));
  await register(native, target);
  await screen.findByText('足しました');
  await fireEvent.press(screen.getByText('閉じる'));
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
  const raw = new DatabaseSync(':memory:');
  const db = {
    async execAsync(sql: string) {
      raw.exec(sql);
    },
    async runAsync(sql: string, params: (string | number)[]) {
      return raw.prepare(sql).run(...params);
    },
    async getAllAsync(sql: string, params: (string | number)[]) {
      return raw.prepare(sql).all(...params);
    },
  };
  await prepareDatabase(db);
  const spy = jest
    .spyOn(jest.requireMock('./storage/openDatabase'), 'openDatabase')
    .mockImplementationOnce(async () => db);
  await render(<App />);
  expect(await screen.findByText(DEFAULT_SET.phrases[0].native)).toBeTruthy();
  expect(screen.getByText('練習する')).toBeTruthy();
  expect(screen.queryByText('最初の1枚から。')).toBeNull();
  spy.mockRestore();
});

test('the top screen shows the app name and the tagline', async () => {
  await render(<App />);
  expect(screen.getByRole('header', { name: 'Hitokotome' })).toBeTruthy();
  expect(screen.queryByText('言えるまで、口に出す。')).toBeNull();
  expect(screen.queryByText('覚えたいフレーズを、そらで言えるまで。')).toBeNull();
});

test('the top screen has no form', async () => {
  await render(<App />);
  await screen.findByText('最初の1枚から。');
  expect(screen.queryByTestId('native-input')).toBeNull();
  expect(screen.queryByTestId('target-input')).toBeNull();
  expect(screen.queryByText('登録')).toBeNull();
  await addPhrase('おはよう', 'Good morning');
  await screen.findByText('Good morning');
  expect(screen.queryByTestId('native-input')).toBeNull();
  expect(screen.queryByTestId('target-input')).toBeNull();
  expect(screen.queryByText('登録')).toBeNull();
});

// The + button as a secondary button: round, with the edge of its kind, and no text.
function expectAddButton() {
  const add = screen.getByTestId('add-button');
  const style = styleOf(add);
  expect(add.props.accessibilityLabel).toBe('フレーズを足す');
  expect(style.backgroundColor).toBe(palette.raised);
  expect(style.borderColor).toBe(palette.raisedEdge);
  expect(style.borderWidth).toBe(3);
  expect(Number(style.borderRadius)).toBeGreaterThanOrEqual(28);
  expect(style.width).toBe(56);
  expect(style.height).toBe(56);
  expect(style.position).toBe('absolute');
  expect(style.right).toBe(0);
  expect(style.top).toBe(0);
  expect(within(add).queryByText(/./)).toBeNull();
  const icon = within(add).getByTestId('icon-plus', { includeHiddenElements: true });
  expect(icon.props.width).toBe(26);
  expect(icon.props.height).toBe(26);
}

test('フレーズを足す is always on the top screen', async () => {
  await render(<App />);
  await screen.findByText('最初の1枚から。');
  expectAddButton();
  await addPhrase('おはよう', 'Good morning');
  await screen.findByText('Good morning');
  expectAddButton();
});

test('練習する in the middle, フレーズを足す as a + button', async () => {
  await render(<App />);
  await screen.findByText('最初の1枚から。');
  expect(screen.queryByText('練習する')).toBeNull();
  await addPhrase('おはよう', 'Good morning');
  await screen.findByText('Good morning');
  expectButton('練習する', 'primary');
  const practise = screen.getByRole('button', { name: '練習する' });
  expect(styleOf(practise).width).toBe(200);
  expect(within(practise).getByTestId('icon-play', { includeHiddenElements: true })).toBeTruthy();
  const row = screen.getByTestId('home-bottom');
  expect(styleOf(row).justifyContent).toBe('center');
  expect(within(row).getByRole('button', { name: '練習する' })).toBeTruthy();
  const order = orderUnder(row as unknown as Instance);
  expect(order.indexOf('練習する')).toBeGreaterThanOrEqual(0);
  expect(order.indexOf('#add-button')).toBeGreaterThan(order.indexOf('練習する'));
  expectAddButton();
  await fireEvent.press(screen.getByLabelText('フレーズを足す'));
  expect(screen.getByRole('header', { name: 'フレーズを足す' })).toBeTruthy();
});

test('the + button with no phrase', async () => {
  await render(<App />);
  await screen.findByText('最初の1枚から。');
  expect(screen.queryByText('練習する')).toBeNull();
  expect(screen.getByTestId('add-button')).toBeTruthy();
  await fireEvent.press(screen.getByTestId('add-button'));
  expect(screen.getByRole('header', { name: 'フレーズを足す' })).toBeTruthy();
});

test('the home screen has no tagline', async () => {
  await render(<App />);
  await screen.findByText('最初の1枚から。');
  await addPhrase('おはよう', 'Good morning');
  await screen.findByText('Good morning');
  expect(screen.queryByText('言えるまで、口に出す。')).toBeNull();
  expect(fs.readFileSync(path.join(__dirname, 'App.tsx'), 'utf8')).not.toContain('言えるまで');
});

test('the empty top screen', async () => {
  await render(<App />);
  expect(await screen.findByText('最初の1枚から。')).toBeTruthy();
  expect(screen.queryByText('まだフレーズがありません')).toBeNull();
  await addPhrase('おはよう', 'Good morning');
  await screen.findByText('Good morning');
  expect(screen.queryByText('最初の1枚から。')).toBeNull();
  expect(screen.queryByText('まだフレーズがありません')).toBeNull();
});

test('the registration screen', async () => {
  await render(<App />);
  await screen.findByText('最初の1枚から。');
  await fireEvent.press(screen.getByLabelText('フレーズを足す'));
  expect(screen.getByRole('header', { name: 'フレーズを足す' })).toBeTruthy();
  expect(screen.getByText('母国語')).toBeTruthy();
  expect(screen.getByText('学習中の言語')).toBeTruthy();
  expect(screen.getByTestId('native-input')).toBeTruthy();
  expect(screen.getByTestId('target-input')).toBeTruthy();
  expect(screen.getByText('登録')).toBeTruthy();
  expect(screen.getByText('閉じる')).toBeTruthy();
  const order = treeOrder();
  expect(order.indexOf('母国語')).toBeLessThan(order.indexOf('#native-input'));
  expect(order.indexOf('学習中の言語')).toBeLessThan(order.indexOf('#target-input'));
  expect(screen.queryByText('Hitokotome')).toBeNull();
  expect(screen.queryByText('言えるまで、口に出す。')).toBeNull();
  expect(screen.queryByRole('button', { name: 'フレーズを足す' })).toBeNull();
  expect(screen.queryByText('練習する')).toBeNull();
  expect(screen.queryByText('最初の1枚から。')).toBeNull();
  expectButton('登録', 'primary');
});

test('a phrase is registered and the screen stays open', async () => {
  await render(<App />);
  await screen.findByText('最初の1枚から。');
  await fireEvent.press(screen.getByLabelText('フレーズを足す'));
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
  await fireEvent.press(screen.getByText('閉じる'));
  await screen.findByText('Thank you');
  expect(screen.getByText('ありがとう')).toBeTruthy();
  expect(screen.getByText('Good morning')).toBeTruthy();
  expect(screen.getByText('おはよう')).toBeTruthy();
  expect(screen.queryByText('未登録の文')).toBeNull();
  expect(screen.queryByText('not registered')).toBeNull();
});

test('the registration screen hides the list', async () => {
  await render(<App />);
  await screen.findByText('最初の1枚から。');
  await addPhrase('おはよう', 'Good morning');
  await screen.findByText('Good morning');
  expect(screen.getAllByTestId('phrase-native').length).toBeGreaterThan(0);
  await fireEvent.press(screen.getByLabelText('フレーズを足す'));
  expect(screen.getByRole('header', { name: 'フレーズを足す' })).toBeTruthy();
  expect(screen.queryByTestId('phrase-native')).toBeNull();
});

test('several phrases in a row', async () => {
  await render(<App />);
  await screen.findByText('最初の1枚から。');
  await fireEvent.press(screen.getByLabelText('フレーズを足す'));
  await register('おはよう', 'Good morning');
  await screen.findByText('足しました');
  await fireEvent.changeText(screen.getByTestId('native-input'), 'ありがとう');
  await fireEvent.changeText(screen.getByTestId('target-input'), 'Thank you');
  await fireEvent.press(screen.getByText('登録'));
  await screen.findByText('足しました');
  await fireEvent.press(screen.getByText('閉じる'));
  await screen.findByText('Thank you');
  expect(screen.getByText('Good morning')).toBeTruthy();
  const natives = screen.getAllByTestId('phrase-native').map((n) => n.props.children);
  expect(natives).toEqual(['ありがとう', 'おはよう']);
  expect(screen.getAllByTestId('leaf-pale')).toHaveLength(2);
});

test('nothing is registered when a field is empty', async () => {
  await render(<App />);
  await screen.findByText('最初の1枚から。');
  await fireEvent.press(screen.getByLabelText('フレーズを足す'));
  await register('おはよう', '   ');
  expect(await screen.findByText('両方の欄を入力してください')).toBeTruthy();
  expect(screen.queryByText('足しました')).toBeNull();
  await register('', 'Good morning');
  expect(screen.getByText('両方の欄を入力してください')).toBeTruthy();
  expect(screen.queryByText('足しました')).toBeNull();
  await fireEvent.press(screen.getByText('閉じる'));
  expect(screen.getByText('最初の1枚から。')).toBeTruthy();
  expect(screen.queryByText('練習する')).toBeNull();
  expect(screen.queryByTestId('phrase-native')).toBeNull();
});

test('the registration screen starts clean', async () => {
  await render(<App />);
  await screen.findByText('最初の1枚から。');
  await fireEvent.press(screen.getByLabelText('フレーズを足す'));
  await register('', '');
  await screen.findByText('両方の欄を入力してください');
  await fireEvent.changeText(screen.getByTestId('native-input'), 'draft');
  await fireEvent.press(screen.getByText('閉じる'));
  expect(screen.getByText('Hitokotome')).toBeTruthy();
  await fireEvent.press(screen.getByLabelText('フレーズを足す'));
  expect(screen.getByTestId('native-input').props.value).toBe('');
  expect(screen.getByTestId('target-input').props.value).toBe('');
  expect(screen.queryByText('両方の欄を入力してください')).toBeNull();
  expect(screen.queryByText('足しました')).toBeNull();
  await register('おはよう', 'Good morning');
  await screen.findByText('足しました');
  await fireEvent.press(screen.getByText('閉じる'));
  await fireEvent.press(screen.getByLabelText('フレーズを足す'));
  expect(screen.queryByText('足しました')).toBeNull();
});

test('newer phrases appear at the top', async () => {
  await render(<App />);
  await screen.findByText('最初の1枚から。');
  await addPhrase('おはよう', 'Good morning');
  await screen.findByText('Good morning');
  await addPhrase('ありがとう', 'Thank you');
  await screen.findByText('Thank you');
  const natives = screen.getAllByTestId('phrase-native').map((n) => n.props.children);
  expect(natives).toEqual(['ありがとう', 'おはよう']);
});

test('a registered phrase is listed with both sentences and the fields are emptied', async () => {
  await render(<App />);
  await screen.findByText('最初の1枚から。');
  await fireEvent.press(screen.getByLabelText('フレーズを足す'));
  await register('  おはよう ', ' Good morning ');
  await screen.findByText('足しました');
  expect(screen.getByTestId('native-input').props.value).toBe('');
  expect(screen.getByTestId('target-input').props.value).toBe('');
  await fireEvent.press(screen.getByText('閉じる'));
  expect(await screen.findByText('Good morning')).toBeTruthy();
  expect(screen.getByText('おはよう')).toBeTruthy();
  expect(screen.queryByText('最初の1枚から。')).toBeNull();
  expect(screen.getByText('練習する')).toBeTruthy();
});

async function startPractice() {
  // Fake timers from the start, so the timers of the practice screen are the fake ones.
  jest.useFakeTimers();
  fakeTimers = true;
  await render(<App />);
  await screen.findByText('最初の1枚から。');
  await addPhrase('おはよう', 'Good morning');
  await screen.findByText('Good morning');
  await fireEvent.press(screen.getByText('練習する'));
  await reveal();
}

test('the title is hidden during practice', async () => {
  await startPractice();
  expect(screen.queryByText('Hitokotome')).toBeNull();
  expect(screen.queryByText('言えるまで、口に出す。')).toBeNull();
  await fireEvent.press(screen.getByLabelText('やめる'));
  expect(await screen.findByText('練習する')).toBeTruthy();
  expect(screen.getByRole('header', { name: 'Hitokotome' })).toBeTruthy();
  expect(screen.queryByText('言えるまで、口に出す。')).toBeNull();
});

test('the list shows the leaf of each phrase', async () => {
  setClock(0);
  await render(<App />);
  await screen.findByText('最初の1枚から。');
  await addPhrase('おはよう', 'Good morning');
  await screen.findByText('Good morning');
  setClock(1);
  await addPhrase('ありがとう', 'Thank you');
  await screen.findByText('Thank you');
  const leaves = screen.getAllByTestId('leaf-pale');
  expect(leaves).toHaveLength(2);
  for (const leaf of leaves) {
    expect(leaf.props.accessibilityLabel).toBe('淡い');
    expect(leaf.props.accessible).toBe(true);
    // The row must not group its children into one accessible element.
    expect(leaf.parent?.props.accessible).toBeFalsy();
  }
  // Oldest new phrase first: おはよう is said, so its leaf turns and the other stays pale.
  await fireEvent.press(screen.getByText('練習する'));
  await reveal();
  await fireEvent.press(screen.getByText('言えた'));
  await reveal();
  await fireEvent.press(screen.getByLabelText('やめる'));
  await screen.findByText('練習する');
  const turning = await screen.findByTestId('leaf-turning');
  expect(turning.props.accessibilityLabel).toBe('色づき始め');
  expect(screen.getAllByTestId('leaf-pale')).toHaveLength(1);
  expect(screen.queryByTestId('leaf-turned')).toBeNull();
});

// Registers two phrases (おはよう first, then ありがとう) and starts practice, which begins with おはよう.
async function startPracticeOfTwo() {
  setClock(0);
  await render(<App />);
  await screen.findByText('最初の1枚から。');
  await addPhrase('おはよう', 'Good morning');
  await screen.findByText('Good morning');
  setClock(1);
  await addPhrase('ありがとう', 'Thank you');
  await screen.findByText('Thank you');
  await fireEvent.press(screen.getByText('練習する'));
}

test('the end of practice lists the leaves that turned', async () => {
  await startPracticeOfTwo();
  // おはよう is said at once.
  await reveal();
  await fireEvent.press(screen.getByText('言えた'));
  // ありがとう is missed until it reaches the limit of 3 showings.
  for (let i = 0; i < 3; i++) {
    await reveal();
    await fireEvent.press(screen.getByText('言えなかった'));
  }
  expect(await screen.findByText('今日、色づいた葉')).toBeTruthy();
  expect(screen.queryByText('おつかれさまでした')).toBeNull();
  expect(screen.queryByText('今日も口に出した。')).toBeNull();
  expect(screen.getAllByTestId('leaf-turning')).toHaveLength(1);
  expect(screen.queryByTestId('leaf-pale')).toBeNull();
  expect(screen.getByText('Good morning')).toBeTruthy();
  expect(screen.getByText('おはよう')).toBeTruthy();
  expect(screen.queryByText('Thank you')).toBeNull();
  expect(screen.queryByText('ありがとう')).toBeNull();
});

test('practice starts with ten phrases, the oldest new one first', async () => {
  setClock(0);
  await render(<App />);
  await screen.findByText('最初の1枚から。');
  for (let i = 0; i < 12; i++) {
    setClock(i);
    await addPhrase(`日本語${i}`, `English ${i}`);
  }
  await screen.findByText('English 11');
  await fireEvent.press(screen.getByText('練習する'));
  expect(await screen.findByText('残り 10')).toBeTruthy();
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
  await screen.findByText('最初の1枚から。');
  await addPhrase('おはよう', 'Good morning');
  await screen.findByText('Good morning');
  setClock(1);
  await addPhrase('ありがとう', 'Thank you');
  await screen.findByText('Thank you');
  setClock(2);
  await fireEvent.press(screen.getByText('練習する'));
  // おはよう (oldest new) is said; ありがとう is missed until the limit of 3 showings.
  await reveal();
  expect(screen.getByText('おはよう')).toBeTruthy();
  await fireEvent.press(screen.getByText('言えた'));
  for (let i = 0; i < 3; i++) {
    await reveal();
    expect(screen.getByText('ありがとう')).toBeTruthy();
    await fireEvent.press(screen.getByText('言えなかった'));
  }
  await fireEvent.press(await screen.findByText('一覧に戻る'));
  await screen.findByText('練習する');
  setClock(3);
  await fireEvent.press(screen.getByText('練習する'));
  await reveal();
  expect(screen.getByText('ありがとう')).toBeTruthy();
  expect(screen.queryByText('おはよう')).toBeNull();
});

test('the end of practice with no leaf turned', async () => {
  await startPractice();
  await fireEvent.press(screen.getByText('言えなかった'));
  for (let i = 0; i < 2; i++) {
    await reveal();
    await fireEvent.press(screen.getByText('言えなかった'));
  }
  expect(await screen.findByText('今日も口に出した。')).toBeTruthy();
  expect(screen.queryByText('今日、色づいた葉')).toBeNull();
  expect(screen.queryByText('おつかれさまでした')).toBeNull();
  expect(screen.queryByTestId('leaf-pale')).toBeNull();
  expect(screen.queryByTestId('leaf-turning')).toBeNull();
  expect(screen.queryByTestId('leaf-turned')).toBeNull();
});

test('a failed save does not turn a leaf', async () => {
  mockBeforeAdd = () => Promise.reject(new Error('disk full'));
  await startPractice();
  await fireEvent.press(screen.getByText('言えた'));
  await fireEvent.press(await screen.findByText('次へ'));
  expect(await screen.findByText('今日も口に出した。')).toBeTruthy();
  expect(screen.queryByText('今日、色づいた葉')).toBeNull();
  expect(screen.queryByText('Good morning')).toBeNull();
  await fireEvent.press(screen.getByText('一覧に戻る'));
  expect(await screen.findByTestId('leaf-pale')).toBeTruthy();
  expect(screen.queryByTestId('leaf-turning')).toBeNull();
});

test('the list shows the new state after practice', async () => {
  await startPractice();
  await fireEvent.press(screen.getByText('言えた'));
  expect(await screen.findByText('今日、色づいた葉')).toBeTruthy();
  await fireEvent.press(screen.getByText('一覧に戻る'));
  expect(await screen.findByText('練習する')).toBeTruthy();
  expect(await screen.findByTestId('leaf-turning')).toBeTruthy();
  expect(screen.queryByTestId('leaf-pale')).toBeNull();
});

test('a phrase that could not be said stays pale', async () => {
  await startPractice();
  await fireEvent.press(screen.getByText('言えなかった'));
  // The phrase comes back with its answer hidden once the save has finished.
  await reveal();
  await fireEvent.press(screen.getByLabelText('やめる'));
  await screen.findByText('練習する');
  expect(screen.getByTestId('leaf-pale')).toBeTruthy();
  expect(screen.queryByText('今日も口に出した。')).toBeNull();
});

test('no mark, pale leaf', async () => {
  await startPractice();
  await fireEvent.press(screen.getByLabelText('やめる'));
  await screen.findByText('Good morning');
  expect(screen.getByTestId('leaf-pale')).toBeTruthy();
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
  await screen.findByText('練習する');
  expect(screen.getByTestId('leaf-pale')).toBeTruthy();
  await act(async () => {
    finishSave();
  });
  expect(await screen.findByTestId('leaf-turning')).toBeTruthy();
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
  await fireEvent.press(screen.getByLabelText('フレーズを足す'));
  await fireEvent.press(screen.getByText('まとめて足す'));
}

async function readText(text: string) {
  await fireEvent.changeText(screen.getByTestId('paste-input'), text);
  await fireEvent.press(screen.getByText('読み取る'));
}

// From a fresh app: opens the paste screen and reads the text, which shows the list of pairs.
async function previewOf(text: string) {
  await render(<App />);
  await screen.findByText('最初の1枚から。');
  await openPaste();
  await readText(text);
}

const nativesOnTop = () => screen.getAllByTestId('phrase-native').map((n) => n.props.children);

test('the registration screen offers pasting', async () => {
  await render(<App />);
  await screen.findByText('最初の1枚から。');
  await fireEvent.press(screen.getByLabelText('フレーズを足す'));
  expectButton('まとめて足す', 'secondary');
  const order = treeOrder();
  expect(order.indexOf('登録')).toBeGreaterThanOrEqual(0);
  expect(order.indexOf('登録')).toBeLessThan(order.indexOf('まとめて足す'));
  expect(order.indexOf('まとめて足す')).toBeLessThan(order.indexOf('閉じる'));
});

test('the paste screen', async () => {
  await render(<App />);
  await screen.findByText('最初の1枚から。');
  await openPaste();
  expect(screen.getByRole('header', { name: 'まとめて足す' })).toBeTruthy();
  expect(screen.getByText('日本語と英語を貼り付ける')).toBeTruthy();
  const input = screen.getByTestId('paste-input');
  expect(input.props.multiline).toBe(true);
  const style = styleOf(input);
  expect(Number(style.maxHeight ?? style.height)).toBeLessThanOrEqual(160);
  expectButton('読み取る', 'primary');
  expect(screen.getByText('閉じる')).toBeTruthy();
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
  await screen.findByText('最初の1枚から。');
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
  await screen.findByText('最初の1枚から。');
  await addPhrase('了解です', 'Got it.');
  await screen.findByText('Got it.');
  await openPaste();
  await readText(THREE);
  await fireEvent.press(screen.getAllByLabelText('外す')[1]);
  await fireEvent.press(screen.getByText('2組を登録'));
  await screen.findByText('練習する');
  expect(await screen.findByText('That helps.')).toBeTruthy();
  expect(nativesOnTop()).toEqual(['聞き取れなかった', '助かります', '了解です']);
  expect(screen.getAllByTestId('leaf-pale')).toHaveLength(3);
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
  await fireEvent.press(screen.getByText('閉じる'));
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
    await screen.findByText('最初の1枚から。');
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
  await fireEvent.press(screen.getByText('閉じる'));
  expect(await screen.findByText('最初の1枚から。')).toBeTruthy();
  expect(screen.queryByTestId('phrase-native')).toBeNull();
  await openPaste();
  expect(screen.getByTestId('paste-input').props.value).toBe('');
  expect(screen.queryByText('組を読み取れませんでした')).toBeNull();
  await readText(THREE);
  await fireEvent.press(screen.getByText('閉じる'));
  expect(await screen.findByText('最初の1枚から。')).toBeTruthy();
  expect(screen.queryByTestId('phrase-native')).toBeNull();
  expect(mockAddManyCalls).toBe(0);
  await openPaste();
  expect(screen.getByTestId('paste-input').props.value).toBe('');
});

test('a failed save leaves the leaf pale', async () => {
  mockBeforeAdd = () => Promise.reject(new Error('disk full'));
  await startPractice();
  await fireEvent.press(screen.getByText('言えた'));
  expect(await screen.findByText('記録できませんでした')).toBeTruthy();
  await fireEvent.press(screen.getByLabelText('やめる'));
  await screen.findByText('練習する');
  await act(async () => {});
  expect(screen.getByTestId('leaf-pale')).toBeTruthy();
  expect(screen.queryByTestId('leaf-turning')).toBeNull();
});

// The new look (spec 013).

const FORTY = 'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれ';

test('the top screen has the new look', async () => {
  await render(<App />);
  await screen.findByText('最初の1枚から。');
  expect(rootBackground()).toBe(palette.ground);
  expect(screen.getByRole('header', { name: 'Hitokotome' })).toBeTruthy();
  expectText('Hitokotome', 'text', 'heavy');
  // One decorative leaf, drawn as 色づいた; it is hidden from accessibility.
  const marks = screen.getAllByTestId('leaf-mark', { includeHiddenElements: true });
  expect(marks).toHaveLength(1);
  expect(propsUnder('leaf-mark').map((p) => p.d)).toContain('M19 30h10a5 5 0 0 1-10 0z');
  // react-native-svg turns a colour into { type: 0, payload: <number> } under Jest.
  const turned = { type: 0, payload: processColor(palette.leafTurned) };
  expect(propsUnder('leaf-mark').map((p) => p.fill)).toContainEqual(turned);
  expect(screen.queryByLabelText('色づいた')).toBeNull();
  await addPhrase('おはよう', 'Good morning');
  await screen.findByText('Good morning');
  expect(screen.getAllByTestId('leaf-mark', { includeHiddenElements: true })).toHaveLength(1);
});

test('the header is small and centred', async () => {
  await render(<App />);
  await screen.findByText('最初の1枚から。');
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
  await screen.findByText('最初の1枚から。');
  await addPhrase(FORTY, 'Good morning');
  await screen.findByText('Good morning');
  const card = screen.getByTestId('phrase-card');
  const style = styleOf(card);
  expect(style.backgroundColor).toBe(palette.sticker1);
  expect(Number(style.borderRadius)).toBeGreaterThanOrEqual(24);
  expect(Number(style.minHeight)).toBeGreaterThanOrEqual(72);
  expect(style.height).toBeUndefined();
  const inside = within(card);
  expect(inside.getByTestId('leaf-pale')).toBeTruthy();
  const native = inside.getByTestId('phrase-native');
  expect(native.props.children).toBe(FORTY);
  expect(native.props.numberOfLines).toBeUndefined();
  expect(inside.getByText('Good morning').props.numberOfLines).toBeUndefined();
});

test('the registration screen has the new look', async () => {
  await render(<App />);
  await screen.findByText('最初の1枚から。');
  await fireEvent.press(screen.getByLabelText('フレーズを足す'));
  expect(rootBackground()).toBe(palette.ground);
  for (const id of ['native-input', 'target-input']) {
    const style = styleOf(screen.getByTestId(id));
    expect(style.backgroundColor).toBe(palette.card);
    expect(style.borderColor).toBe(palette.line);
    expect(Number(style.borderWidth)).toBeGreaterThanOrEqual(2);
    expect(Number(style.borderRadius)).toBeGreaterThanOrEqual(12);
  }
  expect(styleOf(screen.getByRole('button', { name: '閉じる' })).marginTop).toBe(40);
});

test('the paste screen has the new look', async () => {
  await render(<App />);
  await screen.findByText('最初の1枚から。');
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
  for (const [i, card] of cards.entries()) {
    const style = styleOf(card);
    expect(style.backgroundColor).toBe(palette[`sticker${(i % 5) + 1}` as keyof typeof palette]);
    expect(Number(style.borderRadius)).toBeGreaterThanOrEqual(24);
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
  await screen.findByText('最初の1枚から。');
  expectAddButton();
  await addPhrase('おはよう', 'Good morning');
  await screen.findByText('Good morning');
  expectAddButton();
  expectButton('練習する', 'primary');

  await fireEvent.press(screen.getByLabelText('フレーズを足す'));
  expectButton('登録', 'primary');
  expectButton('まとめて足す', 'secondary');
  expectButton('閉じる', 'outline');

  await fireEvent.press(screen.getByText('まとめて足す'));
  expectButton('読み取る', 'primary');
  expectButton('閉じる', 'outline');
  await readText(THREE);
  expectButton('3組を登録', 'primary');
  expectButton('貼り直す', 'secondary');
  expectButton('閉じる', 'outline');
  for (const button of screen.getAllByRole('button', { name: '外す' })) {
    const style = styleOf(button);
    expect([undefined, 'transparent']).toContain(style.backgroundColor);
    expect(style.borderColor).toBe(palette.line);
    expect(style.borderWidth).toBe(2);
    expect(Number(style.minHeight)).toBeGreaterThanOrEqual(44);
    expect(Number(style.borderRadius)).toBeGreaterThanOrEqual(Number(style.minHeight) / 2);
    expect(styleOf(within(button).getByText('外す')).color).toBe(palette.textSoft);
  }
});

test('every text has a palette colour and the typeface', async () => {
  // The empty top screen.
  await render(<App />);
  await screen.findByText('最初の1枚から。');
  expectEveryTextThemed();
  expectText('Hitokotome', 'text', 'heavy');
  expectText('最初の1枚から。', 'textSoft', 'body');

  // The top screen with phrases.
  await addPhrase('おはよう', 'Good morning');
  await screen.findByText('Good morning');
  expectEveryTextThemed();
  expectText('おはよう', 'text', 'body');
  expectText('Good morning', 'textSoft', 'body');
  expectText('練習する', 'text', 'heavy');

  // The registration screen with each of its two messages.
  await fireEvent.press(screen.getByLabelText('フレーズを足す'));
  expectEveryTextThemed();
  expectText('フレーズを足す', 'text', 'heavy');
  expectText('母国語', 'textSoft', 'body');
  expectText('学習中の言語', 'textSoft', 'body');
  expectText('登録', 'text', 'heavy');
  expectText('まとめて足す', 'text', 'heavy');
  expectText('閉じる', 'textSoft', 'body');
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
  expectText('読み取る', 'text', 'heavy');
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
  expectText('3組を登録', 'text', 'heavy');
  expectText('貼り直す', 'text', 'heavy');
  expectText('閉じる', 'textSoft', 'body');
  for (const label of screen.getAllByRole('button', { name: '外す' })) {
    expect(styleOf(within(label).getByText('外す')).color).toBe(palette.textSoft);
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
  await screen.findByText('最初の1枚から。');
  const bar = () => screen.getByTestId('status-bar').props.barStyle;
  expect(bar()).toBe('dark');
  await fireEvent.press(screen.getByLabelText('フレーズを足す'));
  expect(bar()).toBe('dark');
  await fireEvent.press(screen.getByText('まとめて足す'));
  expect(bar()).toBe('dark');
  await readText(THREE);
  expect(bar()).toBe('dark');
  await fireEvent.press(screen.getByText('閉じる'));
  await addPhraseAndPractice();
  expect(bar()).toBe('dark');
});

// Look A (spec 030).

const stickerOf = (n: number) => palette[`sticker${((n - 1) % 5) + 1}` as 'sticker1'];

test('phrases are stickers', async () => {
  await render(<App />);
  await screen.findByText('最初の1枚から。');
  for (let i = 1; i <= 7; i++) await addPhrase(`日本語${i}`, `English ${i}`);
  await screen.findByText('English 7');
  const cards = screen.getAllByTestId('phrase-card');
  expect(cards).toHaveLength(7);
  const expected = [palette.sticker1, palette.sticker2, palette.sticker3, palette.sticker4, palette.sticker5, palette.sticker1, palette.sticker2];
  cards.forEach((card, i) => {
    const style = styleOf(card);
    expect(style.backgroundColor).toBe(expected[i]);
    expect(style.borderWidth).toBe(4);
    expect(style.borderColor).toBe(palette.card);
    expect(Number(style.borderRadius)).toBeGreaterThanOrEqual(18);
  });
});

test('pairs are stickers', async () => {
  const seven = Array.from({ length: 7 }, (_, i) => `日本語${i + 1} / English ${i + 1}`).join('\n');
  await previewOf(seven);
  const cards = screen.getAllByTestId('pair-card');
  expect(cards).toHaveLength(7);
  cards.forEach((card, i) => {
    const style = styleOf(card);
    expect(style.backgroundColor).toBe(stickerOf(i + 1));
    expect(style.borderWidth).toBe(4);
    expect(style.borderColor).toBe(palette.card);
    expect(Number(style.borderRadius)).toBeGreaterThanOrEqual(18);
  });
});

test('the fields', async () => {
  await render(<App />);
  await screen.findByText('最初の1枚から。');
  const check = (id: string) => {
    const style = styleOf(screen.getByTestId(id));
    expect(style.backgroundColor).toBe(palette.card);
    expect(style.borderColor).toBe(palette.line);
    expect(Number(style.borderWidth)).toBeGreaterThanOrEqual(2);
  };
  await addPhrase('おはよう', 'Good morning');
  await screen.findByText('Good morning');
  await fireEvent.press(screen.getByLabelText('フレーズを足す'));
  check('native-input');
  check('target-input');
  await fireEvent.press(screen.getByText('まとめて足す'));
  check('paste-input');
  await fireEvent.press(screen.getByText('閉じる'));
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
  await screen.findByText('最初の1枚から。');
  await addPhrase('おはよう', 'Good morning');
  await screen.findByText('Good morning');
  setClock(1);
  await addPhrase('ありがとう', 'Thank you');
  await screen.findByText('Thank you');
}

async function onePhrase() {
  await render(<App />);
  await screen.findByText('最初の1枚から。');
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
    expect(propsUnder('icon-pencil').map((p) => p.stroke)).toContainEqual({ type: 0, payload: processColor(palette.text) });
    expect(card.props.accessibilityRole).toBeUndefined();
    expect(card.props.accessible).toBeFalsy();
    expect(inside.getByTestId('leaf-pale')).toBeTruthy();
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
  expect(style.fontFamily).toBe(fonts.body);
  expect(style.color).toBe(palette.textSoft);
  expect(style.fontSize).toBe(14);
  const ids = orderUnder(sideOf(0) as unknown as Instance).filter((x) => x.startsWith('#icon-'));
  expect(ids).toEqual(['#icon-pencil']);
  expect(within(cardAt(1)).queryByTestId('said-count')).toBeNull();
  expect(within(cardAt(2)).queryByTestId('said-count')).toBeNull();
});

test('the count follows a practice', async () => {
  await startPractice();
  expect(screen.queryByTestId('said-count')).toBeNull();
  await fireEvent.press(screen.getByText('言えた'));
  await fireEvent.press(await screen.findByText('一覧に戻る'));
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
  expectButton('閉じる', 'outline');
  expect(order.indexOf('保存')).toBeLessThan(order.indexOf('このフレーズを消す'));
  expect(order.indexOf('このフレーズを消す')).toBeLessThan(order.indexOf('閉じる'));
  expect(screen.queryByTestId('phrase-card')).toBeNull();
  expect(screen.queryByText('練習する')).toBeNull();
});

test('a corrected phrase keeps its place and its leaf', async () => {
  await twoPhrases();
  // おはよう, the older one, is said once, so its leaf turns.
  await fireEvent.press(screen.getByText('練習する'));
  await reveal();
  await fireEvent.press(screen.getByText('言えた'));
  await reveal();
  await fireEvent.press(screen.getByLabelText('やめる'));
  await screen.findByTestId('leaf-turning');
  expect(within(cardAt(1)).getByTestId('leaf-turning')).toBeTruthy();

  await fireEvent.press(fixButtonOf(1));
  await fireEvent.changeText(screen.getByTestId('edit-native-input'), ' おはよう！ ');
  await fireEvent.changeText(screen.getByTestId('edit-target-input'), ' Morning! ');
  await fireEvent.press(screen.getByText('保存'));
  await screen.findByText('Morning!');
  expect(mockUpdateCalls).toEqual([[mockAddedIds[0], { native: 'おはよう！', target: 'Morning!' }]]);
  expect(screen.queryByTestId('edit-native-input')).toBeNull();
  expect(nativesOnTop()).toEqual(['ありがとう', 'おはよう！']);
  expect(within(cardAt(1)).getByText('Morning!')).toBeTruthy();
  expect(within(cardAt(1)).getByTestId('leaf-turning')).toBeTruthy();
  expect(within(cardAt(0)).getByTestId('leaf-pale')).toBeTruthy();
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
  await fireEvent.press(screen.getByText('閉じる'));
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
  expect(screen.getByText('閉じる')).toBeTruthy();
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
  await screen.findByText('練習する');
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
  expect(screen.queryByText('練習する')).toBeNull();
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
  await fireEvent.press(screen.getByText('閉じる'));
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
  expectText('保存', 'text', 'heavy');
  expectText('このフレーズを消す', 'textSoft', 'body');
  expectText('閉じる', 'textSoft', 'body');
  await fireEvent.press(screen.getByText('このフレーズを消す'));
  checkScreen();
  expectText('このフレーズを消しますか？', 'text', 'body');
  expectText('練習の記録も消えます。元に戻せません。', 'textSoft', 'body');
  expectText('消さない', 'text', 'heavy');
  expectText('消す', 'text', 'heavy');
});

const shownPhrases = [
  { native: 'ありがとう', target: 'Thank you' },
  { native: 'おはよう', target: 'Good morning' },
];

test('書き出す ends the list', async () => {
  await render(<App />);
  await screen.findByText('最初の1枚から。');
  expect(screen.queryByText('書き出す')).toBeNull();
  await addPhrase('おはよう', 'Good morning');
  await screen.findByText('Good morning');
  setClock(1);
  await addPhrase('ありがとう', 'Thank you');
  await screen.findByText('Thank you');
  expect(screen.getAllByTestId('phrase-card')).toHaveLength(2);
  const button = screen.getByRole('button', { name: '書き出す' });
  type Node = { type: unknown; parent: Node | null };
  let inScroll = false;
  for (let n = (button as unknown as Node).parent; n; n = n.parent) {
    if (n.type === ScrollView || n.type === 'RCTScrollView') inScroll = true;
  }
  expect(inScroll).toBe(true);
  for (const card of screen.getAllByTestId('phrase-card')) {
    expect(within(card).queryByRole('button', { name: '書き出す' })).toBeNull();
  }
  const order = treeOrder();
  expect(order.indexOf('書き出す')).toBeGreaterThan(order.lastIndexOf('#icon-pencil'));
  expect(order.indexOf('#add-button')).toBeGreaterThan(order.indexOf('書き出す'));
  expectButton('書き出す', 'outline');
});

test('書き出す hands the text to the share sheet', async () => {
  const share = jest.spyOn(Share, 'share').mockResolvedValueOnce({ action: Share.sharedAction, activityType: undefined });
  share.mockResolvedValueOnce({ action: Share.dismissedAction, activityType: undefined });
  try {
    await twoPhrases();
    const message = exportText(shownPhrases);
    for (let i = 1; i <= 2; i++) {
      await fireEvent.press(screen.getByRole('button', { name: '書き出す' }));
      expect(share).toHaveBeenCalledTimes(i);
      expect(share).toHaveBeenLastCalledWith({ message });
      expect(screen.getAllByTestId('phrase-card')).toHaveLength(2);
      expect(screen.getByText('ありがとう')).toBeTruthy();
      expect(screen.getByText('Thank you')).toBeTruthy();
      expect(screen.getByText('おはよう')).toBeTruthy();
      expect(screen.getByText('Good morning')).toBeTruthy();
      expect(screen.getByRole('button', { name: '書き出す' })).toBeTruthy();
      expect(screen.queryByText('書き出せませんでした')).toBeNull();
    }
  } finally {
    share.mockRestore();
  }
});

test('a failed share', async () => {
  const share = jest.spyOn(Share, 'share').mockRejectedValueOnce(new Error('no sheet'));
  try {
    await twoPhrases();
    await fireEvent.press(screen.getByRole('button', { name: '書き出す' }));
    expect(await screen.findByText('書き出せませんでした')).toBeTruthy();
    const order = treeOrder();
    expect(order.indexOf('書き出せませんでした')).toBeGreaterThan(order.indexOf('書き出す'));
    let finish!: () => void;
    share.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          finish = () => resolve({ action: Share.sharedAction, activityType: undefined });
        }),
    );
    await fireEvent.press(screen.getByRole('button', { name: '書き出す' }));
    expect(share).toHaveBeenCalledTimes(2);
    expect(screen.queryByText('書き出せませんでした')).toBeNull();
    await act(async () => {
      finish();
    });
    expect(screen.queryByText('書き出せませんでした')).toBeNull();
  } finally {
    share.mockRestore();
  }
});

test('the look of 書き出す', async () => {
  const share = jest.spyOn(Share, 'share').mockRejectedValueOnce(new Error('no sheet'));
  try {
    await twoPhrases();
    await fireEvent.press(screen.getByRole('button', { name: '書き出す' }));
    await screen.findByText('書き出せませんでした');
    expectEveryTextThemed();
    expectButton('書き出す', 'outline');
    expectText('書き出せませんでした', 'textSoft', 'body');
  } finally {
    share.mockRestore();
  }
});

async function addPhraseAndPractice() {
  await addPhrase('おはよう', 'Good morning');
  await screen.findByText('Good morning');
  await fireEvent.press(screen.getByText('練習する'));
  await screen.findByText('言えた');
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

  const expectList = () => {
    expect(screen.getByLabelText('フレーズを足す')).toBeTruthy();
    expect(screen.getByRole('header', { name: 'Hitokotome' })).toBeTruthy();
  };

  test('back on フレーズを足す shows the list', async () => {
    await render(<App />);
    await screen.findByText('最初の1枚から。');
    await fireEvent.press(screen.getByLabelText('フレーズを足す'));
    expect(screen.getByRole('header', { name: 'フレーズを足す' })).toBeTruthy();
    expect(await pressBack()).toBe(true);
    expectList();
    expect(screen.queryByTestId('native-input')).toBeNull();
  });

  test('back on まとめて足す, the text step, shows the list', async () => {
    await render(<App />);
    await screen.findByText('最初の1枚から。');
    await openPaste();
    await fireEvent.changeText(screen.getByTestId('paste-input'), THREE);
    expect(await pressBack()).toBe(true);
    expectList();
    expect(screen.queryByTestId('phrase-card')).toBeNull();
    expect(screen.getByText('最初の1枚から。')).toBeTruthy();
  });

  test('back on まとめて足す, the preview step, shows the list', async () => {
    await previewOf(THREE);
    expect(screen.getByText('3組を登録')).toBeTruthy();
    expect(await pressBack()).toBe(true);
    expectList();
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
    await screen.findByText('言えた');
    expect(await pressBack()).toBe(true);
    expect(await screen.findByText('練習する')).toBeTruthy();
    expectList();
    expect(screen.getAllByTestId('phrase-card')).toHaveLength(2);
    expect(await screen.findByTestId('leaf-turning')).toBeTruthy();
    expect(screen.getAllByTestId('leaf-pale')).toHaveLength(1);
  });

  test('back at the end of practice shows the list', async () => {
    await startPracticeOfTwo();
    await reveal();
    await fireEvent.press(screen.getByText('言えた'));
    for (let i = 0; i < 3; i++) {
      await reveal();
      await fireEvent.press(screen.getByText('言えなかった'));
    }
    expect(await screen.findByText('今日、色づいた葉')).toBeTruthy();
    expect(await pressBack()).toBe(true);
    expect(await screen.findByText('練習する')).toBeTruthy();
    expect(screen.queryByText('今日、色づいた葉')).toBeNull();
    expectList();
  });

  test('back on the list is not handled', async () => {
    await onePhrase();
    expect(handlers.length).toBeGreaterThan(0);
    expect(await pressBack()).toBe(false);
    expectList();
  });
});

// Spec 035: pattern practice from the home screen.
// A database with both sets, made by prepareDatabase as on a first launch; the next App to open the database gets it.
async function bothSetsDatabase() {
  const { DatabaseSync } = require('node:sqlite');
  const { prepareDatabase } = require('./storage/phraseSets');
  const raw = new DatabaseSync(':memory:');
  const db = {
    async execAsync(sql: string) {
      raw.exec(sql);
    },
    async runAsync(sql: string, params: (string | number)[]) {
      return raw.prepare(sql).run(...params);
    },
    async getAllAsync(sql: string, params: (string | number)[]) {
      return raw.prepare(sql).all(...params);
    },
  };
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
  await screen.findByText('練習する');
  expectButton('型の練習', 'secondary');
  const order = treeOrder();
  expect(order.indexOf('型の練習')).toBeGreaterThanOrEqual(0);
  expect(order.indexOf('型の練習')).toBeLessThan(order.indexOf('#add-button'));
  expect(order.indexOf('型の練習')).toBeLessThan(order.indexOf('練習する'));

  await fireEvent.press(screen.getByText('型の練習'));
  expect(await screen.findByText(PATTERN_CARD_TEXT)).toBeTruthy();
  expect(within(screen.getByTestId('pattern-card')).getByText("Once we know ~, I'll ~")).toBeTruthy();
  expect(screen.getByText('残り 10')).toBeTruthy();
  expect(screen.queryByText('Hitokotome')).toBeNull();

  await fireEvent.press(screen.getByLabelText('やめる'));
  expect(await screen.findByText('練習する')).toBeTruthy();
  expect(screen.getByText('型の練習')).toBeTruthy();
  expect(screen.getByRole('header', { name: 'Hitokotome' })).toBeTruthy();
  spy.mockRestore();
});

test('no pattern practice without the chunk set', async () => {
  await render(<App />);
  await screen.findByText('最初の1枚から。');
  expect(screen.queryByText('型の練習')).toBeNull();
  await addPhrase('おはよう', 'Good morning');
  await screen.findByText('Good morning');
  expect(screen.getByText('練習する')).toBeTruthy();
  expect(screen.queryByText('型の練習')).toBeNull();
  jest.useFakeTimers();
  fakeTimers = true;
  await fireEvent.press(screen.getByText('練習する'));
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
  await screen.findByText('練習する');
  await fireEvent.press(screen.getByText('型の練習'));
  for (let pattern = 0; pattern < 5; pattern++) {
    await screen.findByText(PATTERN_CARD_TEXT);
    await passCard();
    for (let phrase = 0; phrase < 2; phrase++) {
      await reveal();
      await fireEvent.press(screen.getByText('言えた'));
    }
  }
  expect(await screen.findByText('今日、色づいた葉')).toBeTruthy();
  const first = CHUNK_SET.chunks.slice(0, 5).flatMap((c) => c.phrases);
  expect(first).toHaveLength(10);
  expect(screen.getAllByTestId('leaf-turning')).toHaveLength(10);
  for (const p of first) expect(screen.getByText(p.target)).toBeTruthy();

  await fireEvent.press(screen.getByText('一覧に戻る'));
  await screen.findByText('練習する');
  const state = leafState([{ result: 'ok', at: new Date().toISOString() }]);
  const cards = screen.getAllByTestId('phrase-card');
  for (const p of first) {
    const card = cards.find((c) => within(c).queryByText(p.target) !== null);
    expect(card).toBeTruthy();
    expect(within(card!).getByTestId(`leaf-${state}`)).toBeTruthy();
  }
  expect(screen.getAllByTestId(`leaf-${state}`)).toHaveLength(10);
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
  [1000, 2000, 3000, 5000].filter((ms) => screen.getByTestId(`delay-${ms}`).props.accessibilityState?.checked === true);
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
  await screen.findByText('最初の1枚から。');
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
  expect(screen.getByTestId('settings-button')).toBeTruthy();
  await fireEvent.press(screen.getByLabelText('フレーズを足す'));
  expect(screen.queryByTestId('settings-button')).toBeNull();
  await fireEvent.press(screen.getByText('まとめて足す'));
  expect(screen.queryByTestId('settings-button')).toBeNull();
  await fireEvent.changeText(screen.getByTestId('paste-input'), 'こんにちは\nHello');
  await fireEvent.press(screen.getByText('読み取る'));
  expect(screen.getByText('1組を登録')).toBeTruthy();
  expect(screen.queryByTestId('settings-button')).toBeNull();
  await fireEvent.press(screen.getByText('閉じる'));
  expect(screen.getByTestId('settings-button')).toBeTruthy();
  await fireEvent.press(screen.getByLabelText('直す'));
  expect(screen.queryByTestId('settings-button')).toBeNull();
  await fireEvent.press(screen.getByText('閉じる'));

  // Practising.
  jest.useFakeTimers();
  fakeTimers = true;
  await fireEvent.press(screen.getByText('練習する'));
  expect(screen.getByTestId('native-sentence')).toBeTruthy();
  expect(screen.queryByTestId('settings-button')).toBeNull();
});

test('the settings screen', async () => {
  await render(<App />);
  await screen.findByText('最初の1枚から。');
  await addPhrase('おはよう', 'Good morning');
  await screen.findByText('Good morning');
  await openSettings();

  const back = screen.getByTestId('back-button');
  expect(back.props.accessibilityRole).toBe('button');
  expect(back.props.accessibilityLabel).toBe('戻る');
  expect(styleOf(back)).toMatchObject({ width: 44, height: 44 });
  expect(within(back).getByTestId('icon-back', { includeHiddenElements: true }).props.width).toBe(24);
  expect(propsUnder('icon-back').map((p) => p.stroke)).toContainEqual({ type: 0, payload: processColor(palette.text) });
  const title = screen.getByRole('header', { name: '設定' });
  expect(styleOf(title)).toMatchObject({ fontFamily: fonts.heavy, color: palette.text, fontSize: 20 });
  expect(screen.getByText('答えが出るまでの時間')).toBeTruthy();
  expect(styleOf(screen.getByText('答えが出るまでの時間'))).toMatchObject({ fontFamily: fonts.heavy, fontSize: 16 });

  const radios = screen.getAllByRole('radio');
  expect(radios).toHaveLength(4);
  for (const [ms, label] of [[1000, '1秒'], [2000, '2秒'], [3000, '3秒'], [5000, '5秒']] as const) {
    expect(within(screen.getByTestId(`delay-${ms}`)).getByText(label)).toBeTruthy();
  }
  expect(checkedDelays()).toEqual([2000]);
  for (const ms of [1000, 2000, 3000, 5000]) {
    const choice = screen.getByTestId(`delay-${ms}`);
    expect(choice.props.accessibilityRole).toBe('radio');
    expect(choice.props.accessibilityState).toMatchObject({ checked: ms === 2000 });
    expect(styleOf(choice)).toMatchObject({ height: 48, borderRadius: 24, flex: 1 });
  }
  const panel = screen.getByTestId('delay-1000').parent!;
  expect(styleOf(panel)).toMatchObject({ backgroundColor: palette.card, borderRadius: 24, padding: 16, flexDirection: 'row' });
  expect(within(panel).getAllByRole('radio')).toHaveLength(4);
  const hint = screen.getByText('日本語が出てから、英語が流れはじめるまで。');
  expect(styleOf(hint)).toMatchObject(type.soft);

  expect(screen.queryByTestId('phrase-card')).toBeNull();
  expect(screen.queryByText('練習する')).toBeNull();
  expect(screen.queryByText('Hitokotome')).toBeNull();
  expect(screen.queryByTestId('settings-button')).toBeNull();
  expect(screen.queryByText('保存できませんでした')).toBeNull();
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
    await screen.findByText('最初の1枚から。');
    await addPhrase('おはよう', 'Good morning');
    await screen.findByText('Good morning');

    await openSettings();
    expect(screen.getByTestId('back-button')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('back-button'));
    expect(screen.queryByTestId('back-button')).toBeNull();
    expect(screen.getByRole('header', { name: 'Hitokotome' })).toBeTruthy();
    expect(screen.getByText('Good morning')).toBeTruthy();
    expect(screen.getByText('練習する')).toBeTruthy();

    await openSettings();
    expect(await pressBack()).toBe(true);
    expect(screen.queryByTestId('back-button')).toBeNull();
    expect(screen.getByRole('header', { name: 'Hitokotome' })).toBeTruthy();
    expect(screen.getByText('Good morning')).toBeTruthy();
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
  await screen.findByText('最初の1枚から。');
  await addPhrase('おはよう', 'Good morning');
  await screen.findByText('Good morning');
  await openSettings();
  expect(checkedDelays()).toEqual([2000]);

  // It is shown chosen at once, before the save has finished.
  const save = deferredPromise();
  mockBeforeSetDelay = () => save.promise;
  await fireEvent.press(within(screen.getByTestId('delay-3000')).getByText('3秒'));
  expect(checkedDelays()).toEqual([3000]);
  expect(mockSetDelayCalls).toEqual([3000]);
  await act(async () => {
    save.resolve();
  });
  expect(checkedDelays()).toEqual([3000]);
  expect(await db.getAllAsync('SELECT key, value FROM settings', [])).toEqual([{ key: 'answerDelayMs', value: '3000' }]);

  await fireEvent.press(screen.getByTestId('back-button'));
  await fireEvent.press(screen.getByText('練習する'));
  expect(screen.getByTestId('native-sentence')).toBeTruthy();
  await act(async () => {
    jest.advanceTimersByTime(2999);
  });
  expect(screen.queryByTestId('answer-word-fresh')).toBeNull();
  await act(async () => {
    jest.advanceTimersByTime(1);
  });
  expect(screen.getByTestId('answer-word-fresh')).toBeTruthy();
  await screen.unmount();

  // A new App on the same database.
  await render(<App />);
  await screen.findByText('Good morning');
  await openSettings();
  expect(checkedDelays()).toEqual([3000]);
  spy.mockRestore();
});

test('a practice started before the stored delay is read uses 2000', async () => {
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
  await fireEvent.press(await screen.findByText('練習する'));
  await act(async () => {
    jest.advanceTimersByTime(1999);
  });
  expect(screen.queryByTestId('answer-word-fresh')).toBeNull();
  await act(async () => {
    jest.advanceTimersByTime(1);
  });
  expect(screen.getByTestId('answer-word-fresh')).toBeTruthy();
  await act(async () => {
    read.resolve();
  });
  spy.mockRestore();
});

test('a failed save of the delay', async () => {
  await render(<App />);
  await screen.findByText('最初の1枚から。');
  await openSettings();
  expect(checkedDelays()).toEqual([2000]);
  expect(screen.queryByText('保存できませんでした')).toBeNull();

  mockBeforeSetDelay = async () => {
    throw new Error('disk full');
  };
  await fireEvent.press(screen.getByTestId('delay-3000'));
  expect(await screen.findByText('保存できませんでした')).toBeTruthy();
  expect(styleOf(screen.getByText('保存できませんでした'))).toMatchObject(type.soft);
  expect(checkedDelays()).toEqual([2000]);
  const order = treeOrder();
  expect(order.indexOf('日本語が出てから、英語が流れはじめるまで。')).toBeLessThan(order.indexOf('保存できませんでした'));

  mockBeforeSetDelay = null;
  await fireEvent.press(screen.getByTestId('delay-5000'));
  await act(async () => {});
  expect(screen.queryByText('保存できませんでした')).toBeNull();
  expect(checkedDelays()).toEqual([5000]);
});

test('the look of the choices', async () => {
  await render(<App />);
  await screen.findByText('最初の1枚から。');
  await openSettings();
  await fireEvent.press(screen.getByTestId('delay-3000'));
  await act(async () => {});
  expect(checkedDelays()).toEqual([3000]);
  expectEveryTextThemed();
  const chosen = styleOf(screen.getByTestId('delay-3000'));
  expect(chosen.backgroundColor).toBe(palette.accent);
  expect(chosen.borderColor).toBe(palette.accentEdge);
  expect(styleOf(screen.getByText('3秒'))).toMatchObject({ color: palette.text, fontFamily: fonts.heavy });
  for (const [ms, label] of [[1000, '1秒'], [2000, '2秒'], [5000, '5秒']] as const) {
    const style = styleOf(screen.getByTestId(`delay-${ms}`));
    expect([undefined, 'transparent']).toContain(style.backgroundColor);
    expect(style.borderColor).toBe(palette.line);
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
  await openSettings();
  await fireEvent.press(screen.getByTestId('phrase-sets-row'));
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

  test('the phrase sets row', async () => {
    const { db, spy } = await preparedDatabase();
    await render(<App />);
    await screen.findByText(DEFAULT_FIRST);
    await openSettings();

    const label = screen.getByText('フレーズ');
    expect(styleOf(label)).toMatchObject({ fontFamily: fonts.heavy, fontSize: 16 });
    const row = screen.getByTestId('phrase-sets-row');
    expect(row.props.accessibilityRole).toBe('button');
    expect(row.props.accessibilityLabel).toBe('フレーズ集');
    expect(screen.getByRole('button', { name: 'フレーズ集' })).toBe(row);
    expect(styleOf(row)).toMatchObject({ backgroundColor: palette.card, borderRadius: 24, minHeight: 64 });
    const order = treeOrder();
    expect(order.indexOf('日本語が出てから、英語が流れはじめるまで。')).toBeLessThan(order.indexOf('フレーズ'));
    expect(order.indexOf('フレーズ')).toBeLessThan(order.indexOf('#phrase-sets-row'));
    expect(styleOf(within(row).getByText('フレーズ集')).fontSize).toBe(18);
    expect(styleOf(within(row).getByText('2つ'))).toMatchObject(type.soft);
    const chevron = within(row).getByTestId('icon-chevron', { includeHiddenElements: true });
    expect(chevron.props.width).toBe(22);
    expect(propsUnder('icon-chevron').map((p) => p.stroke)).toContainEqual({ type: 0, payload: processColor(palette.textSoft) });

    await fireEvent.press(row);
    expect(screen.getByRole('header', { name: 'フレーズ集' })).toBeTruthy();
    expect(screen.queryByText('答えが出るまでの時間')).toBeNull();

    // A set that is off still counts.
    await fireEvent.press(screen.getByTestId('set-switch-chunks-1'));
    await act(async () => {});
    await fireEvent.press(screen.getByTestId('back-button'));
    expect(within(screen.getByTestId('phrase-sets-row')).getByText('2つ')).toBeTruthy();
    expect(await setCount(db, 'chunks-1')).toBe(64);
    spy.mockRestore();
  });

  test('the phrase sets row counts the sets that have phrases', async () => {
    const { db, spy } = await preparedDatabase();
    await db.runAsync('DELETE FROM phrases WHERE setId = ?', ['chunks-1']);
    await render(<App />);
    await screen.findByText(DEFAULT_FIRST);
    await openSettings();
    expect(within(screen.getByTestId('phrase-sets-row')).getByText('1つ')).toBeTruthy();
    // Off or on, the count is the same.
    await fireEvent.press(screen.getByTestId('phrase-sets-row'));
    await fireEvent.press(screen.getByTestId('set-switch-default'));
    await act(async () => {});
    await fireEvent.press(screen.getByTestId('back-button'));
    expect(within(screen.getByTestId('phrase-sets-row')).getByText('1つ')).toBeTruthy();
    spy.mockRestore();
  });

  test('the phrase sets row with no set', async () => {
    const { db, spy } = await preparedDatabase();
    await db.runAsync('DELETE FROM phrases WHERE setId IS NOT NULL', []);
    await render(<App />);
    await screen.findByText('最初の1枚から。');
    await openSettings();
    expect(within(screen.getByTestId('phrase-sets-row')).getByText('なし')).toBeTruthy();
    spy.mockRestore();
  });

  test('back from the phrase sets', async () => {
    const { spy } = await preparedDatabase();
    await render(<App />);
    await screen.findByText(DEFAULT_FIRST);
    await openSets();
    const back = screen.getByTestId('back-button');
    expect(back.props.accessibilityRole).toBe('button');
    expect(back.props.accessibilityLabel).toBe('戻る');
    await fireEvent.press(back);
    expect(screen.getByRole('header', { name: '設定' })).toBeTruthy();
    expect(screen.getByTestId('phrase-sets-row')).toBeTruthy();

    await fireEvent.press(screen.getByTestId('phrase-sets-row'));
    expect(screen.getByRole('header', { name: 'フレーズ集' })).toBeTruthy();
    expect(await pressBack()).toBe(true);
    expect(screen.getByRole('header', { name: '設定' })).toBeTruthy();
    expect(screen.queryByTestId('set-default')).toBeNull();
    spy.mockRestore();
  });

  // ---- Spec 044: tags on phrase sets ----

  const filterIds = () => screen.getAllByTestId(/^tag-filter-/).map((n) => n.props.testID as string);
  const expectChip = (chip: { props: { style?: unknown; accessibilityState?: unknown } }, on: boolean) => {
    const style = styleOf(chip);
    expect(style).toMatchObject({ height: 40, borderRadius: 20 });
    if (on) {
      expect(style).toMatchObject({ backgroundColor: palette.accent, borderColor: palette.accentEdge });
    } else {
      expect(style).toMatchObject({ borderWidth: 2, borderColor: palette.line });
      expect([undefined, 'transparent']).toContain(style.backgroundColor);
    }
  };
  const chipText = (chip: Parameters<typeof within>[0], text: string) => styleOf(within(chip).getByText(text));
  const openedSets = async () => {
    const made = await preparedDatabase();
    await render(<App />);
    await screen.findByText(DEFAULT_FIRST);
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
    expect(chipText(all, 'すべて')).toMatchObject({ fontFamily: fonts.heavy });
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
    ['chunks-1', '型で言う', '32の型・64フレーズ', palette.sticker5],
  ] as const;
  const isChecked = (id: string) => screen.getByTestId(`set-switch-${id}`).props.accessibilityState?.checked;
  const hasMask = (card: Parameters<typeof within>[0]) => within(card).queryByTestId('leaf-mask', { includeHiddenElements: true }) !== null;

  test('the sets in the app', async () => {
    const { spy } = await openedSets();
    for (const [id, name, size, colour] of SETS) {
      const card = screen.getByTestId(`set-${id}`);
      expect(styleOf(card)).toMatchObject({ backgroundColor: colour, borderColor: palette.card, borderWidth: 4, borderRadius: 28 });
      expect(styleOf(card).borderStyle).not.toBe('dashed');
      expect(within(card).getByTestId('leaf-mark', { includeHiddenElements: true })).toBeTruthy();
      expect(hasMask(card)).toBe(false);
      expect(styleOf(within(card).getByText(name))).toMatchObject({ fontFamily: fonts.heavy, fontSize: 18 });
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
        borderRadius: 14,
        borderWidth: 2,
        borderColor: palette.line,
        backgroundColor: palette.leafTurned,
      });
      expect(styleOf(within(sw).getByTestId(`set-switch-knob-${id}`))).toMatchObject({
        width: 20,
        height: 20,
        borderRadius: 10,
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
    expect(propsUnder('icon-chevron').map((p) => p.stroke)).toContainEqual({ type: 0, payload: processColor(palette.textSoft) });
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
          expect(c.chip).toMatchObject({ borderRadius: 10, overflow: 'hidden' });
          expect(c.layer).toMatchObject({ backgroundColor: palette.card, opacity: 0.7 });
          expect(c.textStyle).toMatchObject({ fontSize: 12, color: palette.textSoft });
        }
        const order = treeOrder();
        expect(order.indexOf(`#set-tags-${id}`)).toBeGreaterThan(order.indexOf(id === 'default' ? '30フレーズ' : '32の型・64フレーズ'));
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
    await screen.findByText('最初の1枚から。');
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
    await screen.findByText(DEFAULT_FIRST);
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
    expect(styleOf(card)).toMatchObject({ backgroundColor: palette.card, borderStyle: 'dashed', borderWidth: 2, borderColor: palette.textSoft, borderRadius: 28 });
    expect(styleOf(within(card).getByText('型で言う')).color).toBe(palette.textSoft);
    expect(styleOf(within(card).getByText('32の型・64フレーズ')).color).toBe(palette.textSoft);
    expect(hasMask(card)).toBe(true);
    expect(hasMask(screen.getByTestId('set-default'))).toBe(false);
    // The other set is as it was.
    expect(isChecked('default')).toBe(true);
    expect(styleOf(screen.getByTestId('set-default')).backgroundColor).toBe(palette.sticker4);

    // The home list: the phrases of the set keep their cards, pencil and count; only the leaf is masked.
    await fireEvent.press(screen.getByTestId('back-button'));
    await fireEvent.press(screen.getByTestId('back-button'));
    await screen.findByText(DEFAULT_FIRST);
    const cards = () => screen.getAllByTestId('phrase-card');
    const chunkCard = () => cards().find((c) => within(c).queryByText(chunk.target) !== null)!;
    expect(within(chunkCard()).getByTestId('leaf-off')).toBeTruthy();
    expect(within(chunkCard()).getByTestId('leaf-off').props.accessibilityLabel).toBe('OFF');
    expect(within(chunkCard()).getByRole('button', { name: '直す' })).toBeTruthy();
    expect(within(chunkCard()).getByTestId('said-count').props.children).toBe('1回');
    const defaultCard = cards().find((c) => within(c).queryByText(DEFAULT_FIRST) !== null)!;
    expect(within(defaultCard).queryByTestId('leaf-off')).toBeNull();
    expect(screen.getAllByTestId('leaf-off')).toHaveLength(64);

    // Turning the set on again gives the leaves back.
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
    await fireEvent.press(screen.getByTestId('back-button'));
    await fireEvent.press(screen.getByTestId('back-button'));
    expect(screen.queryByTestId('leaf-off')).toBeNull();
    expect(await db.getAllAsync('SELECT setId FROM set_off', [])).toEqual([]);
    expect(await setCount(db, 'chunks-1')).toBe(64);
    spy.mockRestore();
  });

  test('a masked leaf keeps its count', async () => {
    const { db, spy } = await preparedDatabase();
    const chunk = ((await db.getAllAsync('SELECT id, target FROM phrases WHERE setId = ? LIMIT 1', ['chunks-1'])) as { id: string; target: string }[])[0];
    await db.runAsync('INSERT INTO attempts (id, phraseId, result, at) VALUES (?, ?, ?, ?)', ['seed-1', chunk.id, 'ok', new Date().toISOString()]);
    await db.runAsync('INSERT INTO set_off (setId) VALUES (?)', ['chunks-1']);
    await render(<App />);
    await screen.findByText(DEFAULT_FIRST);
    const card = screen.getAllByTestId('phrase-card').find((c) => within(c).queryByText(chunk.target) !== null)!;
    expect(within(card).getByTestId('leaf-off')).toBeTruthy();
    expect(within(card).getByTestId('said-count').props.children).toBe('1回');
    expect(within(card).getByRole('button', { name: '直す' })).toBeTruthy();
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
      await screen.findByText('練習する');
      expect(screen.queryByText('型の練習')).toBeNull();
      await fireEvent.press(screen.getByText('練習する'));
      await reveal();
      expect(screen.getByTestId('native-sentence').props.children).toBe('おはよう');
      await fireEvent.press(screen.getByText('言えた'));
      // The only phrase that is on is done: no phrase of the set that is off came after it.
      expect(await screen.findByText('今日、色づいた葉')).toBeTruthy();
      expect(screen.getAllByTestId('leaf-turning')).toHaveLength(1);
      expect(screen.getByText('Good morning')).toBeTruthy();
      spy.mockRestore();
    });

    test('practice with the set on has both', async () => {
      const { spy } = await onlyChunksAndOwn();
      jest.useFakeTimers();
      fakeTimers = true;
      await render(<App />);
      await screen.findByText('練習する');
      expect(screen.getByText('型の練習')).toBeTruthy();
      spy.mockRestore();
    });

    test('nothing to practise with every set off', async () => {
      const { db, spy } = await preparedDatabase();
      await db.runAsync('INSERT INTO set_off (setId) VALUES (?), (?)', ['default', 'chunks-1']);
      await render(<App />);
      await screen.findByText(DEFAULT_FIRST);
      expect(screen.queryByText('練習する')).toBeNull();
      expect(screen.queryByText('型の練習')).toBeNull();
      // The list is still there, masked.
      expect(screen.getAllByTestId('phrase-card')).toHaveLength(94);
      expect(screen.getAllByTestId('leaf-off')).toHaveLength(94);

      // Turning one on brings the buttons back, with no restart.
      await openSets();
      await fireEvent.press(screen.getByTestId('set-switch-default'));
      await act(async () => {});
      await fireEvent.press(screen.getByTestId('back-button'));
      await fireEvent.press(screen.getByTestId('back-button'));
      expect(screen.getByText('練習する')).toBeTruthy();
      expect(screen.queryByText('型の練習')).toBeNull();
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
      await screen.findByText('おはよう');
      expect(screen.getByText('練習する')).toBeTruthy();
      expect(screen.queryByText('型の練習')).toBeNull();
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
    await screen.findByText('ありがとう');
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
    await screen.findByText('ありがとう');
    await openSets();
    const card = screen.getByTestId('set-mine');
    expect(styleOf(card)).toMatchObject({ backgroundColor: palette.sticker1, borderColor: palette.card, borderWidth: 4, borderRadius: 28 });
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
    await screen.findByText('ありがとう');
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
    expect(styleOf(screen.getByRole('header', { name: '会議のひとこと' }))).toMatchObject({ fontFamily: fonts.heavy, fontSize: 20 });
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
    expect(screen.queryByText('書き出す')).toBeNull();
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
    expect(screen.queryByText('書き出す')).toBeNull();
    expect(screen.queryByRole('switch')).toBeNull();
    expect(screen.queryByText('アプリに入っているフレーズ集は、直したりフレーズを足したりできません。')).toBeNull();
    expect(screen.queryByText('最初の1枚から。')).toBeNull();
    // Only the header's back button is at the top.
    expect(screen.queryByTestId('settings-button')).toBeNull();
    spy.mockRestore();
  });

  test('adding, editing and deleting from 自分のフレーズ', async () => {
    const { spy } = await openedMine();
    await fireEvent.press(screen.getByTestId('set-add-phrase'));
    expect(screen.getByRole('header', { name: 'フレーズを足す' })).toBeTruthy();
    await register('駅はどこですか', 'Where is the station?');
    await screen.findByText('足しました');
    await fireEvent.press(screen.getByText('閉じる'));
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
    await screen.findByText(DEFAULT_FIRST);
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
    await screen.findByText('ありがとう');
    await openSets();
    await fireEvent.press(screen.getByTestId('set-open-chunks-1'));
    expect(screen.getAllByTestId('phrase-card')).toHaveLength(64);
    expect(screen.getAllByTestId('leaf-off')).toHaveLength(64);
    await fireEvent.press(screen.getByTestId('back-button'));
    await fireEvent.press(screen.getByTestId('set-switch-mine'));
    await act(async () => {});
    await fireEvent.press(screen.getByTestId('set-open-mine'));
    expect(screen.getAllByTestId('phrase-card')).toHaveLength(2);
    expect(screen.getAllByTestId('leaf-off')).toHaveLength(2);
    spy.mockRestore();
  });

  test('back from the contents', async () => {
    const { spy } = await withOwn();
    await render(<App />);
    await screen.findByText('ありがとう');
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
    await screen.findByText('練習する');
    expect(screen.queryByTestId('leaf-off')).toBeNull();
    await openSets();
    await fireEvent.press(screen.getByTestId('set-switch-mine'));
    await act(async () => {});
    expect(await db.getAllAsync('SELECT setId FROM set_off', [])).toEqual([{ setId: 'mine' }]);
    await fireEvent.press(screen.getByTestId('back-button'));
    await fireEvent.press(screen.getByTestId('back-button'));
    // No phrase to practise, and the leaf is masked.
    expect(screen.queryByText('練習する')).toBeNull();
    expect(screen.getAllByTestId('leaf-off')).toHaveLength(1);

    // On again: practised, not masked.
    await openSets();
    await fireEvent.press(screen.getByTestId('set-switch-mine'));
    await act(async () => {});
    await fireEvent.press(screen.getByTestId('back-button'));
    await fireEvent.press(screen.getByTestId('back-button'));
    expect(screen.queryByTestId('leaf-off')).toBeNull();
    await fireEvent.press(screen.getByText('練習する'));
    await reveal();
    expect(screen.getByTestId('native-sentence').props.children).toBe('おはよう');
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
      fontFamily: fonts.body,
      fontSize: 16,
      color: palette.text,
      minHeight: 48,
      paddingHorizontal: 16,
      backgroundColor: palette.card,
      borderWidth: 2,
      borderColor: palette.line,
      borderRadius: 24,
    });
  };
  const expectChoice = (tag: string, on: boolean) => {
    const chip = choice(tag);
    expect(chip.props.accessibilityRole).toBe('checkbox');
    expect(chip.props.accessibilityState).toMatchObject({ checked: on });
    expect(styleOf(chip)).toMatchObject({ height: 40, borderRadius: 20, paddingHorizontal: 16 });
    if (on) {
      expect(styleOf(chip)).toMatchObject({ backgroundColor: palette.accent, borderWidth: 3, borderColor: palette.accentEdge });
      expect(chipText(chip, tag)).toMatchObject({ fontFamily: fonts.heavy, fontSize: 15, color: palette.text });
    } else {
      expect(styleOf(chip)).toMatchObject({ borderWidth: 2, borderColor: palette.line });
      expect([undefined, 'transparent']).toContain(styleOf(chip).backgroundColor);
      expect(chipText(chip, tag)).toMatchObject({ fontFamily: fonts.body, fontSize: 15, color: palette.textSoft });
    }
  };
  // The contents of a set of one's own, from the top screen.
  const openedOwn = async (name = '旅行で使う', tags: string[] = ['日常'], phrases: [string, string][] = THREE_PHRASES) => {
    const made = await preparedDatabase();
    const id = await seedSet(made.db, name, tags, phrases);
    await render(<App />);
    await screen.findByText(DEFAULT_FIRST);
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
    expect(styleOf(create)).toMatchObject({ backgroundColor: palette.raised, borderColor: palette.raisedEdge, borderWidth: 3 });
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
      borderTopWidth: 4,
      borderTopColor: palette.card,
      borderTopLeftRadius: 32,
      borderTopRightRadius: 32,
      gap: 14,
      padding: 24,
      paddingBottom: 40,
    });
    expect(styleOf(screen.getByTestId('set-shade'))).toMatchObject({ backgroundColor: palette.text, opacity: 0.45, position: 'absolute' });
    expect(styleOf(inSheet().getByText('新しいフレーズ集'))).toMatchObject({ fontFamily: fonts.heavy, fontSize: 18 });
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
    expect(styleOf(add)).toMatchObject({ height: 40, borderRadius: 20, borderWidth: 2, borderStyle: 'dashed', borderColor: palette.line });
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
    await screen.findByText(DEFAULT_FIRST);
    await openSets();
    const order = treeOrder();
    const positions = ['#set-default', '#set-chunks-1', ...ids.map((id) => `#set-${id}`), '#set-mine', '#set-create'].map((x) => order.indexOf(x));
    expect(positions.every((p) => p >= 0)).toBe(true);
    expect([...positions].sort((a, b) => a - b)).toEqual(positions);
    const colours = [palette.sticker2, palette.sticker3, palette.sticker4, palette.sticker5, palette.sticker2];
    ids.forEach((id, i) => {
      const card = screen.getByTestId(`set-${id}`);
      expect(styleOf(card)).toMatchObject({ backgroundColor: colours[i], borderColor: palette.card, borderWidth: 4, borderRadius: 28 });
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
    await screen.findByText('練習する');
    expect(screen.queryByTestId('leaf-off')).toBeNull();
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
      borderRadius: 28,
    });
    expect(styleOf(within(screen.getByTestId(`set-${id}`)).getByText('旅行で使う')).color).toBe(palette.textSoft);
    expect(hasMask(screen.getByTestId(`set-${id}`))).toBe(true);
    expect(styleOf(screen.getByTestId(`set-switch-track-${id}`)).backgroundColor).toBe(palette.leafOff);
    expect(await db.getAllAsync('SELECT setId FROM set_off', [])).toEqual([{ setId: id }]);

    // The phrases keep their cards; practice leaves them out.
    await fireEvent.press(screen.getByTestId('back-button'));
    await fireEvent.press(screen.getByTestId('back-button'));
    expect(screen.getAllByTestId('leaf-off')).toHaveLength(2);
    await fireEvent.press(screen.getByText('練習する'));
    await reveal();
    expect(screen.getByTestId('native-sentence').props.children).toBe('おはよう');
    await fireEvent.press(screen.getByText('言えた'));
    expect(await screen.findByText('今日、色づいた葉')).toBeTruthy();
    expect(screen.getAllByTestId('leaf-turning')).toHaveLength(1);
    spy.mockRestore();
  });

  test('adding into a set of one\'s own', async () => {
    const { db, spy, id } = await openedOwn('旅行で使う', [], []);
    expect(screen.getByText('最初の1枚から。')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('set-add-phrase'));
    expect(screen.getByRole('header', { name: 'フレーズを足す' })).toBeTruthy();
    await register('駅はどこですか', 'Where is the station?');
    await screen.findByText('足しました');
    await fireEvent.press(screen.getByText('閉じる'));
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
    const hit = styleOf(edit);
    expect(Number(hit.width ?? hit.minWidth)).toBeGreaterThanOrEqual(44);
    expect(Number(hit.height ?? hit.minHeight)).toBeGreaterThanOrEqual(44);
    expect(contentsNatives()).toEqual(THREE_NATIVES);
    expect(screen.getAllByRole('button', { name: '直す' })).toHaveLength(3);

    await fireEvent.press(edit);
    expect(styleOf(inSheet().getByText('フレーズ集を直す'))).toMatchObject({ fontFamily: fonts.heavy, fontSize: 18 });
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
    expect(styleOf(within(del).getByText('このフレーズ集を消す'))).toMatchObject({ fontFamily: fonts.heavy, fontSize: 15, color: palette.accentEdge });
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
    expect(d).toMatchObject({ backgroundColor: palette.ground, borderWidth: 4, borderColor: palette.card, borderRadius: 32, gap: 14, padding: 24 });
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
    await screen.findByText('ありがとう');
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

  test('the settings row counts the sets of the app', async () => {
    const { db, spy } = await preparedDatabase();
    await seedSet(db, '旅行で使う');
    await seedSet(db, '会話', ['日常'], [THREE_PHRASES[0]]);
    await render(<App />);
    await screen.findByText(DEFAULT_FIRST);
    await openSettings();
    expect(within(screen.getByTestId('phrase-sets-row')).getByText('2つ')).toBeTruthy();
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
  const noOldName = () => expect(screen.queryByText('kotonoha')).toBeNull();
  await onePhrase();
  noOldName();
  // Settings and the phrase sets.
  await openSets();
  noOldName();
  await fireEvent.press(screen.getByTestId('back-button'));
  await fireEvent.press(screen.getByTestId('back-button'));
  // Registering and pasting.
  await fireEvent.press(screen.getByLabelText('フレーズを足す'));
  noOldName();
  await fireEvent.press(screen.getByText('まとめて足す'));
  noOldName();
  await readText('こんにちは\nHello');
  noOldName();
  await fireEvent.press(screen.getByText('閉じる'));
  // Editing.
  await screen.findByText('Good morning');
  await fireEvent.press(fixButtonOf(0));
  expect(screen.getByRole('header', { name: 'フレーズを直す' })).toBeTruthy();
  noOldName();
  await fireEvent.press(screen.getByText('閉じる'));
  // Practice.
  jest.useFakeTimers();
  fakeTimers = true;
  await fireEvent.press(screen.getByText('練習する'));
  await reveal();
  noOldName();
});
