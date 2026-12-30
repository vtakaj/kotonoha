import { act, fireEvent, render, screen, within } from '@testing-library/react-native';
import type { ComponentProps } from 'react';
import { AccessibilityInfo, Animated, processColor, ScrollView, StyleSheet } from 'react-native';
import { type TreeNode, expectButton, expectEveryTextThemed, expectText, placeIn, styleOf } from './lookHelpers.testutil';
import Practice from './Practice';
import { CHUNK_EXTENSIONS } from './phraseSets/chunkExtensions';
import { CHUNK_SET } from './phraseSets/chunkSet';
import { CHUNK_SWAPS } from './phraseSets/chunkSwaps';
import { doneTap, saidTap } from './haptics';
import { speak, stopSpeaking } from './speech';
import { fonts, palette, PILL, RADIUS } from './theme';
import { type } from './textStyles';
import type { AttemptResult, Phrase } from './storage/types';
import { OUTLINE_BUTTON_HEIGHT } from './design-system/components/Button';
import { spacing } from './design-system/tokens/spacing';

jest.mock('./speech');
jest.mock('./haptics');

const phrases: Phrase[] = [
  { id: 'a', native: 'おはよう', target: 'Good morning', nativeLang: 'ja', targetLang: 'en', createdAt: '2026-12-09T00:00:00.000Z' },
  { id: 'b', native: 'ありがとう', target: 'Thank you', nativeLang: 'ja', targetLang: 'en', createdAt: '2026-12-09T00:00:01.000Z' },
];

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

// fireEvent ignores a press on a button that is no longer shown, so a double press must land before React
// re-renders. The handler is found the way fireEvent finds it, by walking up the React fiber.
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

// Rendering and unmounting leave a few zero-delay timers of the test library itself; one plain millisecond runs
// them and passes none of the timers of the view (the first is due at 7000 ms).
const expectNoTimerLeft = () => {
  jest.advanceTimersByTime(1);
  expect(jest.getTimerCount()).toBe(0);
};

// Lets the answer flow in (spec 058): 7000 ms, then 240 ms a word, and 500 ms more after the first words (spec 123);
// 11500 ms covers every phrase of these tests from the moment it is shown (the longest has 16 words,
// 7000 + 240 * 16 + 500 = 11340 ms).
const reveal = () => advance(11500);

// The texts of the whole tree, in tree order.
function textOrder(): string[] {
  const out: string[] = [];
  const walk = (node: unknown) => {
    if (!node) return;
    if (typeof node === 'string') return void out.push(node);
    (node as { children?: unknown[] | null }).children?.forEach(walk);
  };
  [screen.toJSON()].flat().forEach(walk);
  return out;
}

// The texts under one element of the rendered tree, in order.
function textsIn(element: { children: unknown[] }): string[] {
  return element.children.flatMap((c) =>
    typeof c === 'string' ? [c] : textsIn(c as { children: unknown[] }),
  );
}

// Reveals the answer, presses a mark and lets the save succeed; either mark goes on at once (spec 133).
async function markAndSave(saves: ReturnType<typeof deferred>[], mark: '言えた' | '言えなかった') {
  await reveal();
  await fireEvent.press(screen.getByText(mark));
  await settle(() => saves[saves.length - 1].resolve());
}

// The words stand in the card from the start; what is told by their looks, not by their presence in the tree.
// Shown words come first, then the fresh one, then the hidden ones, so grouping by look keeps the word order.
const looks = () =>
  (['shown', 'fresh', 'hidden'] as const).flatMap((look) =>
    screen.queryAllByTestId(`answer-word-${look}`).map(() => look),
  );

test('the answer appears after 7 seconds', async () => {
  await render(<Practice phrases={phrases} onMark={jest.fn()} onClose={jest.fn()} />);
  expect(screen.getByText('おはよう')).toBeTruthy();
  expect(looks()).toEqual(['hidden', 'hidden']);
  await advance(6900);
  expect(looks()).toEqual(['hidden', 'hidden']);
  await advance(100);
  expect(looks()).toEqual(['fresh', 'hidden']);
});

test('the answer waits for the delay given', async () => {
  const timing = jest.spyOn(Animated, 'timing');
  await render(<Practice phrases={phrases} answerDelayMs={3000} onMark={jest.fn()} onClose={jest.fn()} />);
  expect(timing).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ duration: 3000, toValue: 0 }));
  expect(timing.mock.calls.filter(([, c]) => c.duration === 7000)).toHaveLength(0);
  await advance(2999);
  expect(looks()).toEqual(['hidden', 'hidden']);
  await advance(1);
  expect(looks()).toEqual(['fresh', 'hidden']);
  await advance(239);
  expect(looks()).toEqual(['fresh', 'hidden']);
  await advance(1);
  expect(looks()).toEqual(['shown', 'fresh']);
});

test('a delay of three seconds', async () => {
  await render(<Practice phrases={phrases} answerDelayMs={3000} onMark={jest.fn()} onClose={jest.fn()} />);
  await advance(2999);
  expect(looks()).toEqual(['hidden', 'hidden']);
  await advance(1);
  expect(looks()).toEqual(['fresh', 'hidden']);
});

test('the pattern card bar is in the accent', async () => {
  await render(<Practice patterns={twoPatterns} onMark={jest.fn()} onClose={jest.fn()} />);
  expect(styleOf(screen.getByTestId('say-time')).backgroundColor).toBe(palette.card);
  expect(styleOf(screen.getByTestId('say-time-fill')).backgroundColor).toBe(palette.accent);
});

test('the timer is cleared when the view is closed', async () => {
  // Rewritten for spec 014 in the form of "the hint timers are cleared when the view is closed".
  const view = await render(<Practice phrases={phrases} onMark={jest.fn()} onClose={jest.fn()} />);
  expect(jest.getTimerCount()).toBeGreaterThan(0);
  await view.unmount();
  expectNoTimerLeft();
});

test('mark buttons appear with the answer', async () => {
  await render(<Practice phrases={phrases} onMark={jest.fn()} onClose={jest.fn()} />);
  // Spec 123: the marks are not there before the whole answer.
  expect(screen.queryByText('言えなかった')).toBeNull();
  expect(screen.queryByRole('button', { name: '言えた' })).toBeNull();
  // Good morning has two words: 7000 + 240 * 2
  await advance(7479);
  expect(screen.queryByText('言えなかった')).toBeNull();
  expect(screen.queryByRole('button', { name: '言えた' })).toBeNull();
  await advance(1);
  expect(screen.getByText('言えなかった')).toBeTruthy();
  expect(screen.getByRole('button', { name: '言えた' })).toBeTruthy();
});

test('one press saves and shows the next phrase', async () => {
  const { onMark, saves } = controlledSaves();
  await render(<Practice phrases={phrases} onMark={onMark} onClose={jest.fn()} />);
  await advance(7480);
  await fireEvent.press(screen.getByText('言えた'));
  expect(onMark).toHaveBeenCalledTimes(1);
  expect(onMark).toHaveBeenCalledWith('a', 'ok', expect.any(Number));
  await settle(() => saves[0].resolve());
  expect(screen.getByText('ありがとう')).toBeTruthy();
  expect(looks()).toEqual(['hidden', 'hidden']);
  // time already passed for the first phrase must not count for the next one
  await advance(6900);
  expect(looks()).toEqual(['hidden', 'hidden']);
  await advance(100);
  expect(looks()).toEqual(['fresh', 'hidden']);
  expect(screen.queryByText('記録しました')).toBeNull();
  expect(screen.queryByText('次へ')).toBeNull();
});

test('asks for one save per mark', async () => {
  const { onMark } = controlledSaves();
  await render(<Practice phrases={phrases} onMark={onMark} onClose={jest.fn()} />);
  await reveal();
  await pressTwice(screen.getByText('言えた'));
  expect(screen.queryByText('言えた')).toBeNull();
  expect(screen.queryByText('言えなかった')).toBeNull();
  expect(screen.getByText('おはよう')).toBeTruthy();
  expect(onMark).toHaveBeenCalledTimes(1);
});

test('a failed save stops on the phrase', async () => {
  const { onMark, saves } = controlledSaves();
  await render(<Practice phrases={phrases} onMark={onMark} onClose={jest.fn()} />);
  await reveal();
  await fireEvent.press(screen.getByText('言えなかった'));
  await settle(() => saves[0].reject(new Error('disk full')));
  expect(screen.getByText('おはよう')).toBeTruthy();
  expect(screen.queryByText('ありがとう')).toBeNull();
  expect(screen.getByText('記録できませんでした')).toBeTruthy();
  expect(screen.getByText('もう一度')).toBeTruthy();
  expect(screen.getByText('次へ')).toBeTruthy();
});

test('trying again saves the same result and goes on', async () => {
  const { onMark, saves } = controlledSaves();
  await render(<Practice phrases={phrases} onMark={onMark} onClose={jest.fn()} />);
  await reveal();
  await fireEvent.press(screen.getByText('言えなかった'));
  await settle(() => saves[0].reject(new Error('disk full')));
  await pressTwice(screen.getByText('もう一度'));
  expect(onMark).toHaveBeenCalledTimes(2);
  expect(onMark).toHaveBeenNthCalledWith(2, 'a', 'ng', expect.any(Number));
  await settle(() => saves[1].resolve());
  expect(screen.queryByText('記録できませんでした')).toBeNull();
  // Saved as 言えなかった, so practice goes on at once (spec 133).
  expect(screen.getByText('ありがとう')).toBeTruthy();
});

test('going on after a failed save', async () => {
  const { onMark, saves } = controlledSaves();
  await render(<Practice phrases={phrases} onMark={onMark} onClose={jest.fn()} />);
  // 言えなかった: nothing is saved, but the phrase still comes back at the end
  await reveal();
  await fireEvent.press(screen.getByText('言えなかった'));
  await settle(() => saves[0].reject(new Error('disk full')));
  await fireEvent.press(screen.getByText('次へ'));
  expect(onMark).toHaveBeenCalledTimes(1);
  expect(screen.getByText('ありがとう')).toBeTruthy();
  expect(screen.queryByText('記録できませんでした')).toBeNull();
  await markAndSave(saves, '言えた');
  expect(screen.getByText('おはよう')).toBeTruthy();
  expect(looks()).toEqual(['hidden', 'hidden']);
  // 言えた: the phrase leaves the queue
  await reveal();
  await fireEvent.press(screen.getByText('言えた'));
  await settle(() => saves[2].reject(new Error('disk full')));
  await fireEvent.press(screen.getByText('次へ'));
  expect(onMark).toHaveBeenCalledTimes(3);
  // Only ありがとう was saved as said; おはよう's save failed, so it is not listed.
  expect(screen.getByText('練習したフレーズ')).toBeTruthy();
  expect(screen.getByText('Thank you')).toBeTruthy();
  expect(screen.queryByText('Good morning')).toBeNull();
});

test('a phrase that was said does not come back', async () => {
  const { onMark, saves } = controlledSaves();
  await render(<Practice phrases={phrases} onMark={onMark} onClose={jest.fn()} />);
  await markAndSave(saves, '言えた');
  expect(screen.getByText('ありがとう')).toBeTruthy();
  await markAndSave(saves, '言えた');
  expect(screen.getByText('練習したフレーズ')).toBeTruthy();
  expect(screen.getAllByTestId('end-mark-ok')).toHaveLength(2);
  // The phrase is not asked again; it is listed once, as a result.
  expect(screen.getAllByText('Good morning')).toHaveLength(1);
  expect(onMark).toHaveBeenCalledTimes(2);
});

test('a phrase that could not be said comes back at the end', async () => {
  const { onMark, saves } = controlledSaves();
  await render(<Practice phrases={phrases} onMark={onMark} onClose={jest.fn()} />);
  // the first showing is answered by the timers: 7000 + 480 ms have passed since practice started
  await advance(7480);
  await fireEvent.press(screen.getByText('言えなかった'));
  await settle(() => saves[0].resolve());
  expect(screen.getByText('ありがとう')).toBeTruthy();
  await advance(1000);
  await markAndSave(saves, '言えた');
  // back after the phrase that was ahead of it, hidden, with a fresh 7 seconds
  expect(screen.getByText('おはよう')).toBeTruthy();
  expect(looks()).toEqual(['hidden', 'hidden']);
  await advance(6900);
  expect(looks()).toEqual(['hidden', 'hidden']);
  await advance(100);
  expect(looks()).toEqual(['fresh', 'hidden']);
  await advance(480);
  await fireEvent.press(screen.getByText('言えなかった'));
  expect(onMark).toHaveBeenCalledTimes(3);
  expect(onMark).toHaveBeenNthCalledWith(1, 'a', 'ng', expect.any(Number));
  expect(onMark).toHaveBeenNthCalledWith(3, 'a', 'ng', expect.any(Number));
});

test('a phrase is asked at most 3 times', async () => {
  const { onMark, saves } = controlledSaves();
  await render(<Practice phrases={[phrases[0]]} onMark={onMark} onClose={jest.fn()} />);
  await markAndSave(saves, '言えなかった');
  expect(screen.getByText('おはよう')).toBeTruthy();
  await markAndSave(saves, '言えなかった');
  expect(screen.getByText('おはよう')).toBeTruthy();
  await markAndSave(saves, '言えなかった');
  expect(screen.getByText('1フレーズ、口に出した！')).toBeTruthy();
  expect(onMark).toHaveBeenCalledTimes(3);
});

test('practice ends when the queue is empty', async () => {
  const onClose = jest.fn();
  const { onMark, saves } = controlledSaves();
  await render(<Practice phrases={[phrases[0]]} onMark={onMark} onClose={onClose} />);
  await markAndSave(saves, '言えなかった');
  expect(screen.queryByText('1フレーズ、口に出した！')).toBeNull();
  expect(screen.getByText('おはよう')).toBeTruthy();
  await markAndSave(saves, '言えた');
  expect(screen.getByText('練習したフレーズ')).toBeTruthy();
  await fireEvent.press(screen.getByText('ホームに戻る'));
  expect(onClose).toHaveBeenCalledTimes(1);
});

test('shows how many phrases are left', async () => {
  const { onMark, saves } = controlledSaves();
  await render(<Practice phrases={phrases} onMark={onMark} onClose={jest.fn()} />);
  expect(screen.getByText('残り 2')).toBeTruthy();
  await markAndSave(saves, '言えなかった');
  expect(screen.getByText('ありがとう')).toBeTruthy();
  expect(screen.getByText('残り 2')).toBeTruthy();
  await markAndSave(saves, '言えた');
  expect(screen.getByText('おはよう')).toBeTruthy();
  expect(screen.getByText('残り 1')).toBeTruthy();
});

test('the time-left bar is seen only while the answer is hidden', async () => {
  await render(<Practice phrases={phrases} onMark={jest.fn()} onClose={jest.fn()} />);
  const bar = screen.getByTestId('time-left');
  expect(bar.props.accessibilityRole).toBe('progressbar');
  expect(styleOf(bar).opacity).toBe(1);
  await advance(7000);
  expect(looks()).toEqual(['fresh', 'hidden']);
  expect(styleOf(screen.getByTestId('time-left')).opacity).toBe(0);
});

test('やめる closes practice in every state', async () => {
  const states = ['hidden', 'revealed', 'saving', 'failed'] as const;
  for (const state of states) {
    const onClose = jest.fn();
    const { onMark, saves } = controlledSaves();
    const view = await render(<Practice phrases={phrases} onMark={onMark} onClose={onClose} />);
    if (state !== 'hidden') await reveal();
    if (state === 'saving' || state === 'failed') await fireEvent.press(screen.getByText('言えた'));
    if (state === 'failed') await settle(() => saves[0].reject(new Error('disk full')));
    await fireEvent.press(screen.getByLabelText('やめる'));
    expect(onClose).toHaveBeenCalledTimes(1);
    await view.unmount();
  }
});

test('buttons are large enough to press', async () => {
  await render(<Practice phrases={phrases} onMark={jest.fn()} onClose={jest.fn()} />);
  const style = (el: unknown) => StyleSheet.flatten((el as { props: { style: never } }).props.style) as Record<string, number>;
  const height = (s: Record<string, number>) => Math.max(s.height ?? 0, s.minHeight ?? 0);
  const width = (s: Record<string, number>) => Math.max(s.width ?? 0, s.minWidth ?? 0);
  const quit = style(screen.getByLabelText('やめる'));
  expect(height(quit)).toBeGreaterThanOrEqual(44);
  expect(width(quit)).toBeGreaterThanOrEqual(44);

  await reveal();
  const ng = screen.getByRole('button', { name: '言えなかった' });
  const ok = screen.getByRole('button', { name: '言えた' });
  expect(height(style(ng))).toBeGreaterThanOrEqual(56);
  expect(height(style(ok))).toBeGreaterThanOrEqual(56);
  const size = (s: Record<string, number>) => ({ w: s.width, minW: s.minWidth, flex: s.flex, h: s.height, minH: s.minHeight, border: s.borderWidth });
  expect(size(style(ng))).toEqual(size(style(ok)));
  const order = screen.getAllByRole('button');
  expect(order.indexOf(ng)).toBeLessThan(order.indexOf(ok));
});

test('buttons of practice', async () => {
  const { onMark, saves } = controlledSaves();
  await render(<Practice phrases={[phrases[0]]} onMark={onMark} onClose={jest.fn()} />);
  expectButton('答えを見る', 'primary');
  expectButton('やめる', 'outline');
  await reveal();
  expectButton('言えなかった', 'secondary');
  expectButton('言えた', 'primary');
  const height = (name: string) => styleOf(screen.getByRole('button', { name })).minHeight;
  expect(height('言えなかった')).toBe(height('言えた'));
  await fireEvent.press(screen.getByText('言えた'));
  await settle(() => saves[0].reject(new Error('disk full')));
  expectButton('もう一度', 'primary');
  expectButton('次へ', 'secondary');
  await fireEvent.press(screen.getByText('次へ'));
  expectButton('ホームに戻る', 'primary');
});

test('the look before the answer', async () => {
  await render(<Practice phrases={phrases} onMark={jest.fn()} onClose={jest.fn()} />);
  const pill = screen.getByTestId('remaining-pill');
  expect(styleOf(pill).backgroundColor).toBe(palette.card);
  expect(within(pill).getByText('残り 2')).toBeTruthy();
  // Inside the white card the track is flat (a little darker), so that it can be seen against the card (spec 029, 093).
  expect(styleOf(screen.getByTestId('time-left')).backgroundColor).toBe(palette.flat);
  expect(Number(styleOf(screen.getByTestId('time-left')).height)).toBeGreaterThanOrEqual(16);
  expect(styleOf(screen.getByTestId('time-left-fill')).backgroundColor).toBe(palette.accent);
  expect(within(screen.getByTestId('answer-card')).getByTestId('time-left')).toBeTruthy();
});

test('the look after the answer', async () => {
  await render(<Practice phrases={phrases} onMark={jest.fn()} onClose={jest.fn()} />);
  await reveal();
  const card = screen.getByTestId('answer-card');
  expect(styleOf(card).backgroundColor).toBe(palette.card);
  expect(within(card).getByText('Good morning')).toBeTruthy();
  expect(styleOf(screen.getByTestId('time-left')).opacity).toBe(0);
});

// R-30: the end screen shows no leaf and no 今日、言えた, also for a phrase whose leaf turned in this practice.
test('the end screen has no 今日、言えた and no leaf', async () => {
  // 'a' was said yesterday, so saying it today turns it; 'b' was said yesterday and today before, so it stays turned.
  const day = (d: number) => new Date(2026, 5, d, 12).toISOString();
  const attempts = [
    { id: '1', phraseId: 'a', result: 'ok' as const, at: day(1) },
    { id: '2', phraseId: 'b', result: 'ok' as const, at: day(1) },
    { id: '3', phraseId: 'b', result: 'ok' as const, at: day(2) },
  ];
  const { onMark, saves } = controlledSaves();
  jest.setSystemTime(new Date(2026, 5, 3, 12));
  await render(<Practice phrases={phrases} attempts={attempts} onMark={onMark} onClose={jest.fn()} />);
  await markAndSave(saves, '言えた');
  await markAndSave(saves, '言えた');
  expect(screen.getByText('2フレーズ、口に出した！')).toBeTruthy();
  expect(screen.queryByText('今日、言えた')).toBeNull();
  expect(screen.queryByTestId('end-turned')).toBeNull();
  expect(screen.queryAllByTestId('leaf-mark', { includeHiddenElements: true })).toHaveLength(0);
  expect(JSON.stringify(screen.toJSON()).match(/"testID":"leaf-[a-z]+"/g)).toBeNull();
  for (const state of ['もうちょい', 'まだ']) expect(screen.queryByText(state)).toBeNull();
  const listed = within(screen.getByTestId('end-practised'));
  expect(listed.getByText('Good morning')).toBeTruthy();
  expect(listed.getByText('Thank you')).toBeTruthy();
});

test('the look of the end screen', async () => {
  const { onMark, saves } = controlledSaves();
  await render(<Practice phrases={phrases} onMark={onMark} onClose={jest.fn()} />);
  await markAndSave(saves, '言えた');
  await markAndSave(saves, '言えた');
  // The target sentence is above the native sentence.
  const order = textOrder();
  expect(order.indexOf('Good morning')).toBeGreaterThanOrEqual(0);
  expect(order.indexOf('Good morning')).toBeLessThan(order.indexOf('おはよう'));
  expect(order.indexOf('Thank you')).toBeLessThan(order.indexOf('ありがとう'));
});

test('ten phrases on the end screen', async () => {
  const many: Phrase[] = Array.from({ length: 10 }, (_, i) => ({
    id: `p${i}`,
    native: `日本語${i}`,
    target: `English ${i}`,
    nativeLang: 'ja',
    targetLang: 'en',
    createdAt: `2026-12-09T00:00:${String(i).padStart(2, '0')}.000Z`,
  }));
  const onClose = jest.fn();
  const { onMark, saves } = controlledSaves();
  await render(<Practice phrases={many} onMark={onMark} onClose={onClose} />);
  for (let i = 0; i < 10; i++) await markAndSave(saves, '言えた');
  const rows = Array.from({ length: 10 }, (_, i) => screen.getByTestId(`practised-p${i}`));
  type Node = { type: unknown; parent: Node | null };
  const insideScroll = (node: Node) => {
    for (let n = node.parent; n; n = n.parent) if (n.type === ScrollView || n.type === 'RCTScrollView') return true;
    return false;
  };
  for (const row of rows) expect(insideScroll(row as never)).toBe(true);
  for (let i = 0; i < 10; i++) expect(insideScroll(screen.getByText(`English ${i}`) as never)).toBe(true);
  expect(insideScroll(screen.getByRole('button', { name: 'ホームに戻る' }) as never)).toBe(false);
});

test('every text has a palette colour and the typeface', async () => {
  const { onMark, saves } = controlledSaves();
  await render(<Practice phrases={phrases} onMark={onMark} onClose={jest.fn()} />);
  // Before the answer.
  expectEveryTextThemed();
  expectText('残り 2', 'text', 'body');
  expectText('おはよう', 'text', 'heavy');
  expectText('やめる', 'accent', 'body');
  expectText('答えを見る', 'onAccent', 'heavy');
  // After the answer.
  await reveal();
  expectEveryTextThemed();
  expectText('おはよう', 'text', 'heavy');
  expectText('Good morning', 'text', 'phraseHeavy');
  expectText('言えなかった', 'accent', 'heavy');
  expectText('言えた', 'onAccent', 'heavy');
  // After a failed save.
  await fireEvent.press(screen.getByText('言えた'));
  await settle(() => saves[0].reject(new Error('disk full')));
  expectEveryTextThemed();
  expectText('記録できませんでした', 'textSoft', 'body');
  expectText('もう一度', 'onAccent', 'heavy');
  expectText('次へ', 'accent', 'heavy');
  // The end screen.
  await fireEvent.press(screen.getByText('もう一度'));
  await settle(() => saves[1].resolve());
  await markAndSave(saves, '言えた');
  expect(screen.getByText('練習したフレーズ')).toBeTruthy();
  expectEveryTextThemed();
  expectText('練習したフレーズ', 'text', 'heavy');
  expectText('Good morning', 'text', 'heavy');
  expectText('おはよう', 'textSoft', 'body');
  expectText('ホームに戻る', 'onAccent', 'heavy');
});

test('every text on the end screen with no leaf', async () => {
  const { onMark, saves } = controlledSaves();
  await render(<Practice phrases={[phrases[0]]} onMark={onMark} onClose={jest.fn()} />);
  for (let i = 0; i < 3; i++) await markAndSave(saves, '言えなかった');
  expect(screen.getByText('1フレーズ、口に出した！')).toBeTruthy();
  expectEveryTextThemed();
  expectText('1フレーズ、口に出した！', 'text', 'heavy');
  expectText('ホームに戻る', 'onAccent', 'heavy');
});

// Spec 014: the answer appears a word at a time.
const phraseOf = (target: string, id = 'n'): Phrase => ({
  id,
  native: 'はじめまして',
  target,
  nativeLang: 'ja',
  targetLang: 'en',
  createdAt: '2026-12-09T00:00:00.000Z',
});
const nice = phraseOf('Nice to meet you');
// Spec 200: a sentence of the chunk set with a core, I'll be out, and the chunk after it, all day on Friday.
const friday = phraseOf("I'll be out all day on Friday.");

type Kind = 'shown' | 'fresh' | 'hidden';
const wordElements = () => screen.queryAllByTestId(/^answer-word-/);
const kinds = () => wordElements().map((w) => (w.props.testID as string).replace('answer-word-', '') as Kind);
const wordTexts = () => wordElements().map((w) => w.props.children as string);
const mark = (...k: Kind[]) => k;
// The marks come with the whole answer; before it they are not on the screen (spec 123).
const marksShown = () => ['言えた', '言えなかった'].every((name) => screen.queryByRole('button', { name }) !== null);
const marksGone = () => ['言えた', '言えなかった'].every((name) => screen.queryByRole('button', { name }) === null);

test('nothing of the answer while waiting', async () => {
  await render(<Practice phrases={[nice]} onMark={jest.fn()} onClose={jest.fn()} />);
  for (const ms of [0, 6999]) {
    await advance(ms);
    expect(kinds()).toEqual(mark('hidden', 'hidden', 'hidden', 'hidden'));
    expect(screen.getByTestId('time-left')).toBeTruthy();
    expect(marksGone()).toBe(true);
  }
});

test('the answer flows in one word at a time', async () => {
  await render(<Practice phrases={[nice]} onMark={jest.fn()} onClose={jest.fn()} />);
  const card = screen.getByTestId('answer-card');
  expect(within(card).getAllByTestId(/^answer-word-/)).toHaveLength(4);
  const steps: [number, Kind[]][] = [
    [6999, mark('hidden', 'hidden', 'hidden', 'hidden')],
    [7000, mark('fresh', 'hidden', 'hidden', 'hidden')],
    [7239, mark('fresh', 'hidden', 'hidden', 'hidden')],
    [7240, mark('shown', 'fresh', 'hidden', 'hidden')],
    [7719, mark('shown', 'shown', 'fresh', 'hidden')],
    // Nice to meet are the first words (spec 123): they stand alone for 500 ms.
    [7720, mark('shown', 'shown', 'shown', 'hidden')],
    [8219, mark('shown', 'shown', 'shown', 'hidden')],
    [8220, mark('shown', 'shown', 'shown', 'fresh')],
    [8459, mark('shown', 'shown', 'shown', 'fresh')],
    [8460, mark('shown', 'shown', 'shown', 'shown')],
  ];
  let now = 0;
  for (const [at, expected] of steps) {
    await advance(at - now);
    now = at;
    expect(kinds()).toEqual(expected);
    expect(wordTexts()).toEqual(['Nice', 'to', 'meet', 'you']);
    if (at < 8460) expect(screen.queryByText('聞く')).toBeNull();
    if (at < 8460) expect(marksGone()).toBe(true);
  }
  expect(screen.getByText('聞く')).toBeTruthy();
  expect(marksShown()).toBe(true);
});

test('the looks of the three kinds of word', async () => {
  await render(<Practice phrases={[nice]} onMark={jest.fn()} onClose={jest.fn()} />);
  await advance(8220);
  const colour = { shown: palette.text, fresh: palette.textSoft, hidden: palette.card };
  const words = wordElements();
  expect(kinds()).toEqual(mark('shown', 'shown', 'shown', 'fresh'));
  words.forEach((w, i) => {
    const s = styleOf(w);
    expect(s.color).toBe(colour[kinds()[i]]);
    expect(s.fontWeight).toBe(fonts.phraseHeavy.fontWeight);
    expect(s.fontFamily).toBe(fonts.phraseHeavy.fontFamily);
  });
  const sentence = screen.getByText('Nice to meet you');
  expect(styleOf(sentence).color).toBe(palette.text);
  expect(styleOf(sentence).fontWeight).toBe(fonts.phraseHeavy.fontWeight);
  expect(styleOf(sentence).fontFamily).toBe(fonts.phraseHeavy.fontFamily);
  expect(styleOf(screen.getByTestId('answer-card')).backgroundColor).toBe(palette.card);
  expectEveryTextThemed();
});

test('the sentence is one text', async () => {
  await render(<Practice phrases={[nice]} onMark={jest.fn()} onClose={jest.fn()} />);
  for (const ms of [7000, 480, 480]) {
    await advance(ms);
    const sentence = screen.getByText('Nice to meet you');
    expect(wordElements()).toHaveLength(4);
    for (const w of wordElements()) expect((w as unknown as { parent: unknown }).parent).toBe(sentence);
  }
});

test('the label holds only the words that are visible', async () => {
  await render(<Practice phrases={[nice]} onMark={jest.fn()} onClose={jest.fn()} />);
  expect(screen.getByText('Nice to meet you').props.accessibilityLabel).toBe('');
  await advance(7000);
  expect(screen.getByText('Nice to meet you').props.accessibilityLabel).toBe('Nice');
  await advance(480);
  expect(screen.getByText('Nice to meet you').props.accessibilityLabel).toBe('Nice to meet');
  await advance(980);
  expect(screen.getByText('Nice to meet you').props.accessibilityLabel).toBe('Nice to meet you');
});

test('a screen reader cannot read the answer while it is hidden (#507)', async () => {
  await render(<Practice phrases={[nice]} onMark={jest.fn()} onClose={jest.fn()} />);
  const answer = () => screen.getByText('Nice to meet you');
  expect(answer().props.accessible).toBe(false);
  await advance(7000);
  expect(answer().props.accessible).toBe(true);
  expect(answer().props.accessibilityLabel).toBe('Nice');
});

// Spec 123 (decision 009, item 5): the first words, then a pause, then the rest.
test('the rest of the answer comes 500 ms after the first words (spec 123)', async () => {
  await render(<Practice phrases={[nice]} onMark={jest.fn()} onClose={jest.fn()} />);
  // Nice to meet are the first words; meet is shown at 7480 and fresh until 7720.
  await advance(7720);
  expect(kinds()).toEqual(mark('shown', 'shown', 'shown', 'hidden'));
  expect(screen.getByText('Nice to meet you').props.accessibilityLabel).toBe('Nice to meet');
  await advance(499);
  expect(kinds()).toEqual(mark('shown', 'shown', 'shown', 'hidden'));
  expect(marksGone()).toBe(true);
  await advance(1);
  expect(kinds()).toEqual(mark('shown', 'shown', 'shown', 'fresh'));
  await advance(240);
  expect(kinds()).toEqual(mark('shown', 'shown', 'shown', 'shown'));
  expect(marksShown()).toBe(true);
});

// Spec 200 (#806): a sentence of the chunk set comes in blocks; any other sentence keeps the word at a time above.
test('a sentence of the chunk set comes in two blocks: the core at the end of the wait, the chunk after it 500 ms later (spec 200)', async () => {
  await render(<Practice phrases={[friday]} onMark={jest.fn()} onClose={jest.fn()} />);
  expect(within(screen.getByTestId('answer-card')).getAllByTestId(/^answer-word-/)).toHaveLength(7);
  const label = () => screen.getByText("I'll be out all day on Friday.").props.accessibilityLabel;
  const core = (k: Kind) => mark(k, k, k);
  const chunk = (k: Kind) => mark(k, k, k, k);
  const steps: [number, Kind[], string][] = [
    [6999, [...core('hidden'), ...chunk('hidden')], ''],
    // The core, I'll be out, at once, where the first word comes in a word at a time.
    [7000, [...core('fresh'), ...chunk('hidden')], "I'll be out"],
    [7499, [...core('fresh'), ...chunk('hidden')], "I'll be out"],
    // The chunk after it, all day on Friday., 500 ms later.
    [7500, [...core('shown'), ...chunk('fresh')], "I'll be out all day on Friday."],
    [7739, [...core('shown'), ...chunk('fresh')], "I'll be out all day on Friday."],
    // Whole one step (240 ms) after the chunk.
    [7740, [...core('shown'), ...chunk('shown')], "I'll be out all day on Friday."],
  ];
  let now = 0;
  for (const [at, expected, words] of steps) {
    await advance(at - now);
    now = at;
    expect(kinds()).toEqual(expected);
    expect(label()).toBe(words);
    expect(wordColours()).toEqual(expected.map((k) => ({ shown: palette.text, fresh: palette.textSoft, hidden: palette.card })[k]));
    if (at < 7740) expect(screen.queryByText('聞く')).toBeNull();
    if (at < 7740) expect(marksGone()).toBe(true);
  }
  expect(screen.getByText('聞く')).toBeTruthy();
  expect(marksShown()).toBe(true);
});

test('a sentence of the chunk set with no core comes whole in one block (spec 200)', async () => {
  // I'm about to make a call. has no chunk after its core: all of it at 7000, whole at 7000 + 240.
  await render(<Practice phrases={[phraseOf("I'm about to make a call.")]} onMark={jest.fn()} onClose={jest.fn()} />);
  await advance(6999);
  expect(kinds()).toEqual(hidden(6));
  await advance(1);
  expect(kinds()).toEqual(Array(6).fill('fresh'));
  await advance(239);
  expect(marksGone()).toBe(true);
  await advance(1);
  expect(kinds()).toEqual(Array(6).fill('shown'));
  expect(marksShown()).toBe(true);
});

test('in pattern practice the pattern words come with the core and take the colour of the pattern when the chunk comes (spec 200)', async () => {
  const planning = [
    {
      chunkId: 'planning-to',
      pattern: "I'm planning to ~",
      gloss: '〜するつもり',
      phrases: [targetOf('o1', '来週それを公開するつもりです', "I'm planning to release it next week.")],
    },
  ];
  await render(<Practice patterns={planning} onMark={jest.fn()} onClose={jest.fn()} />);
  await advance(3000);
  expect(onCard()).toBe(false);
  await advance(7000);
  expect(kinds()).toEqual(mark('fresh', 'fresh', 'fresh', 'fresh', 'fresh', 'hidden', 'hidden'));
  await advance(500);
  expect(kinds()).toEqual(mark('shown', 'shown', 'shown', 'shown', 'shown', 'fresh', 'fresh'));
  expect(wordColours()).toEqual([palette.pattern, palette.pattern, palette.pattern, palette.text, palette.text, palette.textSoft, palette.textSoft]);
  await advance(240);
  expect(kinds()).toEqual(Array(7).fill('shown'));
  expect(marksShown()).toBe(true);
});

test('a sentence that is not word for word one of the chunk set keeps the word at a time and the pause after its first words (spec 123; spec 200)', async () => {
  // I'll be out all day on Monday. is the sentence above with one word changed, as the learner may edit it.
  await render(<Practice phrases={[phraseOf("I'll be out all day on Monday.")]} onMark={jest.fn()} onClose={jest.fn()} />);
  await advance(7000);
  expect(kinds()).toEqual(mark('fresh', 'hidden', 'hidden', 'hidden', 'hidden', 'hidden', 'hidden'));
  await advance(720);
  // I'll be out are its first words: they stand alone for 500 ms.
  expect(kinds()).toEqual(mark('shown', 'shown', 'shown', 'hidden', 'hidden', 'hidden', 'hidden'));
  await advance(500);
  expect(kinds()).toEqual(mark('shown', 'shown', 'shown', 'fresh', 'hidden', 'hidden', 'hidden'));
  await advance(240 * 3 - 1);
  expect(marksGone()).toBe(true);
  await advance(241);
  expect(kinds()).toEqual(Array(7).fill('shown'));
  expect(marksShown()).toBe(true);
});

test('no pause when the first words are the whole answer', async () => {
  // Thank you is all first words: whole at 7000 + 240 * 2, as before spec 123.
  await render(<Practice phrases={[phraseOf('Thank you')]} onMark={jest.fn()} onClose={jest.fn()} />);
  await advance(7479);
  expect(kinds()).toEqual(mark('shown', 'fresh'));
  expect(marksGone()).toBe(true);
  await advance(1);
  expect(kinds()).toEqual(mark('shown', 'shown'));
  expect(marksShown()).toBe(true);
});

test('no pause in first-words mode', async () => {
  // Only the first words show before the mark, so nothing follows them: the marks come at 7000 + 240 * 3.
  await render(<Practice phrases={[nice]} firstWordsOnly onMark={jest.fn()} onClose={jest.fn()} />);
  await advance(7719);
  expect(marksGone()).toBe(true);
  await advance(1);
  expect(kinds()).toEqual(mark('shown', 'shown', 'shown', 'hidden'));
  expect(marksShown()).toBe(true);
});

test('答えを見る shows the whole answer at once (spec 123)', async () => {
  await render(<Practice phrases={[nice]} onMark={jest.fn()} onClose={jest.fn()} />);
  const seeAnswer = () => screen.queryAllByRole('button', { name: '答えを見る' });
  // One button in the bottom area, under the card and the place of 聞く, and no marks.
  expect(seeAnswer()).toHaveLength(1);
  const button = seeAnswer()[0];
  expect(button.props.testID).toBe('reveal-now');
  expect(button.props.accessibilityLabel).toBe('答えを見る');
  expectButton('答えを見る', 'primary');
  expect(within(screen.getByTestId('answer-card')).queryByRole('button')).toBeNull();
  const order = testIDOrder();
  expect(order.indexOf('reveal-now')).toBeGreaterThan(order.indexOf('listen-space'));
  expect(screen.queryByText('言えた')).toBeNull();
  expect(screen.queryByText('言えなかった')).toBeNull();
  // Its name does not give the answer away (#507).
  expect(screen.getByText('Nice to meet you').props.accessible).toBe(false);
  await advance(7000);
  expect(seeAnswer()).toHaveLength(1);
  expect(marksGone()).toBe(true);
  await fireEvent.press(seeAnswer()[0]);
  expect(kinds()).toEqual(mark('shown', 'shown', 'shown', 'shown'));
  expect(marksShown()).toBe(true);
  // Once the answer is whole there is nothing to show, so the button is gone.
  expect(seeAnswer()).toHaveLength(0);
  expect(screen.queryByTestId('reveal-now')).toBeNull();
});

test('the card has no もう一度 and cannot be pressed (spec 123)', async () => {
  await render(<Practice phrases={[nice]} onMark={jest.fn()} onClose={jest.fn()} />);
  const check = () => {
    const card = screen.getByTestId('answer-card');
    expect(within(card).queryByRole('button', { name: 'もう一度' })).toBeNull();
    expect(within(card).queryByText('もう一度')).toBeNull();
    expect(card.props.onPress).toBeUndefined();
    expect(pressableAbove(card)).toBe(false);
  };
  // Waiting, flowing in and answered.
  check();
  await advance(7000);
  check();
  await reveal();
  expect(marksShown()).toBe(true);
  check();
  expect(screen.queryByRole('button', { name: 'もう一度' })).toBeNull();
});

// Whether the element or one of its parents up to the screen takes a press, as fireEvent finds a handler.
function pressableAbove(element: unknown): boolean {
  let fiber: Fiber | null = (element as { unstable_fiber: Fiber }).unstable_fiber;
  for (; fiber; fiber = fiber.return) if (typeof fiber.memoizedProps?.onPress === 'function') return true;
  return false;
}

test('the answer is left-aligned (spec 123)', async () => {
  await render(<Practice phrases={[nice]} onMark={jest.fn()} onClose={jest.fn()} />);
  expect(styleOf(screen.getByText('Nice to meet you')).textAlign).toBe('left');
  // The native sentence stays centred.
  expect(styleOf(screen.getByText('はじめまして')).textAlign).toBe('center');
});

test('the screen while the words appear', async () => {
  await render(<Practice phrases={[nice]} onMark={jest.fn()} onClose={jest.fn()} />);
  for (const ms of [7000, 700]) {
    await advance(ms);
    expect(marksGone()).toBe(true);
    expect(styleOf(screen.getByText('はじめまして')).color).toBe(palette.text);
    expect(styleOf(screen.getByTestId('time-left')).opacity).toBe(0);
  }
});

test('the marks are usable with the whole answer', async () => {
  await render(<Practice phrases={[nice]} onMark={jest.fn()} onClose={jest.fn()} />);
  await advance(8459);
  expect(marksGone()).toBe(true);
  await advance(1);
  expect(marksShown()).toBe(true);
});

test('the whole answer stays whole', async () => {
  await render(<Practice phrases={[nice]} onMark={jest.fn()} onClose={jest.fn()} />);
  await reveal();
  expect(kinds()).toEqual(mark('shown', 'shown', 'shown', 'shown'));
  expect(marksShown()).toBe(true);
  const before = JSON.stringify(screen.toJSON());
  await advance(20000);
  expect(JSON.stringify(screen.toJSON())).toEqual(before);
});

test('one word', async () => {
  await render(<Practice phrases={[phraseOf('Hello')]} onMark={jest.fn()} onClose={jest.fn()} />);
  await advance(7000);
  expect(kinds()).toEqual(mark('fresh'));
  await advance(239);
  expect(kinds()).toEqual(mark('fresh'));
  expect(marksGone()).toBe(true);
  await advance(1);
  expect(kinds()).toEqual(mark('shown'));
  expect(marksShown()).toBe(true);
});

test('whitespace does not make words', async () => {
  for (const target of ['  Nice   to meet you ', 'Nice\tto\nmeet　you']) {
    const view = await render(<Practice phrases={[phraseOf(target)]} onMark={jest.fn()} onClose={jest.fn()} />);
    await advance(7000);
    expect(wordTexts()).toEqual(['Nice', 'to', 'meet', 'you']);
    expect(kinds()).toEqual(mark('fresh', 'hidden', 'hidden', 'hidden'));
    expect(screen.getByText('Nice to meet you')).toBeTruthy();
    await view.unmount();
  }
});

test('every showing starts with no hint', async () => {
  const { onMark, saves } = controlledSaves();
  // A phrase that comes back.
  await render(<Practice phrases={[nice]} onMark={onMark} onClose={jest.fn()} />);
  await advance(8460);
  await fireEvent.press(screen.getByText('言えなかった'));
  await settle(() => saves[0].resolve());
  expect(kinds()).toEqual(mark('hidden', 'hidden', 'hidden', 'hidden'));
  await advance(6999);
  expect(kinds()).toEqual(mark('hidden', 'hidden', 'hidden', 'hidden'));
  await advance(1);
  expect(kinds()).toEqual(mark('fresh', 'hidden', 'hidden', 'hidden'));
});

test('every showing starts with no hint, after a mark and after 次へ', async () => {
  const { onMark, saves } = controlledSaves();
  await render(<Practice phrases={[nice, phraseOf('Thank you', 'm')]} onMark={onMark} onClose={jest.fn()} />);
  await advance(8460);
  await fireEvent.press(screen.getByText('言えた'));
  await settle(() => saves[0].resolve());
  expect(kinds()).toEqual(mark('hidden', 'hidden'));
  await advance(7000);
  expect(kinds()).toEqual(mark('fresh', 'hidden'));
  await advance(480);
  await fireEvent.press(screen.getByText('言えなかった'));
  await settle(() => saves[1].reject(new Error('disk full')));
  await fireEvent.press(screen.getByText('次へ'));
  expect(kinds()).toEqual(mark('hidden', 'hidden'));
  await advance(6999);
  expect(kinds()).toEqual(mark('hidden', 'hidden'));
  await advance(1);
  expect(kinds()).toEqual(mark('fresh', 'hidden'));
});

test('the answer stays whole while saving and after a failed save', async () => {
  const { onMark, saves } = controlledSaves();
  await render(<Practice phrases={[nice]} onMark={onMark} onClose={jest.fn()} />);
  await advance(8460);
  await fireEvent.press(screen.getByText('言えた'));
  expect(kinds()).toEqual(mark('shown', 'shown', 'shown', 'shown'));
  await advance(20000);
  expect(kinds()).toEqual(mark('shown', 'shown', 'shown', 'shown'));
  await settle(() => saves[0].reject(new Error('disk full')));
  expect(screen.getByText('記録できませんでした')).toBeTruthy();
  expect(kinds()).toEqual(mark('shown', 'shown', 'shown', 'shown'));
  await advance(20000);
  expect(kinds()).toEqual(mark('shown', 'shown', 'shown', 'shown'));
});

test('the hint timers are cleared when the view is closed', async () => {
  for (const at of [1000, 7100, 7500, 7960]) {
    const view = await render(<Practice phrases={[nice]} onMark={jest.fn()} onClose={jest.fn()} />);
    await advance(at);
    await view.unmount();
    expectNoTimerLeft();
  }
});

test('the pattern words flow in like the others', async () => {
  const about = [
    {
      chunkId: 'about-to',
      pattern: "I'm about to ~",
      gloss: 'ちょうど〜するところ',
      phrases: [targetOf('o1', 'ちょうど事務所を出るところです', "I'm about to leave the office.")],
    },
  ];
  await render(<Practice patterns={about} onMark={jest.fn()} onClose={jest.fn()} />);
  await advance(3000);
  expect(onCard()).toBe(false);
  expect(kinds()).toEqual(hidden(6));
  await advance(6999);
  expect(kinds()).toEqual(hidden(6));
  await advance(1);
  expect(kinds()).toEqual(mark('fresh', 'hidden', 'hidden', 'hidden', 'hidden', 'hidden'));
  expect(styleOf(wordElements()[0]).color).toBe(palette.textSoft);
  await advance(239);
  expect(kinds()).toEqual(mark('fresh', 'hidden', 'hidden', 'hidden', 'hidden', 'hidden'));
  await advance(1);
  // I'm is shown in the pattern look; the word after it is the fresh one.
  expect(kinds()).toEqual(mark('shown', 'fresh', 'hidden', 'hidden', 'hidden', 'hidden'));
  expect(styleOf(wordElements()[0]).color).toBe(palette.pattern);
  expect(styleOf(wordElements()[1]).color).toBe(palette.textSoft);
  // I'm about to are the first words (spec 123): the rest waits 500 ms more.
  await advance(240 * 5 + 500 - 1);
  expect(marksGone()).toBe(true);
  await advance(1);
  expect(kinds()).toEqual(Array(6).fill('shown'));
  expect(marksShown()).toBe(true);
});

// Spec 015: chunk practice.
const headOut: Phrase = {
  id: 'h',
  native: 'ちょうど出かけるところです',
  target: "I'm about to head out.",
  nativeLang: 'ja',
  targetLang: 'en',
  createdAt: '2026-12-09T00:00:00.000Z',
};
const SAY = 'まず、この型を3回、声に出そう';
const wordColours = () => wordElements().map((w) => styleOf(w).color);
test('a phrase without a chunk is unchanged', async () => {
  await render(<Practice phrases={[phrases[0]]} onMark={jest.fn()} onClose={jest.fn()} />);
  expect(screen.queryByText(SAY)).toBeNull();
  expect(screen.queryByTestId('pattern-card')).toBeNull();
  expect(screen.queryByTestId('chunk-steps')).toBeNull();
  expect(screen.queryByTestId('pattern-chip')).toBeNull();
  expect(screen.getByText('おはよう')).toBeTruthy();
  await reveal();
  expect(wordColours()).toEqual([palette.text, palette.text]);
  expect(screen.queryByTestId('chunk-steps')).toBeNull();
  expect(screen.queryByTestId('pattern-chip')).toBeNull();
});

// Spec 019: hear the answer.
const LISTEN = '聞く';
const listen = () => screen.queryByText(LISTEN);
const pressListen = () => fireEvent.press(screen.getByText(LISTEN));

test('聞く comes with the whole answer', async () => {
  // By time: Nice to meet you has four words after three first words, so the answer is whole at 7000 + 240 * 4 + 500.
  await render(<Practice phrases={[nice]} onMark={jest.fn()} onClose={jest.fn()} />);
  expect(listen()).toBeNull();
  await advance(7000);
  expect(kinds()).toContain('fresh');
  expect(marksGone()).toBe(true);
  expect(listen()).toBeNull();
  await advance(1459);
  expect(listen()).toBeNull();
  await advance(1);
  expect(marksShown()).toBe(true);
  expect(listen()).not.toBeNull();
  expectButton(LISTEN, 'outline');
  expect(screen.getByRole('button', { name: LISTEN })).toBeTruthy();
  const card = screen.getByTestId('answer-card');
  expect(within(card).queryByText(LISTEN)).toBeNull();
  const order = textOrder();
  const at = order.indexOf(LISTEN);
  const inCard = textsIn(card);
  expect(inCard.length).toBeGreaterThan(0);
  expect(at).toBeGreaterThan(Math.max(...inCard.map((t) => order.lastIndexOf(t))));
  expect(at).toBeLessThan(order.indexOf('言えなかった'));
  expect(at).toBeLessThan(order.indexOf('言えた'));
});

test('聞く comes with the whole answer, by waiting it out', async () => {
  await render(<Practice phrases={[nice]} onMark={jest.fn()} onClose={jest.fn()} />);
  expect(listen()).toBeNull();
  await reveal();
  expect(marksShown()).toBe(true);
  expectButton(LISTEN, 'outline');
  const order = textOrder();
  expect(order.indexOf(LISTEN)).toBeGreaterThan(order.lastIndexOf('you'));
  expect(order.indexOf(LISTEN)).toBeLessThan(order.indexOf('言えなかった'));
});

test('聞く speaks the answer', async () => {
  const onMark = jest.fn();
  await render(<Practice phrases={phrases} onMark={onMark} onClose={jest.fn()} />);
  await reveal();
  await pressListen();
  expect(speak).toHaveBeenCalledTimes(1);
  expect(speak).toHaveBeenLastCalledWith('Good morning', 'en');
  await pressListen();
  expect(speak).toHaveBeenCalledTimes(2);
  expect(speak).toHaveBeenLastCalledWith('Good morning', 'en');
  expect(screen.getByTestId('answer-card')).toBeTruthy();
  expect(screen.getByText('言えた')).toBeTruthy();
  expect(screen.getByText('言えなかった')).toBeTruthy();
  expect(listen()).not.toBeNull();
  expect(onMark).not.toHaveBeenCalled();
});

test('聞く speaks the target as stored', async () => {
  await render(<Practice phrases={[phraseOf('  Thank  you. ', 'f')]} onMark={jest.fn()} onClose={jest.fn()} />);
  await reveal();
  await pressListen();
  expect(speak).toHaveBeenCalledTimes(1);
  expect(speak).toHaveBeenCalledWith('  Thank  you. ', 'en');
});

test('nothing is spoken by itself', async () => {
  const { onMark, saves } = controlledSaves();
  await render(<Practice phrases={[headOut, nice]} onMark={onMark} onClose={jest.fn()} />);
  await markAndSave(saves, '言えた');
  expect(screen.getByText('はじめまして')).toBeTruthy();
  await advance(6000);
  await markAndSave(saves, '言えた');
  expect(screen.getByText('ホームに戻る')).toBeTruthy();
  expect(onMark).toHaveBeenCalledTimes(2);
  expect(speak).not.toHaveBeenCalled();
});

describe('speech stops when the showing changes', () => {
  const stops = () => (stopSpeaking as jest.Mock).mock.calls.length;
  const pressing = async (press: () => unknown) => {
    const before = stops();
    await press();
    expect(stops()).toBe(before + 1);
  };

  test('a mark in a phrase shown alone', async () => {
    for (const mark of ['言えた', '言えなかった']) {
      const { onMark } = controlledSaves();
      const view = await render(<Practice phrases={phrases} onMark={onMark} onClose={jest.fn()} />);
      await reveal();
      await pressListen();
      await pressing(() => fireEvent.press(screen.getByText(mark)));
      await view.unmount();
    }
  });

  test('次へ and もう一度 after a failed save', async () => {
    for (const button of ['次へ', 'もう一度']) {
      const { onMark, saves } = controlledSaves();
      const view = await render(<Practice phrases={phrases} onMark={onMark} onClose={jest.fn()} />);
      await reveal();
      await fireEvent.press(screen.getByText('言えた'));
      await settle(() => saves[0].reject(new Error('disk full')));
      await pressing(() => fireEvent.press(screen.getByText(button)));
      await view.unmount();
    }
  });

  test('やめる and 一覧に戻る', async () => {
    const onClose = jest.fn();
    const view = await render(<Practice phrases={phrases} onMark={jest.fn()} onClose={onClose} />);
    await pressing(() => fireEvent.press(screen.getByText('やめる')));
    expect(onClose).toHaveBeenCalledTimes(1);
    await view.unmount();

    const { onMark, saves } = controlledSaves();
    await render(<Practice phrases={[nice]} onMark={onMark} onClose={onClose} />);
    await markAndSave(saves, '言えた');
    await pressing(() => fireEvent.press(screen.getByText('ホームに戻る')));
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  test('unmounting', async () => {
    const view = await render(<Practice phrases={phrases} onMark={jest.fn()} onClose={jest.fn()} />);
    await reveal();
    await pressListen();
    await pressing(() => view.unmount());
  });

  test('a second press of a mark stops once', async () => {
    const { onMark } = controlledSaves();
    await render(<Practice phrases={phrases} onMark={onMark} onClose={jest.fn()} />);
    await reveal();
    const before = stops();
    await pressTwice(screen.getByText('言えた'));
    expect(stops()).toBe(before + 1);
  });
});

test('the look of 聞く', async () => {
  await render(<Practice phrases={phrases} onMark={jest.fn()} onClose={jest.fn()} />);
  await reveal();
  expect(listen()).not.toBeNull();
  expectEveryTextThemed();
  expectButton(LISTEN, 'outline');
});

test('the buttons after a failed save are large enough to press', async () => {
  const { onMark, saves } = controlledSaves();
  await render(<Practice phrases={phrases} onMark={onMark} onClose={jest.fn()} />);
  await reveal();
  await fireEvent.press(screen.getByText('言えた'));
  await settle(() => saves[0].reject(new Error('disk full')));
  for (const name of ['もう一度', '次へ']) {
    const s = StyleSheet.flatten(screen.getByRole('button', { name }).props.style) as Record<string, number>;
    expect(Math.max(s.height ?? 0, s.minHeight ?? 0)).toBeGreaterThanOrEqual(56);
  }
});

// Spec 029: one card, the answer flows in after the delay.
// The retry button after a failed save; the card's replay button of the same label is gone (spec 123).
const REPLAY = 'もう一度';
// A replay button would be one that holds icon-refresh.
const replayButtons = () =>
  screen
    .queryAllByRole('button', { name: REPLAY })
    .filter((b) => within(b).queryByTestId('icon-refresh', { includeHiddenElements: true }) !== null);
// The colour of the icon, read from the elements under it (react-native-svg turns a colour into { type: 0, payload }).
const expectIcon = (button: Parameters<typeof within>[0], name: string, colour: string) => {
  const icon = within(button).getByTestId(`icon-${name}`, { includeHiddenElements: true });
  expect(icon.props.width).toBe(20);
  expect(icon.props.height).toBe(20);
  const strokes: unknown[] = [];
  const walk = (e: typeof icon | string) => {
    if (typeof e === 'string') return;
    strokes.push(e.props.stroke);
    e.children.forEach(walk);
  };
  walk(icon);
  expect(strokes).toContainEqual({ type: 0, payload: processColor(colour) });
};
const NATIVE_LOOK = { ...fonts.heavy, color: palette.text, fontSize: 24, textAlign: 'center' };
const other = phraseOf('Thank you', 'm');

type Node = { type: string; props: Record<string, unknown>; children?: (Node | string)[] | null };
const findNode = (testID: string): Node => {
  let found: Node | null = null;
  const walk = (n: Node | string | null | undefined) => {
    if (!n || typeof n === 'string' || found) return;
    if (n.props.testID === testID) found = n;
    n.children?.forEach(walk);
  };
  [screen.toJSON()].flat().forEach((n) => walk(n as Node));
  if (!found) throw new Error(`no ${testID}`);
  return found;
};
// What the card holds, in order: the testID of each child, or the label of the button, or 'words'.
const cardOrder = () =>
  (findNode('answer-card').children as Node[]).map((c) =>
    c.props.testID !== undefined ? String(c.props.testID) : c.type === 'Text' ? 'words' : String(c.props.accessibilityLabel),
  );
const markButtons = () => ['言えなかった', '言えた'].map((name) => screen.getByRole('button', { name }));
const disabledOf = (el: { props: Record<string, unknown> }) =>
  (el.props.accessibilityState as { disabled?: boolean } | undefined)?.disabled === true;
// Before the whole answer the marks are not there (spec 123).
const expectMarksWaiting = () => {
  for (const name of ['言えなかった', '言えた']) expect(screen.queryByRole('button', { name })).toBeNull();
};
const expectMarksUsable = () => {
  for (const el of markButtons()) {
    expect(disabledOf(el)).toBe(false);
    expect(styleOf(el).opacity).toBe(1);
  }
};
const expectNativeLook = () => {
  const s = styleOf(screen.getByTestId('native-sentence'));
  expect(s).toMatchObject(NATIVE_LOOK);
};
const hidden = (n: number) => Array.from({ length: n }, () => 'hidden' as Kind);

test('the question and the place of the answer on one card', async () => {
  await render(<Practice phrases={[nice]} onMark={jest.fn()} onClose={jest.fn()} />);
  // Spec 208 (#832): the Japanese and the answer are together, the answer right under it; the bar is under them.
  expect(cardOrder()).toEqual(['answer-pair', 'time-left']);
  expect(kinds()).toEqual(hidden(4));
  expect(within(screen.getByTestId('answer-card')).getAllByTestId('answer-word-hidden')).toHaveLength(4);
  // The native sentence is on the card only.
  expect(screen.getAllByText('はじめまして')).toHaveLength(1);
  expect(within(screen.getByTestId('answer-card')).getByText('はじめまして')).toBeTruthy();
  expect(within(screen.getByTestId('answer-card')).queryByRole('button')).toBeNull();
});

test('the native sentence keeps its look', async () => {
  await render(<Practice phrases={[nice]} onMark={jest.fn()} onClose={jest.fn()} />);
  expectNativeLook();
  await advance(7240);
  expectNativeLook();
  await advance(1220);
  expectNativeLook();
  expect(kinds()).toEqual(['shown', 'shown', 'shown', 'shown']);
});

test('the time bar keeps its place', async () => {
  const timing = jest.spyOn(Animated, 'timing');
  await render(<Practice phrases={[nice]} onMark={jest.fn()} onClose={jest.fn()} />);
  expect(timing).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ duration: 7000, toValue: 0 }));
  const bar = screen.getByTestId('time-left');
  expect(styleOf(bar).backgroundColor).toBe(palette.flat);
  expect(styleOf(bar).opacity).toBe(1);
  expect(styleOf(screen.getByTestId('time-left-fill')).backgroundColor).toBe(palette.accent);
  await advance(6999);
  expect(styleOf(screen.getByTestId('time-left')).opacity).toBe(1);
  for (const ms of [1, 240, 720]) {
    await advance(ms);
    const card = within(screen.getByTestId('answer-card'));
    expect(styleOf(card.getByTestId('time-left')).opacity).toBe(0);
  }
});

test('the marks wait for the whole answer', async () => {
  const onMark = jest.fn();
  await render(<Practice phrases={[nice]} onMark={onMark} onClose={jest.fn()} />);
  for (const ms of [0, 8459]) {
    await advance(ms);
    expectMarksWaiting();
    expect(onMark).not.toHaveBeenCalled();
  }
  await advance(1);
  expectMarksUsable();
  await fireEvent.press(screen.getByText('言えた'));
  expect(onMark).toHaveBeenCalledTimes(1);
  expect(onMark).toHaveBeenCalledWith('n', 'ok', expect.any(Number));
});

test('聞く keeps its place', async () => {
  await render(<Practice phrases={[nice]} onMark={jest.fn()} onClose={jest.fn()} />);
  for (const ms of [0, 8459]) {
    await advance(ms);
    expect(screen.getByTestId('listen-space')).toBeTruthy();
    expect(listen()).toBeNull();
  }
  expect(styleOf(screen.getByTestId('listen-space')).height).toBe(OUTLINE_BUTTON_HEIGHT);
  await advance(1);
  expect(listen()).not.toBeNull();
  expect(screen.queryByTestId('listen-space')).toBeNull();
});

test('答えを見る stays until the answer is whole (spec 123)', async () => {
  await render(<Practice phrases={[nice]} onMark={jest.fn()} onClose={jest.fn()} />);
  for (const ms of [0, 7000, 960, 499]) {
    await advance(ms);
    expect(screen.getAllByRole('button', { name: '答えを見る' })).toHaveLength(1);
  }
  await advance(1);
  expect(screen.queryByText('答えを見る')).toBeNull();
  expect(marksShown()).toBe(true);
});

test('聞く has the speaker icon', async () => {
  await render(<Practice phrases={[nice]} onMark={jest.fn()} onClose={jest.fn()} />);
  await reveal();
  const button = screen.getByRole('button', { name: '聞く' });
  expectIcon(button, 'speaker', palette.accent);
  await fireEvent.press(button);
  expect(speak).toHaveBeenCalledWith('Nice to meet you', 'en');
});

test('やめる has the door icon', async () => {
  const onClose = jest.fn();
  await render(<Practice phrases={[nice]} onMark={jest.fn()} onClose={onClose} />);
  const button = screen.getByRole('button', { name: 'やめる' });
  expect(button.props.accessibilityLabel).toBe('やめる');
  expectIcon(button, 'door', palette.accent);
  expect(button.parent).toBe(screen.getByTestId('remaining-pill').parent);
  await fireEvent.press(button);
  expect(onClose).toHaveBeenCalledTimes(1);
});

test('no leaf above the card', async () => {
  const noLeaf = () =>
    expect(
      (JSON.stringify(screen.toJSON()).match(/"testID":"leaf-[a-z]+"/g) ?? []).length,
    ).toBe(0);
  await render(<Practice phrases={[nice]} onMark={jest.fn()} onClose={jest.fn()} />);
  noLeaf();
  await reveal();
  noLeaf();
  await screen.unmount();
  const { onMark, saves } = controlledSaves();
  await render(<Practice patterns={twoPatterns} onMark={onMark} onClose={jest.fn()} />);
  expect(onCard()).toBe(true);
  noLeaf();
  await advance(3000);
  noLeaf();
  await reveal();
  noLeaf();
  await markAndSave(saves, '言えた');
  expect(onCard()).toBe(false);
  noLeaf();
  await reveal();
  noLeaf();
});

test('after a failed save, もう一度 retries the save', async () => {
  const { onMark, saves } = controlledSaves();
  await render(<Practice phrases={[nice]} onMark={onMark} onClose={jest.fn()} />);
  await reveal();
  await fireEvent.press(screen.getByText('言えた'));
  await settle(() => saves[0].reject(new Error('disk full')));
  expect(screen.getAllByText('もう一度')).toHaveLength(1);
  expect(replayButtons()).toHaveLength(0);
  const retry = screen.getByRole('button', { name: 'もう一度' });
  expect(within(retry).queryByTestId('icon-refresh', { includeHiddenElements: true })).toBeNull();
  await fireEvent.press(retry);
  expect(onMark).toHaveBeenCalledTimes(2);
  expect(onMark).toHaveBeenNthCalledWith(2, 'n', 'ok', expect.any(Number));
});

test('答えを見る is not a showing (spec 123)', async () => {
  const { onMark, saves } = controlledSaves();
  await render(<Practice phrases={[nice]} onMark={onMark} onClose={jest.fn()} />);
  for (let i = 0; i < 3; i++) {
    await advance(500);
    await fireEvent.press(screen.getByRole('button', { name: '答えを見る' }));
    await fireEvent.press(screen.getByText('言えなかった'));
    await settle(() => saves[i].resolve());
  }
  expect(screen.getByText('1フレーズ、口に出した！')).toBeTruthy();
  expect(onMark).toHaveBeenCalledTimes(3);
});

test('no 答えを見る while saving or after a failed save (spec 123)', async () => {
  const { onMark, saves } = controlledSaves();
  await render(<Practice phrases={[nice]} onMark={onMark} onClose={jest.fn()} />);
  const seeAnswer = () => screen.queryAllByRole('button', { name: '答えを見る' });
  expect(seeAnswer()).toHaveLength(1);
  await reveal();
  expect(seeAnswer()).toHaveLength(0);
  await fireEvent.press(screen.getByText('言えた'));
  expect(seeAnswer()).toHaveLength(0);
  expect(replayButtons()).toHaveLength(0);
  expect(kinds()).toEqual(['shown', 'shown', 'shown', 'shown']);
  await settle(() => saves[0].reject(new Error('disk full')));
  expect(seeAnswer()).toHaveLength(0);
  expect(replayButtons()).toHaveLength(0);
  expect(kinds()).toEqual(['shown', 'shown', 'shown', 'shown']);
});

test('every showing starts on the card with nothing shown', async () => {
  const { onMark, saves } = controlledSaves();
  await render(<Practice phrases={[nice, other]} onMark={onMark} onClose={jest.fn()} />);
  const startsHidden = async (n: number) => {
    expect(kinds()).toEqual(hidden(n));
    await advance(7000);
    expect(kinds()).toEqual(['fresh', ...hidden(n - 1)]);
  };
  await startsHidden(4);
  await reveal();
  // 言えなかった: it comes back after the next phrase.
  await fireEvent.press(screen.getByText('言えなかった'));
  await settle(() => saves[0].resolve());
  await startsHidden(2);
  await reveal();
  // The next phrase after a mark.
  await fireEvent.press(screen.getByText('言えた'));
  await settle(() => saves[1].resolve());
  await startsHidden(4);
  await reveal();
  // 次へ after a failed save.
  await fireEvent.press(screen.getByText('言えなかった'));
  await settle(() => saves[2].reject(new Error('disk full')));
  await fireEvent.press(screen.getByText('次へ'));
  expect(kinds()).toEqual(hidden(4));
  await advance(7000);
  expect(kinds()).toEqual(['fresh', 'hidden', 'hidden', 'hidden']);
});

// Look A (spec 030).

test('the answer card is white, with no border', async () => {
  await render(<Practice phrases={[nice]} onMark={jest.fn()} onClose={jest.fn()} />);
  const colours = { shown: palette.text, fresh: palette.textSoft, hidden: palette.card };
  const check = () => {
    const card = styleOf(screen.getByTestId('answer-card'));
    expect(card.backgroundColor).toBe(palette.card);
    expect(card.borderWidth).toBeUndefined();
    expect(card.borderColor).toBeUndefined();
    expect(styleOf(screen.getByText('Nice to meet you')).color).toBe(palette.text);
    wordElements().forEach((w, i) => expect(styleOf(w).color).toBe(colours[kinds()[i]]));
  };
  // Waiting, flowing in (one fresh word, the words before it shown) and answered.
  check();
  expect(kinds()).toEqual(mark('hidden', 'hidden', 'hidden', 'hidden'));
  await advance(7000);
  check();
  expect(kinds()).toEqual(mark('fresh', 'hidden', 'hidden', 'hidden'));
  await advance(1220);
  check();
  expect(kinds()).toEqual(mark('shown', 'shown', 'shown', 'fresh'));
  await reveal();
  check();
  expect(kinds()).toEqual(mark('shown', 'shown', 'shown', 'shown'));
});

test('the time bars', async () => {
  await render(<Practice phrases={[headOut]} onMark={jest.fn()} onClose={jest.fn()} />);
  expect(styleOf(screen.getByTestId('time-left')).backgroundColor).toBe(palette.flat);
  expect(styleOf(screen.getByTestId('time-left-fill')).backgroundColor).toBe(palette.accent);
});

test('the timers are cleared when the view is closed', async () => {
  // Waiting, the first word fresh, the rest flowing in, answered, and after 答えを見る.
  for (const at of [1000, 7100, 7500, 7960, 'reveal-now'] as const) {
    const view = await render(<Practice phrases={[nice]} onMark={jest.fn()} onClose={jest.fn()} />);
    if (at === 'reveal-now') {
      await advance(7500);
      await fireEvent.press(screen.getByRole('button', { name: '答えを見る' }));
    } else {
      await advance(at);
    }
    await view.unmount();
    expectNoTimerLeft();
  }
});

// Spec 035: pattern practice.
const targetOf = (id: string, native: string, target: string): Phrase => ({
  id,
  native,
  target,
  nativeLang: 'ja',
  targetLang: 'en',
  createdAt: '2026-12-09T00:00:00.000Z',
});
const know1 = targetOf('k1', '日程がわかったら知らせます', "Once we know the date, I'll let you know.");
const know2 = targetOf('k2', '原因がわかったら直します', "Once we know the cause, I'll fix it.");
const out1 = targetOf('u1', '金曜日は一日いません', "I'll be out all day on Friday.");
const out2 = targetOf('u2', '来週は休暇でいません', "I'll be out on vacation next week.");
const KNOW_PATTERN = "Once we know ~, I'll ~";
const OUT_PATTERN = "I'll be out ~";
const twoPatterns = [
  { chunkId: 'once-we-know', pattern: KNOW_PATTERN, gloss: '〜がわかったら〜する', phrases: [know1, know2] },
  { chunkId: 'be-out', pattern: OUT_PATTERN, gloss: '〜は不在です', phrases: [out1, out2] },
];
const CARD_TEXT = 'この型を1回、声に出そう';
const onCard = () => screen.queryByTestId('pattern-card') !== null;
const nativeNow = () => screen.getByTestId('native-sentence').props.children;
const expectShownCard = (testID: string) => {
  const style = styleOf(screen.getByTestId(testID));
  expect(style.backgroundColor).toBe(palette.card);
  expect(style.borderWidth).toBeUndefined();
  expect(style.borderColor).toBeUndefined();
};
const expectChip = (pattern: string) => {
  expectShownCard('pattern-chip');
  const chip = within(screen.getByTestId('pattern-chip'));
  expect(chip.getByText('型')).toBeTruthy();
  expect(styleOf(chip.getByText(pattern)).color).toBe(palette.pattern);
};

test('the pattern card comes first', async () => {
  const timing = jest.spyOn(Animated, 'timing');
  const onMark = jest.fn();
  await render(<Practice patterns={twoPatterns} onMark={onMark} onClose={jest.fn()} />);
  expect(screen.getByText(CARD_TEXT)).toBeTruthy();
  const card = screen.getByTestId('pattern-card');
  expectShownCard('pattern-card');
  const pattern = within(card).getByText(KNOW_PATTERN);
  expect(styleOf(pattern).color).toBe(palette.pattern);
  expect(styleOf(pattern).fontWeight).toBe(fonts.heavy.fontWeight);
  expect(styleOf(within(card).getByText('〜がわかったら〜する'))).toMatchObject(type.soft);
  expect(styleOf(screen.getByTestId('say-time')).backgroundColor).toBe(palette.card);
  expect(styleOf(screen.getByTestId('say-time-fill')).backgroundColor).toBe(palette.accent);
  expect(timing.mock.calls.filter(([, c]) => c.duration === 3000)).toHaveLength(1);
  expect(screen.getByText('やめる')).toBeTruthy();
  expect(screen.getByText('残り 4')).toBeTruthy();
  expect(screen.queryByTestId('native-sentence')).toBeNull();
  expect(screen.queryByTestId('answer-card')).toBeNull();
  expect(screen.queryByTestId(/^leaf-/)).toBeNull();
  expect(screen.queryByText('言えた')).toBeNull();
  expect(screen.queryByText('言えなかった')).toBeNull();

  await advance(1000);
  await fireEvent.press(card);
  await fireEvent.press(pattern);
  await fireEvent.press(screen.getByTestId('say-time'));
  expect(onMark).not.toHaveBeenCalled();
  expect(onCard()).toBe(true);

  await advance(1999);
  expect(onCard()).toBe(true);
  expect(screen.queryByTestId('native-sentence')).toBeNull();
  await advance(1);
  expect(onCard()).toBe(false);
  expect(screen.queryByTestId('say-time')).toBeNull();
  expect(nativeNow()).toBe('日程がわかったら知らせます');
  expect(kinds()).toEqual(hidden(9));
  expectChip(KNOW_PATTERN);
  expect(timing.mock.calls.filter(([, c]) => c.duration === 3000)).toHaveLength(1);
});

test('a phrase of a pattern shows its answer like any phrase', async () => {
  await render(<Practice patterns={twoPatterns} onMark={jest.fn()} onClose={jest.fn()} />);
  await advance(3000);
  await advance(6999);
  expect(kinds()).toEqual(hidden(9));
  await advance(1);
  // Once we know the date, I'll let you know. is a sentence of the chunk set with no core: one block (spec 200).
  expect(kinds()).toEqual(Array(9).fill('fresh'));
  await advance(239);
  expect(marksGone()).toBe(true);
  await advance(1);
  expect(marksShown()).toBe(true);
  expect(kinds()).toEqual(Array(9).fill('shown'));
});

test('the pattern words stand out in the answer', async () => {
  const view = await render(<Practice patterns={twoPatterns} onMark={jest.fn()} onClose={jest.fn()} />);
  await advance(3000);
  await reveal();
  const p = palette.pattern;
  const t = palette.text;
  expect(wordTexts()).toEqual(['Once', 'we', 'know', 'the', 'date,', "I'll", 'let', 'you', 'know.']);
  expect(wordElements().map((w) => styleOf(w).color)).toEqual([p, p, p, t, t, p, t, t, t]);
  await view.unmount();

  // A phrase corrected so that it no longer follows its pattern.
  const corrected = [{ ...twoPatterns[0], phrases: [{ ...know1, target: 'Hello there' }] }];
  await render(<Practice patterns={corrected} onMark={jest.fn()} onClose={jest.fn()} />);
  await advance(3000);
  await reveal();
  expect(wordTexts()).toEqual(['Hello', 'there']);
  expect(wordElements().map((w) => styleOf(w).color)).toEqual([t, t]);
});

test('each phrase of a pattern is saved', async () => {
  const { onMark, saves } = controlledSaves();
  await render(<Practice patterns={twoPatterns} onMark={onMark} onClose={jest.fn()} />);
  await advance(3000);
  await reveal();
  await fireEvent.press(screen.getByText('言えた'));
  expect(onMark).toHaveBeenCalledTimes(1);
  expect(onMark).toHaveBeenCalledWith('k1', 'ok', expect.any(Number));
  await settle(() => saves[0].resolve());
  // Phrase 2 of the same pattern: no card, with its leaf and chip.
  expect(onCard()).toBe(false);
  expect(nativeNow()).toBe('原因がわかったら直します');
  expect(kinds()).toEqual(hidden(8));
  expectChip(KNOW_PATTERN);
  expect(screen.getByRole('button', { name: '答えを見る' })).toBeTruthy();
  expect(listen()).toBeNull();
  await reveal();
  expect(listen()).not.toBeNull();
  await fireEvent.press(screen.getByText('言えた'));
  await settle(() => saves[1].resolve());
  expect(onMark).toHaveBeenCalledTimes(2);
  expect(onMark).toHaveBeenLastCalledWith('k2', 'ok', expect.any(Number));
  // The card of the next pattern.
  expect(onCard()).toBe(true);
  expect(within(screen.getByTestId('pattern-card')).getByText(OUT_PATTERN)).toBeTruthy();
  expect(screen.queryByTestId('native-sentence')).toBeNull();
});

test('a failed save in pattern practice', async () => {
  // 次へ goes on as a mark would.
  {
    const { onMark, saves } = controlledSaves();
    const view = await render(<Practice patterns={twoPatterns} onMark={onMark} onClose={jest.fn()} />);
    await advance(3000);
    await reveal();
    await fireEvent.press(screen.getByText('言えた'));
    await settle(() => saves[0].reject(new Error('disk full')));
    expect(screen.getByText('記録できませんでした')).toBeTruthy();
    expect(screen.getByText('もう一度')).toBeTruthy();
    expect(screen.getByText('次へ')).toBeTruthy();
    await fireEvent.press(screen.getByText('次へ'));
    expect(screen.queryByText('記録できませんでした')).toBeNull();
    expect(nativeNow()).toBe('原因がわかったら直します');
    expect(screen.getByText('残り 3')).toBeTruthy();
    expect(onCard()).toBe(false);
    expect(onMark).toHaveBeenCalledTimes(1);
    await view.unmount();
  }
  // もう一度 that succeeds goes on.
  {
    const { onMark, saves } = controlledSaves();
    await render(<Practice patterns={twoPatterns} onMark={onMark} onClose={jest.fn()} />);
    await advance(3000);
    await reveal();
    await fireEvent.press(screen.getByText('言えた'));
    await settle(() => saves[0].reject(new Error('disk full')));
    await fireEvent.press(screen.getByText('もう一度'));
    await settle(() => saves[1].resolve());
    expect(nativeNow()).toBe('原因がわかったら直します');
    expect(onMark).toHaveBeenCalledTimes(2);
    expect(onMark).toHaveBeenNthCalledWith(2, 'k1', 'ok', expect.any(Number));
  }
});

test('a phrase of a pattern that comes back', async () => {
  const { onMark, saves } = controlledSaves();
  await render(<Practice patterns={twoPatterns} onMark={onMark} onClose={jest.fn()} />);
  await advance(3000);
  await markAndSave(saves, '言えなかった');
  await markAndSave(saves, '言えた');
  // The other pattern comes first, with its card.
  expect(onCard()).toBe(true);
  expect(within(screen.getByTestId('pattern-card')).getByText(OUT_PATTERN)).toBeTruthy();
  await advance(3000);
  await markAndSave(saves, '言えた');
  await markAndSave(saves, '言えた');
  // Then the first phrase again, with its chip and without a card.
  expect(onCard()).toBe(false);
  expect(nativeNow()).toBe('日程がわかったら知らせます');
  expectChip(KNOW_PATTERN);
  await markAndSave(saves, '言えなかった');
  expect(onCard()).toBe(false);
  expect(nativeNow()).toBe('日程がわかったら知らせます');
  expectChip(KNOW_PATTERN);
  await markAndSave(saves, '言えなかった');
  // Three showings in all.
  expect(screen.getByText('ホームに戻る')).toBeTruthy();
  expect(onMark.mock.calls.filter((c) => c[0] === 'k1')).toHaveLength(3);
  expect(onMark).toHaveBeenCalledTimes(6);
});

test('the count in pattern practice', async () => {
  const { onMark, saves } = controlledSaves();
  await render(<Practice patterns={twoPatterns} onMark={onMark} onClose={jest.fn()} />);
  expect(screen.getByText('残り 4')).toBeTruthy();
  await advance(2999);
  expect(screen.getByText('残り 4')).toBeTruthy();
  await advance(1);
  expect(onCard()).toBe(false);
  expect(screen.getByText('残り 4')).toBeTruthy();
  await markAndSave(saves, '言えた');
  expect(screen.getByText('残り 3')).toBeTruthy();
  await markAndSave(saves, '言えた');
  expect(onCard()).toBe(true);
  expect(screen.getByText('残り 2')).toBeTruthy();
  await advance(3000);
  expect(screen.getByText('残り 2')).toBeTruthy();
});

test('leaving pattern practice', async () => {
  const onClose = jest.fn();
  const view = await render(<Practice patterns={twoPatterns} onMark={jest.fn()} onClose={onClose} />);
  await fireEvent.press(screen.getByLabelText('やめる'));
  expect(onClose).toHaveBeenCalledTimes(1);
  await view.unmount();

  const second = jest.fn();
  const view2 = await render(<Practice patterns={twoPatterns} onMark={jest.fn()} onClose={second} />);
  await advance(3000);
  expect(onCard()).toBe(false);
  await fireEvent.press(screen.getByLabelText('やめる'));
  expect(second).toHaveBeenCalledTimes(1);
  await view2.unmount();

  // Unmounted on the card: no timer is left.
  const view3 = await render(<Practice patterns={twoPatterns} onMark={jest.fn()} onClose={jest.fn()} />);
  await advance(1000);
  expect(onCard()).toBe(true);
  await view3.unmount();
  expectNoTimerLeft();
});

test('every text of pattern practice has a palette colour and the typeface', async () => {
  await render(<Practice patterns={twoPatterns} onMark={jest.fn()} onClose={jest.fn()} />);
  expectEveryTextThemed();
  expectText(KNOW_PATTERN, 'pattern', 'heavy');
  expectText('〜がわかったら〜する', 'textSoft', 'body');
  expectText('残り 4', 'text', 'body');
  expectText('やめる', 'accent', 'body');
  await advance(3000);
  expectEveryTextThemed();
  expectText('日程がわかったら知らせます', 'text', 'heavy');
  await reveal();
  expectEveryTextThemed();
  expectText('言えた', 'onAccent', 'heavy');
});

test('ordinary practice has no group', async () => {
  const { onMark, saves } = controlledSaves();
  await render(<Practice phrases={[headOut, phrases[0]]} onMark={onMark} onClose={jest.fn()} />);
  expect(screen.queryByTestId('pattern-card')).toBeNull();
  expect(screen.queryByTestId('chunk-steps')).toBeNull();
  expect(screen.queryByTestId('pattern-chip')).toBeNull();
  expect(screen.queryByText('「〜」を替えて')).toBeNull();
  expect(screen.queryByText(SAY)).toBeNull();
  expect(nativeNow()).toBe('ちょうど出かけるところです');
  await reveal();
  expect(wordColours()).toEqual(Array(5).fill(palette.text));
  expect(screen.queryByTestId('pattern-chip')).toBeNull();
  await fireEvent.press(screen.getByText('言えた'));
  await settle(() => saves[0].resolve());
  expect(onMark).toHaveBeenCalledWith('h', 'ok', expect.any(Number));
  expect(nativeNow()).toBe('おはよう');
});

// Spec 078 showed the whole answer at once on a tap on the card; spec 123 does it with the button 答えを見る.
describe('答えを見る', () => {
  const pressSeeAnswer = () => fireEvent.press(screen.getByRole('button', { name: '答えを見る' }));
  test('while waiting, it shows the whole answer and the marks can be used', async () => {
    const onMark = jest.fn();
    await render(<Practice phrases={phrases} onMark={onMark} onClose={jest.fn()} />);
    await advance(500);
    expect(marksGone()).toBe(true);
    await pressSeeAnswer();
    expect(kinds()).toEqual(mark('shown', 'shown'));
    expect(screen.getByRole('button', { name: '聞く' })).toBeTruthy();
    expect(marksShown()).toBe(true);
    expect(styleOf(screen.getByTestId('time-left')).opacity).toBe(0);
    await advance(10000);
    expect(kinds()).toEqual(mark('shown', 'shown'));
    expect(marksShown()).toBe(true);
    expect(styleOf(screen.getByTestId('time-left')).opacity).toBe(0);
    await fireEvent.press(screen.getByText('言えた'));
    expect(onMark).toHaveBeenCalledWith('a', 'ok', expect.any(Number));
  });

  test('while the answer flows in, it shows the rest', async () => {
    await render(<Practice phrases={[nice]} onMark={jest.fn()} onClose={jest.fn()} />);
    await advance(7000);
    expect(kinds()).toEqual(mark('fresh', 'hidden', 'hidden', 'hidden'));
    expect(marksGone()).toBe(true);
    await pressSeeAnswer();
    expect(kinds()).toEqual(mark('shown', 'shown', 'shown', 'shown'));
    expect(marksShown()).toBe(true);
  });

  test('on the whole answer it is gone, and nothing starts over', async () => {
    await render(<Practice phrases={[nice]} onMark={jest.fn()} onClose={jest.fn()} />);
    await pressSeeAnswer();
    expect(kinds()).toEqual(mark('shown', 'shown', 'shown', 'shown'));
    expect(marksShown()).toBe(true);
    expect(screen.queryByRole('button', { name: '答えを見る' })).toBeNull();
    await advance(10000);
    expect(kinds()).toEqual(mark('shown', 'shown', 'shown', 'shown'));
    expect(marksShown()).toBe(true);
  });

  test('the card is not one element for a screen reader', async () => {
    await render(<Practice phrases={[nice]} onMark={jest.fn()} onClose={jest.fn()} />);
    const card = screen.getByTestId('answer-card');
    expect(card.props.accessible).toBe(false);
    // 答えを見る is a button of its own, outside the card.
    expect(within(card).queryByRole('button')).toBeNull();
    expect(screen.getByRole('button', { name: '答えを見る' })).toBeTruthy();
  });

  test('the next phrase starts waiting again', async () => {
    await render(<Practice phrases={phrases} onMark={jest.fn()} onClose={jest.fn()} />);
    await pressSeeAnswer();
    await fireEvent.press(screen.getByText('言えた'));
    await advance(0);
    expect(nativeNow()).toBe('ありがとう');
    expect(kinds()).toEqual(mark('hidden', 'hidden'));
    expect(marksGone()).toBe(true);
    expect(screen.getByRole('button', { name: '答えを見る' })).toBeTruthy();
  });
});

// Spec 077: the time before the answer gets shorter as a phrase is said.
const sayings = (phraseId: string, ok: number, ng = 0) => [
  ...Array.from({ length: ok }, (_, i) => ({ id: `${phraseId}-ok-${i}`, phraseId, result: 'ok' as const, at: '2026-12-10T00:00:00.000Z' })),
  ...Array.from({ length: ng }, (_, i) => ({ id: `${phraseId}-ng-${i}`, phraseId, result: 'ng' as const, at: '2026-12-10T00:00:00.000Z' })),
];
const testIDOrder = () => {
  const out: string[] = [];
  const walk = (node: unknown) => {
    if (!node || typeof node === 'string') return;
    const n = node as { props?: { testID?: string }; children?: unknown[] | null };
    if (n.props?.testID) out.push(n.props.testID);
    n.children?.forEach(walk);
  };
  [screen.toJSON()].flat().forEach(walk);
  return out;
};
const delayNote = () => screen.queryByTestId('delay-note');

test('a phrase said four times waits three seconds, and says so while waiting', async () => {
  const timing = jest.spyOn(Animated, 'timing');
  await render(<Practice phrases={phrases} attempts={sayings('a', 4, 3)} onMark={jest.fn()} onClose={jest.fn()} />);
  expect(timing).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ duration: 3000, toValue: 0 }));
  expect(timing.mock.calls.filter(([, c]) => c.duration === 7000)).toHaveLength(0);
  const note = screen.getByTestId('delay-note');
  expect(note).toHaveTextContent('3秒に短縮');
  expect(styleOf(note)).toMatchObject({ ...fonts.body, color: palette.textSoft, fontSize: 14, opacity: 1 });
  await advance(2999);
  expect(looks()).toEqual(['hidden', 'hidden']);
  expect(styleOf(screen.getByTestId('delay-note')).opacity).toBe(1);
  await advance(1);
  expect(looks()).toEqual(['fresh', 'hidden']);
  expect(styleOf(screen.getByTestId('delay-note')).opacity).toBe(0);
});

test('the note sits right under the bar, centred', async () => {
  await render(<Practice phrases={phrases} attempts={sayings('a', 4)} onMark={jest.fn()} onClose={jest.fn()} />);
  const order = testIDOrder();
  const at = order.indexOf('time-left');
  expect(at).toBeGreaterThanOrEqual(0);
  expect(order.slice(at, at + 3)).toEqual(['time-left', 'time-left-fill', 'delay-note']);
  expect(styleOf(screen.getByTestId('delay-note')).textAlign).toBe('center');
});

test('pattern practice shortens the time too, after the pattern card', async () => {
  await render(<Practice patterns={twoPatterns} attempts={sayings('k1', 4)} onMark={jest.fn()} onClose={jest.fn()} />);
  expect(onCard()).toBe(true);
  await advance(3000);
  expect(onCard()).toBe(false);
  expect(nativeNow()).toBe('日程がわかったら知らせます');
  expect(screen.getByTestId('delay-note')).toHaveTextContent('3秒に短縮');
  await advance(2999);
  expect(kinds()).toEqual(hidden(9));
  await advance(1);
  // One block (spec 200).
  expect(kinds()).toEqual(Array(9).fill('fresh'));
});

test('a phrase said less than twice waits the time of the settings, with no note', async () => {
  await render(<Practice phrases={phrases} attempts={[...sayings('a', 1), ...sayings('b', 6)]} onMark={jest.fn()} onClose={jest.fn()} />);
  expect(nativeNow()).toBe('おはよう');
  expect(delayNote()).toBeNull();
  await advance(6999);
  expect(looks()).toEqual(['hidden', 'hidden']);
  await advance(1);
  expect(looks()).toEqual(['fresh', 'hidden']);
  expect(delayNote()).toBeNull();
});

test('the settings stay the longest time', async () => {
  await render(<Practice phrases={phrases} answerDelayMs={3000} attempts={sayings('a', 4)} onMark={jest.fn()} onClose={jest.fn()} />);
  expect(delayNote()).toBeNull();
  await advance(2999);
  expect(looks()).toEqual(['hidden', 'hidden']);
  await advance(1);
  expect(looks()).toEqual(['fresh', 'hidden']);
});

test('a phrase said six times waits two seconds, from three in the settings', async () => {
  await render(<Practice phrases={phrases} answerDelayMs={3000} attempts={sayings('a', 6)} onMark={jest.fn()} onClose={jest.fn()} />);
  expect(screen.getByTestId('delay-note')).toHaveTextContent('2秒に短縮');
  await advance(1999);
  expect(looks()).toEqual(['hidden', 'hidden']);
  await advance(1);
  expect(looks()).toEqual(['fresh', 'hidden']);
});

// Spec 080: first-words mode. The answer flows in only as far as its first words; the whole answer follows the mark.
describe('first-words mode', () => {
  const second = phrases[1];
  const listenShown = () => screen.queryByRole('button', { name: '聞く' }) !== null;
  const firstWordsOnlyView = (props: Partial<ComponentProps<typeof Practice>> = {}) => (
    <Practice phrases={[nice, second]} firstWordsOnly onMark={jest.fn()} onClose={jest.fn()} {...props} />
  );

  test('only the first words flow in, then the marks can be used', async () => {
    await render(firstWordsOnlyView({ phrases: [nice] }));
    await advance(7000);
    expect(kinds()).toEqual(mark('fresh', 'hidden', 'hidden', 'hidden'));
    await advance(480);
    expect(kinds()).toEqual(mark('shown', 'shown', 'fresh', 'hidden'));
    await advance(239);
    expect(kinds()).toEqual(mark('shown', 'shown', 'fresh', 'hidden'));
    expect(marksGone()).toBe(true);
    await advance(1);
    expect(kinds()).toEqual(mark('shown', 'shown', 'shown', 'hidden'));
    expect(marksShown()).toBe(true);
    expect(listenShown()).toBe(false);
    await advance(10000);
    expect(kinds()).toEqual(mark('shown', 'shown', 'shown', 'hidden'));
    expect(marksShown()).toBe(true);
    expect(listenShown()).toBe(false);
  });

  test('a sentence of the chunk set with a core still flows in a word at a time up to its first words; no blocks in first-words mode (spec 080; spec 200)', async () => {
    await render(firstWordsOnlyView({ phrases: [friday] }));
    await advance(7000);
    expect(kinds()).toEqual(mark('fresh', 'hidden', 'hidden', 'hidden', 'hidden', 'hidden', 'hidden'));
    await advance(240);
    expect(kinds()).toEqual(mark('shown', 'fresh', 'hidden', 'hidden', 'hidden', 'hidden', 'hidden'));
    await advance(479);
    expect(kinds()).toEqual(mark('shown', 'shown', 'fresh', 'hidden', 'hidden', 'hidden', 'hidden'));
    expect(marksGone()).toBe(true);
    await advance(1);
    // The chunk after the core never shows before the mark.
    expect(kinds()).toEqual(mark('shown', 'shown', 'shown', 'hidden', 'hidden', 'hidden', 'hidden'));
    expect(marksShown()).toBe(true);
    await advance(10000);
    expect(kinds()).toEqual(mark('shown', 'shown', 'shown', 'hidden', 'hidden', 'hidden', 'hidden'));
  });

  test('after the mark the whole answer shows for 1500 ms, then the next phrase', async () => {
    const onMark = jest.fn();
    await render(firstWordsOnlyView({ onMark }));

    await advance(7720);
    await fireEvent.press(screen.getByText('言えた'));
    expect(onMark).toHaveBeenCalledWith('n', 'ok', expect.any(Number));
    expect(onMark).toHaveBeenCalledTimes(1);
    expect(nativeNow()).toBe('はじめまして');
    expect(kinds()).toEqual(mark('shown', 'shown', 'shown', 'shown'));
    expect(listenShown()).toBe(true);
    expect(screen.queryByText('言えた')).toBeNull();
    expect(screen.queryByText('言えなかった')).toBeNull();
    await advance(1499);
    expect(nativeNow()).toBe('はじめまして');
    expect(kinds()).toEqual(mark('shown', 'shown', 'shown', 'shown'));
    await advance(1);
    expect(nativeNow()).toBe('ありがとう');
    expect(kinds()).toEqual(mark('hidden', 'hidden'));
    expect(listenShown()).toBe(false);
  });

  test('a phrase missed comes back and is judged on its first words again', async () => {
    const onMark = jest.fn();
    await render(firstWordsOnlyView({ phrases: [nice], onMark }));
    await advance(7720);
    await fireEvent.press(screen.getByText('言えなかった'));
    expect(onMark).toHaveBeenCalledWith('n', 'ng', expect.any(Number));
    expect(kinds()).toEqual(mark('shown', 'shown', 'shown', 'shown'));
    expect(screen.queryByText('言えなかった')).toBeNull();
    // Spec 133: as after 言えた, the whole answer shows for 1500 ms, then the phrase comes back.
    await advance(1500);
    expect(nativeNow()).toBe('はじめまして');
    expect(kinds()).toEqual(mark('hidden', 'hidden', 'hidden', 'hidden'));
    expect(marksGone()).toBe(true);
    await advance(7720);
    expect(kinds()).toEqual(mark('shown', 'shown', 'shown', 'hidden'));
    expect(marksShown()).toBe(true);
    expect(listenShown()).toBe(false);
  });

  test('答えを見る shows the first words only', async () => {
    await render(firstWordsOnlyView({ phrases: [nice] }));
    await advance(500);
    expect(marksGone()).toBe(true);
    await fireEvent.press(screen.getByRole('button', { name: '答えを見る' }));
    expect(kinds()).toEqual(mark('shown', 'shown', 'shown', 'hidden'));
    expect(marksShown()).toBe(true);
    expect(listenShown()).toBe(false);
    await advance(10000);
    expect(kinds()).toEqual(mark('shown', 'shown', 'shown', 'hidden'));
    expect(marksShown()).toBe(true);
  });

  test('a failed save shows no whole answer, and もう一度 saves and then shows it', async () => {
    const { onMark, saves } = controlledSaves();
    await render(firstWordsOnlyView({ onMark }));
    await advance(7720);
    await fireEvent.press(screen.getByText('言えた'));
    await settle(() => saves[0].reject(new Error('disk full')));
    expect(screen.getByText('記録できませんでした')).toBeTruthy();
    expect(kinds()).toEqual(mark('shown', 'shown', 'shown', 'hidden'));
    expect(listenShown()).toBe(false);
    await advance(5000);
    expect(nativeNow()).toBe('はじめまして');
    expect(kinds()).toEqual(mark('shown', 'shown', 'shown', 'hidden'));

    await fireEvent.press(screen.getByRole('button', { name: 'もう一度' }));
    await settle(() => saves[1].resolve());
    expect(onMark).toHaveBeenCalledTimes(2);
    expect(kinds()).toEqual(mark('shown', 'shown', 'shown', 'shown'));
    expect(listenShown()).toBe(true);
    await advance(1499);
    expect(nativeNow()).toBe('はじめまして');
    await advance(1);
    expect(nativeNow()).toBe('ありがとう');
    expect(kinds()).toEqual(mark('hidden', 'hidden'));
  });

  test('a phrase said often waits its shorter time, then its first words', async () => {
    await render(firstWordsOnlyView({ phrases: [nice], attempts: sayings('n', 4) }));
    expect(screen.getByTestId('delay-note')).toHaveTextContent('3秒に短縮');
    await advance(2999);
    expect(kinds()).toEqual(mark('hidden', 'hidden', 'hidden', 'hidden'));
    await advance(721);
    expect(kinds()).toEqual(mark('shown', 'shown', 'shown', 'hidden'));
    expect(marksShown()).toBe(true);
  });

  test('in pattern practice the first words are the opening of the pattern', async () => {
    await render(
      <Practice patterns={twoPatterns} firstWordsOnly onMark={jest.fn()} onClose={jest.fn()} />,
    );
    await advance(3000);
    expect(nativeNow()).toBe('日程がわかったら知らせます');
    await advance(7000 + 240 * 3);
    expect(kinds()).toEqual(['shown', 'shown', 'shown', ...hidden(6)]);
    expect(marksShown()).toBe(true);
    expect(listenShown()).toBe(false);
  });
});

// Spec 090: the end screen counts the phrases said aloud and lists every phrase practised.
describe('the end screen lists what was practised', () => {
  const day = (d: number) => new Date(2026, 5, d, 12).toISOString();
  const saidOn = (phraseId: string, days: number[]) =>
    days.map((d, i) => ({ id: `${phraseId}${i}`, phraseId, result: 'ok' as const, at: day(d) }));
  const turnedBefore = [...saidOn('a', [1, 2]), ...saidOn('b', [1, 2])];
  const phraseC = targetOf('c', 'こんにちは', 'Hello');
  const OK = '言えた';
  const NG = '言えなかった';

  const markAll = async (saves: ReturnType<typeof deferred>[], marks: ('言えた' | '言えなかった')[]) => {
    for (const m of marks) await markAndSave(saves, m);
  };
  const practised = () => textsIn(screen.getByTestId('end-practised') as never);
  const insideScroll = (node: unknown) => {
    type Node = { type: unknown; parent: Node | null };
    for (let n = (node as Node).parent; n; n = n.parent) if (n.type === ScrollView || n.type === 'RCTScrollView') return true;
    return false;
  };

  test('the heading counts the phrases and every phrase is listed once, first shown first', async () => {
    const onClose = jest.fn();
    const { onMark, saves } = controlledSaves();
    jest.setSystemTime(new Date(2026, 5, 3, 12));
    await render(<Practice phrases={phrases} attempts={turnedBefore} onMark={onMark} onClose={onClose} />);
    await markAll(saves, [OK, NG, NG, NG]);
    expect(screen.getByText('2フレーズ、口に出した！')).toBeTruthy();
    expect(textsIn(screen.getByTestId('end-counts') as never)).toEqual(['言えた 1・言えなかった 1']);
    expect(screen.queryByTestId('end-turned')).toBeNull();
    expect(practised()).toEqual(['練習したフレーズ', 'Good morning', 'おはよう', '言えた', 'Thank you', 'ありがとう', '言えなかった']);
    expect(screen.queryAllByTestId('leaf-mark', { includeHiddenElements: true })).toHaveLength(0);
    expect(screen.getAllByRole('button')).toHaveLength(1);
    await fireEvent.press(screen.getByRole('button', { name: 'ホームに戻る' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  test('the count is by the last mark of each phrase in this practice', async () => {
    const { onMark, saves } = controlledSaves();
    await render(<Practice phrases={phrases} onMark={onMark} onClose={jest.fn()} />);
    // おはよう: missed, then said. ありがとう: missed three times.
    await markAll(saves, [NG, NG, OK, NG, NG]);
    expect(onMark).toHaveBeenCalledTimes(5);
    expect(screen.getByText('2フレーズ、口に出した！')).toBeTruthy();
    expect(textsIn(screen.getByTestId('end-counts') as never)).toEqual(['言えた 1・言えなかった 1']);
  });

  test('a phrase said for the first time is listed with the others, and no phrase twice', async () => {
    const { onMark, saves } = controlledSaves();
    await render(<Practice phrases={phrases} onMark={onMark} onClose={jest.fn()} />);
    await markAll(saves, [OK, NG, NG, NG]);
    // The praise of spec 167 comes first: the drawn mark of spec 169, then the words.
    const title = screen.getByText('2フレーズ、口に出した！');
    const column = title.parent as unknown as TreeNode;
    expect(placeIn(column, screen.getByTestId('end-celebration', { includeHiddenElements: true }))).toBe(0);
    expect(placeIn(column, title)).toBe(1);
    expect(textOrder().slice(0, 2)).toEqual(['2フレーズ、口に出した！', '言えた 1・言えなかった 1']);
    expect(screen.queryByText('今日、言えた')).toBeNull();
    expect(screen.queryByTestId('end-turned')).toBeNull();
    expect(practised()).toEqual(['練習したフレーズ', 'Good morning', 'おはよう', '言えた', 'Thank you', 'ありがとう', '言えなかった']);
    expect(screen.getAllByText('Good morning')).toHaveLength(1);
  });

  test('when every phrase was said, every phrase is under 練習したフレーズ', async () => {
    const { onMark, saves } = controlledSaves();
    await render(<Practice phrases={phrases} onMark={onMark} onClose={jest.fn()} />);
    await markAll(saves, [OK, OK]);
    expect(screen.getByText('2フレーズ、口に出した！')).toBeTruthy();
    expect(textsIn(screen.getByTestId('end-counts') as never)).toEqual(['言えた 2・言えなかった 0']);
    expect(screen.queryByTestId('end-turned')).toBeNull();
    expect(practised()).toEqual(['練習したフレーズ', 'Good morning', 'おはよう', '言えた', 'Thank you', 'ありがとう', '言えた']);
  });

  test('a phrase whose save failed is not counted or listed; with nothing saved there is no list', async () => {
    const { onMark, saves } = controlledSaves();
    await render(<Practice phrases={phrases} onMark={onMark} onClose={jest.fn()} />);
    for (let i = 0; i < 2; i++) {
      await reveal();
      await fireEvent.press(screen.getByText(OK));
      await settle(() => saves[i].reject(new Error('disk full')));
      await fireEvent.press(screen.getByText('次へ'));
    }
    expect(screen.getByText('口に出した！')).toBeTruthy();
    expect(textsIn(screen.getByTestId('end-counts') as never)).toEqual(['記録できませんでした']);
    expect(screen.queryByTestId('end-turned')).toBeNull();
    expect(screen.queryByTestId('end-practised')).toBeNull();
    expect(screen.queryByText('Good morning')).toBeNull();
    expect(screen.getByRole('button', { name: 'ホームに戻る' })).toBeTruthy();
  });

  test('pattern practice ends with the same list', async () => {
    const attempts = [...saidOn('k1', [1, 2]), ...saidOn('k2', [1, 2]), ...saidOn('u1', [1, 2]), ...saidOn('u2', [1, 2])];
    const { onMark, saves } = controlledSaves();
    jest.setSystemTime(new Date(2026, 5, 3, 12));
    await render(<Practice patterns={twoPatterns} attempts={attempts} onMark={onMark} onClose={jest.fn()} />);
    await advance(3000);
    await markAll(saves, [OK, OK]);
    await advance(3000);
    await markAll(saves, [OK, NG, NG, NG]);
    expect(screen.getByText('4フレーズ、口に出した！')).toBeTruthy();
    expect(textsIn(screen.getByTestId('end-counts') as never)).toEqual(['言えた 3・言えなかった 1']);
    const targets = practised().filter((t) => [know1, know2, out1, out2].some((p) => p.target === t));
    expect(targets).toEqual([know1.target, know2.target, out1.target, out2.target]);
  });

  test('the list follows the order first shown, not the order finished', async () => {
    const { onMark, saves } = controlledSaves();
    jest.setSystemTime(new Date(2026, 5, 3, 12));
    await render(<Practice phrases={phrases} attempts={turnedBefore} onMark={onMark} onClose={jest.fn()} />);
    // おはよう is missed and comes back last; ありがとう is finished first.
    await markAll(saves, [NG, OK, OK]);
    expect(practised()).toEqual(['練習したフレーズ', 'Good morning', 'おはよう', '言えた', 'Thank you', 'ありがとう', '言えた']);
  });

  test('the look of the end screen with the list', async () => {
    const { onMark, saves } = controlledSaves();
    jest.setSystemTime(new Date(2026, 5, 3, 12));
    await render(<Practice phrases={[...phrases, phraseC]} attempts={turnedBefore} onMark={onMark} onClose={jest.fn()} />);
    // おはよう said, ありがとう missed three times, こんにちは said for the first time.
    await markAll(saves, [OK, NG, OK, NG, NG]);
    expectEveryTextThemed();
    const heading = styleOf(screen.getByText('3フレーズ、口に出した！'));
    expect(heading.fontSize).toBe(26);
    expectText('3フレーズ、口に出した！', 'text', 'heavy');
    expectText('言えた 2・言えなかった 1', 'textSoft', 'body');
    expect(styleOf(screen.getByText('言えた 2・言えなかった 1')).fontSize).toBe(15);
    expectText('練習したフレーズ', 'text', 'heavy');
    expect(styleOf(screen.getByText('練習したフレーズ')).fontSize).toBe(20);
    expectText('Good morning', 'text', 'heavy');
    expect(styleOf(screen.getByText('Good morning')).fontSize).toBe(17);
    expectText('おはよう', 'textSoft', 'body');
    expect(styleOf(screen.getByText('おはよう')).fontSize).toBe(14);
    // Hello, said for the first time, has the same look as the others.
    expectText('Hello', 'text', 'heavy');
    expect(styleOf(screen.getByText('Hello')).fontSize).toBe(17);
    for (const okText of screen.getAllByText(OK)) {
      expect(styleOf(okText).fontSize).toBe(13);
      expect(styleOf(okText).color).toBe(palette.text);
      expect(styleOf(okText).fontWeight).toBe(fonts.heavy.fontWeight);
    }
    expectText(NG, 'textSoft', 'body');
    expect(styleOf(screen.getByText(NG)).fontSize).toBe(13);
    const shape = { borderRadius: PILL, paddingVertical: 2, paddingHorizontal: 10 };
    expect(screen.getAllByTestId('end-mark-ok')).toHaveLength(2);
    const ok = styleOf(screen.getAllByTestId('end-mark-ok')[0]);
    const ng = styleOf(screen.getByTestId('end-mark-ng'));
    expect(ok).toMatchObject({ ...shape, backgroundColor: palette.sticker2 });
    expect(ng).toMatchObject({ ...shape, backgroundColor: palette.flat });
    expect(ok.borderWidth).toBeUndefined();
    expect(ng.borderWidth).toBeUndefined();
    for (const id of ['end-counts', 'end-practised', 'practised-a', 'practised-b', 'practised-c']) {
      expect(insideScroll(screen.getByTestId(id))).toBe(true);
    }
    expect(insideScroll(screen.getByRole('button', { name: 'ホームに戻る' }))).toBe(false);
  });
});

// Issue #389: the two tests left of the group whose answer stayed after 言えなかった; spec 133 (#549) took away the
// rest, and with them 言い直した.
describe('after 言えなかった', () => {
  const RETRIED = '言い直した';
  const NEXT = '次へ';
  const afterButtons = () => [RETRIED, NEXT].filter((name) => screen.queryByRole('button', { name }) !== null);

  test('言えた still goes on at once', async () => {
    const { onMark, saves } = controlledSaves();
    await render(<Practice phrases={[nice, phrases[1]]} onMark={onMark} onClose={jest.fn()} />);
    await reveal();
    await fireEvent.press(screen.getByText('言えた'));
    await settle(() => saves[0].resolve());
    expect(nativeNow()).toBe('ありがとう');
    expect(afterButtons()).toEqual([]);
    expect(onMark).toHaveBeenCalledTimes(1);
  });

  test('a failed save of 言えなかった: 次へ goes to the next phrase at once, with no 言い直した step', async () => {
    const { onMark, saves } = controlledSaves();
    await render(<Practice phrases={[nice, phrases[1]]} onMark={onMark} onClose={jest.fn()} />);
    await reveal();
    await fireEvent.press(screen.getByText('言えなかった'));
    await settle(() => saves[0].reject(new Error('disk full')));
    expect(afterButtons()).toEqual([NEXT]);
    await fireEvent.press(screen.getByText(NEXT));
    expect(nativeNow()).toBe('ありがとう');
    expect(screen.queryByText(RETRIED)).toBeNull();
    expect(screen.queryByText('記録できませんでした')).toBeNull();
    expect(kinds()).toEqual(hidden(2));
  });
});

// ---- Spec 133 (#549): 言えなかった goes on at once; no 言い直した ----

describe('言えなかった goes on at once (spec 133)', () => {
  const noRetry = () => {
    expect(screen.queryByText('言い直した')).toBeNull();
    expect(screen.queryByRole('button', { name: '次へ' })).toBeNull();
  };

  test('once 言えなかった is saved, the next phrase comes at once with a fresh wait, and the missed one comes back at the end; no 言い直した or 次へ (spec 133)', async () => {
    const { onMark, saves } = controlledSaves();
    await render(<Practice phrases={[nice, phrases[1]]} onMark={onMark} onClose={jest.fn()} />);
    await reveal();
    await fireEvent.press(screen.getByText('言えなかった'));
    // While saving, practice waits on the phrase, with nothing to press.
    expect(nativeNow()).toBe('はじめまして');
    noRetry();
    await settle(() => saves[0].resolve());
    expect(nativeNow()).toBe('ありがとう');
    expect(kinds()).toEqual(hidden(2));
    noRetry();
    expect(listen()).toBeNull();
    expect(screen.getByText('残り 2')).toBeTruthy();
    await advance(6999);
    expect(kinds()).toEqual(hidden(2));
    await advance(1);
    expect(kinds()).toEqual(['fresh', 'hidden']);
    await markAndSave(saves, '言えた');
    // The missed phrase, at its second showing, with a fresh wait.
    expect(nativeNow()).toBe('はじめまして');
    expect(kinds()).toEqual(hidden(4));
    expect(onMark.mock.calls).toEqual([
      ['n', 'ng', expect.any(Number)],
      ['b', 'ok', expect.any(Number)],
    ]);
  });

  test('a double press of 言えなかった saves once and goes on once; three misses of a phrase are three 言えなかった, counted once at the end (spec 133)', async () => {
    const { onMark, saves } = controlledSaves();
    await render(<Practice phrases={[nice]} onMark={onMark} onClose={jest.fn()} />);
    for (let i = 0; i < 3; i++) {
      await reveal();
      await pressTwice(screen.getByText('言えなかった'));
      await settle(() => saves[saves.length - 1].resolve());
      noRetry();
    }
    expect(onMark.mock.calls).toEqual([
      ['n', 'ng', expect.any(Number)],
      ['n', 'ng', expect.any(Number)],
      ['n', 'ng', expect.any(Number)],
    ]);
    expect(textsIn(screen.getByTestId('end-counts') as never)).toEqual(['言えた 0・言えなかった 1']);
  });

  test('a failed save of 言えなかった: もう一度 saves, then goes on at once (spec 133)', async () => {
    const { onMark, saves } = controlledSaves();
    await render(<Practice phrases={[nice, phrases[1]]} onMark={onMark} onClose={jest.fn()} />);
    await reveal();
    await fireEvent.press(screen.getByText('言えなかった'));
    await settle(() => saves[0].reject(new Error('disk full')));
    expect(screen.queryByText('言い直した')).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: REPLAY }));
    await settle(() => saves[1].resolve());
    expect(screen.queryByText('記録できませんでした')).toBeNull();
    expect(nativeNow()).toBe('ありがとう');
    noRetry();
    expect(onMark).toHaveBeenCalledTimes(2);
  });

  test('in first-words mode 言えなかった shows the whole answer for 1500 ms with 聞く, then goes on, as 言えた does (spec 133)', async () => {
    const { onMark, saves } = controlledSaves();
    await render(<Practice phrases={[nice, phrases[1]]} firstWordsOnly onMark={onMark} onClose={jest.fn()} />);
    await advance(7720);
    expect(kinds()).toEqual(['shown', 'shown', 'shown', 'hidden']);
    await fireEvent.press(screen.getByText('言えなかった'));
    await settle(() => saves[0].resolve());
    expect(kinds()).toEqual(['shown', 'shown', 'shown', 'shown']);
    expect(listen()).not.toBeNull();
    noRetry();
    await advance(1499);
    expect(nativeNow()).toBe('はじめまして');
    await advance(1);
    expect(nativeNow()).toBe('ありがとう');
    expect(kinds()).toEqual(hidden(2));
    expect(speak).not.toHaveBeenCalled();
  });

  test('in pattern practice 言えなかった goes on to the next sentence of the pattern at once (spec 133)', async () => {
    const { onMark, saves } = controlledSaves();
    await render(<Practice patterns={twoPatterns} onMark={onMark} onClose={jest.fn()} />);
    await advance(3000);
    await reveal();
    await fireEvent.press(screen.getByText('言えなかった'));
    await settle(() => saves[0].resolve());
    expect(onCard()).toBe(false);
    expect(nativeNow()).toBe('原因がわかったら直します');
    expectChip(KNOW_PATTERN);
    noRetry();
    expect(onMark).toHaveBeenCalledWith('k1', 'ng', expect.any(Number));
  });

  test('a card of 替えて言う and a step of 続きを言う or 場面で言う: 言えなかった goes on at once, with no examples shown and no 言い直した (spec 133)', async () => {
    const onMark = jest.fn();
    await render(<Practice patterns={[twoPatterns[0]]} phrases={[phrases[0]]} noCard swapCards={3} talkSteps onMark={onMark} onClose={jest.fn()} />);
    // The two sentences, then the extension of the pattern (spec 204).
    await passTo(3);
    const knowSwaps = CHUNK_SWAPS['once-we-know'];
    expect(nativeNow()).toBe(knowSwaps[0].native);
    await fireEvent.press(screen.getByText('答えを見る'));
    await fireEvent.press(screen.getByText('言えなかった'));
    await act(async () => {});
    expect(nativeNow()).toBe(knowSwaps[1].native);
    noRetry();
    await passTo(2);
    for (const label of ['続きを言う', '質問に答える']) {
      expect(within(screen.getByTestId('talk-label')).getByText(label)).toBeTruthy();
      await fireEvent.press(screen.getByText('言えなかった'));
      expect(screen.queryByTestId('talk-examples')).toBeNull();
      noRetry();
    }
    expect(nativeNow()).toBe('おはよう');
    expect(onMark.mock.calls.map((c) => c[0])).toEqual([know1.id, know2.id]);
  });
});

// ---- R-31: the time of a card, from its showing to the mark ----

describe('the time of a card (R-31)', () => {
  const timeOf = (onMark: jest.Mock, call = 0) => onMark.mock.calls[call][2] as number;

  test('the time runs from the card being shown to the mark', async () => {
    const { onMark, saves } = controlledSaves();
    await render(<Practice phrases={phrases} onMark={onMark} onClose={jest.fn()} />);
    await advance(7480);
    await advance(2520);
    await fireEvent.press(screen.getByText('言えた'));
    expect(timeOf(onMark)).toBe(10000);
    await settle(() => saves[0].resolve());
    // The next card starts its own time when it is shown.
    await advance(9000);
    await fireEvent.press(screen.getByText('言えなかった'));
    expect(timeOf(onMark, 1)).toBe(9000);
  });

  test('the whole time is passed on: the 60-second cut is made where it is summed', async () => {
    const { onMark } = controlledSaves();
    await render(<Practice phrases={phrases} onMark={onMark} onClose={jest.fn()} />);
    await advance(95_000);
    await fireEvent.press(screen.getByText('言えた'));
    expect(timeOf(onMark)).toBe(95_000);
  });

  test('答えを見る does not start the time again', async () => {
    const { onMark } = controlledSaves();
    await render(<Practice phrases={phrases} onMark={onMark} onClose={jest.fn()} />);
    await advance(3000);
    await advance(2000);
    await fireEvent.press(screen.getByRole('button', { name: '答えを見る' }));
    await advance(1000);
    await fireEvent.press(screen.getByText('言えた'));
    expect(timeOf(onMark)).toBe(6000);
  });

  test('a retried save keeps the time of the mark', async () => {
    const { onMark, saves } = controlledSaves();
    await render(<Practice phrases={[nice]} onMark={onMark} onClose={jest.fn()} />);
    await reveal();
    await fireEvent.press(screen.getByText('言えた'));
    await settle(() => saves[0].reject(new Error('disk full')));
    await advance(30_000);
    await fireEvent.press(screen.getByRole('button', { name: 'もう一度' }));
    expect(onMark.mock.calls.map((_, i) => timeOf(onMark, i))).toEqual([11500, 11500]);
  });

  test('a phrase that comes back is a new card, with its own time', async () => {
    const { onMark, saves } = controlledSaves();
    await render(<Practice phrases={[nice]} onMark={onMark} onClose={jest.fn()} />);
    await reveal();
    await fireEvent.press(screen.getByText('言えなかった'));
    await settle(() => saves[0].resolve());
    // Spec 133: practice goes on at once, so the phrase comes back as a new card.
    await advance(8500);
    await fireEvent.press(screen.getByText('言えた'));
    expect(onMark.mock.calls.map((_, i) => timeOf(onMark, i))).toEqual([11500, 8500]);
  });

  test('in first-words mode the 1500 ms of the whole answer after the mark is not counted', async () => {
    const { onMark, saves } = controlledSaves();
    await render(<Practice phrases={[nice, phrases[1]]} firstWordsOnly onMark={onMark} onClose={jest.fn()} />);
    await advance(9000);
    await fireEvent.press(screen.getByText('言えた'));
    await settle(() => saves[0].resolve());
    await advance(1500);
    expect(nativeNow()).toBe('ありがとう');
    await advance(9000);
    await fireEvent.press(screen.getByText('言えた'));
    expect(onMark.mock.calls.map((_, i) => timeOf(onMark, i))).toEqual([9000, 9000]);
  });

  test('in pattern practice the time starts after the pattern card', async () => {
    const { onMark } = controlledSaves();
    await render(<Practice patterns={twoPatterns} onMark={onMark} onClose={jest.fn()} />);
    expect(onCard()).toBe(true);
    await advance(3000);
    expect(onCard()).toBe(false);
    await reveal();
    await fireEvent.press(screen.getByText('言えた'));
    expect(timeOf(onMark)).toBe(11500);
  });
});

// ---- R-33: today's amount on the end screen ----

describe("today's amount on the end screen (R-33)", () => {
  async function finish(todayLeft: string[] | undefined, marks: ('言えた' | '言えなかった')[] = ['言えた', '言えた']) {
    const { onMark, saves } = controlledSaves();
    await render(<Practice phrases={phrases} todayLeft={todayLeft} onMark={onMark} onClose={jest.fn()} />);
    for (const mark of marks) await markAndSave(saves, mark);
    await screen.findByText('ホームに戻る');
  }

  test('the end says 今日の分は終わり when the saved results leave none of the amount, right under the counts', async () => {
    await finish(['a', 'b']);
    expect(screen.getByTestId('end-today').props.children).toBe('今日の分は終わり');
    const json = JSON.stringify(screen.toJSON());
    expect(json.indexOf('"end-counts"')).toBeLessThan(json.indexOf('"end-today"'));
    expect(json.indexOf('"end-today"')).toBeLessThan(json.indexOf('練習したフレーズ'));
    expect(styleOf(screen.getByTestId('end-today'))).toMatchObject({ ...fonts.heavy, color: palette.text, fontSize: 18 });
    expectEveryTextThemed();
    await screen.unmount();
    // A miss counts too: the phrase was tried. The amount already done also ends done.
    await finish(['a'], ['言えなかった', '言えた', '言えなかった', '言えなかった']);
    expect(screen.getByTestId('end-today')).toBeTruthy();
    await screen.unmount();
    await finish([]);
    expect(screen.getByTestId('end-today')).toBeTruthy();
  });

  test('no 今日の分は終わり while a phrase of the amount is left, without the amount, or when nothing was saved', async () => {
    await finish(['a', 'c']);
    expect(screen.queryByText('今日の分は終わり')).toBeNull();
    await screen.unmount();
    await finish(undefined);
    expect(screen.queryByTestId('end-today')).toBeNull();
    await screen.unmount();
    const { onMark, saves } = controlledSaves();
    await render(<Practice phrases={[phrases[0]]} todayLeft={['a']} onMark={onMark} onClose={jest.fn()} />);
    await reveal();
    await fireEvent.press(screen.getByText('言えた'));
    await settle(() => saves[0].reject(new Error('disk full')));
    await fireEvent.press(screen.getByText('次へ'));
    expect(await screen.findByText('記録できませんでした')).toBeTruthy();
    expect(screen.queryByTestId('end-today')).toBeNull();
  });
});

// ---- Spec 124: a pattern and today's share in one practice ----

const passTo = async (count: number) => {
  // Marks 言えた on `count` sentences, each after 答えを見る.
  for (let i = 0; i < count; i++) {
    await fireEvent.press(screen.getByText('答えを見る'));
    await fireEvent.press(screen.getByText('言えた'));
    await act(async () => {});
  }
};

test('patterns and phrases together: the pattern card, its sentences, then the phrases (spec 124)', async () => {
  await render(<Practice patterns={[twoPatterns[0]]} phrases={phrases} onMark={jest.fn()} onClose={jest.fn()} />);
  expect(screen.getByText(CARD_TEXT)).toBeTruthy();
  expect(screen.getByText('残り 4')).toBeTruthy();
  await advance(3000);
  expect(nativeNow()).toBe(know1.native);
  expectChip(KNOW_PATTERN);
  await passTo(1);
  expect(nativeNow()).toBe(know2.native);
  await passTo(1);
  expect(nativeNow()).toBe('おはよう');
  expect(screen.queryByTestId('pattern-chip')).toBeNull();
  expect(onCard()).toBe(false);
  await passTo(1);
  expect(nativeNow()).toBe('ありがとう');
  await passTo(1);
  expect(screen.getByText('4フレーズ、口に出した！')).toBeTruthy();
});

test('noCard: no pattern card, the first sentence at once with its chip (spec 124)', async () => {
  await render(<Practice patterns={[twoPatterns[0]]} phrases={phrases} noCard onMark={jest.fn()} onClose={jest.fn()} />);
  expect(screen.queryByText(CARD_TEXT)).toBeNull();
  expect(onCard()).toBe(false);
  expect(nativeNow()).toBe(know1.native);
  expectChip(KNOW_PATTERN);
  expect(screen.getByText('残り 4')).toBeTruthy();
});

// ---- Spec 161 (#669): the top of a ladder counts its sentences, not today's amount ----

describe('the count of the sentences at the top (spec 161)', () => {
  const countNow = () => screen.getByTestId('sentence-count');
  const expectCount = (n: number, t: number) => {
    expect(countNow()).toHaveTextContent(`${n} / ${t}`);
    expect(countNow().props.accessibilityLabel).toBe(`${t}問中${n}問目`);
    // Spec 194: the count is the Progress of the design system, a progressbar whose value and fill follow N.
    expect(countNow().props.accessibilityRole).toBe('progressbar');
    expect(countNow().props.accessibilityValue).toEqual({ min: 0, max: t, now: n });
    expect(styleOf(screen.getByTestId('sentence-count-fill')).width).toBe(`${(n / t) * 100}%`);
    // Spec 196 (#793): it runs across the row up to やめる.
    expect(styleOf(countNow())).toEqual(expect.objectContaining({ flex: 1, marginRight: spacing.lg }));
    expect(screen.queryByTestId('remaining-pill')).toBeNull();
  };

  test('countSentences: the top shows N / T in place of 残り; T counts the sentences, N the one in front; the swaps, the steps after them and a sentence that comes back keep N (spec 161)', async () => {
    await render(<Practice patterns={[twoPatterns[0]]} phrases={phrases} swapCards={3} talkSteps countSentences onMark={jest.fn()} onClose={jest.fn()} />);
    // The pattern card goes with the first sentence.
    expect(screen.getByText(CARD_TEXT)).toBeTruthy();
    expectCount(1, 4);
    expect(screen.queryByText(/今日/)).toBeNull();
    await advance(3000);
    expect(nativeNow()).toBe(know1.native);
    expectCount(1, 4);
    await passTo(1);
    expect(nativeNow()).toBe(know2.native);
    expectCount(2, 4);
    await passTo(1);
    // The extension (spec 204), the three swaps and the steps of 続きを言う and 場面で言う keep the number of the sentence
    // before them.
    expect(nativeNow()).toBe(CHUNK_EXTENSIONS['once-we-know'].native);
    expectCount(2, 4);
    await passTo(1);
    for (let i = 0; i < 3; i++) {
      expect(screen.getByTestId('swap-label')).toBeTruthy();
      expectCount(2, 4);
      await passTo(1);
    }
    expect(screen.getByTestId('talk-label')).toBeTruthy();
    while (screen.queryByTestId('talk-label') !== null) {
      expectCount(2, 4);
      await fireEvent.press(screen.getByText('言えた'));
      await act(async () => {});
    }
    expect(nativeNow()).toBe(phrases[0].native);
    expectCount(3, 4);
    await fireEvent.press(screen.getByText('答えを見る'));
    await fireEvent.press(screen.getByText('言えなかった'));
    await act(async () => {});
    expect(nativeNow()).toBe(phrases[1].native);
    expectCount(4, 4);
    await passTo(1);
    // おはよう comes back after 言えなかった: it is not a new sentence, so N stays at T.
    expect(nativeNow()).toBe(phrases[0].native);
    expectCount(4, 4);
  });

  test('without countSentences the top shows 残り, and with no sentence it shows no count (spec 161)', async () => {
    const view = await render(<Practice phrases={phrases} onMark={jest.fn()} onClose={jest.fn()} />);
    expect(screen.getByText('残り 2')).toBeTruthy();
    expect(screen.queryByTestId('sentence-count')).toBeNull();
    await view.rerender(<Practice phrases={phrases} countSentences onMark={jest.fn()} onClose={jest.fn()} />);
    expectCount(1, 2);
    await screen.unmount();
    await render(<Practice countSentences onMark={jest.fn()} onClose={jest.fn()} />);
    expect(screen.queryByTestId('sentence-count')).toBeNull();
  });
});

// ---- Spec 125: もう少し練習する at the end ----

test('onMore: the end screen has もう少し練習する (primary) above ホームに戻る (outline) (spec 125)', async () => {
  const onMore = jest.fn();
  const onClose = jest.fn();
  await render(<Practice phrases={[phrases[0]]} onMore={onMore} onMark={jest.fn()} onClose={onClose} />);
  await fireEvent.press(screen.getByText('答えを見る'));
  await fireEvent.press(screen.getByText('言えた'));
  await act(async () => {});
  expect(screen.getByText('1フレーズ、口に出した！')).toBeTruthy();
  const more = screen.getByRole('button', { name: 'もう少し練習する' });
  const home = screen.getByRole('button', { name: 'ホームに戻る' });
  expectButton('もう少し練習する', 'primary');
  expectButton('ホームに戻る', 'outline');
  await fireEvent.press(more);
  expect(onMore).toHaveBeenCalledTimes(1);
  expect(onClose).not.toHaveBeenCalled();
  await fireEvent.press(home);
  expect(onClose).toHaveBeenCalledTimes(1);
});

test('without onMore the end screen has ホームに戻る only (spec 125)', async () => {
  await render(<Practice phrases={[phrases[0]]} onMark={jest.fn()} onClose={jest.fn()} />);
  await fireEvent.press(screen.getByText('答えを見る'));
  await fireEvent.press(screen.getByText('言えた'));
  await act(async () => {});
  expect(screen.getByRole('button', { name: 'ホームに戻る' })).toBeTruthy();
  expect(screen.queryByText('もう少し練習する')).toBeNull();
});

// ---- Spec 128: the cards of 替えて言う after the sentences of a pattern ----

describe('swapCards: 替えて言う after the sentences of a pattern (spec 128)', () => {
  const knowSwaps = CHUNK_SWAPS['once-we-know'];
  const swapLabel = () => screen.queryByTestId('swap-label');

  test('the sentences of a pattern are followed by its three swaps, each labelled with what it changes, then the phrases (spec 128)', async () => {
    await render(<Practice patterns={[twoPatterns[0]]} phrases={[phrases[0]]} noCard swapCards={3} onMark={jest.fn()} onClose={jest.fn()} />);
    expect(nativeNow()).toBe(know1.native);
    expect(swapLabel()).toBeNull();
    await passTo(1);
    expect(nativeNow()).toBe(know2.native);
    expect(swapLabel()).toBeNull();
    const labels = ['替えて言う・目的語', '替えて言う・動詞', '替えて言う・〜の部分'];
    await passTo(1);
    // The extension of the pattern comes first, with no label (spec 204).
    expect(nativeNow()).toBe(CHUNK_EXTENSIONS['once-we-know'].native);
    expect(swapLabel()).toBeNull();
    await passTo(1);
    for (let i = 0; i < 3; i++) {
      expect(nativeNow()).toBe(knowSwaps[i].native);
      expect(within(screen.getByTestId('swap-label')).getByText(labels[i])).toBeTruthy();
      // The chip of the pattern stays, and the label is only shown: a pill with no line (spec 127).
      expectChip(KNOW_PATTERN);
      const style = styleOf(screen.getByTestId('swap-label'));
      expect(style.borderRadius).toBe(PILL);
      expect(style.borderWidth).toBeUndefined();
      await fireEvent.press(screen.getByText('答えを見る'));
      expect(screen.getAllByTestId('answer-word-shown').map((w) => w.props.children).join(' ')).toBe(knowSwaps[i].target);
      await fireEvent.press(screen.getByText('言えた'));
      await act(async () => {});
    }
    expect(nativeNow()).toBe('おはよう');
    expect(swapLabel()).toBeNull();
  });

  test('a card of 替えて言う is not recorded, not in the end list, and a missed one comes back once more at the end (spec 128)', async () => {
    const onMark = jest.fn();
    await render(<Practice patterns={[twoPatterns[0]]} phrases={[phrases[0]]} noCard swapCards={3} onMark={onMark} onClose={jest.fn()} />);
    // The two sentences, then the extension of the pattern (spec 204).
    await passTo(3);
    // The first swap: 言えなかった goes on at once, as a sentence does (spec 133), and saves nothing.
    expect(nativeNow()).toBe(knowSwaps[0].native);
    await fireEvent.press(screen.getByText('答えを見る'));
    await fireEvent.press(screen.getByText('言えなかった'));
    await act(async () => {});
    expect(nativeNow()).toBe(knowSwaps[1].native);
    await passTo(2);
    expect(nativeNow()).toBe('おはよう');
    await passTo(1);
    // The missed swap comes back at the end, with its label; missed each time, it is shown 3 times in all (spec 006).
    for (let showing = 2; showing <= 3; showing++) {
      expect(nativeNow()).toBe(knowSwaps[0].native);
      expect(screen.getByTestId('swap-label')).toBeTruthy();
      await fireEvent.press(screen.getByText('答えを見る'));
      await fireEvent.press(screen.getByText('言えなかった'));
      await act(async () => {});
    }
    expect(onMark.mock.calls.map((c) => c[0])).toEqual([know1.id, know2.id, 'a']);
    expect(screen.getByText('3フレーズ、口に出した！')).toBeTruthy();
    expect(screen.queryByText(knowSwaps[0].target)).toBeNull();
  });

  test('swapCards 2 shows the subject and the tense only, and a pattern with no swaps skips the step (spec 128)', async () => {
    const own = { chunkId: 'own-pattern', pattern: "Let's ~", gloss: '〜しよう', phrases: [phrases[1]] };
    await render(<Practice patterns={[twoPatterns[0], own]} noCard swapCards={2} onMark={jest.fn()} onClose={jest.fn()} />);
    // The two sentences, then the extension of the pattern (spec 204).
    await passTo(3);
    expect(nativeNow()).toBe(knowSwaps[0].native);
    await passTo(1);
    expect(nativeNow()).toBe(knowSwaps[1].native);
    await passTo(1);
    // The pattern with no swaps goes straight to its sentence, and nothing follows it (nor an extension: spec 204).
    expect(nativeNow()).toBe('ありがとう');
    expect(swapLabel()).toBeNull();
    await passTo(1);
    expect(screen.getByText('3フレーズ、口に出した！')).toBeTruthy();
  });

  test('without swapCards the sentences of a pattern are all, as before (spec 128)', async () => {
    await render(<Practice patterns={[twoPatterns[0]]} noCard onMark={jest.fn()} onClose={jest.fn()} />);
    expect(screen.getByText('残り 2')).toBeTruthy();
    await passTo(2);
    expect(screen.getByText('2フレーズ、口に出した！')).toBeTruthy();
  });
});

// ---- Spec 129: 続きを言う and 場面で言う after 替えて言う ----

describe('talkSteps: 続きを言う and 場面で言う after the swaps of a pattern (spec 129)', () => {
  const knowSwaps = CHUNK_SWAPS['once-we-know'];
  const talkLabel = () => screen.queryByTestId('talk-label');
  const prompt = () => String(screen.getByTestId('talk-prompt').props.children);
  const knowExamples = [
    "Once we know the date, I'll let you know.",
    "Once we know the cause, I'll fix it.",
  ];

  test('the swaps of a pattern are followed by its opening of 続きを言う, then its question of 場面で言う, then the phrases (spec 129)', async () => {
    await render(<Practice patterns={[twoPatterns[0]]} phrases={[phrases[0]]} noCard swapCards={3} talkSteps onMark={jest.fn()} onClose={jest.fn()} />);
    // The two sentences, then the extension of the pattern (spec 204).
    await passTo(3);
    for (let i = 0; i < 3; i++) {
      expect(nativeNow()).toBe(knowSwaps[i].native);
      expect(talkLabel()).toBeNull();
      await passTo(1);
    }
    // 続きを言う: the English opening only, no timer and no 答えを見る; the marks can be pressed at once.
    expect(within(screen.getByTestId('talk-label')).getByText('続きを言う')).toBeTruthy();
    expect(screen.getByText('自分の言葉で続けよう')).toBeTruthy();
    expect(prompt()).toBe('Once we know...');
    expect(styleOf(screen.getByTestId('talk-prompt')).color).toBe(palette.pattern);
    expect(screen.queryByTestId('native-sentence')).toBeNull();
    expect(screen.queryByTestId('time-left')).toBeNull();
    expect(screen.queryByText('答えを見る')).toBeNull();
    expect(screen.queryByTestId('talk-examples')).toBeNull();
    await fireEvent.press(screen.getByText('例を見る'));
    expect(screen.getAllByTestId('talk-example').map((e) => e.props.children)).toEqual(knowExamples);
    await fireEvent.press(screen.getByText('言えた'));
    // 場面で言う: the scene's label and its English question; 例を見る starts closed again.
    expect(within(screen.getByTestId('talk-label')).getByText('質問に答える')).toBeTruthy();
    expect(screen.getByTestId('talk-heading').props.children).toBe('英語で答えよう');
    expect(prompt()).toBe('When will it be ready?');
    expect(screen.queryByTestId('talk-examples')).toBeNull();
    await fireEvent.press(screen.getByText('例を見る'));
    expect(screen.getAllByTestId('talk-example').map((e) => e.props.children)).toEqual(knowExamples);
    await fireEvent.press(screen.getByText('言えた'));
    expect(nativeNow()).toBe('おはよう');
    expect(talkLabel()).toBeNull();
  });

  test('a step of 続きを言う or 場面で言う is not recorded, not in the end list, and a missed one does not come back (spec 129)', async () => {
    const onMark = jest.fn();
    await render(<Practice patterns={[twoPatterns[0]]} phrases={[phrases[0]]} noCard talkSteps onMark={onMark} onClose={jest.fn()} />);
    // Without swaps, the steps follow the sentences and the extension (spec 204).
    await passTo(3);
    expect(prompt()).toBe('Once we know...');
    // 言えなかった goes on at once (spec 133).
    await fireEvent.press(screen.getByText('言えなかった'));
    expect(prompt()).toBe('When will it be ready?');
    await fireEvent.press(screen.getByText('言えなかった'));
    expect(nativeNow()).toBe('おはよう');
    await passTo(1);
    // Neither comes back, and only the sentences were saved.
    expect(screen.getByText('3フレーズ、口に出した！')).toBeTruthy();
    expect(onMark.mock.calls.map((c) => c[0])).toEqual([know1.id, know2.id, 'a']);
    expect(screen.queryByText('Once we know...')).toBeNull();
    expect(screen.queryByText('When will it be ready?')).toBeNull();
  });

  test('the step of a question is labelled 質問に答える, the name of its tile on home; its question and examples are as before (spec 143)', async () => {
    await render(<Practice patterns={[twoPatterns[0]]} noCard talkSteps onMark={jest.fn()} onClose={jest.fn()} />);
    // The two sentences, then the extension of the pattern (spec 204).
    await passTo(3);
    expect(within(screen.getByTestId('talk-label')).getByText('続きを言う')).toBeTruthy();
    await fireEvent.press(screen.getByText('言えた'));
    // #594: named by what is done, as the tile 質問に答える; the old name is gone.
    expect(within(screen.getByTestId('talk-label')).getByText('質問に答える')).toBeTruthy();
    expect(screen.queryByText('場面で言う', { includeHiddenElements: true })).toBeNull();
    expect(screen.getByTestId('talk-heading').props.children).toBe('英語で答えよう');
    expect(prompt()).toBe('When will it be ready?');
    await fireEvent.press(screen.getByText('例を見る'));
    expect(screen.getAllByTestId('talk-example').map((e) => e.props.children)).toEqual(knowExamples);
  });

  test('a pattern with no data skips a step, the label is a pill with no line, and the card has none (spec 129)', async () => {
    const own = { chunkId: 'own-pattern', pattern: "Let's ~", gloss: '〜しよう', phrases: [phrases[1]] };
    const turned = { chunkId: 'turned-out-to-be', pattern: '~ turned out to be ~', gloss: '〜は〜だとわかった', phrases: [phrases[0]] };
    await render(<Practice patterns={[turned, own]} noCard talkSteps onMark={jest.fn()} onClose={jest.fn()} />);
    // The sentence, then the extension of the pattern (spec 204).
    await passTo(2);
    // A pattern that starts with ~ has no opening: straight to its question.
    expect(within(screen.getByTestId('talk-label')).getByText('質問に答える')).toBeTruthy();
    expect(prompt()).toBe("How's it going so far?");
    const label = styleOf(screen.getByTestId('talk-label'));
    expect(label.borderRadius).toBe(PILL);
    expect(label.borderWidth).toBeUndefined();
    expect(styleOf(screen.getByTestId('talk-card')).borderWidth).toBeUndefined();
    await fireEvent.press(screen.getByText('例を見る'));
    expect(styleOf(screen.getByTestId('talk-examples')).borderWidth).toBeUndefined();
    await fireEvent.press(screen.getByText('言えた'));
    // A pattern of one's own has neither, and no extension (spec 204).
    expect(nativeNow()).toBe('ありがとう');
    await passTo(1);
    expect(talkLabel()).toBeNull();
    expect(screen.getByText('2フレーズ、口に出した！')).toBeTruthy();
  });

  test('without talkSteps the swaps are followed by the phrases, as before (spec 129)', async () => {
    await render(<Practice patterns={[twoPatterns[0]]} phrases={[phrases[0]]} noCard swapCards={3} onMark={jest.fn()} onClose={jest.fn()} />);
    // The two sentences, the extension (spec 204) and the three swaps.
    await passTo(6);
    expect(talkLabel()).toBeNull();
    expect(nativeNow()).toBe('おはよう');
  });
});

// ---- Spec 204: the extension of a pattern between the steps of a ladder ----

describe('the extension between the steps of a ladder (spec 204)', () => {
  const knowExtension = CHUNK_EXTENSIONS['once-we-know'];
  const knowSwaps = CHUNK_SWAPS['once-we-know'];
  const onExtension = () => screen.queryByTestId('native-sentence')?.props.children === knowExtension.native;

  test('the extension of a pattern comes after its sentences and before the next step, like a sentence, with the chip of the pattern and no label; it keeps the number of the sentence before it (spec 204)', async () => {
    await render(<Practice patterns={[twoPatterns[0]]} phrases={[phrases[0]]} noCard swapCards={1} talkSteps countSentences onMark={jest.fn()} onClose={jest.fn()} />);
    // T counts the three sentences only, not the extension.
    expect(screen.getByTestId('sentence-count')).toHaveTextContent('1 / 3');
    await passTo(1);
    expect(screen.getByTestId('sentence-count')).toHaveTextContent('2 / 3');
    await passTo(1);
    // The Japanese of the extension, the chip of the pattern, the bar of the wait and 答えを見る, as on a sentence.
    expect(nativeNow()).toBe(knowExtension.native);
    expectChip(KNOW_PATTERN);
    expect(screen.queryByTestId('swap-label')).toBeNull();
    expect(screen.queryByTestId('swap-hint')).toBeNull();
    expect(screen.queryByTestId('talk-label')).toBeNull();
    expect(screen.getByTestId('time-left')).toBeTruthy();
    expect(screen.getByText('答えを見る')).toBeTruthy();
    expect(screen.getByTestId('sentence-count')).toHaveTextContent('2 / 3');
    await fireEvent.press(screen.getByText('答えを見る'));
    expect(screen.getAllByTestId(/^answer-word-/).map((w) => w.props.children).join(' ')).toBe(knowExtension.target);
    await fireEvent.press(screen.getByText('言えた'));
    await act(async () => {});
    // Then the swap, the steps of 続きを言う and 場面で言う, and the phrases.
    expect(nativeNow()).toBe(knowSwaps[0].native);
    expect(screen.getByTestId('swap-label')).toBeTruthy();
    await passTo(1);
    expect(within(screen.getByTestId('talk-label')).getByText('続きを言う')).toBeTruthy();
    await fireEvent.press(screen.getByText('言えた'));
    expect(within(screen.getByTestId('talk-label')).getByText('質問に答える')).toBeTruthy();
    await fireEvent.press(screen.getByText('言えた'));
    expect(nativeNow()).toBe('おはよう');
    expect(screen.getByTestId('sentence-count')).toHaveTextContent('3 / 3');
  });

  test('the extension comes in two blocks: its core at the end of the wait, the chunk after it 500 ms later; the pattern words take the colour of the pattern (spec 200; spec 204)', async () => {
    await render(<Practice patterns={[twoPatterns[0]]} noCard talkSteps onMark={jest.fn()} onClose={jest.fn()} />);
    await passTo(2);
    expect(nativeNow()).toBe(knowExtension.native);
    // Once we know the cause, I'll fix it | right away.
    expect(knowExtension.target).toBe("Once we know the cause, I'll fix it right away.");
    const label = () => screen.getByText(knowExtension.target).props.accessibilityLabel;
    const core = (k: Kind) => Array<Kind>(8).fill(k);
    const chunk = (k: Kind) => mark(k, k);
    await advance(6999);
    expect(kinds()).toEqual([...core('hidden'), ...chunk('hidden')]);
    await advance(1);
    expect(kinds()).toEqual([...core('fresh'), ...chunk('hidden')]);
    expect(label()).toBe("Once we know the cause, I'll fix it");
    await advance(499);
    expect(kinds()).toEqual([...core('fresh'), ...chunk('hidden')]);
    await advance(1);
    expect(kinds()).toEqual([...core('shown'), ...chunk('fresh')]);
    expect(label()).toBe(knowExtension.target);
    // Once, we, know and I'll are the words of the pattern.
    const P = palette.pattern;
    const T = palette.text;
    expect(wordColours()).toEqual([P, P, P, T, T, P, T, T, palette.textSoft, palette.textSoft]);
    await advance(239);
    expect(marksGone()).toBe(true);
    await advance(1);
    expect(kinds()).toEqual([...core('shown'), ...chunk('shown')]);
    expect(marksShown()).toBe(true);
  });

  test('the extension is not recorded and not in the end list; a missed one comes back at the end, at most three showings in all (spec 204)', async () => {
    const onMark = jest.fn();
    await render(<Practice patterns={[twoPatterns[0]]} phrases={[phrases[0]]} noCard talkSteps onMark={onMark} onClose={jest.fn()} />);
    await passTo(2);
    expect(onExtension()).toBe(true);
    // 言えなかった goes on at once (spec 133) and saves nothing.
    await fireEvent.press(screen.getByText('答えを見る'));
    await fireEvent.press(screen.getByText('言えなかった'));
    await act(async () => {});
    expect(within(screen.getByTestId('talk-label')).getByText('続きを言う')).toBeTruthy();
    await fireEvent.press(screen.getByText('言えた'));
    await fireEvent.press(screen.getByText('言えた'));
    expect(nativeNow()).toBe('おはよう');
    await passTo(1);
    for (let showing = 2; showing <= 3; showing++) {
      expect(onExtension()).toBe(true);
      expectChip(KNOW_PATTERN);
      await fireEvent.press(screen.getByText('答えを見る'));
      await fireEvent.press(screen.getByText('言えなかった'));
      await act(async () => {});
    }
    expect(screen.getByText('3フレーズ、口に出した！')).toBeTruthy();
    expect(onMark.mock.calls.map((c) => c[0])).toEqual([know1.id, know2.id, 'a']);
    expect(screen.queryByText(knowExtension.target)).toBeNull();
    expect(screen.queryByText(knowExtension.native)).toBeNull();
  });

  test('no extension in a practice of the sentences alone (型をえらぶ), nor for a pattern not in the chunk set (spec 204)', async () => {
    const own = { chunkId: 'own-pattern', pattern: "Let's ~", gloss: '〜しよう', phrases: [phrases[1]] };
    await render(<Practice patterns={[twoPatterns[0], own]} onMark={jest.fn()} onClose={jest.fn()} />);
    expect(screen.getByText('残り 3')).toBeTruthy();
    await advance(3000);
    await passTo(2);
    // The card of the second pattern follows the two sentences at once.
    expect(onCard()).toBe(true);
    await advance(3000);
    await passTo(1);
    expect(screen.getByText('3フレーズ、口に出した！')).toBeTruthy();
    await screen.unmount();

    // With swaps and the steps, a pattern of one's own goes from its sentence to the phrases, as before.
    await render(<Practice patterns={[own]} phrases={[phrases[0]]} noCard swapCards={3} talkSteps onMark={jest.fn()} onClose={jest.fn()} />);
    expect(screen.getByText('残り 2')).toBeTruthy();
    expect(nativeNow()).toBe('ありがとう');
    await passTo(1);
    expect(nativeNow()).toBe('おはよう');
  });

  test('in first-words mode the extension flows in a word at a time up to its first words, with no blocks (spec 080; spec 204)', async () => {
    await render(<Practice patterns={[twoPatterns[0]]} noCard talkSteps firstWordsOnly onMark={jest.fn()} onClose={jest.fn()} />);
    for (let i = 0; i < 2; i++) {
      await fireEvent.press(screen.getByText('答えを見る'));
      await fireEvent.press(screen.getByText('言えた'));
      await act(async () => {});
      await advance(1500);
    }
    expect(nativeNow()).toBe(knowExtension.native);
    await advance(7000);
    expect(kinds()).toEqual(mark('fresh', ...hidden(9)));
    await advance(240);
    expect(kinds()).toEqual(mark('shown', 'fresh', ...hidden(8)));
    // The chunk after the core never shows before the mark.
    await advance(10000);
    expect(kinds().slice(8)).toEqual(hidden(2));
    expect(marksShown()).toBe(true);
  });
});

// ---- Spec 131: a missed step comes back with one hint ----

describe('a missed card of 替えて言う comes back with one hint (spec 131)', () => {
  const knowSwaps = CHUNK_SWAPS['once-we-know'];
  const knowSentences = CHUNK_SET.chunks.find((c) => c.id === 'once-we-know')!.phrases;
  const hint = () => screen.queryByTestId('swap-hint');
  const missNow = async () => {
    await fireEvent.press(screen.getByText('答えを見る'));
    await fireEvent.press(screen.getByText('言えなかった'));
    await act(async () => {});
  };

  test('a missed card of 替えて言う comes back at the end with the sentence it is built on, as long as it comes back; nothing is recorded (spec 131)', async () => {
    const onMark = jest.fn();
    await render(<Practice patterns={[twoPatterns[0]]} phrases={[phrases[0]]} noCard swapCards={3} onMark={onMark} onClose={jest.fn()} />);
    // The two sentences, then the extension of the pattern (spec 204).
    await passTo(3);
    // The first showing has no hint.
    expect(nativeNow()).toBe(knowSwaps[0].native);
    expect(hint()).toBeNull();
    await missNow();
    for (let i = 1; i < 3; i++) {
      expect(nativeNow()).toBe(knowSwaps[i].native);
      expect(hint()).toBeNull();
      await passTo(1);
    }
    expect(nativeNow()).toBe('おはよう');
    expect(hint()).toBeNull();
    await passTo(1);
    // Back at the end: the same card (the Japanese, the chip, the label) with the sentence it is built on.
    expect(nativeNow()).toBe(knowSwaps[0].native);
    expectChip(KNOW_PATTERN);
    expect(within(screen.getByTestId('swap-label')).getByText('替えて言う・目的語')).toBeTruthy();
    expect(within(screen.getByTestId('swap-hint')).getByText('もとの文')).toBeTruthy();
    expect(within(screen.getByTestId('swap-hint')).getByText(knowSentences[knowSwaps[0].base].target)).toBeTruthy();
    // The hint is shown before the answer, and the answer still waits.
    expect(screen.queryAllByTestId('answer-word-shown')).toHaveLength(0);
    expect(screen.getByText('答えを見る')).toBeTruthy();
    // Only shown, so no line (spec 127), and a square of RADIUS.
    const style = styleOf(screen.getByTestId('swap-hint'));
    expect(style.borderRadius).toBe(RADIUS);
    expect(style.borderWidth).toBeUndefined();
    expect(style.backgroundColor).toBe(palette.flat);
    // 「もとの文」 is soft at 14 points, the sentence heavy at 18.
    const inHint = within(screen.getByTestId('swap-hint'));
    expect(styleOf(inHint.getByText('もとの文'))).toMatchObject({ ...fonts.body, color: palette.textSoft, fontSize: 14 });
    expect(styleOf(inHint.getByText(knowSentences[knowSwaps[0].base].target))).toMatchObject({ ...fonts.heavy, color: palette.text, fontSize: 18 });
    // Missed again, it comes back once more (at most 3 showings), still with the hint; then no more.
    await missNow();
    expect(nativeNow()).toBe(knowSwaps[0].native);
    expect(hint()).not.toBeNull();
    await missNow();
    expect(screen.getByText('3フレーズ、口に出した！')).toBeTruthy();
    expect(onMark.mock.calls.map((c) => c[0])).toEqual([know1.id, know2.id, 'a']);
    expect(screen.queryByText(knowSwaps[0].target)).toBeNull();
  });

  test('a missed sentence of the pattern or of the phrases comes back as it was, with no hint (spec 131)', async () => {
    const onMark = jest.fn();
    await render(<Practice patterns={[twoPatterns[0]]} phrases={[phrases[0]]} noCard swapCards={3} onMark={onMark} onClose={jest.fn()} />);
    await missNow();
    // The second sentence, the extension (spec 204) and the three swaps.
    await passTo(5);
    expect(nativeNow()).toBe('おはよう');
    await missNow();
    // The sentence of the pattern, then the phrase, each as it was shown the first time.
    expect(nativeNow()).toBe(know1.native);
    expectChip(KNOW_PATTERN);
    expect(hint()).toBeNull();
    expect(screen.queryByTestId('swap-label')).toBeNull();
    await passTo(1);
    expect(nativeNow()).toBe('おはよう');
    expect(hint()).toBeNull();
    await passTo(1);
    expect(screen.getByText('3フレーズ、口に出した！')).toBeTruthy();
    expect(onMark.mock.calls.map((c) => [c[0], c[1]])).toEqual([
      [know1.id, 'ng'],
      [know2.id, 'ok'],
      ['a', 'ng'],
      [know1.id, 'ok'],
      ['a', 'ok'],
    ]);
  });
});

// ---- Spec 135: the Japanese sentence of a card does not leave its last character alone on a line ----

describe('no lone last character on the card (spec 135)', () => {
  // #551: on the card the sentence wraps as it needs (two or three lines for a long one), but the last line does not
  // hold one character alone; there is no line limit and no smaller font, so the sentence is never cut ("…").
  const expectWholeSentence = (native: string) => {
    const el = screen.getByTestId('native-sentence');
    expect(el.props.children).toBe(native);
    expect(el.props.lineBreakStrategyIOS).toBe('push-out');
    expect(el.props.textBreakStrategy).toBe('balanced');
    expect(el.props.numberOfLines).toBeUndefined();
    expect(el.props.ellipsizeMode).toBeUndefined();
    expect(el.props.adjustsFontSizeToFit).toBeUndefined();
    expectNativeLook();
  };

  test('a long sentence breaks without a lone last character, is never cut, and keeps its look before and after the answer (spec 135)', async () => {
    const long = { ...phraseOf("We'll keep an eye on it."), native: '私たちで引き続き様子を見ます' };
    await render(<Practice phrases={[long]} onMark={jest.fn()} onClose={jest.fn()} />);
    expectWholeSentence(long.native);
    await fireEvent.press(screen.getByText('答えを見る'));
    expectWholeSentence(long.native);
  });

  test('every card of a pattern breaks the same way: its sentences and its cards of 替えて言う (spec 135)', async () => {
    const knowSwaps = CHUNK_SWAPS['once-we-know'];
    await render(<Practice patterns={[twoPatterns[0]]} phrases={[phrases[0]]} noCard swapCards={3} onMark={jest.fn()} onClose={jest.fn()} />);
    // The extension of the pattern (spec 204) comes after its sentences.
    for (const native of [know1.native, know2.native, CHUNK_EXTENSIONS['once-we-know'].native, ...knowSwaps.map((s) => s.native), phrases[0].native]) {
      expectWholeSentence(native);
      await passTo(1);
    }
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
      if (now && n.type === 'Text') out.push({ words: (n.children ?? []).filter((c) => typeof c === 'string').join(''), cap: n.props.maxFontSizeMultiplier });
      n.children?.forEach((c) => walk(c, now));
    };
    [screen.toJSON()].flat().forEach((n) => walk(n as Node, false));
    expect(out.length).toBeGreaterThan(0);
    return out;
  };
  const expectCaps = (testID: string, cap: number | undefined) => {
    for (const t of capsIn(testID)) expect([testID, t.words, t.cap]).toEqual([testID, t.words, cap]);
  };
  const capOf = (node: { props: Record<string, unknown> }) => node.props.maxFontSizeMultiplier;

  test('on practice, the pill at the top, やめる, the chip of the pattern and the label of 替えて言う stop at MAX_FONT_SCALE; the sentence and the answer do not (spec 139)', async () => {
    await render(<Practice patterns={[twoPatterns[0]]} phrases={[phrases[0]]} noCard swapCards={3} countSentences onMark={jest.fn()} onClose={jest.fn()} />);
    expectCaps('sentence-count', CAP);
    expect(capOf(screen.getByText('やめる'))).toBe(CAP);
    // The chip is a pill on one line: 型 and the pattern.
    expectCaps('pattern-chip', CAP);
    expect(capsIn('pattern-chip').map((t) => t.words)).toEqual(['型', KNOW_PATTERN]);
    expect(capOf(screen.getByTestId('native-sentence'))).toBeUndefined();
    await fireEvent.press(screen.getByText('答えを見る'));
    const words = screen.getAllByTestId('answer-word-shown');
    expect(words.length).toBeGreaterThan(0);
    for (const w of words) expect(capOf(w)).toBeUndefined();
    // The marks are buttons: their labels stop too.
    expect(capOf(screen.getByText('言えた'))).toBe(CAP);
    expect(capOf(screen.getByText('言えなかった'))).toBe(CAP);
    await fireEvent.press(screen.getByText('言えた'));
    await act(async () => {});
    // The second sentence, then the extension of the pattern (spec 204).
    await passTo(2);
    expectCaps('swap-label', CAP);
    expect(capOf(screen.getByTestId('native-sentence'))).toBeUndefined();
  });

  test('without an amount for today the pill 残り stops at MAX_FONT_SCALE too; the pattern card and its heading do not (spec 139)', async () => {
    await render(<Practice patterns={[twoPatterns[0]]} onMark={jest.fn()} onClose={jest.fn()} />);
    expectCaps('remaining-pill', CAP);
    expect(capOf(screen.getByText(CARD_TEXT))).toBeUndefined();
    expectCaps('pattern-card', undefined);
  });

  test('on a step of 続きを言う or 場面で言う the label stops at MAX_FONT_SCALE, and the prompt and the examples do not; on the end, the marks of the phrases stop and the phrases do not (spec 139)', async () => {
    await render(<Practice patterns={[twoPatterns[0]]} phrases={[phrases[0]]} noCard talkSteps onMark={jest.fn()} onClose={jest.fn()} />);
    // The two sentences, then the extension of the pattern (spec 204).
    await passTo(3);
    expectCaps('talk-label', CAP);
    expect(capOf(screen.getByTestId('talk-heading'))).toBeUndefined();
    expect(capOf(screen.getByTestId('talk-prompt'))).toBeUndefined();
    await fireEvent.press(screen.getByText('例を見る'));
    for (const e of screen.getAllByTestId('talk-example')) expect(capOf(e)).toBeUndefined();
    // The step above is 続きを言う; the next one is 場面で言う, whose label stops too.
    expect(capsIn('talk-label').map((t) => t.words)).toEqual(['続きを言う']);
    await fireEvent.press(screen.getByText('言えた'));
    await act(async () => {});
    expect(capsIn('talk-label').map((t) => t.words)).toEqual(['質問に答える']);
    expectCaps('talk-label', CAP);
    await screen.unmount();

    // おはよう said; ありがとう missed three times, so it ends missed.
    const { onMark, saves } = controlledSaves();
    await render(<Practice phrases={phrases} onMark={onMark} onClose={jest.fn()} />);
    for (const m of ['言えた', '言えなかった', '言えなかった', '言えなかった'] as const) await markAndSave(saves, m);
    await screen.findByTestId('end-practised');
    expectCaps('end-mark-ok', CAP);
    expectCaps('end-mark-ng', CAP);
    for (const words of ['Good morning', 'おはよう', 'Thank you', 'ありがとう']) expect([words, capOf(screen.getByText(words))]).toEqual([words, undefined]);
  });
});

// ---- Spec 140: the middle of practice scrolls at large text sizes, so やめる stays on the screen (#576) ----

describe('the middle of practice scrolls at large text sizes (spec 140)', () => {
  // The middle is the one scroll view; what is named inside is in it, the row at the top (the pill and やめる) is in
  // the same column before it, and what is named at the bottom is after it, so neither can be pushed off the screen.
  const expectFrame = (pill: string, inside: string[], bottom: unknown[]) => {
    const middle = screen.getByTestId('practice-middle');
    expect(middle.type).toBe('RCTScrollView');
    for (const id of inside) expect([id, within(middle).queryAllByTestId(id).length]).toEqual([id, 1]);
    const column = middle.parent as unknown as TreeNode;
    const at = placeIn(column, middle);
    expect(within(middle).queryByText('やめる')).toBeNull();
    expect(within(middle).queryByTestId(pill)).toBeNull();
    expect(placeIn(column, screen.getByText('やめる'))).toBeLessThan(at);
    expect(placeIn(column, screen.getByTestId(pill))).toBeLessThan(at);
    expect(bottom.length).toBeGreaterThan(0);
    for (const node of bottom) expect(placeIn(column, node)).toBeGreaterThan(at);
  };

  test('on a card the chip, the sentence, the answer and 聞く scroll; the pill, やめる, 答えを見る and the marks stay (spec 140)', async () => {
    await render(<Practice patterns={[twoPatterns[0]]} phrases={[phrases[0]]} noCard swapCards={3} countSentences onMark={jest.fn()} onClose={jest.fn()} />);
    expectFrame('sentence-count', ['pattern-chip', 'answer-card', 'native-sentence', 'listen-space'], [screen.getByText('答えを見る')]);
    await fireEvent.press(screen.getByText('答えを見る'));
    expect(within(screen.getByTestId('practice-middle')).getByText('聞く')).toBeTruthy();
    expectFrame('sentence-count', ['answer-card', 'native-sentence'], [screen.getByText('言えなかった'), screen.getByText('言えた')]);
    await fireEvent.press(screen.getByText('言えた'));
    await act(async () => {});
    // The second sentence, then the extension of the pattern (spec 204).
    await passTo(2);
    // A card of 替えて言う: its label scrolls with the card.
    expectFrame('sentence-count', ['swap-label', 'answer-card'], [screen.getByText('答えを見る')]);
  });

  test('on the pattern card and on a step of 続きを言う or 場面で言う the middle scrolls too; 残り, やめる, the bar and the marks stay (spec 140)', async () => {
    await render(<Practice patterns={[twoPatterns[0]]} onMark={jest.fn()} onClose={jest.fn()} />);
    expect(within(screen.getByTestId('practice-middle')).getByText(CARD_TEXT)).toBeTruthy();
    expectFrame('remaining-pill', ['pattern-card'], [screen.getByTestId('say-time')]);
    await screen.unmount();

    await render(<Practice patterns={[twoPatterns[0]]} phrases={[phrases[0]]} noCard talkSteps onMark={jest.fn()} onClose={jest.fn()} />);
    // The two sentences, then the extension of the pattern (spec 204).
    await passTo(3);
    for (const label of ['続きを言う', '質問に答える']) {
      expect(within(screen.getByTestId('talk-label')).getByText(label)).toBeTruthy();
      expectFrame('remaining-pill', ['talk-label', 'talk-heading', 'talk-card'], [screen.getByText('言えなかった'), screen.getByText('言えた')]);
      await fireEvent.press(screen.getByText('例を見る'));
      expectFrame('remaining-pill', ['talk-examples'], [screen.getByText('言えた')]);
      await fireEvent.press(screen.getByText('言えた'));
    }
    // Then the phrase; the end has its own scroll view and no middle.
    await act(async () => {});
    expect(nativeNow()).toBe('おはよう');
    await passTo(1);
    expect(screen.getByTestId('end-practised')).toBeTruthy();
    expect(screen.queryByTestId('practice-middle')).toBeNull();
  });
});

// ---- Spec 149: haptics and the larger end of a milestone ----

describe('haptics and the end of a milestone (spec 149)', () => {
  const tap = saidTap as jest.Mock;
  const done = doneTap as jest.Mock;
  // Saturday 26 December 2026, 20:00 local; the week began on Monday the 21st.
  const today = new Date(2026, 11, 26, 20, 0);
  const tried = (phraseId: string, day: number) => ({ id: `${phraseId}-${day}`, phraseId, result: 'ok' as const, at: new Date(2026, 11, day, 9, 0).toISOString() });
  // A try last week, of another phrase: no milestone is near.
  const longAgo = [tried('z', 14)];

  beforeEach(() => {
    jest.setSystemTime(today);
  });

  async function finish(props: Partial<ComponentProps<typeof Practice>>, marks: ('言えた' | '言えなかった')[] = ['言えた', '言えた']) {
    const { onMark, saves } = controlledSaves();
    await render(<Practice phrases={phrases} onMark={onMark} onClose={jest.fn()} {...props} />);
    for (const mark of marks) await markAndSave(saves, mark);
    await screen.findByText('ホームに戻る');
  }

  test('言えた gives one light tap on a sentence, a card of 替えて言う and a step of 続きを言う or 質問に答える; 答えを見る and 言えなかった give none (spec 149)', async () => {
    await render(<Practice patterns={[twoPatterns[0]]} phrases={[phrases[0]]} noCard swapCards={1} talkSteps onMark={jest.fn()} onClose={jest.fn()} />);
    await fireEvent.press(screen.getByText('答えを見る'));
    expect(tap).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByText('言えた'));
    await act(async () => {});
    expect(tap).toHaveBeenCalledTimes(1);
    // The second sentence is missed: no tap; it comes back at the end.
    await fireEvent.press(screen.getByText('答えを見る'));
    await fireEvent.press(screen.getByText('言えなかった'));
    await act(async () => {});
    expect(tap).toHaveBeenCalledTimes(1);
    // The extension of the pattern (spec 204).
    expect(nativeNow()).toBe(CHUNK_EXTENSIONS['once-we-know'].native);
    await passTo(1);
    expect(tap).toHaveBeenCalledTimes(2);
    // A card of 替えて言う.
    expect(screen.getByTestId('swap-label')).toBeTruthy();
    await passTo(1);
    expect(tap).toHaveBeenCalledTimes(3);
    // 続きを言う missed, 質問に答える said.
    expect(within(screen.getByTestId('talk-label')).getByText('続きを言う')).toBeTruthy();
    await fireEvent.press(screen.getByText('言えなかった'));
    expect(tap).toHaveBeenCalledTimes(3);
    expect(within(screen.getByTestId('talk-label')).getByText('質問に答える')).toBeTruthy();
    await fireEvent.press(screen.getByText('言えた'));
    expect(tap).toHaveBeenCalledTimes(4);
    // A double press is one mark and one tap.
    expect(nativeNow()).toBe('おはよう');
    await fireEvent.press(screen.getByText('答えを見る'));
    await pressTwice(screen.getByText('言えた'));
    await act(async () => {});
    expect(tap).toHaveBeenCalledTimes(5);
    expect(nativeNow()).toBe(know2.native);
    await passTo(1);
    expect(tap).toHaveBeenCalledTimes(6);
    expect(tap.mock.calls.every((c) => c.length === 0)).toBe(true);
    // No amount was given and no milestone is reached (the first day with no amount done): no success.
    expect(screen.getByText('ホームに戻る')).toBeTruthy();
    expect(done).not.toHaveBeenCalled();
  });

  test('a practice that finishes today’s amount ends with one success tap; one after it was done, one that leaves some of it, or one with no amount gives none (spec 149)', async () => {
    await finish({ todayLeft: ['a', 'b'], attempts: longAgo }, ['言えなかった', '言えた', '言えた']);
    // A miss counts as tried, as for 今日の分は終わり.
    expect(screen.getByTestId('end-today')).toBeTruthy();
    expect(done).toHaveBeenCalledTimes(1);
    expect(screen.queryByTestId('end-milestone')).toBeNull();
    await advance(5000);
    expect(done).toHaveBeenCalledTimes(1);
    await screen.unmount();
    for (const todayLeft of [[], ['a', 'c'], undefined]) {
      done.mockClear();
      await finish({ todayLeft, attempts: longAgo });
      expect(done).not.toHaveBeenCalled();
      await screen.unmount();
    }
    // b is in the practice and in today's amount, but its save fails and 次へ leaves it unmarked: some is left (spec 154).
    done.mockClear();
    {
      const { onMark, saves } = controlledSaves();
      await render(<Practice phrases={phrases} todayLeft={['a', 'b']} attempts={longAgo} onMark={onMark} onClose={jest.fn()} />);
      await markAndSave(saves, '言えた');
      await reveal();
      await fireEvent.press(screen.getByText('言えた'));
      await settle(() => saves[1].reject(new Error('disk full')));
      await fireEvent.press(screen.getByText('次へ'));
      await screen.findByText('ホームに戻る');
      expect(onMark.mock.calls.map((c) => c[0])).toEqual(['a', 'b']);
      expect(screen.queryByTestId('end-today')).toBeNull();
      expect(done).not.toHaveBeenCalled();
      await screen.unmount();
    }
    // The last save pending, then done.
    done.mockClear();
    tap.mockClear();
    const { onMark, saves } = controlledSaves();
    await render(<Practice phrases={[phrases[0]]} todayLeft={['a']} attempts={longAgo} onMark={onMark} onClose={jest.fn()} />);
    await reveal();
    await fireEvent.press(screen.getByText('言えた'));
    // The light tap answers the press, before the save is done; the success tap waits for the end.
    expect(tap).toHaveBeenCalledTimes(1);
    expect(done).not.toHaveBeenCalled();
    await settle(() => saves[0].resolve());
    await screen.findByText('ホームに戻る');
    expect(done).toHaveBeenCalledTimes(1);
  });

  test('a milestone makes the end bigger: under 今日の分は終わり a short mark, drawn and not read, and one line; with no milestone neither (spec 149)', async () => {
    // The first day: the first completion.
    await finish({ todayLeft: ['a', 'b'] });
    expect(done).toHaveBeenCalledTimes(1);
    const block = screen.getByTestId('end-milestone');
    expect(styleOf(block)).toMatchObject({ gap: 8, alignItems: 'flex-start' });
    expect(screen.getByTestId('end-milestone-line').props.children).toBe('はじめて、今日の分が終わった');
    expect(styleOf(screen.getByTestId('end-milestone-line'))).toMatchObject({ ...fonts.heavy, color: palette.text, fontSize: 18 });
    const mark = screen.getByTestId('end-milestone-mark');
    // The restrained gold of spec 148, as under 「できた！」 on home (spec 154).
    expect(styleOf(mark)).toMatchObject({ width: 64, height: 8, borderRadius: PILL, backgroundColor: palette.gold });
    expect(mark.props.accessible).toBe(false);
    expect(mark.props.importantForAccessibility).toBe('no');
    expect(textsIn(block as unknown as { children: unknown[] })).toEqual(['はじめて、今日の分が終わった']);
    const json = JSON.stringify(screen.toJSON());
    expect(json.indexOf('"end-today"')).toBeLessThan(json.indexOf('"end-milestone"'));
    expect(json.indexOf('"end-milestone-mark"')).toBeLessThan(json.indexOf('"end-milestone-line"'));
    expect(json.indexOf('"end-milestone"')).toBeLessThan(json.indexOf('練習したフレーズ'));
    expectEveryTextThemed();
    await screen.unmount();
    // 今週5日 without the amount done: the mark and the line, and the success tap.
    done.mockClear();
    await finish({ attempts: [21, 22, 23, 24].map((day) => tried('z', day)) });
    expect(screen.getByTestId('end-milestone-line').props.children).toBe('今週5日目');
    expect(screen.queryByTestId('end-today')).toBeNull();
    expect(done).toHaveBeenCalledTimes(1);
    await screen.unmount();
    // 100 phrases.
    await finish({ attempts: Array.from({ length: 99 }, (_, i) => tried(`p${i}`, 14)) }, ['言えなかった', '言えた', '言えた']);
    expect(screen.getByTestId('end-milestone-line').props.children).toBe('口に出したフレーズが100になった');
    await screen.unmount();
    // Today's amount done on a later day, no milestone: no mark, no line.
    await finish({ todayLeft: ['a', 'b'], attempts: longAgo });
    expect(screen.getByTestId('end-today')).toBeTruthy();
    expect(screen.queryByTestId('end-milestone')).toBeNull();
    expect(screen.queryByTestId('end-milestone-mark')).toBeNull();
    expect(screen.queryByText('はじめて、今日の分が終わった')).toBeNull();
  });
});

describe('the first practice: two lines over the first sentence and one bubble over the marks (spec 153)', () => {
  const lineTexts = () => screen.getAllByTestId('first-lines-line').map((l) => l.props.children);
  const order = () => textOrder();

  test('the two lines sit over the first sentence after its pattern card, are told once as shown, and go at the first mark; 閉じる takes them away at once (spec 153)', async () => {
    const onHint = jest.fn();
    const { onMark, saves } = controlledSaves();
    await render(<Practice patterns={[twoPatterns[0]]} hints={{ lines: true, bubble: false }} onHint={onHint} onMark={onMark} onClose={jest.fn()} />);
    // Not over the pattern card.
    expect(onCard()).toBe(true);
    expect(screen.queryByTestId('first-lines')).toBeNull();
    expect(onHint).not.toHaveBeenCalled();
    await advance(3000);
    expect(nativeNow()).toBe(know1.native);
    expect(lineTexts()).toEqual(['日本語を見て、英語を声に出そう', '間違えても大丈夫']);
    // Above the sentence, in the middle of the screen; only shown (flat), with the body text.
    const texts = order();
    expect(texts.indexOf('間違えても大丈夫')).toBeLessThan(texts.indexOf(know1.native));
    expect(within(screen.getByTestId('practice-middle')).getByTestId('first-lines')).toBeTruthy();
    expect(styleOf(screen.getByTestId('first-lines-box')).backgroundColor).toBe(palette.flat);
    for (const line of ['日本語を見て、英語を声に出そう', '間違えても大丈夫']) expectText(line, 'text', 'body');
    expect(screen.getByRole('button', { name: '案内を閉じる' })).toBeTruthy();
    expect(onHint.mock.calls).toEqual([['practice-lines']]);
    // Spec 162 (#667): the answer waits while they show; 答えを見る shows it at once, and the first mark takes them away.
    await fireEvent.press(screen.getByText('答えを見る'));
    await fireEvent.press(screen.getByText('言えた'));
    await settle(() => saves[saves.length - 1].resolve());
    expect(nativeNow()).toBe(know2.native);
    expect(screen.queryByTestId('first-lines')).toBeNull();
    expect(onHint.mock.calls).toEqual([['practice-lines']]);
    await screen.unmount();

    // 閉じる: gone at once, and the answer flows in from then (spec 162).
    const second = jest.fn();
    await render(<Practice phrases={phrases} hints={{ lines: true, bubble: false }} onHint={second} onMark={jest.fn()} onClose={jest.fn()} />);
    expect(lineTexts()).toHaveLength(2);
    await fireEvent.press(screen.getByTestId('first-lines-close'));
    expect(screen.queryByTestId('first-lines')).toBeNull();
    expect(second.mock.calls).toEqual([['practice-lines']]);
    await reveal();
    expect(screen.getByText('言えた')).toBeTruthy();
    expect(screen.queryByTestId('first-lines')).toBeNull();
  });

  test('the bubble sits over 言えた and 言えなかった once the answer shows; 言えた, 言えなかった or 閉じる answers it once and it does not come back (spec 153)', async () => {
    for (const answer of ['言えた', '言えなかった', '閉じる'] as const) {
      const onHint = jest.fn();
      const { onMark, saves } = controlledSaves();
      await render(<Practice phrases={phrases} hints={{ lines: false, bubble: true }} onHint={onHint} onMark={onMark} onClose={jest.fn()} />);
      // Not before the answer: 答えを見る has no bubble.
      expect(screen.queryByTestId('said-bubble')).toBeNull();
      await reveal();
      const bubble = screen.getByTestId('said-bubble');
      expect(within(bubble).getByText('噛んでも小さな声でも、言えたら「言えた」でOK')).toBeTruthy();
      expect(styleOf(screen.getByTestId('said-bubble-box')).backgroundColor).toBe(palette.sticker1);
      expect(styleOf(screen.getByTestId('said-bubble-tail')).backgroundColor).toBe(palette.sticker1);
      // The point is drawn, not read.
      expect(screen.getByTestId('said-bubble-tail').props.accessible).toBe(false);
      expect(screen.getByTestId('said-bubble-tail').props.importantForAccessibility).toBe('no');
      // Over the two marks, under the middle of the screen.
      const texts = order();
      expect(texts.indexOf('噛んでも小さな声でも、言えたら「言えた」でOK')).toBeLessThan(texts.indexOf('言えなかった'));
      expect(within(screen.getByTestId('practice-middle')).queryByTestId('said-bubble')).toBeNull();
      expect(onHint).not.toHaveBeenCalled();
      if (answer === '閉じる') {
        await fireEvent.press(within(bubble).getByRole('button', { name: '吹き出しを閉じる' }));
        expect(screen.queryByTestId('said-bubble')).toBeNull();
        expect(onMark).not.toHaveBeenCalled();
        await fireEvent.press(screen.getByText('言えた'));
      } else {
        await fireEvent.press(screen.getByText(answer));
        // The press is also the mark, as without the bubble.
        expect(onMark).toHaveBeenCalledWith('a', answer === '言えた' ? 'ok' : 'ng', expect.any(Number));
      }
      await settle(() => saves[0].resolve());
      expect(onHint.mock.calls).toEqual([['said-bubble']]);
      expect(screen.queryByTestId('said-bubble')).toBeNull();
      // The next sentence: no bubble.
      await reveal();
      expect(screen.getByText('言えた')).toBeTruthy();
      expect(screen.queryByTestId('said-bubble')).toBeNull();
      expect(onHint.mock.calls).toEqual([['said-bubble']]);
      await screen.unmount();
    }
  });

  test('with no notes given, or both seen, practice shows neither the lines nor the bubble and calls nothing (spec 153)', async () => {
    for (const hints of [undefined, { lines: false, bubble: false }]) {
      const onHint = jest.fn();
      const { onMark, saves } = controlledSaves();
      await render(<Practice phrases={phrases} hints={hints} onHint={onHint} onMark={onMark} onClose={jest.fn()} />);
      expect(screen.queryByTestId('first-lines')).toBeNull();
      await reveal();
      expect(screen.queryByTestId('said-bubble')).toBeNull();
      expect(screen.queryByText('閉じる')).toBeNull();
      await fireEvent.press(screen.getByText('言えた'));
      await settle(() => saves[0].resolve());
      expect(nativeNow()).toBe('ありがとう');
      expect(onHint).not.toHaveBeenCalled();
      await screen.unmount();
    }
  });
});

// ---- Spec 159 (#667, the part with no decision): each 閉じる has a name of its own ----

describe('the two notes of the first practice are told apart (spec 159)', () => {
  test('with the two lines and the bubble both on the screen, their buttons are 案内を閉じる and 吹き出しを閉じる, each reading 閉じる, and each closes its own (spec 159)', async () => {
    const onHint = jest.fn();
    await render(<Practice phrases={phrases} hints={{ lines: true, bubble: true }} onHint={onHint} onMark={jest.fn()} onClose={jest.fn()} />);
    // The answer waits while the lines show (spec 162); 答えを見る shows it.
    await fireEvent.press(screen.getByText('答えを見る'));
    // Both notes show once the answer is in, before the first mark: two buttons that read 閉じる.
    expect(screen.getAllByText('閉じる')).toHaveLength(2);
    expect(screen.queryByRole('button', { name: '閉じる' })).toBeNull();
    const lines = within(screen.getByTestId('first-lines')).getByRole('button', { name: '案内を閉じる' });
    const bubble = within(screen.getByTestId('said-bubble')).getByRole('button', { name: '吹き出しを閉じる' });
    expect(within(lines).getByText('閉じる')).toBeTruthy();
    expect(within(bubble).getByText('閉じる')).toBeTruthy();
    await fireEvent.press(bubble);
    expect(screen.queryByTestId('said-bubble')).toBeNull();
    expect(screen.getByTestId('first-lines')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: '案内を閉じる' }));
    expect(screen.queryByTestId('first-lines')).toBeNull();
    expect(onHint.mock.calls).toEqual([['practice-lines'], ['said-bubble']]);
  });
});

// ---- Spec 163: the way back after やめる, and the colours of the steps ----

describe('onQuit and the colours of the steps of a ladder (spec 163)', () => {
  test('given onQuit, やめる calls it and not onClose; ホームに戻る of the end screen still calls onClose; without it やめる calls onClose (spec 163)', async () => {
    const onClose = jest.fn();
    const onQuit = jest.fn();
    await render(<Practice phrases={[phrases[0]]} onMark={jest.fn()} onClose={onClose} onQuit={onQuit} />);
    await fireEvent.press(screen.getByLabelText('やめる'));
    expect(onQuit).toHaveBeenCalledTimes(1);
    expect(onClose).not.toHaveBeenCalled();
    expect(stopSpeaking).toHaveBeenCalled();
    await passTo(1);
    await fireEvent.press(await screen.findByText('ホームに戻る'));
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onQuit).toHaveBeenCalledTimes(1);
    await screen.unmount();
    const onCloseAlone = jest.fn();
    await render(<Practice phrases={[phrases[0]]} onMark={jest.fn()} onClose={onCloseAlone} />);
    await fireEvent.press(screen.getByLabelText('やめる'));
    expect(onCloseAlone).toHaveBeenCalledTimes(1);
  });

  test('the pill of a step takes the colour of its practice: 続きを言う sticker2, 質問に答える sticker3; 替えて言う keeps sticker1 (spec 163)', async () => {
    await render(<Practice patterns={[twoPatterns[0]]} noCard swapCards={1} talkSteps onMark={jest.fn()} onClose={jest.fn()} />);
    // The two sentences, then the extension of the pattern (spec 204).
    await passTo(3);
    expect(styleOf(screen.getByTestId('swap-label')).backgroundColor).toBe(palette.sticker1);
    await passTo(1);
    expect(within(screen.getByTestId('talk-label')).getByText('続きを言う')).toBeTruthy();
    const pill = styleOf(screen.getByTestId('talk-label'));
    expect(pill).toMatchObject({ backgroundColor: palette.sticker2, borderRadius: PILL });
    expect(pill.borderWidth).toBeUndefined();
    await fireEvent.press(screen.getByText('言えた'));
    expect(within(screen.getByTestId('talk-label')).getByText('質問に答える')).toBeTruthy();
    expect(styleOf(screen.getByTestId('talk-label')).backgroundColor).toBe(palette.sticker3);
  });
});

// ---- Spec 164: a step of 質問に答える names its scene as 型をえらぶ does, and says what to do (#603) ----

describe('the scene and the heading of a step of 質問に答える (spec 164)', () => {
  test('a step of 質問に答える shows under its pill the Japanese name of its scene on 型をえらぶ with a dot in the colour of its chip, then 英語で答えよう over the question, neither capped; a step of 続きを言う has no scene and keeps 自分の言葉で続けよう (spec 164)', async () => {
    const english = ['At a meeting', 'Giving an update', 'Sharing your thoughts', 'Small talk', 'Traveling'];
    const turned = { chunkId: 'turned-out-to-be', pattern: '~ turned out to be ~', gloss: '〜は〜だとわかった', phrases: [phrases[0]] };
    await render(<Practice patterns={[twoPatterns[0], turned]} noCard talkSteps onMark={jest.fn()} onClose={jest.fn()} />);
    // The two sentences, then the extension of the pattern (spec 204).
    await passTo(3);
    expect(within(screen.getByTestId('talk-label')).getByText('続きを言う')).toBeTruthy();
    expect(screen.queryByTestId('talk-scene')).toBeNull();
    expect(screen.getByTestId('talk-heading').props.children).toBe('自分の言葉で続けよう');
    await fireEvent.press(screen.getByText('言えた'));
    const sceneAt = [
      { name: '進み具合を伝える', colour: palette.sticker3, question: 'When will it be ready?' },
      { name: '考えを伝える', colour: palette.sticker5, question: "How's it going so far?" },
    ];
    for (const [i, want] of sceneAt.entries()) {
      // The sentence of the second pattern, then its extension (spec 204).
      if (i === 1) await passTo(2);
      expect(within(screen.getByTestId('talk-label')).getByText('質問に答える')).toBeTruthy();
      const name = screen.getByTestId('talk-scene-name');
      expect(name.props.children).toBe(want.name);
      expect(styleOf(name)).toMatchObject({ ...fonts.heavy, color: palette.text, fontSize: 18 });
      expect(name.props.maxFontSizeMultiplier).toBeUndefined();
      expect(styleOf(screen.getByTestId('talk-scene-dot'))).toMatchObject({ width: 12, height: 12, borderRadius: PILL, backgroundColor: want.colour });
      const heading = screen.getByTestId('talk-heading');
      expect(heading.props.children).toBe('英語で答えよう');
      expect(heading.props.maxFontSizeMultiplier).toBeUndefined();
      expect(String(screen.getByTestId('talk-prompt').props.children)).toBe(want.question);
      const column = within(screen.getByTestId('practice-middle')).getByTestId('talk-label').parent as unknown as TreeNode;
      const at = (id: string) => placeIn(column, screen.getByTestId(id));
      expect(at('talk-label')).toBeLessThan(at('talk-scene'));
      expect(at('talk-scene')).toBeLessThan(at('talk-heading'));
      expect(at('talk-heading')).toBeLessThan(at('talk-card'));
      for (const e of english) expect(screen.queryByText(e)).toBeNull();
      await fireEvent.press(screen.getByText('言えた'));
    }
  });
});

describe('the praise at the end of a practice (spec 167)', () => {
  const done = doneTap as jest.Mock;
  // As in spec 149: Saturday 26 December 2026, 20:00 local, and a try of another phrase last week, so no milestone is near.
  const today = new Date(2026, 11, 26, 20, 0);
  const longAgo = [{ id: 'z-14', phraseId: 'z', result: 'ok' as const, at: new Date(2026, 11, 14, 9, 0).toISOString() }];
  const hidden = { includeHiddenElements: true };
  const icon = () => screen.getByTestId('end-celebration-icon', hidden);
  const sparks = () => screen.queryAllByTestId('end-celebration-spark', hidden).length;
  // Spec 169 (#709): the mark is drawn (the leaf of the icon), no longer the 🎉 emoji; no text is left in the praise.
  // Spec 171 (#717): the end shows the leaf character (`LeafBuddy`) in place of the mark; home keeps the mark.
  const drawn = () => within(icon()).getByTestId('praise-buddy', hidden);
  // The praise is the first thing of the end, above the title.
  const praiseFirst = (title: string) => {
    const column = screen.getByText(title).parent as unknown as TreeNode;
    expect(placeIn(column, screen.getByTestId('end-celebration', hidden))).toBe(0);
    expect(placeIn(column, screen.getByText(title))).toBe(1);
  };
  const scaleOf = (node: ReturnType<typeof icon>) => (styleOf(node).transform as { scale: number }[] | undefined)?.find((t) => 'scale' in t)?.scale;
  // Lets the reading of Reduce Motion land.
  const settleMotion = () => act(async () => {});

  beforeEach(() => {
    jest.setSystemTime(today);
  });

  async function finish(props: Partial<ComponentProps<typeof Practice>>) {
    const { onMark, saves } = controlledSaves();
    await render(<Practice phrases={phrases} onMark={onMark} onClose={jest.fn()} {...props} />);
    for (const mark of ['言えた', '言えた'] as const) await markAndSave(saves, mark);
    await screen.findByText('ホームに戻る');
    await settleMotion();
  }

  test('every end with a saved mark is praised: a light mark for a plain end, fireworks when today’s amount is finished, a larger mark and two bursts for a milestone, and nothing with no mark saved; the success tap of spec 149 is unchanged (spec 167)', async () => {
    const cases = [
      { props: { attempts: longAgo }, size: 72, dots: 0, taps: 0 },
      { props: { todayLeft: [], attempts: longAgo }, size: 72, dots: 0, taps: 0 },
      { props: { todayLeft: ['a', 'b'], attempts: longAgo }, size: 104, dots: 12, taps: 1 },
      // The first day: the first completion, a milestone.
      { props: { todayLeft: ['a', 'b'] }, size: 148, dots: 32, taps: 1 },
    ];
    for (const c of cases) {
      done.mockClear();
      await finish(c.props);
      // A drawing of a fixed size: it does not follow the text size (jest's window has a font scale of 2, past the cap of
      // 1.4 the 🎉 had).
      expect(styleOf(icon())).toMatchObject({ width: c.size, height: c.size });
      expect(styleOf(drawn())).toMatchObject({ width: c.size, height: c.size });
      expect(sparks()).toBe(c.dots);
      expect(done).toHaveBeenCalledTimes(c.taps);
      // Above the title, so the words of the end stay where they were.
      praiseFirst('2フレーズ、口に出した！');
      expect(textOrder()[0]).toBe('2フレーズ、口に出した！');
      expectEveryTextThemed();
      await screen.unmount();
    }
    // No mark saved: 記録できませんでした and no praise.
    const { onMark, saves } = controlledSaves();
    await render(<Practice phrases={[phrases[0]]} todayLeft={['a']} onMark={onMark} onClose={jest.fn()} />);
    await reveal();
    await fireEvent.press(screen.getByText('言えた'));
    await settle(() => saves[0].reject(new Error('disk full')));
    await fireEvent.press(screen.getByText('次へ'));
    await screen.findByText('ホームに戻る');
    await settleMotion();
    expect(screen.getByText('記録できませんでした')).toBeTruthy();
    expect(screen.queryByTestId('end-celebration', hidden)).toBeNull();
    expect(screen.queryByTestId('praise-buddy', hidden)).toBeNull();
  });

  test('the praise is over within two seconds and never holds a button: it takes no touch and is not read, ホームに戻る and もう少し練習する work while it plays, then the pieces go, the mark stays still and no timer is left (spec 167)', async () => {
    const { celebrationMs } = jest.requireActual('./celebrationSizes') as typeof import('./celebrationSizes');
    const onMore = jest.fn();
    const onClose = jest.fn();
    await finish({ todayLeft: ['a', 'b'], onMore, onClose });
    const stage = screen.getByTestId('end-celebration', hidden);
    expect(stage.props.pointerEvents).toBe('none');
    expect(stage.props.accessibilityElementsHidden).toBe(true);
    expect(stage.props.importantForAccessibility).toBe('no-hide-descendants');
    expect(icon().props.accessible).toBe(false);
    expect(screen.queryByTestId('praise-buddy')).toBeNull();
    // While it plays (a milestone: the first completion).
    await advance(100);
    expect(sparks()).toBe(32);
    expect(scaleOf(icon())).toBeLessThan(1);
    await fireEvent.press(screen.getByText('もう少し練習する'));
    expect(onMore).toHaveBeenCalledTimes(1);
    await fireEvent.press(screen.getByText('ホームに戻る'));
    expect(onClose).toHaveBeenCalledTimes(1);
    // The longest is 1.75 seconds; at 2 seconds every one is over.
    for (const size of ['light', 'today', 'milestone'] as const) expect(celebrationMs(size)).toBeLessThanOrEqual(2000);
    expect(celebrationMs('milestone')).toBe(1750);
    await advance(celebrationMs('milestone') - 100);
    expect(sparks()).toBe(0);
    expect(scaleOf(icon())).toBe(1);
    expect(drawn()).toBeTruthy();
    await screen.unmount();
    expectNoTimerLeft();
  });

  test('with Reduce Motion on, the mark is still from the start and no piece flies; turned on while it plays, the pieces go at once (spec 167)', async () => {
    const reduce = jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(true);
    await finish({ todayLeft: ['a', 'b'], attempts: longAgo });
    expect(reduce).toHaveBeenCalled();
    expect(sparks()).toBe(0);
    expect(scaleOf(icon())).toBe(1);
    expect(styleOf(icon()).width).toBe(104);
    await screen.unmount();
    expectNoTimerLeft();

    reduce.mockResolvedValue(false);
    const listeners: ((on: boolean) => void)[] = [];
    const listen = jest.spyOn(AccessibilityInfo, 'addEventListener').mockImplementation(((name: string, f: (on: boolean) => void) => {
      if (name === 'reduceMotionChanged') listeners.push(f);
      return { remove: jest.fn() };
    }) as unknown as typeof AccessibilityInfo.addEventListener);
    await finish({ todayLeft: ['a', 'b'], attempts: longAgo });
    await advance(100);
    expect(sparks()).toBe(12);
    expect(listeners.length).toBeGreaterThan(0);
    await act(async () => listeners.forEach((f) => f(true)));
    expect(sparks()).toBe(0);
    expect(scaleOf(icon())).toBe(1);
    listen.mockRestore();
  });
});

// ---- Spec 206: the model of 続きを言う (#806) ----

describe('the model of a step of 続きを言う (spec 206)', () => {
  test('例を見る on a step of 続きを言う shows the extension of the pattern first, in heavy type, then its two sentences; a step of 質問に答える has no model (spec 206)', async () => {
    await render(<Practice patterns={[twoPatterns[0]]} noCard talkSteps onMark={jest.fn()} onClose={jest.fn()} />);
    // The two sentences, then the extension of the pattern (spec 204).
    await passTo(3);
    expect(within(screen.getByTestId('talk-label')).getByText('続きを言う')).toBeTruthy();
    expect(screen.queryByTestId('talk-model')).toBeNull();
    await fireEvent.press(screen.getByText('例を見る'));
    const panel = screen.getByTestId('talk-examples');
    const model = within(panel).getByTestId('talk-model');
    expect(model.props.children).toBe(CHUNK_EXTENSIONS['once-we-know'].target);
    expect(placeIn(panel as unknown as TreeNode, model)).toBeLessThan(placeIn(panel as unknown as TreeNode, within(panel).getAllByTestId('talk-example')[0]));
    expect(styleOf(model)).toMatchObject({ ...fonts.phraseHeavy, fontSize: 18, color: palette.text });
    expect(within(panel).getAllByTestId('talk-example').map((e) => e.props.children)).toEqual(CHUNK_SET.chunks.find((c) => c.id === 'once-we-know')!.phrases.map((p) => p.target));
    await fireEvent.press(screen.getByText('言えた'));
    expect(within(screen.getByTestId('talk-label')).getByText('質問に答える')).toBeTruthy();
    await fireEvent.press(screen.getByText('例を見る'));
    expect(screen.queryByTestId('talk-model')).toBeNull();
  });
});

// ---- Spec 208: the answer right under the Japanese (#832) ----

describe('the answer right under the Japanese (spec 208)', () => {
  // What the pair holds, in order, as cardOrder does for the card.
  const pairOrder = () =>
    (findNode('answer-pair').children as Node[]).map((c) => (c.props.testID !== undefined ? String(c.props.testID) : c.type === 'Text' ? 'words' : '?'));
  // The answer: the text of the words, which has no testID of its own.
  const answerNode = () => (findNode('answer-pair').children as Node[])[1];
  // The place of the Japanese in the tree: the index of each node on the way from the root to it.
  const pathOf = (testID: string) => {
    const walk = (n: Node | string | null | undefined, path: number[]): number[] | null => {
      if (!n || typeof n === 'string') return null;
      if (n.props.testID === testID) return path;
      for (const [i, c] of (n.children ?? []).entries()) {
        const found = walk(c, [...path, i]);
        if (found) return found;
      }
      return null;
    };
    const roots = [screen.toJSON()].flat() as Node[];
    for (const [i, r] of roots.entries()) {
      const found = walk(r, [i]);
      if (found) return found;
    }
    throw new Error(`no ${testID}`);
  };
  const LAYOUT_KEYS = ['height', 'maxHeight', 'minHeight', 'flex', 'flexGrow', 'flexBasis', 'justifyContent', 'overflow', 'position', 'marginTop', 'marginBottom', 'paddingTop', 'paddingBottom'];

  test('the answer is in the same container as the Japanese, directly after it, spacing.sm apart; the time bar and the note come under them (spec 208)', async () => {
    await render(<Practice phrases={phrases} attempts={sayings('a', 4)} onMark={jest.fn()} onClose={jest.fn()} />);
    expect(pairOrder()).toEqual(['native-sentence', 'words']);
    // Nothing but the gap: no space-between, no flex spacer, no height, no margin between the two.
    expect(styleOf(screen.getByTestId('answer-pair'))).toEqual({ gap: spacing.sm });
    expect(Object.values(spacing)).toContain(styleOf(screen.getByTestId('answer-pair')).gap);
    for (const key of LAYOUT_KEYS) {
      expect([key, styleOf(screen.getByTestId('native-sentence'))[key]]).toEqual([key, undefined]);
      expect([key, styleOf(answerNode() as never)[key]]).toEqual([key, undefined]);
    }
    expect(cardOrder()).toEqual(['answer-pair', 'time-left', 'delay-note']);
    // The card around them keeps its look (spec 029).
    expect(styleOf(screen.getByTestId('answer-card'))).toEqual({ backgroundColor: palette.card, borderRadius: RADIUS, paddingVertical: 24, paddingHorizontal: 24, gap: 16 });
  });

  test('from the wait to the whole answer, through the two blocks and 答えを見る, the Japanese keeps its place and the answer its words; the bar and the note keep their place, unseen (spec 208)', async () => {
    await render(<Practice phrases={[friday, other]} attempts={sayings('n', 4)} onMark={jest.fn()} onClose={jest.fn()} />);
    const at = pathOf('native-sentence');
    // The styles of the card and the pair while it waits: nothing of them may depend on the wait (spec 209).
    const looks = () => ['answer-card', 'answer-pair'].map((testID) => styleOf(screen.getByTestId(testID)));
    const waitingLooks = looks();
    const expectSame = () => {
      expect(looks()).toEqual(waitingLooks);
      expect(pathOf('native-sentence')).toEqual(at);
      expect(pairOrder()).toEqual(['native-sentence', 'words']);
      expect(wordElements()).toHaveLength(7);
      expect(cardOrder()).toEqual(['answer-pair', 'time-left', 'delay-note']);
    };
    expectSame();
    expect(kinds()).toEqual(hidden(7));
    // The delay of 3 seconds (said four times, spec 077), then the core and the chunk 500 ms later (spec 200).
    await advance(3000);
    expect(kinds()).toEqual(mark('fresh', 'fresh', 'fresh', 'hidden', 'hidden', 'hidden', 'hidden'));
    expectSame();
    expect(styleOf(screen.getByTestId('time-left')).opacity).toBe(0);
    expect(styleOf(screen.getByTestId('delay-note')).opacity).toBe(0);
    await advance(500);
    expect(kinds()).toEqual(mark('shown', 'shown', 'shown', 'fresh', 'fresh', 'fresh', 'fresh'));
    expectSame();
    await advance(240);
    expect(kinds()).toEqual(hidden(7).map(() => 'shown'));
    expectSame();
    // The next sentence, answered at once with 答えを見る.
    await fireEvent.press(screen.getByText('言えた'));
    await act(async () => {});
    expect(pathOf('native-sentence')).toEqual(at);
    expect(wordElements()).toHaveLength(2);
    expect(kinds()).toEqual(hidden(2));
    await fireEvent.press(screen.getByText('答えを見る'));
    expect(pathOf('native-sentence')).toEqual(at);
    expect(pairOrder()).toEqual(['native-sentence', 'words']);
    expect(kinds()).toEqual(['shown', 'shown']);
    expect(looks()).toEqual(waitingLooks);
  });

  test('the extension of a pattern has the same pair: its Japanese with its answer right under it (spec 208; spec 204)', async () => {
    await render(<Practice patterns={[twoPatterns[0]]} noCard talkSteps onMark={jest.fn()} onClose={jest.fn()} />);
    const at = pathOf('native-sentence');
    await passTo(2);
    expect(nativeNow()).toBe(CHUNK_EXTENSIONS['once-we-know'].native);
    expect(pathOf('native-sentence')).toEqual(at);
    expect(pairOrder()).toEqual(['native-sentence', 'words']);
    expect(styleOf(screen.getByTestId('answer-pair'))).toEqual({ gap: spacing.sm });
    expect(cardOrder()).toEqual(['answer-pair', 'time-left']);
  });

  test('nothing fixes a height that could cut the Japanese or the answer at a large text size: they wrap, grow with the text size and the middle scrolls (spec 208)', async () => {
    await render(<Practice phrases={[friday]} onMark={jest.fn()} onClose={jest.fn()} />);
    for (const testID of ['answer-card', 'answer-pair']) {
      const s = styleOf(findNode(testID) as never);
      for (const key of ['height', 'maxHeight', 'minHeight', 'flex', 'aspectRatio', 'overflow']) expect([testID, key, s[key]]).toEqual([testID, key, undefined]);
    }
    for (const node of [findNode('native-sentence'), answerNode()]) {
      const s = styleOf(node as never);
      for (const key of ['height', 'maxHeight', 'lineHeight']) expect([key, s[key]]).toEqual([key, undefined]);
      expect(node.props.numberOfLines).toBeUndefined();
      expect(node.props.adjustsFontSizeToFit).toBeUndefined();
      expect(node.props.allowFontScaling).not.toBe(false);
      expect(node.props.maxFontSizeMultiplier).toBeUndefined();
    }
    // The card is in the middle of practice, which scrolls (PracticeMiddle).
    expect(screen.getByTestId('practice-middle').type).toBe('RCTScrollView');
    expect(within(screen.getByTestId('practice-middle')).getByTestId('answer-card')).toBeTruthy();
  });
});
