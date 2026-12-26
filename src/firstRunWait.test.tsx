import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { Animated } from 'react-native';
import Challenge from './Challenge';
import { styleOf } from './lookHelpers.testutil';
import { CHUNK_SET } from './phraseSets/chunkSet';
import Practice from './Practice';
import type { Phrase } from './storage/types';

jest.mock('./speech');
jest.mock('./haptics');

// Spec 162 (#667): while a first-run note is shown, the timer of the screen under it waits. In practice the answer flows
// in once the two lines go (閉じる), and 答えを見る still shows it at once; in 3秒チャレンジ the three seconds start
// once the tile's line goes. Without a note nothing changes.

const phrase = (id: string, native: string, target: string): Phrase => ({
  id,
  native,
  target,
  nativeLang: 'ja',
  targetLang: 'en',
  createdAt: '2026-12-09T00:00:00.000Z',
});
const phrases = [phrase('a', 'おはよう', 'Good morning'), phrase('b', 'ありがとう', 'Thank you')];

const advance = (ms: number) =>
  act(async () => {
    jest.advanceTimersByTime(ms);
  });

beforeEach(() => {
  jest.clearAllMocks();
  jest.useFakeTimers();
});
afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});

const looks = () =>
  (['shown', 'fresh', 'hidden'] as const).flatMap((look) => screen.queryAllByTestId(`answer-word-${look}`).map(() => look));
const nativeNow = () => String(screen.getByTestId('native-sentence').props.children);
const markShown = () => screen.queryByText('言えた') !== null;

describe('the answer waits while the two lines of the first practice show (spec 162)', () => {
  test('with the two lines over the first sentence, no word of the answer comes and the bar does not drain; 閉じる starts the 7 seconds from then (spec 162)', async () => {
    const timing = jest.spyOn(Animated, 'timing');
    await render(<Practice phrases={phrases} hints={{ lines: true, bubble: false }} onHint={jest.fn()} onMark={jest.fn()} onClose={jest.fn()} />);
    expect(screen.getByTestId('first-lines')).toBeTruthy();
    await advance(60000);
    expect(looks()).toEqual(['hidden', 'hidden']);
    expect(markShown()).toBe(false);
    expect(screen.getByText('答えを見る')).toBeTruthy();
    expect(timing).not.toHaveBeenCalled();
    expect(styleOf(screen.getByTestId('time-left-fill')).width).toBe('100%');
    await fireEvent.press(screen.getByRole('button', { name: '案内を閉じる' }));
    expect(screen.queryByTestId('first-lines')).toBeNull();
    expect(timing).toHaveBeenCalledTimes(1);
    expect(timing.mock.calls[0][1]).toMatchObject({ toValue: 0, duration: 7000 });
    await advance(6900);
    expect(looks()).toEqual(['hidden', 'hidden']);
    await advance(100);
    expect(looks()).toEqual(['fresh', 'hidden']);
    await advance(11500);
    expect(markShown()).toBe(true);
  });

  test('答えを見る under the lines shows the whole answer at once; the lines stay to the first mark, and the next sentence waits 7 seconds as before (spec 162)', async () => {
    const onMark = jest.fn(() => Promise.resolve());
    await render(<Practice phrases={phrases} hints={{ lines: true, bubble: false }} onHint={jest.fn()} onMark={onMark} onClose={jest.fn()} />);
    await advance(20000);
    await fireEvent.press(screen.getByText('答えを見る'));
    expect(looks()).toEqual(['shown', 'shown']);
    expect(screen.getByTestId('first-lines')).toBeTruthy();
    await fireEvent.press(screen.getByText('言えた'));
    await act(async () => {});
    expect(onMark).toHaveBeenCalledWith('a', 'ok', expect.any(Number));
    expect(nativeNow()).toBe('ありがとう');
    expect(screen.queryByTestId('first-lines')).toBeNull();
    await advance(6900);
    expect(looks()).toEqual(['hidden', 'hidden']);
    await advance(100);
    expect(looks()).toEqual(['fresh', 'hidden']);
  });

  test('without the lines (none given, seen, or only the bubble due) the answer comes after 7 seconds as before (spec 162)', async () => {
    for (const hints of [undefined, { lines: false, bubble: false }, { lines: false, bubble: true }]) {
      await render(<Practice phrases={phrases} hints={hints} onHint={jest.fn()} onMark={jest.fn()} onClose={jest.fn()} />);
      await advance(6900);
      expect(looks()).toEqual(['hidden', 'hidden']);
      await advance(100);
      expect(looks()).toEqual(['fresh', 'hidden']);
      await screen.unmount();
    }
  });
});

describe('the three seconds of 3秒チャレンジ wait while the tile\'s line shows (spec 162)', () => {
  const items = CHUNK_SET.chunks.slice(0, 2).map((chunk, i) => ({ pattern: chunk.pattern, phrase: phrase(`p${i + 1}`, `日本語${i + 1}`, `Target ${i + 1}`) }));
  const enabled = (name: string) => screen.getByRole('button', { name }).props.accessibilityState?.disabled !== true;

  test('held, the three seconds do not pass and the bar does not drain; let go, they start from then (spec 162)', async () => {
    const timing = jest.spyOn(Animated, 'timing');
    const onClose = jest.fn();
    await render(<Challenge items={items} held onClose={onClose} />);
    await advance(60000);
    expect(screen.getByText('3秒で、出だしを言ってみよう')).toBeTruthy();
    expect(screen.queryByTestId('challenge-first')).toBeNull();
    expect(enabled('言えた')).toBe(false);
    expect(timing).not.toHaveBeenCalled();
    expect(styleOf(screen.getByTestId('challenge-bar')).width).toBe('100%');
    await screen.rerender(<Challenge items={items} held={false} onClose={onClose} />);
    expect(timing).toHaveBeenCalledTimes(1);
    expect(timing.mock.calls[0][1]).toMatchObject({ toValue: 0, duration: 3000 });
    await advance(2900);
    expect(screen.queryByTestId('challenge-first')).toBeNull();
    await advance(100);
    expect(screen.getByText('出だしはこれ')).toBeTruthy();
    expect(enabled('言えた')).toBe(true);
  });

  test('not held, the three seconds start at once as before (spec 162)', async () => {
    await render(<Challenge items={items} onClose={jest.fn()} />);
    await advance(2900);
    expect(screen.queryByTestId('challenge-first')).toBeNull();
    await advance(100);
    expect(screen.getByText('出だしはこれ')).toBeTruthy();
  });
});
