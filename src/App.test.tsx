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
  expect(screen.getByText('覚えたいフレーズを、そらで言えるまで。')).toBeTruthy();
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

async function practiceOne(mark: '言えた' | '言えなかった' | null) {
  await render(<App />);
  await screen.findByText('まだフレーズがありません');
  await register('おはよう', 'Good morning');
  await screen.findByText('Good morning');
  await fireEvent.press(screen.getByText('練習する'));
  await fireEvent.press(await screen.findByText('答えを見る'));
  if (mark) await fireEvent.press(screen.getByText(mark));
  await fireEvent.press(screen.getByText('終わる'));
  await fireEvent.press(await screen.findByText('一覧に戻る'));
}

test('a phrase that could not be said', async () => {
  await practiceOne('言えなかった');
  expect(await screen.findByText('練習 1 回・言えた 0 回')).toBeTruthy();
});

test('no mark, no record', async () => {
  await practiceOne(null);
  await screen.findByText('Good morning');
  expect(screen.queryByText(/練習 \d+ 回/)).toBeNull();
});

test('a phrase that was said', async () => {
  await practiceOne('言えた');
  expect(await screen.findByText('練習 1 回・言えた 1 回')).toBeTruthy();
});

test('the list counts a result whose save finished after practice ended', async () => {
  let finishSave!: () => void;
  mockBeforeAdd = () =>
    new Promise<void>((resolve) => {
      finishSave = resolve;
    });
  await practiceOne('言えた');
  await screen.findByText('練習する');
  expect(screen.queryByText(/練習 \d+ 回/)).toBeNull();
  await act(async () => {
    finishSave();
  });
  expect(await screen.findByText('練習 1 回・言えた 1 回')).toBeTruthy();
});

test('a failed save is not counted', async () => {
  mockBeforeAdd = () => Promise.reject(new Error('disk full'));
  await practiceOne('言えた');
  await screen.findByText('練習する');
  await act(async () => {});
  expect(screen.queryByText(/練習 \d+ 回/)).toBeNull();
});
