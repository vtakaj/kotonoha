import { act, fireEvent, render, screen } from '@testing-library/react-native';
import Practice from './Practice';
import type { AttemptResult, Phrase } from './storage/types';

const phrases: Phrase[] = [
  { id: 'a', native: 'おはよう', target: 'Good morning', nativeLang: 'ja', targetLang: 'en', createdAt: '2026-12-09T00:00:00.000Z' },
  { id: 'b', native: 'ありがとう', target: 'Thank you', nativeLang: 'ja', targetLang: 'en', createdAt: '2026-12-09T00:00:01.000Z' },
];

const advance = (ms: number) =>
  act(async () => {
    jest.advanceTimersByTime(ms);
  });

beforeEach(() => {
  jest.useFakeTimers();
});
afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});

test('the answer appears after 5 seconds', async () => {
  await render(<Practice phrases={phrases} onMark={jest.fn()} onClose={jest.fn()} />);
  expect(screen.getByText('おはよう')).toBeTruthy();
  expect(screen.queryByText('Good morning')).toBeNull();
  await advance(4900);
  expect(screen.queryByText('Good morning')).toBeNull();
  await advance(100);
  expect(screen.getByText('Good morning')).toBeTruthy();
});

test('the next phrase starts hidden with a fresh timer', async () => {
  await render(<Practice phrases={phrases} onMark={jest.fn()} onClose={jest.fn()} />);
  await advance(5000);
  await fireEvent.press(screen.getByText('次へ'));
  expect(screen.getByText('ありがとう')).toBeTruthy();
  expect(screen.queryByText('Thank you')).toBeNull();
  await advance(4900);
  expect(screen.queryByText('Thank you')).toBeNull();
  await advance(100);
  expect(screen.getByText('Thank you')).toBeTruthy();
});

test('the answer can be revealed early', async () => {
  await render(<Practice phrases={phrases} onMark={jest.fn()} onClose={jest.fn()} />);
  await fireEvent.press(screen.getByText('答えを見る'));
  expect(screen.getByText('Good morning')).toBeTruthy();
});

test('the timer is cleared when the view is closed', async () => {
  const set = jest.spyOn(globalThis, 'setTimeout');
  const clear = jest.spyOn(globalThis, 'clearTimeout');
  const view = await render(<Practice phrases={phrases} onMark={jest.fn()} onClose={jest.fn()} />);
  const revealCall = set.mock.calls.findIndex(([, ms]) => ms === 5000);
  expect(revealCall).toBeGreaterThanOrEqual(0);
  const timerId = set.mock.results[revealCall].value;
  expect(clear).not.toHaveBeenCalledWith(timerId);
  await view.unmount();
  expect(clear).toHaveBeenCalledWith(timerId);
});

test('mark buttons appear with the answer', async () => {
  await render(<Practice phrases={phrases} onMark={jest.fn()} onClose={jest.fn()} />);
  expect(screen.queryByText('言えた')).toBeNull();
  expect(screen.queryByText('言えなかった')).toBeNull();
  await advance(5000);
  expect(screen.getByText('言えた')).toBeTruthy();
  expect(screen.getByText('言えなかった')).toBeTruthy();
});

test('marking a phrase as said', async () => {
  const onMark = jest.fn();
  await render(<Practice phrases={phrases} onMark={onMark} onClose={jest.fn()} />);
  await advance(5000);
  await fireEvent.press(screen.getByText('言えた'));
  expect(onMark).toHaveBeenCalledTimes(1);
  expect(onMark).toHaveBeenCalledWith('a', 'ok');
  expect(screen.queryByText('言えた')).toBeNull();
  expect(screen.queryByText('言えなかった')).toBeNull();
  expect(screen.getByText('記録しました')).toBeTruthy();
});

function deferred() {
  let resolve!: () => void;
  let reject!: (e: Error) => void;
  const promise = new Promise<void>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

// Each call to the returned onMark gets its own save, which the test settles.
function controlledSaves() {
  const saves: ReturnType<typeof deferred>[] = [];
  const onMark = jest.fn((_phraseId: string, _result: AttemptResult) => {
    const d = deferred();
    saves.push(d);
    return d.promise;
  });
  return { onMark, saves };
}

const settle = (f: () => void) =>
  act(async () => {
    f();
  });

test('shows 記録しました only after the save succeeds', async () => {
  const { onMark, saves } = controlledSaves();
  await render(<Practice phrases={phrases} onMark={onMark} onClose={jest.fn()} />);
  await fireEvent.press(screen.getByText('答えを見る'));
  await fireEvent.press(screen.getByText('言えた'));
  expect(onMark).toHaveBeenCalledWith('a', 'ok');
  expect(screen.queryByText('記録しました')).toBeNull();
  await settle(() => saves[0].resolve());
  expect(screen.getByText('記録しました')).toBeTruthy();
});

test('asks for one save per mark', async () => {
  const { onMark } = controlledSaves();
  await render(<Practice phrases={phrases} onMark={onMark} onClose={jest.fn()} />);
  await fireEvent.press(screen.getByText('答えを見る'));
  // fireEvent ignores a press on a button that is no longer shown, so both presses must land before React
  // re-renders. The handler is found the way fireEvent finds it, by walking up the React fiber.
  type Fiber = { memoizedProps?: { onPress?: unknown }; return: Fiber | null };
  let fiber: Fiber | null = (screen.getByText('言えた') as unknown as { unstable_fiber: Fiber }).unstable_fiber;
  while (fiber && typeof fiber.memoizedProps?.onPress !== 'function') fiber = fiber.return;
  const press = fiber!.memoizedProps!.onPress as () => void;
  await act(async () => {
    press();
    press();
  });
  expect(screen.queryByText('言えた')).toBeNull();
  expect(screen.queryByText('言えなかった')).toBeNull();
  expect(onMark).toHaveBeenCalledTimes(1);
});

test('shows the failure and offers to try again', async () => {
  const { onMark, saves } = controlledSaves();
  await render(<Practice phrases={phrases} onMark={onMark} onClose={jest.fn()} />);
  await fireEvent.press(screen.getByText('答えを見る'));
  await fireEvent.press(screen.getByText('言えなかった'));
  await settle(() => saves[0].reject(new Error('disk full')));
  expect(screen.getByText('記録できませんでした')).toBeTruthy();
  expect(screen.getByText('もう一度')).toBeTruthy();
  expect(screen.queryByText('記録しました')).toBeNull();
});

test('tries the same result again', async () => {
  const { onMark, saves } = controlledSaves();
  await render(<Practice phrases={phrases} onMark={onMark} onClose={jest.fn()} />);
  await fireEvent.press(screen.getByText('答えを見る'));
  await fireEvent.press(screen.getByText('言えなかった'));
  await settle(() => saves[0].reject(new Error('disk full')));
  await fireEvent.press(screen.getByText('もう一度'));
  expect(onMark).toHaveBeenCalledTimes(2);
  expect(onMark).toHaveBeenNthCalledWith(2, 'a', 'ng');
  await settle(() => saves[1].resolve());
  expect(screen.getByText('記録しました')).toBeTruthy();
  expect(screen.queryByText('記録できませんでした')).toBeNull();
});

test('moving on never waits for the save', async () => {
  const states = ['not finished', 'saved', 'failed'] as const;
  for (const state of states) {
    for (const button of ['次へ', '終わる'] as const) {
      const { onMark, saves } = controlledSaves();
      const list = button === '次へ' ? phrases : [phrases[0]];
      const view = await render(<Practice phrases={list} onMark={onMark} onClose={jest.fn()} />);
      await fireEvent.press(screen.getByText('答えを見る'));
      await fireEvent.press(screen.getByText('言えた'));
      if (state === 'saved') await settle(() => saves[0].resolve());
      if (state === 'failed') await settle(() => saves[0].reject(new Error('disk full')));
      await fireEvent.press(screen.getByText(button));
      expect(screen.getByText(button === '次へ' ? 'ありがとう' : 'おつかれさまでした')).toBeTruthy();
      await view.unmount();
    }
  }
});

test('the next phrase starts clean', async () => {
  const { onMark, saves } = controlledSaves();
  await render(<Practice phrases={phrases} onMark={onMark} onClose={jest.fn()} />);
  await fireEvent.press(screen.getByText('答えを見る'));
  await fireEvent.press(screen.getByText('言えた'));
  await settle(() => saves[0].reject(new Error('disk full')));
  expect(screen.getByText('記録できませんでした')).toBeTruthy();
  await fireEvent.press(screen.getByText('次へ'));
  await fireEvent.press(screen.getByText('答えを見る'));
  expect(screen.getByText('Thank you')).toBeTruthy();
  expect(screen.queryByText('記録できませんでした')).toBeNull();
  expect(screen.queryByText('記録しました')).toBeNull();
  expect(screen.getByText('言えた')).toBeTruthy();
});

test('a save that finishes after moving on does not show on the next phrase', async () => {
  const { onMark, saves } = controlledSaves();
  await render(<Practice phrases={phrases} onMark={onMark} onClose={jest.fn()} />);
  await fireEvent.press(screen.getByText('答えを見る'));
  await fireEvent.press(screen.getByText('言えた'));
  await fireEvent.press(screen.getByText('次へ'));
  await fireEvent.press(screen.getByText('答えを見る'));
  await settle(() => saves[0].resolve());
  expect(screen.queryByText('記録しました')).toBeNull();
  expect(screen.getByText('言えた')).toBeTruthy();
});

test('the last phrase ends with 終わる and 一覧に戻る closes the view', async () => {
  const onClose = jest.fn();
  await render(<Practice phrases={[phrases[0]]} onMark={jest.fn()} onClose={onClose} />);
  await advance(5000);
  expect(screen.queryByText('次へ')).toBeNull();
  await fireEvent.press(screen.getByText('終わる'));
  expect(screen.getByText('おつかれさまでした')).toBeTruthy();
  await fireEvent.press(screen.getByText('一覧に戻る'));
  expect(onClose).toHaveBeenCalledTimes(1);
});
