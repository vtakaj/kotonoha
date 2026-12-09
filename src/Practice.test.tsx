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
