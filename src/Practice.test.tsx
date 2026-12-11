import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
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

const reveal = () => fireEvent.press(screen.getByText('答えを見る'));

// Reveals the answer, presses a mark and lets the save succeed.
async function markAndSave(saves: ReturnType<typeof deferred>[], mark: '言えた' | '言えなかった') {
  await reveal();
  await fireEvent.press(screen.getByText(mark));
  await settle(() => saves[saves.length - 1].resolve());
}

test('the answer appears after 5 seconds', async () => {
  await render(<Practice phrases={phrases} onMark={jest.fn()} onClose={jest.fn()} />);
  expect(screen.getByText('おはよう')).toBeTruthy();
  expect(screen.queryByText('Good morning')).toBeNull();
  await advance(4900);
  expect(screen.queryByText('Good morning')).toBeNull();
  await advance(100);
  expect(screen.getByText('Good morning')).toBeTruthy();
});

test('the answer can be revealed early', async () => {
  await render(<Practice phrases={phrases} onMark={jest.fn()} onClose={jest.fn()} />);
  await reveal();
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

test('one press saves and shows the next phrase', async () => {
  const { onMark, saves } = controlledSaves();
  await render(<Practice phrases={phrases} onMark={onMark} onClose={jest.fn()} />);
  await advance(5000);
  await fireEvent.press(screen.getByText('言えた'));
  expect(onMark).toHaveBeenCalledTimes(1);
  expect(onMark).toHaveBeenCalledWith('a', 'ok');
  await settle(() => saves[0].resolve());
  expect(screen.getByText('ありがとう')).toBeTruthy();
  expect(screen.queryByText('Thank you')).toBeNull();
  // time already passed for the first phrase must not count for the next one
  await advance(4900);
  expect(screen.queryByText('Thank you')).toBeNull();
  await advance(100);
  expect(screen.getByText('Thank you')).toBeTruthy();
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
  expect(onMark).toHaveBeenNthCalledWith(2, 'a', 'ng');
  await settle(() => saves[1].resolve());
  expect(screen.getByText('ありがとう')).toBeTruthy();
  expect(screen.queryByText('記録できませんでした')).toBeNull();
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
  expect(screen.queryByText('Good morning')).toBeNull();
  // 言えた: the phrase leaves the queue
  await reveal();
  await fireEvent.press(screen.getByText('言えた'));
  await settle(() => saves[2].reject(new Error('disk full')));
  await fireEvent.press(screen.getByText('次へ'));
  expect(onMark).toHaveBeenCalledTimes(3);
  // Only ありがとう was saved as said; おはよう's save failed, so it is not listed.
  expect(screen.getByText('今日、色づいた葉')).toBeTruthy();
  expect(screen.getByText('Thank you')).toBeTruthy();
  expect(screen.queryByText('Good morning')).toBeNull();
});

test('a phrase that was said does not come back', async () => {
  const { onMark, saves } = controlledSaves();
  await render(<Practice phrases={phrases} onMark={onMark} onClose={jest.fn()} />);
  await markAndSave(saves, '言えた');
  expect(screen.getByText('ありがとう')).toBeTruthy();
  await markAndSave(saves, '言えた');
  expect(screen.getByText('今日、色づいた葉')).toBeTruthy();
  expect(screen.getAllByTestId('leaf-turning')).toHaveLength(2);
  // The phrase is not asked again; it is listed once, as a result.
  expect(screen.getAllByText('Good morning')).toHaveLength(1);
  expect(onMark).toHaveBeenCalledTimes(2);
});

test('a phrase that could not be said comes back at the end', async () => {
  const { onMark, saves } = controlledSaves();
  await render(<Practice phrases={phrases} onMark={onMark} onClose={jest.fn()} />);
  // the first showing is revealed by the timer, so 5 seconds have passed since practice started
  await advance(5000);
  await fireEvent.press(screen.getByText('言えなかった'));
  await settle(() => saves[0].resolve());
  expect(screen.getByText('ありがとう')).toBeTruthy();
  await advance(3000);
  await markAndSave(saves, '言えた');
  // back after the phrase that was ahead of it, hidden, with a fresh 5 seconds
  expect(screen.getByText('おはよう')).toBeTruthy();
  expect(screen.queryByText('Good morning')).toBeNull();
  await advance(4900);
  expect(screen.queryByText('Good morning')).toBeNull();
  await advance(100);
  expect(screen.getByText('Good morning')).toBeTruthy();
  await fireEvent.press(screen.getByText('言えなかった'));
  expect(onMark).toHaveBeenCalledTimes(3);
  expect(onMark).toHaveBeenNthCalledWith(1, 'a', 'ng');
  expect(onMark).toHaveBeenNthCalledWith(3, 'a', 'ng');
});

test('a phrase is asked at most 3 times', async () => {
  const { onMark, saves } = controlledSaves();
  await render(<Practice phrases={[phrases[0]]} onMark={onMark} onClose={jest.fn()} />);
  await markAndSave(saves, '言えなかった');
  expect(screen.getByText('おはよう')).toBeTruthy();
  await markAndSave(saves, '言えなかった');
  expect(screen.getByText('おはよう')).toBeTruthy();
  await markAndSave(saves, '言えなかった');
  expect(screen.getByText('今日も口に出した。')).toBeTruthy();
  expect(onMark).toHaveBeenCalledTimes(3);
});

test('practice ends when the queue is empty', async () => {
  const onClose = jest.fn();
  const { onMark, saves } = controlledSaves();
  await render(<Practice phrases={[phrases[0]]} onMark={onMark} onClose={onClose} />);
  await markAndSave(saves, '言えなかった');
  expect(screen.queryByText('今日も口に出した。')).toBeNull();
  expect(screen.getByText('おはよう')).toBeTruthy();
  await markAndSave(saves, '言えた');
  expect(screen.getByText('今日、色づいた葉')).toBeTruthy();
  await fireEvent.press(screen.getByText('一覧に戻る'));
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

test('the time-left bar is shown only while the answer is hidden', async () => {
  await render(<Practice phrases={phrases} onMark={jest.fn()} onClose={jest.fn()} />);
  const bar = screen.getByTestId('time-left');
  expect(bar.props.accessibilityRole).toBe('progressbar');
  await advance(5000);
  expect(screen.getByText('Good morning')).toBeTruthy();
  expect(screen.queryByTestId('time-left')).toBeNull();
});

test('the time-left bar goes away when the answer is shown early', async () => {
  await render(<Practice phrases={phrases} onMark={jest.fn()} onClose={jest.fn()} />);
  expect(screen.getByTestId('time-left')).toBeTruthy();
  await reveal();
  expect(screen.queryByTestId('time-left')).toBeNull();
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
  expect(height(style(screen.getByRole('button', { name: '答えを見る' })))).toBeGreaterThanOrEqual(56);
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

test('the mark buttons and the sentences use the agreed colors', async () => {
  await render(<Practice phrases={phrases} onMark={jest.fn()} onClose={jest.fn()} />);
  const flat = (el: unknown) => StyleSheet.flatten((el as { props: { style: never } }).props.style) as Record<string, unknown>;
  // answer hidden: the native sentence is bold
  expect(flat(screen.getByText('おはよう')).fontWeight).toBe('600');

  await reveal();
  const ok = screen.getByRole('button', { name: '言えた' });
  const ng = screen.getByRole('button', { name: '言えなかった' });
  expect(flat(ok).backgroundColor).toBe('#1F6F4A');
  expect(flat(screen.getByText('言えた')).color).toBe('#FFFFFF');
  expect(flat(ng).backgroundColor).toBe('#FFFFFF');
  expect(flat(ng).borderColor).toBe('#1F6F4A');
  expect(flat(screen.getByText('言えなかった')).color).toBe('#1F6F4A');

  const native = flat(screen.getByText('おはよう'));
  expect(native.fontWeight).toBe('600');
  expect(native.color).toBe('#5F5F5F');
  expect(flat(screen.getByText('Good morning')).fontWeight).toBe('600');
});

test('the other practice buttons and the bar use the agreed colors', async () => {
  const flat = (el: unknown) => StyleSheet.flatten((el as { props: { style: never } }).props.style) as Record<string, unknown>;
  const { onMark, saves } = controlledSaves();
  await render(<Practice phrases={[phrases[0]]} onMark={onMark} onClose={jest.fn()} />);
  expect(flat(screen.getByTestId('time-left-fill')).backgroundColor).toBe('#1F6F4A');
  const show = flat(screen.getByRole('button', { name: '答えを見る' }));
  expect(show.backgroundColor).toBe('#FFFFFF');
  expect(show.borderColor).toBe('#1F6F4A');
  expect(flat(screen.getByText('答えを見る')).color).toBe('#1F6F4A');
  await reveal();
  const ng = flat(screen.getByRole('button', { name: '言えなかった' }));
  expect(show.borderWidth).toBe(ng.borderWidth);
  expect(show.borderWidth).toBeGreaterThan(0);
  await fireEvent.press(screen.getByText('言えた'));
  await settle(() => saves[0].resolve());
  const back = flat(screen.getByRole('button', { name: '一覧に戻る' }));
  expect(back.backgroundColor).toBe('#1F6F4A');
  expect(flat(screen.getByText('一覧に戻る')).color).toBe('#FFFFFF');
});

test('the end of practice lists only the phrases whose state rose', async () => {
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
  expect(screen.getByText('今日、色づいた葉')).toBeTruthy();
  expect(screen.getAllByTestId('leaf-turned')).toHaveLength(1);
  expect(screen.getByText('Good morning')).toBeTruthy();
  expect(screen.queryByText('Thank you')).toBeNull();
});

test('the buttons after a failed save use the agreed colors', async () => {
  const { onMark, saves } = controlledSaves();
  const flat = (el: unknown) => StyleSheet.flatten((el as { props: { style: never } }).props.style) as Record<string, unknown>;
  await render(<Practice phrases={phrases} onMark={onMark} onClose={jest.fn()} />);
  await reveal();
  const ngBorderWidth = flat(screen.getByRole('button', { name: '言えなかった' })).borderWidth;
  await fireEvent.press(screen.getByText('言えた'));
  await settle(() => saves[0].reject(new Error('disk full')));

  const retry = flat(screen.getByRole('button', { name: 'もう一度' }));
  expect(retry.backgroundColor).toBe('#1F6F4A');
  expect(flat(screen.getByText('もう一度')).color).toBe('#FFFFFF');

  const next = flat(screen.getByRole('button', { name: '次へ' }));
  expect(next.backgroundColor).toBe('#FFFFFF');
  expect(next.borderColor).toBe('#1F6F4A');
  expect(ngBorderWidth).toBe(2);
  expect(next.borderWidth).toBe(ngBorderWidth);
  expect(flat(screen.getByText('次へ')).color).toBe('#1F6F4A');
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
