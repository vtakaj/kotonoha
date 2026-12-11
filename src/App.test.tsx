import { act, fireEvent, render, screen } from '@testing-library/react-native';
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

afterEach(() => {
  mockBeforeAdd = null;
});

async function register(native: string, target: string) {
  await fireEvent.changeText(screen.getByLabelText('母国語'), native);
  await fireEvent.changeText(screen.getByLabelText('学習中の言語'), target);
  await fireEvent.press(screen.getByText('登録'));
}

test('the top screen shows the app name and the tagline', async () => {
  await render(<App />);
  expect(screen.getByRole('header', { name: 'kotonoha' })).toBeTruthy();
  expect(screen.getByText('言えるまで、口に出す。')).toBeTruthy();
  expect(screen.queryByText('覚えたいフレーズを、そらで言えるまで。')).toBeNull();
});

test('nothing is registered when a field is empty', async () => {
  await render(<App />);
  await screen.findByText('まだフレーズがありません');
  await register('おはよう', '   ');
  expect(await screen.findByText('両方の欄を入力してください')).toBeTruthy();
  expect(screen.getByText('まだフレーズがありません')).toBeTruthy();
  await register('', 'Good morning');
  expect(screen.getByText('まだフレーズがありません')).toBeTruthy();
  expect(screen.queryByText('練習する')).toBeNull();
});

test('newer phrases appear at the top', async () => {
  await render(<App />);
  await screen.findByText('まだフレーズがありません');
  await register('おはよう', 'Good morning');
  await screen.findByText('Good morning');
  await register('ありがとう', 'Thank you');
  await screen.findByText('Thank you');
  const natives = screen.getAllByTestId('phrase-native').map((n) => n.props.children);
  expect(natives).toEqual(['ありがとう', 'おはよう']);
});

test('a registered phrase is listed with both sentences and the fields are emptied', async () => {
  await render(<App />);
  await screen.findByText('まだフレーズがありません');
  await register('  おはよう ', ' Good morning ');
  expect(await screen.findByText('Good morning')).toBeTruthy();
  expect(screen.getByText('おはよう')).toBeTruthy();
  expect(screen.queryByText('まだフレーズがありません')).toBeNull();
  expect(screen.getByText('練習する')).toBeTruthy();
  expect(screen.getByLabelText('母国語').props.value).toBe('');
  expect(screen.getByLabelText('学習中の言語').props.value).toBe('');
});

async function startPractice() {
  await render(<App />);
  await screen.findByText('まだフレーズがありません');
  await register('おはよう', 'Good morning');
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
  await render(<App />);
  await screen.findByText('まだフレーズがありません');
  await register('おはよう', 'Good morning');
  await screen.findByText('Good morning');
  await register('ありがとう', 'Thank you');
  await screen.findByText('Thank you');
  const leaves = screen.getAllByTestId('leaf-pale');
  expect(leaves).toHaveLength(2);
  for (const leaf of leaves) {
    expect(leaf.props.accessibilityLabel).toBe('淡い');
    expect(leaf.props.accessible).toBe(true);
    // The row must not group its children into one accessible element.
    expect(leaf.parent?.props.accessible).toBeFalsy();
  }
  // Newest first: ありがとう is said, so its leaf turns and the other stays pale.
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

// Registers two phrases (newest first: ありがとう, then おはよう) and starts practice on the first.
async function startPracticeOfTwo() {
  await render(<App />);
  await screen.findByText('まだフレーズがありません');
  await register('おはよう', 'Good morning');
  await screen.findByText('Good morning');
  await register('ありがとう', 'Thank you');
  await screen.findByText('Thank you');
  await fireEvent.press(screen.getByText('練習する'));
}

test('the end of practice lists the leaves that turned', async () => {
  await startPracticeOfTwo();
  // ありがとう is said at once.
  await fireEvent.press(await screen.findByText('答えを見る'));
  await fireEvent.press(screen.getByText('言えた'));
  // おはよう is missed until it reaches the limit of 3 showings.
  for (let i = 0; i < 3; i++) {
    await fireEvent.press(await screen.findByText('答えを見る'));
    await fireEvent.press(screen.getByText('言えなかった'));
  }
  expect(await screen.findByText('今日、色づいた葉')).toBeTruthy();
  expect(screen.queryByText('おつかれさまでした')).toBeNull();
  expect(screen.queryByText('今日も口に出した。')).toBeNull();
  expect(screen.getAllByTestId('leaf-turning')).toHaveLength(1);
  expect(screen.queryByTestId('leaf-pale')).toBeNull();
  expect(screen.getByText('Thank you')).toBeTruthy();
  expect(screen.getByText('ありがとう')).toBeTruthy();
  expect(screen.queryByText('Good morning')).toBeNull();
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
