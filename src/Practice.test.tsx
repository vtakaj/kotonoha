import { act, fireEvent, render, screen } from '@testing-library/react-native';
import Practice from './Practice';
import type { Phrase } from './storage/types';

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

function deferred() {
  let resolve!: () => void;
  let reject!: (e: Error) => void;
  const promise = new Promise<void>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

async function markWith(onMark: jest.Mock, label = '言えた', list = phrases) {
  await render(<Practice phrases={list} onMark={onMark} onClose={jest.fn()} />);
  await advance(5000);
  await fireEvent.press(screen.getByText(label));
}

test('shows 記録しました only after the save succeeds', async () => {
  const d = deferred();
  await markWith(jest.fn(() => d.promise));
  expect(screen.queryByText('記録しました')).toBeNull();
  await act(async () => d.resolve());
  expect(screen.getByText('記録しました')).toBeTruthy();
});

test('asks for one save per mark', async () => {
  const d = deferred();
  const onMark = jest.fn(() => d.promise);
  await render(<Practice phrases={phrases} onMark={onMark} onClose={jest.fn()} />);
  await advance(5000);
  const button = screen.getByText('言えた');
  await fireEvent.press(button);
  await fireEvent.press(button); // a second press on the same button, before the save finishes
  expect(screen.queryByText('言えた')).toBeNull();
  expect(screen.queryByText('言えなかった')).toBeNull();
  expect(onMark).toHaveBeenCalledTimes(1);
  await act(async () => d.resolve());
  expect(onMark).toHaveBeenCalledTimes(1);
});

test('shows the failure and offers to try again', async () => {
  const d = deferred();
  await markWith(jest.fn(() => d.promise));
  await act(async () => d.reject(new Error('x')));
  expect(screen.getByText('記録できませんでした')).toBeTruthy();
  expect(screen.getByText('もう一度')).toBeTruthy();
  expect(screen.queryByText('記録しました')).toBeNull();
});

test('tries the same result again', async () => {
  const first = deferred();
  const second = deferred();
  const onMark = jest.fn().mockReturnValueOnce(first.promise).mockReturnValueOnce(second.promise);
  await markWith(onMark, '言えなかった');
  await act(async () => first.reject(new Error('x')));
  await fireEvent.press(screen.getByText('もう一度'));
  expect(onMark).toHaveBeenCalledTimes(2);
  expect(onMark).toHaveBeenLastCalledWith('a', 'ng');
  await act(async () => second.resolve());
  expect(screen.getByText('記録しました')).toBeTruthy();
  expect(screen.queryByText('記録できませんでした')).toBeNull();
});

test('moving on never waits for the save', async () => {
  const states = ['not finished', 'saved', 'failed'] as const;
  const buttons = [
    { label: '次へ', list: phrases, after: 'ありがとう' },
    { label: '終わる', list: [phrases[0]], after: 'おつかれさまでした' },
  ];
  for (const { label, list, after } of buttons) {
    for (const state of states) {
      const d = deferred();
      const view = await render(<Practice phrases={list} onMark={jest.fn(() => d.promise)} onClose={jest.fn()} />);
      await advance(5000);
      await fireEvent.press(screen.getByText('言えた'));
      if (state === 'saved') await act(async () => d.resolve());
      if (state === 'failed') await act(async () => d.reject(new Error('x')));
      expect(screen.getByText(label)).toBeTruthy();
      await fireEvent.press(screen.getByText(label));
      expect(screen.getByText(after)).toBeTruthy();
      await view.unmount();
    }
  }
});

test('the next phrase starts clean', async () => {
  const d = deferred();
  await markWith(jest.fn(() => d.promise));
  await act(async () => d.reject(new Error('x')));
  await fireEvent.press(screen.getByText('次へ'));
  await advance(5000);
  expect(screen.getByText('Thank you')).toBeTruthy();
  expect(screen.queryByText('記録できませんでした')).toBeNull();
  expect(screen.queryByText('記録しました')).toBeNull();
});
