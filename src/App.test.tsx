import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { ScrollView, StyleSheet } from 'react-native';
import App from './App';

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

// The batch save goes to the real repository unless a test puts something in front of it; the calls are counted.
let mockBeforeAddMany: (() => Promise<void>) | null = null;
let mockAddManyCalls = 0;
jest.mock('./storage/phraseRepository', () => {
  const actual = jest.requireActual('./storage/phraseRepository');
  return {
    phraseRepository: (db: unknown) => {
      const repo = actual.phraseRepository(db);
      return {
        ...repo,
        addMany: async (...args: unknown[]) => {
          mockAddManyCalls++;
          if (mockBeforeAddMany) await mockBeforeAddMany();
          return repo.addMany(...args);
        },
      };
    },
  };
});

afterEach(() => {
  mockBeforeAddMany = null;
  mockAddManyCalls = 0;
  mockBeforeAdd = null;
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

// Fills the registration screen and presses 登録.
async function register(native: string, target: string) {
  await fireEvent.changeText(screen.getByTestId('native-input'), native);
  await fireEvent.changeText(screen.getByTestId('target-input'), target);
  await fireEvent.press(screen.getByText('登録'));
}

// From the top screen: opens the registration screen, registers one phrase and closes it again.
async function addPhrase(native: string, target: string) {
  await fireEvent.press(screen.getByText('葉を足す'));
  await register(native, target);
  await screen.findByText('足しました');
  await fireEvent.press(screen.getByText('閉じる'));
}

const styleOf = (element: { props: { style?: unknown } }) =>
  (StyleSheet.flatten(element.props.style as never) ?? {}) as Record<string, unknown>;

// The button is the host view with the role; its text is the Text inside.
function expectButton(name: string, background: string, textColor: string, border?: string) {
  const button = screen.getByRole('button', { name });
  const style = styleOf(button);
  expect(style.backgroundColor).toBe(background);
  if (border) expect(style.borderColor).toBe(border);
  expect(Number(style.minHeight ?? style.height)).toBeGreaterThanOrEqual(56);
  expect(styleOf(screen.getByText(name)).color).toBe(textColor);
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

test('the top screen shows the app name and the tagline', async () => {
  await render(<App />);
  expect(screen.getByRole('header', { name: 'kotonoha' })).toBeTruthy();
  expect(screen.getByText('言えるまで、口に出す。')).toBeTruthy();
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

test('葉を足す is always on the top screen', async () => {
  await render(<App />);
  await screen.findByText('最初の1枚から。');
  expectButton('葉を足す', '#FFFFFF', '#1F6F4A', '#1F6F4A');
  await addPhrase('おはよう', 'Good morning');
  await screen.findByText('Good morning');
  expectButton('葉を足す', '#FFFFFF', '#1F6F4A', '#1F6F4A');
});

test('練習する is shown only when there are phrases', async () => {
  await render(<App />);
  await screen.findByText('最初の1枚から。');
  expect(screen.queryByText('練習する')).toBeNull();
  await addPhrase('おはよう', 'Good morning');
  await screen.findByText('Good morning');
  expectButton('練習する', '#1F6F4A', '#FFFFFF');
  // The two buttons share a row, 葉を足す first.
  const add = screen.getByRole('button', { name: '葉を足す' });
  const practise = screen.getByRole('button', { name: '練習する' });
  const practiseAncestors = new Set<unknown>();
  for (let n = practise.parent; n; n = n.parent) practiseAncestors.add(n);
  let row = add.parent;
  while (row && !practiseAncestors.has(row)) row = row.parent;
  expect(row).toBeTruthy();
  expect(styleOf(row as never).flexDirection).toBe('row');
  const order = treeOrder();
  expect(order.indexOf('葉を足す')).toBeGreaterThanOrEqual(0);
  expect(order.indexOf('葉を足す')).toBeLessThan(order.indexOf('練習する'));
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
  await fireEvent.press(screen.getByText('葉を足す'));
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
  expect(screen.queryByText('kotonoha')).toBeNull();
  expect(screen.queryByText('言えるまで、口に出す。')).toBeNull();
  expect(screen.queryByText('葉を足す')).toBeNull();
  expect(screen.queryByText('練習する')).toBeNull();
  expect(screen.queryByText('最初の1枚から。')).toBeNull();
  expectButton('登録', '#1F6F4A', '#FFFFFF');
});

test('a phrase is registered and the screen stays open', async () => {
  await render(<App />);
  await screen.findByText('最初の1枚から。');
  await fireEvent.press(screen.getByText('葉を足す'));
  await register('おはよう', 'Good morning');
  expect(await screen.findByText('足しました')).toBeTruthy();
  expect(screen.getByTestId('native-input').props.value).toBe('');
  expect(screen.getByTestId('target-input').props.value).toBe('');
  expect(screen.getByText('フレーズを足す')).toBeTruthy();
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
  await fireEvent.press(screen.getByText('葉を足す'));
  expect(screen.getByText('フレーズを足す')).toBeTruthy();
  expect(screen.queryByTestId('phrase-native')).toBeNull();
});

test('several phrases in a row', async () => {
  await render(<App />);
  await screen.findByText('最初の1枚から。');
  await fireEvent.press(screen.getByText('葉を足す'));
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
  await fireEvent.press(screen.getByText('葉を足す'));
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
  await fireEvent.press(screen.getByText('葉を足す'));
  await register('', '');
  await screen.findByText('両方の欄を入力してください');
  await fireEvent.changeText(screen.getByTestId('native-input'), 'draft');
  await fireEvent.press(screen.getByText('閉じる'));
  expect(screen.getByText('kotonoha')).toBeTruthy();
  await fireEvent.press(screen.getByText('葉を足す'));
  expect(screen.getByTestId('native-input').props.value).toBe('');
  expect(screen.getByTestId('target-input').props.value).toBe('');
  expect(screen.queryByText('両方の欄を入力してください')).toBeNull();
  expect(screen.queryByText('足しました')).toBeNull();
  await register('おはよう', 'Good morning');
  await screen.findByText('足しました');
  await fireEvent.press(screen.getByText('閉じる'));
  await fireEvent.press(screen.getByText('葉を足す'));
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
  await fireEvent.press(screen.getByText('葉を足す'));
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
  await render(<App />);
  await screen.findByText('最初の1枚から。');
  await addPhrase('おはよう', 'Good morning');
  await screen.findByText('Good morning');
  await fireEvent.press(screen.getByText('練習する'));
  await fireEvent.press(await screen.findByText('答えを見る'));
}

test('the title is hidden during practice', async () => {
  await startPractice();
  expect(screen.queryByText('kotonoha')).toBeNull();
  expect(screen.queryByText('言えるまで、口に出す。')).toBeNull();
  await fireEvent.press(screen.getByLabelText('やめる'));
  expect(await screen.findByText('練習する')).toBeTruthy();
  expect(screen.getByRole('header', { name: 'kotonoha' })).toBeTruthy();
  expect(screen.getByText('言えるまで、口に出す。')).toBeTruthy();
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
  await fireEvent.press(await screen.findByText('答えを見る'));
  await fireEvent.press(screen.getByText('言えた'));
  await fireEvent.press(await screen.findByText('答えを見る'));
  await fireEvent.press(screen.getByLabelText('やめる'));
  await screen.findByText('練習する');
  const turning = await screen.findByTestId('leaf-turning');
  expect(turning.props.accessibilityLabel).toBe('色づき始め');
  expect(screen.getAllByTestId('leaf-pale')).toHaveLength(1);
  expect(screen.queryByTestId('leaf-turned')).toBeNull();
});

test('the list shows no counts', async () => {
  await startPractice();
  await fireEvent.press(screen.getByText('言えた'));
  await fireEvent.press(await screen.findByText('一覧に戻る'));
  await screen.findByTestId('leaf-turning');
  expect(screen.queryByText(/練習 \d+ 回/)).toBeNull();
  expect(screen.queryByText(/言えた \d+ 回/)).toBeNull();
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
  await fireEvent.press(await screen.findByText('答えを見る'));
  await fireEvent.press(screen.getByText('言えた'));
  // ありがとう is missed until it reaches the limit of 3 showings.
  for (let i = 0; i < 3; i++) {
    await fireEvent.press(await screen.findByText('答えを見る'));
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
  const reveal = await screen.findByText('答えを見る');
  expect(screen.getByText('日本語0')).toBeTruthy();
  expect(screen.queryByText('English 0')).toBeNull();
  await fireEvent.press(reveal);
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
  await fireEvent.press(await screen.findByText('答えを見る'));
  expect(screen.getByText('おはよう')).toBeTruthy();
  await fireEvent.press(screen.getByText('言えた'));
  for (let i = 0; i < 3; i++) {
    await fireEvent.press(await screen.findByText('答えを見る'));
    expect(screen.getByText('ありがとう')).toBeTruthy();
    await fireEvent.press(screen.getByText('言えなかった'));
  }
  await fireEvent.press(await screen.findByText('一覧に戻る'));
  await screen.findByText('練習する');
  setClock(3);
  await fireEvent.press(screen.getByText('練習する'));
  await fireEvent.press(await screen.findByText('答えを見る'));
  expect(screen.getByText('ありがとう')).toBeTruthy();
  expect(screen.queryByText('おはよう')).toBeNull();
});

test('the end of practice with no leaf turned', async () => {
  await startPractice();
  await fireEvent.press(screen.getByText('言えなかった'));
  for (let i = 0; i < 2; i++) {
    await fireEvent.press(await screen.findByText('答えを見る'));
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
  await fireEvent.press(await screen.findByText('答えを見る'));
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
  await fireEvent.press(screen.getByText('葉を足す'));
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
  await fireEvent.press(screen.getByText('葉を足す'));
  expectButton('まとめて足す', '#FFFFFF', '#1F6F4A');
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
  expectButton('読み取る', '#1F6F4A', '#FFFFFF');
  expect(screen.getByText('閉じる')).toBeTruthy();
  const order = treeOrder();
  expect(order.indexOf('日本語と英語を貼り付ける')).toBeLessThan(order.indexOf('#paste-input'));
  expect(order.indexOf('#paste-input')).toBeLessThan(order.indexOf('読み取る'));
  expect(screen.queryByTestId('native-input')).toBeNull();
  expect(screen.queryByTestId('target-input')).toBeNull();
  expect(screen.queryByText('kotonoha')).toBeNull();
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
  expect(screen.getByRole('header', { name: 'kotonoha' })).toBeTruthy();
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
  expect(screen.queryByText('読み取りました')).toBeNull();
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
