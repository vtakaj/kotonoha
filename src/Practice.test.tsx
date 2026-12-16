import { act, fireEvent, render, screen, within } from '@testing-library/react-native';
import { Animated, ScrollView, StyleSheet } from 'react-native';
import { expectButton, expectEveryTextThemed, expectText, styleOf } from './lookHelpers.testutil';
import { leafState } from './leafState';
import Practice from './Practice';
import { speak, stopSpeaking } from './speech';
import { fonts, palette } from './theme';
import type { AttemptResult, Phrase } from './storage/types';
import { OUTLINE_BUTTON_HEIGHT } from './ui';

jest.mock('./speech');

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
// them and passes none of the timers of the view (the first is due at 2000 ms).
const expectNoTimerLeft = () => {
  jest.advanceTimersByTime(1);
  expect(jest.getTimerCount()).toBe(0);
};

// Lets the answer flow in (spec 029): 2000 ms and then 240 ms a word; 6000 ms covers every phrase of these tests
// from the moment it is shown (the longest has 16 words, 5840 ms).
const reveal = () => advance(6000);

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

// Reveals the answer, presses a mark and lets the save succeed.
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

test('the answer appears after 2 seconds', async () => {
  await render(<Practice phrases={phrases} onMark={jest.fn()} onClose={jest.fn()} />);
  expect(screen.getByText('おはよう')).toBeTruthy();
  expect(looks()).toEqual(['hidden', 'hidden']);
  await advance(1900);
  expect(looks()).toEqual(['hidden', 'hidden']);
  await advance(100);
  expect(looks()).toEqual(['fresh', 'hidden']);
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
  const enabled = () => screen.getByRole('button', { name: '言えた' }).props.accessibilityState?.disabled !== true;
  expect(screen.getByText('言えなかった')).toBeTruthy();
  expect(enabled()).toBe(false);
  // Good morning has two words: 2000 + 240 * 2
  await advance(2479);
  expect(enabled()).toBe(false);
  await advance(1);
  expect(enabled()).toBe(true);
});

test('one press saves and shows the next phrase', async () => {
  const { onMark, saves } = controlledSaves();
  await render(<Practice phrases={phrases} onMark={onMark} onClose={jest.fn()} />);
  await advance(2480);
  await fireEvent.press(screen.getByText('言えた'));
  expect(onMark).toHaveBeenCalledTimes(1);
  expect(onMark).toHaveBeenCalledWith('a', 'ok');
  await settle(() => saves[0].resolve());
  expect(screen.getByText('ありがとう')).toBeTruthy();
  expect(looks()).toEqual(['hidden', 'hidden']);
  // time already passed for the first phrase must not count for the next one
  await advance(1900);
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
  expect(looks()).toEqual(['hidden', 'hidden']);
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
  // the first showing is answered by the timers: 2000 + 240 * 2 ms have passed since practice started
  await advance(2480);
  await fireEvent.press(screen.getByText('言えなかった'));
  await settle(() => saves[0].resolve());
  expect(screen.getByText('ありがとう')).toBeTruthy();
  await advance(1000);
  await markAndSave(saves, '言えた');
  // back after the phrase that was ahead of it, hidden, with a fresh 2 seconds
  expect(screen.getByText('おはよう')).toBeTruthy();
  expect(looks()).toEqual(['hidden', 'hidden']);
  await advance(1900);
  expect(looks()).toEqual(['hidden', 'hidden']);
  await advance(100);
  expect(looks()).toEqual(['fresh', 'hidden']);
  await advance(480);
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

test('the time-left bar is seen only while the answer is hidden', async () => {
  await render(<Practice phrases={phrases} onMark={jest.fn()} onClose={jest.fn()} />);
  const bar = screen.getByTestId('time-left');
  expect(bar.props.accessibilityRole).toBe('progressbar');
  expect(styleOf(bar).opacity).toBe(1);
  await advance(2000);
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
  expectButton('もう一度流す', 'outline');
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
  expectButton('一覧に戻る', 'primary');
});

test('the look before the answer', async () => {
  await render(<Practice phrases={phrases} onMark={jest.fn()} onClose={jest.fn()} />);
  const pill = screen.getByTestId('remaining-pill');
  expect(styleOf(pill).backgroundColor).toBe(palette.card);
  expect(within(pill).getByText('残り 2')).toBeTruthy();
  const leaf = screen.getByTestId('leaf-pale');
  expect(leaf.props.width).toBeGreaterThanOrEqual(120);
  // Inside the card the track is raised, so that it can be seen against the card (spec 029).
  expect(styleOf(screen.getByTestId('time-left')).backgroundColor).toBe(palette.raised);
  expect(Number(styleOf(screen.getByTestId('time-left')).height)).toBeGreaterThanOrEqual(16);
  expect(styleOf(screen.getByTestId('time-left-fill')).backgroundColor).toBe(palette.text);
  expect(within(screen.getByTestId('answer-card')).getByTestId('time-left')).toBeTruthy();
});

test('the leaf follows the saved results', async () => {
  const day = (d: number) => new Date(2026, 5, d, 12).toISOString();
  const attempts = [{ id: '1', phraseId: 'a', result: 'ok' as const, at: day(1) }];
  jest.setSystemTime(new Date(2026, 5, 2, 12));
  const { onMark, saves } = controlledSaves();
  await render(<Practice phrases={phrases} attempts={attempts} onMark={onMark} onClose={jest.fn()} />);
  // A phrase that was 色づき始め before practice shows that leaf.
  expect(screen.getByTestId('leaf-turning').props.width).toBeGreaterThanOrEqual(120);
  expect(screen.queryByTestId('leaf-pale')).toBeNull();
  // Marked 言えなかった, it comes back with a pale leaf.
  await markAndSave(saves, '言えなかった');
  expect(screen.getByText('ありがとう')).toBeTruthy();
  expect(screen.getByTestId('leaf-pale')).toBeTruthy();
  await markAndSave(saves, '言えた');
  expect(screen.getByText('おはよう')).toBeTruthy();
  expect(screen.getByTestId('leaf-pale')).toBeTruthy();
  expect(screen.queryByTestId('leaf-turning')).toBeNull();
});

test('the leaf of a phrase said earlier in this practice', async () => {
  // 'a' was said yesterday and 'b' not at all; saying 'a' today makes it 色づいた, and a phrase never shows a lower leaf.
  const attempts = [{ id: '1', phraseId: 'a', result: 'ok' as const, at: new Date(2026, 5, 1, 12).toISOString() }];
  jest.setSystemTime(new Date(2026, 5, 2, 12));
  const { onMark, saves } = controlledSaves();
  await render(<Practice phrases={[phrases[0], phrases[0]]} attempts={attempts} onMark={onMark} onClose={jest.fn()} />);
  expect(screen.getByTestId('leaf-turning')).toBeTruthy();
  await markAndSave(saves, '言えた');
  // The same phrase comes next in the queue, with the result saved just now counted.
  expect(screen.getByText('おはよう')).toBeTruthy();
  expect(screen.getByTestId('leaf-turned')).toBeTruthy();
});

test('the leaf of a phrase said in this practice', async () => {
  const { onMark, saves } = controlledSaves();
  await render(<Practice phrases={[phrases[0]]} onMark={onMark} onClose={jest.fn()} />);
  expect(screen.getByTestId('leaf-pale')).toBeTruthy();
  await markAndSave(saves, '言えなかった');
  // The phrase comes back; a miss leaves it pale.
  expect(screen.getByText('おはよう')).toBeTruthy();
  expect(screen.getByTestId('leaf-pale')).toBeTruthy();
});

test('the look after the answer', async () => {
  await render(<Practice phrases={phrases} onMark={jest.fn()} onClose={jest.fn()} />);
  await reveal();
  const card = screen.getByTestId('answer-card');
  expect(styleOf(card).backgroundColor).toBe(palette.sticker1);
  expect(within(card).getByText('Good morning')).toBeTruthy();
  expect(screen.getByTestId('leaf-pale')).toBeTruthy();
  expect(styleOf(screen.getByTestId('time-left')).opacity).toBe(0);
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

test('the look of the end screen', async () => {
  const { onMark, saves } = controlledSaves();
  await render(<Practice phrases={phrases} onMark={onMark} onClose={jest.fn()} />);
  await markAndSave(saves, '言えた');
  await markAndSave(saves, '言えた');
  expect(screen.getAllByTestId('leaf-turning')).toHaveLength(2);
  for (const leaf of screen.getAllByTestId('leaf-turning')) expect(leaf.props.width).toBeGreaterThanOrEqual(80);
  // The target sentence is above the native sentence.
  const order = textOrder();
  expect(order.indexOf('Good morning')).toBeGreaterThanOrEqual(0);
  expect(order.indexOf('Good morning')).toBeLessThan(order.indexOf('おはよう'));
  expect(order.indexOf('Thank you')).toBeLessThan(order.indexOf('ありがとう'));
});

test('ten leaves on the end screen', async () => {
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
  const leaves = screen.getAllByTestId('leaf-turning');
  expect(leaves).toHaveLength(10);
  type Node = { type: unknown; parent: Node | null };
  const insideScroll = (node: Node) => {
    for (let n = node.parent; n; n = n.parent) if (n.type === ScrollView || n.type === 'RCTScrollView') return true;
    return false;
  };
  for (const leaf of leaves) expect(insideScroll(leaf as never)).toBe(true);
  for (let i = 0; i < 10; i++) expect(insideScroll(screen.getByText(`English ${i}`) as never)).toBe(true);
  expect(insideScroll(screen.getByRole('button', { name: '一覧に戻る' }) as never)).toBe(false);
});

test('every text has a palette colour and the typeface', async () => {
  const { onMark, saves } = controlledSaves();
  await render(<Practice phrases={phrases} onMark={onMark} onClose={jest.fn()} />);
  // Before the answer.
  expectEveryTextThemed();
  expectText('残り 2', 'text', 'body');
  expectText('おはよう', 'text', 'heavy');
  expectText('やめる', 'textSoft', 'body');
  expectText('もう一度流す', 'textSoft', 'body');
  // After the answer.
  await reveal();
  expectEveryTextThemed();
  expectText('おはよう', 'text', 'heavy');
  expectText('Good morning', 'text', 'heavy');
  expectText('言えなかった', 'text', 'heavy');
  expectText('言えた', 'text', 'heavy');
  // After a failed save.
  await fireEvent.press(screen.getByText('言えた'));
  await settle(() => saves[0].reject(new Error('disk full')));
  expectEveryTextThemed();
  expectText('記録できませんでした', 'textSoft', 'body');
  expectText('もう一度', 'text', 'heavy');
  expectText('次へ', 'text', 'heavy');
  // The end screen with a leaf that rose.
  await fireEvent.press(screen.getByText('もう一度'));
  await settle(() => saves[1].resolve());
  await markAndSave(saves, '言えた');
  expect(screen.getByText('今日、色づいた葉')).toBeTruthy();
  expectEveryTextThemed();
  expectText('今日、色づいた葉', 'text', 'heavy');
  expectText('Good morning', 'text', 'body');
  expectText('おはよう', 'textSoft', 'body');
  expectText('一覧に戻る', 'text', 'heavy');
});

test('every text on the end screen with no leaf', async () => {
  const { onMark, saves } = controlledSaves();
  await render(<Practice phrases={[phrases[0]]} onMark={onMark} onClose={jest.fn()} />);
  for (let i = 0; i < 3; i++) await markAndSave(saves, '言えなかった');
  expect(screen.getByText('今日も口に出した。')).toBeTruthy();
  expectEveryTextThemed();
  expectText('今日も口に出した。', 'text', 'heavy');
  expectText('一覧に戻る', 'text', 'heavy');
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

type Kind = 'shown' | 'fresh' | 'hidden';
const wordElements = () => screen.queryAllByTestId(/^answer-word-/);
const kinds = () => wordElements().map((w) => (w.props.testID as string).replace('answer-word-', '') as Kind);
const wordTexts = () => wordElements().map((w) => w.props.children as string);
const mark = (...k: Kind[]) => k;
// The marks are always on the screen (spec 029); they are usable when neither is disabled.
const marksShown = () =>
  ['言えた', '言えなかった'].every((name) => screen.getByRole('button', { name }).props.accessibilityState?.disabled !== true);

test('nothing of the answer while waiting', async () => {
  await render(<Practice phrases={[nice]} onMark={jest.fn()} onClose={jest.fn()} />);
  for (const ms of [0, 1999]) {
    await advance(ms);
    expect(kinds()).toEqual(mark('hidden', 'hidden', 'hidden', 'hidden'));
    expect(screen.getByTestId('time-left')).toBeTruthy();
    expect(screen.queryByText('答えを見る')).toBeNull();
  }
});

test('the first word appears as a hint', async () => {
  await render(<Practice phrases={[nice]} onMark={jest.fn()} onClose={jest.fn()} />);
  await advance(2000);
  const card = screen.getByTestId('answer-card');
  expect(within(card).getAllByTestId(/^answer-word-/)).toHaveLength(4);
  expect(kinds()).toEqual(mark('fresh', 'hidden', 'hidden', 'hidden'));
  expect(wordTexts()).toEqual(['Nice', 'to', 'meet', 'you']);
});

test('the answer flows in after 2 seconds', async () => {
  await render(<Practice phrases={[nice]} onMark={jest.fn()} onClose={jest.fn()} />);
  const steps: [number, Kind[]][] = [
    [2000, mark('fresh', 'hidden', 'hidden', 'hidden')],
    [2240, mark('shown', 'fresh', 'hidden', 'hidden')],
    [2480, mark('shown', 'shown', 'fresh', 'hidden')],
    [2720, mark('shown', 'shown', 'shown', 'fresh')],
    [2960, mark('shown', 'shown', 'shown', 'shown')],
  ];
  let before: Kind[] | null = mark('hidden', 'hidden', 'hidden', 'hidden');
  let now = 0;
  for (const [at, expected] of steps) {
    await advance(at - 1 - now);
    now = at - 1;
    expect(kinds()).toEqual(before);
    await advance(1);
    now = at;
    expect(kinds()).toEqual(expected);
    before = expected;
  }
});

test('the looks of the three kinds of word', async () => {
  await render(<Practice phrases={[nice]} onMark={jest.fn()} onClose={jest.fn()} />);
  await advance(2240);
  const colour = { shown: palette.text, fresh: palette.textSoft, hidden: palette.sticker1 };
  const words = wordElements();
  expect(kinds()).toEqual(mark('shown', 'fresh', 'hidden', 'hidden'));
  words.forEach((w, i) => {
    const s = styleOf(w);
    expect(s.color).toBe(colour[kinds()[i]]);
    expect(s.fontFamily).toBe(fonts.heavy);
    expect(s.fontWeight).toBeUndefined();
  });
  const sentence = screen.getByText('Nice to meet you');
  expect(styleOf(sentence).color).toBe(palette.text);
  expect(styleOf(sentence).fontFamily).toBe(fonts.heavy);
  expect(styleOf(sentence).fontWeight).toBeUndefined();
  expect(styleOf(screen.getByTestId('answer-card')).backgroundColor).toBe(palette.sticker1);
  expectEveryTextThemed();
});

test('the sentence is one text', async () => {
  await render(<Practice phrases={[nice]} onMark={jest.fn()} onClose={jest.fn()} />);
  for (const ms of [2000, 480, 480]) {
    await advance(ms);
    const sentence = screen.getByText('Nice to meet you');
    expect(wordElements()).toHaveLength(4);
    for (const w of wordElements()) expect((w as unknown as { parent: unknown }).parent).toBe(sentence);
  }
});

test('the label holds only the words that are visible', async () => {
  await render(<Practice phrases={[nice]} onMark={jest.fn()} onClose={jest.fn()} />);
  expect(screen.getByText('Nice to meet you').props.accessibilityLabel).toBe('');
  await advance(2000);
  expect(screen.getByText('Nice to meet you').props.accessibilityLabel).toBe('Nice');
  await advance(480);
  expect(screen.getByText('Nice to meet you').props.accessibilityLabel).toBe('Nice to meet');
  await advance(480);
  expect(screen.getByText('Nice to meet you').props.accessibilityLabel).toBe('Nice to meet you');
});

test('the screen while the words appear', async () => {
  await render(<Practice phrases={[nice]} onMark={jest.fn()} onClose={jest.fn()} />);
  for (const ms of [2000, 700]) {
    await advance(ms);
    expect(marksShown()).toBe(false);
    expect(styleOf(screen.getByText('はじめまして')).color).toBe(palette.text);
    expect(screen.getByTestId('leaf-pale')).toBeTruthy();
  }
});

test('the marks are usable with the whole answer', async () => {
  await render(<Practice phrases={[nice]} onMark={jest.fn()} onClose={jest.fn()} />);
  await advance(2959);
  expect(marksShown()).toBe(false);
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
  await advance(2000);
  expect(kinds()).toEqual(mark('fresh'));
  await advance(239);
  expect(kinds()).toEqual(mark('fresh'));
  expect(marksShown()).toBe(false);
  await advance(1);
  expect(kinds()).toEqual(mark('shown'));
  expect(marksShown()).toBe(true);
});

test('whitespace does not make words', async () => {
  for (const target of ['  Nice   to meet you ', 'Nice\tto\nmeet　you']) {
    const view = await render(<Practice phrases={[phraseOf(target)]} onMark={jest.fn()} onClose={jest.fn()} />);
    await advance(2000);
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
  await advance(2960);
  await fireEvent.press(screen.getByText('言えなかった'));
  await settle(() => saves[0].resolve());
  expect(kinds()).toEqual(mark('hidden', 'hidden', 'hidden', 'hidden'));
  await advance(1999);
  expect(kinds()).toEqual(mark('hidden', 'hidden', 'hidden', 'hidden'));
  await advance(1);
  expect(kinds()).toEqual(mark('fresh', 'hidden', 'hidden', 'hidden'));
});

test('every showing starts with no hint, after a mark and after 次へ', async () => {
  const { onMark, saves } = controlledSaves();
  await render(<Practice phrases={[nice, phraseOf('Thank you', 'm')]} onMark={onMark} onClose={jest.fn()} />);
  await advance(2960);
  await fireEvent.press(screen.getByText('言えた'));
  await settle(() => saves[0].resolve());
  expect(kinds()).toEqual(mark('hidden', 'hidden'));
  await advance(2000);
  expect(kinds()).toEqual(mark('fresh', 'hidden'));
  await advance(480);
  await fireEvent.press(screen.getByText('言えなかった'));
  await settle(() => saves[1].reject(new Error('disk full')));
  await fireEvent.press(screen.getByText('次へ'));
  expect(kinds()).toEqual(mark('hidden', 'hidden'));
  await advance(1999);
  expect(kinds()).toEqual(mark('hidden', 'hidden'));
  await advance(1);
  expect(kinds()).toEqual(mark('fresh', 'hidden'));
});

test('the answer stays whole while saving and after a failed save', async () => {
  const { onMark, saves } = controlledSaves();
  await render(<Practice phrases={[nice]} onMark={onMark} onClose={jest.fn()} />);
  await advance(2960);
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
  for (const at of [1000, 2240, 2960]) {
    const view = await render(<Practice phrases={[nice]} onMark={jest.fn()} onClose={jest.fn()} />);
    await advance(at);
    await view.unmount();
    expectNoTimerLeft();
  }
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
const PATTERN = "I'm about to ~";
const strip = () => screen.getByTestId('chunk-steps');
const stepItem = (label: string) => within(strip()).getByText(label).parent as unknown as { props: { style?: unknown } };
const inSaying = () => screen.queryByTestId('pattern-card') !== null;
const wordColours = () => wordElements().map((w) => styleOf(w).color);
const sayCount = () => ({
  done: screen.queryAllByTestId('say-dot-done').length,
  todo: screen.queryAllByTestId('say-dot-todo').length,
});

// From the start of practice to composition 1, waiting.
const toFirst = () => advance(9000);
// Composition 1: reveal, mark and let the save succeed.
const finishFirst = (saves: ReturnType<typeof deferred>[], mark: '言えた' | '言えなかった' = '言えた') => markAndSave(saves, mark);
// A changed sentence: reveal and mark; nothing is saved.
async function finishExample(mark: '言えた' | '言えなかった' = '言えた') {
  await reveal();
  await fireEvent.press(screen.getByText(mark));
}

test('a phrase with a chunk starts with the saying', async () => {
  await render(<Practice phrases={[headOut]} onMark={jest.fn()} onClose={jest.fn()} />);
  expect(screen.getByText(SAY)).toBeTruthy();
  const card = screen.getByTestId('pattern-card');
  expect(styleOf(card).backgroundColor).toBe(palette.sticker1);
  expect(card.props.accessible).toBeFalsy();
  const pattern = within(card).getByText(PATTERN);
  expect(styleOf(pattern).color).toBe(palette.pattern);
  expect(styleOf(pattern).fontFamily).toBe(fonts.heavy);
  expect(styleOf(within(card).getByText('ちょうど〜するところ')).color).toBe(palette.textSoft);
  expect(screen.getByText('バーが3回流れたら、作文に進みます')).toBeTruthy();
  expect(screen.queryByText('ちょうど出かけるところです')).toBeNull();
  expect(screen.queryByTestId(/^leaf-/)).toBeNull();
  expect(screen.queryByText('答えを見る')).toBeNull();
  expect(screen.queryByText('言えた')).toBeNull();
  expect(screen.queryByText('言えなかった')).toBeNull();
  expect(screen.queryByTestId('answer-card')).toBeNull();
  expect(screen.getByText('残り 1')).toBeTruthy();
  expect(screen.getByText('やめる')).toBeTruthy();
});

test('the saying counts three repetitions', async () => {
  await render(<Practice phrases={[headOut]} onMark={jest.fn()} onClose={jest.fn()} />);
  const steps: [number, number, string][] = [
    [0, 0, '1回目'],
    [3000, 1, '2回目'],
    [6000, 2, '3回目'],
  ];
  let now = 0;
  let before: [number, string] | null = null;
  for (const [at, done, label] of steps) {
    if (before) {
      await advance(at - 1 - now);
      now = at - 1;
      expect(sayCount()).toEqual({ done: before[0], todo: 3 - before[0] });
      expect(screen.getByText(before[1])).toBeTruthy();
      await advance(1);
      now = at;
    }
    expect(sayCount()).toEqual({ done, todo: 3 - done });
    expect(screen.getByText(label)).toBeTruthy();
    expect(screen.queryAllByText(/回目$/)).toHaveLength(1);
    expect(styleOf(screen.getByTestId('say-time')).backgroundColor).toBe(palette.card);
    expect(styleOf(screen.getByTestId('say-time-fill')).backgroundColor).toBe(palette.text);
    before = [done, label];
  }
});

test('the first composition follows the saying', async () => {
  await render(<Practice phrases={[headOut]} onMark={jest.fn()} onClose={jest.fn()} />);
  await advance(8999);
  expect(inSaying()).toBe(true);
  expect(screen.queryByText('ちょうど出かけるところです')).toBeNull();
  await advance(1);
  expect(inSaying()).toBe(false);
  expect(screen.queryByTestId('say-time')).toBeNull();
  expect(screen.queryByTestId('say-dot-todo')).toBeNull();
  expect(screen.queryByTestId('say-dot-done')).toBeNull();
  expect(screen.getByText('ちょうど出かけるところです')).toBeTruthy();
  expect(screen.getByTestId('leaf-pale')).toBeTruthy();
  expect(screen.getByTestId('time-left')).toBeTruthy();
  expect(screen.queryByText('答えを見る')).toBeNull();
  expect(screen.getByTestId('answer-card')).toBeTruthy();
});

test('the strip shows the step', async () => {
  const { onMark, saves } = controlledSaves();
  await render(<Practice phrases={[headOut]} onMark={onMark} onClose={jest.fn()} />);
  const labels = ['声に出す', '作文1', '作文2', '作文3', '作文4'];
  const expectStep = (current: number) => {
    expect(within(strip()).getAllByText(/.+/).map((t) => t.props.children)).toEqual(labels);
    labels.forEach((label, i) => {
      const item = styleOf(stepItem(label));
      const text = styleOf(screen.getByText(label));
      if (i === current) {
        expect(item.backgroundColor).toBe(palette.accent);
        expect(text.color).toBe(palette.text);
      } else {
        expect(item.backgroundColor).toBe(palette.card);
        expect(text.color).toBe(palette.textSoft);
      }
    });
  };
  expectStep(0);
  await toFirst();
  expectStep(1);
  await finishFirst(saves);
  await finishExample();
  expectStep(3);
});

test('the pattern stays in view', async () => {
  const { onMark, saves } = controlledSaves();
  await render(<Practice phrases={[headOut]} onMark={onMark} onClose={jest.fn()} />);
  await toFirst();
  const expectView = (composition: number) => {
    const chip = screen.getByTestId('pattern-chip');
    expect(within(chip).getByText('型')).toBeTruthy();
    expect(within(chip).getByText(PATTERN)).toBeTruthy();
    if (composition === 1) {
      expect(screen.queryByText('「〜」を替えて')).toBeNull();
      expect(screen.getByTestId('leaf-pale')).toBeTruthy();
    } else {
      expect(screen.getByText('「〜」を替えて')).toBeTruthy();
      expect(screen.queryByTestId(/^leaf-/)).toBeNull();
    }
  };
  // Waiting, hinting, answered.
  const phasesOf = async (composition: number) => {
    expectView(composition);
    await advance(2000);
    expect(kinds()).toContain('fresh');
    expect(marksShown()).toBe(false);
    expectView(composition);
    await reveal();
    expect(marksShown()).toBe(true);
    expectView(composition);
  };
  await phasesOf(1);
  await fireEvent.press(screen.getByText('言えた'));
  await settle(() => saves[0].resolve());
  for (const composition of [2, 3, 4]) {
    await phasesOf(composition);
    await fireEvent.press(screen.getByText('言えた'));
  }
  expect(screen.getByText('一覧に戻る')).toBeTruthy();
});

test('a composition shows its answer like any phrase', async () => {
  const { onMark, saves } = controlledSaves();
  await render(<Practice phrases={[headOut]} onMark={onMark} onClose={jest.fn()} />);
  await toFirst();
  // Composition 1, five words: 2000 + 240 * 5 = 3200.
  await advance(1999);
  expect(kinds()).toEqual(mark('hidden', 'hidden', 'hidden', 'hidden', 'hidden'));
  await advance(1);
  expect(kinds()).toEqual(mark('fresh', 'hidden', 'hidden', 'hidden', 'hidden'));
  await advance(1199);
  expect(marksShown()).toBe(false);
  await advance(1);
  expect(marksShown()).toBe(true);
  expect(kinds()).toEqual(mark('shown', 'shown', 'shown', 'shown', 'shown'));
  await fireEvent.press(screen.getByText('言えた'));
  await settle(() => saves[0].resolve());
  // Composition 2, six words: 2000 + 240 * 6 = 3440.
  expect(screen.getByText('ちょうど電話するところです')).toBeTruthy();
  await advance(1999);
  expect(kinds()).toEqual(mark('hidden', 'hidden', 'hidden', 'hidden', 'hidden', 'hidden'));
  await advance(1);
  expect(kinds()).toEqual(mark('fresh', 'hidden', 'hidden', 'hidden', 'hidden', 'hidden'));
  await advance(1439);
  expect(marksShown()).toBe(false);
  await advance(1);
  expect(marksShown()).toBe(true);
});

test('the whole answer at once in composition 2', async () => {
  const { onMark, saves } = controlledSaves();
  await render(<Practice phrases={[headOut]} onMark={onMark} onClose={jest.fn()} />);
  await toFirst();
  await finishFirst(saves);
  expect(screen.getByText('ちょうど電話するところです')).toBeTruthy();
  expect(kinds()).toEqual(mark('hidden', 'hidden', 'hidden', 'hidden', 'hidden', 'hidden'));
  expect(marksShown()).toBe(false);
  await reveal();
  expect(kinds()).toEqual(mark('shown', 'shown', 'shown', 'shown', 'shown', 'shown'));
  expect(marksShown()).toBe(true);
});

test('the whole answer in composition 1', async () => {
  await render(<Practice phrases={[headOut]} onMark={jest.fn()} onClose={jest.fn()} />);
  await toFirst();
  await reveal();
  expect(kinds()).toEqual(mark('shown', 'shown', 'shown', 'shown', 'shown'));
  expect(marksShown()).toBe(true);
});

test('the pattern is told apart in the answer', async () => {
  const { onMark, saves } = controlledSaves();
  await render(<Practice phrases={[headOut]} onMark={onMark} onClose={jest.fn()} />);
  await toFirst();
  await reveal();
  const a = palette.pattern;
  const t = palette.text;
  expect(wordTexts()).toEqual(["I'm", 'about', 'to', 'head', 'out.']);
  expect(wordColours()).toEqual([a, a, a, t, t]);
  await fireEvent.press(screen.getByText('言えた'));
  await settle(() => saves[0].resolve());
  await reveal();
  expect(wordTexts()).toEqual(["I'm", 'about', 'to', 'make', 'a', 'call.']);
  expect(wordColours()).toEqual([a, a, a, t, t, t]);
});

test('fresh and hidden words are as in spec 014 in a composition', async () => {
  await render(<Practice phrases={[headOut]} onMark={jest.fn()} onClose={jest.fn()} />);
  await toFirst();
  await advance(2240);
  expect(kinds()).toEqual(mark('shown', 'fresh', 'hidden', 'hidden', 'hidden'));
  expect(wordColours()).toEqual([palette.pattern, palette.textSoft, palette.sticker1, palette.sticker1, palette.sticker1]);
});

test('the pattern words are the first words', async () => {
  const odd = phraseOf('i’m  about to say what I\'m about to do', 'o');
  await render(<Practice phrases={[odd]} onMark={jest.fn()} onClose={jest.fn()} />);
  await toFirst();
  await reveal();
  expect(wordTexts()).toEqual(['i’m', 'about', 'to', 'say', 'what', "I'm", 'about', 'to', 'do']);
  const a = palette.pattern;
  const t = palette.text;
  expect(wordColours()).toEqual([a, a, a, t, t, t, t, t, t]);
  const sentence = styleOf(screen.getByText("i’m about to say what I'm about to do"));
  expect(sentence.color).toBe(palette.text);
  expect(sentence.fontFamily).toBe(fonts.heavy);
});

test('the first composition is saved', async () => {
  const { onMark, saves } = controlledSaves();
  await render(<Practice phrases={[headOut]} onMark={onMark} onClose={jest.fn()} />);
  await toFirst();
  await reveal();
  await fireEvent.press(screen.getByText('言えた'));
  expect(onMark).toHaveBeenCalledTimes(1);
  expect(onMark).toHaveBeenCalledWith('h', 'ok');
  expect(screen.getByText('ちょうど出かけるところです')).toBeTruthy();
  await settle(() => saves[0].resolve());
  expect(screen.getByText('ちょうど電話するところです')).toBeTruthy();
  expect(kinds().every((k) => k === 'hidden')).toBe(true);
  expect(styleOf(screen.getByTestId('time-left')).opacity).toBe(1);
  expect(onMark).toHaveBeenCalledTimes(1);
});

test('a failed save in a group', async () => {
  // 次へ goes on to composition 2.
  {
    const { onMark, saves } = controlledSaves();
    const view = await render(<Practice phrases={[headOut]} onMark={onMark} onClose={jest.fn()} />);
    await toFirst();
    await reveal();
    await fireEvent.press(screen.getByText('言えなかった'));
    await settle(() => saves[0].reject(new Error('disk full')));
    expect(screen.getByText('記録できませんでした')).toBeTruthy();
    expect(screen.getByText('もう一度')).toBeTruthy();
    await fireEvent.press(screen.getByText('次へ'));
    expect(screen.getByText('ちょうど電話するところです')).toBeTruthy();
    expect(screen.queryByText('記録できませんでした')).toBeNull();
    expect(onMark).toHaveBeenCalledTimes(1);
    await view.unmount();
  }
  // もう一度 that succeeds goes on to composition 2.
  {
    const { onMark, saves } = controlledSaves();
    await render(<Practice phrases={[headOut]} onMark={onMark} onClose={jest.fn()} />);
    await toFirst();
    await reveal();
    await fireEvent.press(screen.getByText('言えた'));
    await settle(() => saves[0].reject(new Error('disk full')));
    await fireEvent.press(screen.getByText('もう一度'));
    await settle(() => saves[1].resolve());
    expect(screen.getByText('ちょうど電話するところです')).toBeTruthy();
    expect(onMark).toHaveBeenCalledTimes(2);
    expect(onMark).toHaveBeenNthCalledWith(1, 'h', 'ok');
    expect(onMark).toHaveBeenNthCalledWith(2, 'h', 'ok');
  }
});

test('the changed sentences leave no record', async () => {
  // Run A: one phrase, 言えた three times.
  {
    const { onMark, saves } = controlledSaves();
    const view = await render(<Practice phrases={[headOut]} onMark={onMark} onClose={jest.fn()} />);
    await toFirst();
    await finishFirst(saves, '言えた');
    expect(screen.getByText('ちょうど電話するところです')).toBeTruthy();
    await finishExample('言えた');
    expect(screen.getByText('ちょうど会議に入るところです')).toBeTruthy();
    await finishExample('言えた');
    expect(screen.getByText('ちょうどそれを送るところです')).toBeTruthy();
    await finishExample('言えた');
    expect(screen.getByText('一覧に戻る')).toBeTruthy();
    expect(onMark).toHaveBeenCalledTimes(1);
    expect(onMark).toHaveBeenCalledWith('h', 'ok');
    await view.unmount();
  }
  // Run B: two phrases, 言えなかった three times.
  {
    const { onMark, saves } = controlledSaves();
    await render(<Practice phrases={[headOut, phrases[0]]} onMark={onMark} onClose={jest.fn()} />);
    await toFirst();
    await finishFirst(saves, '言えた');
    for (let i = 0; i < 3; i++) await finishExample('言えなかった');
    expect(screen.getByText('おはよう')).toBeTruthy();
    expect(onMark).toHaveBeenCalledTimes(1);
    expect(onMark).toHaveBeenCalledWith('h', 'ok');
  }
});

test('two presses do not skip a composition', async () => {
  const { onMark, saves } = controlledSaves();
  await render(<Practice phrases={[headOut]} onMark={onMark} onClose={jest.fn()} />);
  await toFirst();
  await finishFirst(saves);
  await reveal();
  await pressTwice(screen.getByText('言えた'));
  expect(screen.getByText('ちょうど会議に入るところです')).toBeTruthy();
  expect(screen.queryByText('ちょうどそれを送るところです')).toBeNull();
});

test('a phrase that comes back is practised alone', async () => {
  const { onMark, saves } = controlledSaves();
  await render(<Practice phrases={[headOut, phrases[0]]} onMark={onMark} onClose={jest.fn()} />);
  await toFirst();
  await finishFirst(saves, '言えなかった');
  for (let i = 0; i < 3; i++) await finishExample('言えた');
  // The other phrase comes first.
  expect(screen.getByText('おはよう')).toBeTruthy();
  await markAndSave(saves, '言えた');
  // Then the phrase again, alone.
  expect(screen.getByText('ちょうど出かけるところです')).toBeTruthy();
  expect(screen.queryByText(SAY)).toBeNull();
  expect(screen.queryByTestId('chunk-steps')).toBeNull();
  expect(screen.queryByTestId('pattern-chip')).toBeNull();
  expect(screen.queryByText('「〜」を替えて')).toBeNull();
  await reveal();
  expect(wordColours()).toEqual(Array(5).fill(palette.text));
  await fireEvent.press(screen.getByText('言えなかった'));
  await settle(() => saves[saves.length - 1].resolve());
  // Group (1), then two more showings: the limit of three.
  expect(screen.getByText('ちょうど出かけるところです')).toBeTruthy();
  expect(screen.queryByTestId('chunk-steps')).toBeNull();
  await markAndSave(saves, '言えなかった');
  expect(screen.getByText('一覧に戻る')).toBeTruthy();
  expect(onMark.mock.calls.filter((c) => c[0] === 'h')).toHaveLength(3);
});

test('the count stays inside a group', async () => {
  const { onMark, saves } = controlledSaves();
  await render(<Practice phrases={[headOut, phrases[0]]} onMark={onMark} onClose={jest.fn()} />);
  expect(screen.getByText('残り 2')).toBeTruthy();
  await toFirst();
  expect(screen.getByText('残り 2')).toBeTruthy();
  await finishFirst(saves, '言えた');
  for (let i = 0; i < 3; i++) {
    expect(screen.getByText('残り 2')).toBeTruthy();
    await finishExample('言えた');
  }
  expect(screen.getByText('おはよう')).toBeTruthy();
  expect(screen.getByText('残り 1')).toBeTruthy();
});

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

test('leaving a group', async () => {
  const onClose = jest.fn();
  const view = await render(<Practice phrases={[headOut]} onMark={jest.fn()} onClose={onClose} />);
  await fireEvent.press(screen.getByLabelText('やめる'));
  expect(onClose).toHaveBeenCalledTimes(1);
  await view.unmount();

  const { onMark, saves } = controlledSaves();
  const second = jest.fn();
  const view2 = await render(<Practice phrases={[headOut]} onMark={onMark} onClose={second} />);
  await toFirst();
  await finishFirst(saves);
  await finishExample();
  expect(screen.getByText('ちょうど会議に入るところです')).toBeTruthy();
  await fireEvent.press(screen.getByLabelText('やめる'));
  expect(second).toHaveBeenCalledTimes(1);
  await view2.unmount();

  // Unmounted during the saying: no timer is left.
  const view3 = await render(<Practice phrases={[headOut]} onMark={jest.fn()} onClose={jest.fn()} />);
  await advance(4000);
  await view3.unmount();
  expectNoTimerLeft();
});

test('every text of a group has a palette colour and the typeface', async () => {
  const { onMark, saves } = controlledSaves();
  await render(<Practice phrases={[headOut]} onMark={onMark} onClose={jest.fn()} />);
  expectEveryTextThemed();
  expectText(SAY, 'text', 'heavy');
  expectText('バーが3回流れたら、作文に進みます', 'textSoft', 'body');
  expectText('1回目', 'text', 'body');
  await toFirst();
  expectEveryTextThemed();
  expectText('ちょうど出かけるところです', 'text', 'heavy');
  await reveal();
  expectEveryTextThemed();
  await fireEvent.press(screen.getByText('言えた'));
  await settle(() => saves[0].resolve());
  expectEveryTextThemed();
  expectText('「〜」を替えて', 'textSoft', 'body');
  await reveal();
  expectEveryTextThemed();
});

test('the end screen does not list the examples', async () => {
  const { onMark, saves } = controlledSaves();
  await render(<Practice phrases={[headOut]} onMark={onMark} onClose={jest.fn()} />);
  await toFirst();
  await finishFirst(saves);
  for (let i = 0; i < 3; i++) await finishExample();
  expect(screen.getByText('今日、色づいた葉')).toBeTruthy();
  expect(screen.getAllByTestId('leaf-turning')).toHaveLength(1);
  expect(screen.getByText("I'm about to head out.")).toBeTruthy();
  expect(screen.queryByText(/make a call|join a meeting|send it/)).toBeNull();
  expect(screen.queryByText(/電話する|会議に入る|それを送る/)).toBeNull();
});

test('an example equal to the phrase', async () => {
  const send: Phrase = { ...headOut, id: 's', native: 'ちょうどそれを送るところです', target: "I'm about to send it." };
  const { onMark, saves } = controlledSaves();
  await render(<Practice phrases={[send]} onMark={onMark} onClose={jest.fn()} />);
  await toFirst();
  await finishFirst(saves);
  await finishExample();
  await finishExample();
  expect(screen.getByText('ちょうどそれを送るところです')).toBeTruthy();
  expect(styleOf(stepItem('作文4')).backgroundColor).toBe(palette.accent);
  expect(kinds()).toEqual(mark('hidden', 'hidden', 'hidden', 'hidden', 'hidden'));
  expect(styleOf(screen.getByTestId('time-left')).opacity).toBe(1);
  await advance(1999);
  expect(kinds()).toEqual(mark('hidden', 'hidden', 'hidden', 'hidden', 'hidden'));
  await advance(1);
  expect(kinds()).toEqual(mark('fresh', 'hidden', 'hidden', 'hidden', 'hidden'));
});

const EXAMPLES = ['ちょうど電話するところです', 'ちょうど会議に入るところです', 'ちょうどそれを送るところです'];

test('two phrases with one pattern each get the group', async () => {
  const leave: Phrase = { ...headOut, id: 'l', native: 'ちょうど帰るところです', target: "I'm about to leave." };
  const { onMark, saves } = controlledSaves();
  await render(<Practice phrases={[headOut, leave]} onMark={onMark} onClose={jest.fn()} />);
  expect(screen.getByText(SAY)).toBeTruthy();
  await toFirst();
  expect(screen.getByText('ちょうど出かけるところです')).toBeTruthy();
  await finishFirst(saves);
  for (const native of EXAMPLES) {
    expect(screen.getByText(native)).toBeTruthy();
    await finishExample();
  }
  // The second phrase starts with the saying again.
  expect(inSaying()).toBe(true);
  expect(screen.getByText(SAY)).toBeTruthy();
  expect(screen.getByText('残り 1')).toBeTruthy();
  await advance(8999);
  expect(inSaying()).toBe(true);
  await advance(1);
  expect(inSaying()).toBe(false);
  expect(screen.getByText('ちょうど帰るところです')).toBeTruthy();
  await finishFirst(saves);
  for (const native of EXAMPLES) {
    expect(screen.getByText(native)).toBeTruthy();
    await finishExample();
  }
  expect(screen.getByText('一覧に戻る')).toBeTruthy();
  expect(onMark).toHaveBeenCalledTimes(2);
  expect(onMark).toHaveBeenNthCalledWith(1, 'h', 'ok');
  expect(onMark).toHaveBeenNthCalledWith(2, 'l', 'ok');
});

test('a turned phrase still gets the group', async () => {
  const day = (d: number) => new Date(2026, 5, d, 12).toISOString();
  const attempts = [
    { id: '1', phraseId: 'h', result: 'ok' as const, at: day(1) },
    { id: '2', phraseId: 'h', result: 'ok' as const, at: day(2) },
  ];
  expect(leafState(attempts)).toBe('turned');
  const { onMark, saves } = controlledSaves();
  await render(<Practice phrases={[headOut]} attempts={attempts} onMark={onMark} onClose={jest.fn()} />);
  expect(screen.getByText(SAY)).toBeTruthy();
  expect(inSaying()).toBe(true);
  await toFirst();
  expect(inSaying()).toBe(false);
  expect(screen.getByTestId('leaf-turned')).toBeTruthy();
  expect(screen.getByText('ちょうど出かけるところです')).toBeTruthy();
  await finishFirst(saves);
  for (const native of EXAMPLES) {
    expect(screen.getByText(native)).toBeTruthy();
    await finishExample();
  }
  expect(screen.getByText('一覧に戻る')).toBeTruthy();
});

// Spec 019: hear the answer.
const LISTEN = '聞く';
const listen = () => screen.queryByText(LISTEN);
const pressListen = () => fireEvent.press(screen.getByText(LISTEN));
const SENTENCES = ["I'm about to head out.", "I'm about to make a call.", "I'm about to join a meeting.", "I'm about to send it."];

test('聞く comes with the whole answer', async () => {
  // By time: Nice to meet you has four words, so the answer is whole at 2000 + 240 * 4.
  await render(<Practice phrases={[nice]} onMark={jest.fn()} onClose={jest.fn()} />);
  expect(listen()).toBeNull();
  await advance(2000);
  expect(kinds()).toContain('fresh');
  expect(marksShown()).toBe(false);
  expect(listen()).toBeNull();
  await advance(959);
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

test('聞く in a group', async () => {
  const { onMark, saves } = controlledSaves();
  await render(<Practice phrases={[headOut]} onMark={onMark} onClose={jest.fn()} />);
  // The saying.
  for (const ms of [0, 8999]) {
    await advance(ms);
    expect(inSaying()).toBe(true);
    expect(listen()).toBeNull();
  }
  await advance(1);
  expect(inSaying()).toBe(false);
  for (let i = 0; i < 4; i++) {
    expect(listen()).toBeNull();
    await advance(2000);
    expect(kinds()).toContain('fresh');
    expect(listen()).toBeNull();
    await reveal();
    expect(marksShown()).toBe(true);
    expectButton(LISTEN, 'outline');
    await pressListen();
    expect(speak).toHaveBeenCalledTimes(i + 1);
    expect(speak).toHaveBeenLastCalledWith(SENTENCES[i], 'en');
    await fireEvent.press(screen.getByText('言えた'));
    if (i === 0) await settle(() => saves[0].resolve());
  }
  expect(screen.getByText('一覧に戻る')).toBeTruthy();
  expect(listen()).toBeNull();
});

test('nothing is spoken by itself', async () => {
  const { onMark, saves } = controlledSaves();
  await render(<Practice phrases={[headOut, nice]} onMark={onMark} onClose={jest.fn()} />);
  await toFirst();
  await markAndSave(saves, '言えた');
  for (let i = 0; i < 3; i++) await finishExample(i === 1 ? '言えなかった' : '言えた');
  expect(screen.getByText('はじめまして')).toBeTruthy();
  await advance(6000);
  await markAndSave(saves, '言えた');
  expect(screen.getByText('一覧に戻る')).toBeTruthy();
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

  test('a mark in a composition', async () => {
    const { onMark, saves } = controlledSaves();
    await render(<Practice phrases={[headOut]} onMark={onMark} onClose={jest.fn()} />);
    await toFirst();
    await reveal();
    await pressing(() => fireEvent.press(screen.getByText('言えた')));
    await settle(() => saves[0].resolve());
    await reveal();
    await pressing(() => fireEvent.press(screen.getByText('言えなかった')));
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
    await pressing(() => fireEvent.press(screen.getByText('一覧に戻る')));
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

// Spec 029: one card, the answer flows in after 2 seconds.
const REPLAY = 'もう一度流す';
const NATIVE_LOOK = { fontFamily: fonts.heavy, color: palette.text, fontSize: 24, textAlign: 'center' };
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
const expectMarksWaiting = () => {
  for (const el of markButtons()) {
    expect(disabledOf(el)).toBe(true);
    expect(styleOf(el).opacity).toBe(0.35);
  }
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
  expect(cardOrder()).toEqual([REPLAY, 'native-sentence', 'time-left', 'words']);
  expect(kinds()).toEqual(hidden(4));
  expect(within(screen.getByTestId('answer-card')).getAllByTestId('answer-word-hidden')).toHaveLength(4);
  // The native sentence is on the card only.
  expect(screen.getAllByText('はじめまして')).toHaveLength(1);
  expect(within(screen.getByTestId('answer-card')).getByText('はじめまして')).toBeTruthy();
  expect(styleOf(screen.getByRole('button', { name: REPLAY })).alignSelf).toBe('flex-end');
});

test('the native sentence keeps its look', async () => {
  await render(<Practice phrases={[nice]} onMark={jest.fn()} onClose={jest.fn()} />);
  expectNativeLook();
  await advance(2240);
  expectNativeLook();
  await advance(720);
  expectNativeLook();
  expect(kinds()).toEqual(['shown', 'shown', 'shown', 'shown']);
});

test('the time bar keeps its place', async () => {
  const timing = jest.spyOn(Animated, 'timing');
  const view = await render(<Practice phrases={[nice]} onMark={jest.fn()} onClose={jest.fn()} />);
  expect(timing).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ duration: 2000, toValue: 0 }));
  const bar = screen.getByTestId('time-left');
  expect(styleOf(bar).backgroundColor).toBe(palette.raised);
  expect(styleOf(bar).opacity).toBe(1);
  expect(styleOf(screen.getByTestId('time-left-fill')).backgroundColor).toBe(palette.text);
  await advance(1999);
  expect(styleOf(screen.getByTestId('time-left')).opacity).toBe(1);
  for (const ms of [1, 240, 720]) {
    await advance(ms);
    const card = within(screen.getByTestId('answer-card'));
    expect(styleOf(card.getByTestId('time-left')).opacity).toBe(0);
  }
  // In stage 0 of chunk practice the bar of the saying keeps the colour of the card.
  await view.unmount();
  await render(<Practice phrases={[headOut]} onMark={jest.fn()} onClose={jest.fn()} />);
  expect(styleOf(screen.getByTestId('say-time')).backgroundColor).toBe(palette.card);
});

test('the marks wait for the whole answer', async () => {
  const onMark = jest.fn();
  await render(<Practice phrases={[nice]} onMark={onMark} onClose={jest.fn()} />);
  for (const ms of [0, 2959]) {
    await advance(ms);
    expectMarksWaiting();
    const before = JSON.stringify(screen.toJSON());
    for (const el of markButtons()) await fireEvent.press(el);
    expect(onMark).not.toHaveBeenCalled();
    expect(JSON.stringify(screen.toJSON())).toBe(before);
  }
  await advance(1);
  expectMarksUsable();
  await fireEvent.press(screen.getByText('言えた'));
  expect(onMark).toHaveBeenCalledTimes(1);
  expect(onMark).toHaveBeenCalledWith('n', 'ok');
});

test('聞く keeps its place', async () => {
  await render(<Practice phrases={[nice]} onMark={jest.fn()} onClose={jest.fn()} />);
  for (const ms of [0, 2959]) {
    await advance(ms);
    expect(screen.getByTestId('listen-space')).toBeTruthy();
    expect(listen()).toBeNull();
  }
  expect(styleOf(screen.getByTestId('listen-space')).height).toBe(OUTLINE_BUTTON_HEIGHT);
  await advance(1);
  expect(listen()).not.toBeNull();
  expect(screen.queryByTestId('listen-space')).toBeNull();
});

test('no 答えを見る', async () => {
  await render(<Practice phrases={[nice]} onMark={jest.fn()} onClose={jest.fn()} />);
  for (const ms of [0, 2000, 960]) {
    await advance(ms);
    expect(screen.queryByText('答えを見る')).toBeNull();
  }
});

test('もう一度流す starts the showing again', async () => {
  const timing = jest.spyOn(Animated, 'timing');
  const onMark = jest.fn();
  await render(<Practice phrases={[nice, other]} onMark={onMark} onClose={jest.fn()} />);
  const barRuns = () => timing.mock.calls.filter(([, c]) => c.duration === 2000 && c.toValue === 0).length;
  expect(barRuns()).toBe(1);
  await advance(2480);
  expect(kinds()).toEqual(['shown', 'shown', 'fresh', 'hidden']);
  await fireEvent.press(screen.getByRole('button', { name: REPLAY }));
  expect(kinds()).toEqual(hidden(4));
  expect(styleOf(screen.getByTestId('time-left')).opacity).toBe(1);
  expectMarksWaiting();
  expect(barRuns()).toBe(2);
  expect(onMark).not.toHaveBeenCalled();
  expect(screen.getByText('残り 2')).toBeTruthy();
  await advance(1999);
  expect(kinds()).toEqual(hidden(4));
  await advance(1);
  expect(kinds()).toEqual(['fresh', 'hidden', 'hidden', 'hidden']);
  await advance(240);
  expect(kinds()).toEqual(['shown', 'fresh', 'hidden', 'hidden']);
  await advance(720);
  expect(kinds()).toEqual(['shown', 'shown', 'shown', 'shown']);
  expectMarksUsable();
  // When answered: after 聞く, the same showing starts again and the speech stops.
  await pressListen();
  (stopSpeaking as jest.Mock).mockClear();
  await fireEvent.press(screen.getByRole('button', { name: REPLAY }));
  expect(stopSpeaking).toHaveBeenCalled();
  expect(kinds()).toEqual(hidden(4));
  expect(screen.getByTestId('listen-space')).toBeTruthy();
  expect(listen()).toBeNull();
  expectMarksWaiting();
  expect(barRuns()).toBe(3);
  expect(onMark).not.toHaveBeenCalled();
  expect(screen.getByText('残り 2')).toBeTruthy();
});

test('もう一度流す is not a showing', async () => {
  const { onMark, saves } = controlledSaves();
  await render(<Practice phrases={[nice]} onMark={onMark} onClose={jest.fn()} />);
  for (let i = 0; i < 3; i++) {
    await advance(500);
    await fireEvent.press(screen.getByRole('button', { name: REPLAY }));
    await reveal();
    await fireEvent.press(screen.getByText('言えなかった'));
    await settle(() => saves[i].resolve());
  }
  expect(screen.getByText('今日も口に出した。')).toBeTruthy();
  expect(onMark).toHaveBeenCalledTimes(3);
});

test('no もう一度流す while saving or after a failed save', async () => {
  const { onMark, saves } = controlledSaves();
  await render(<Practice phrases={[nice]} onMark={onMark} onClose={jest.fn()} />);
  await reveal();
  expect(screen.getByRole('button', { name: REPLAY })).toBeTruthy();
  await fireEvent.press(screen.getByText('言えた'));
  expect(screen.queryByRole('button', { name: REPLAY })).toBeNull();
  expect(kinds()).toEqual(['shown', 'shown', 'shown', 'shown']);
  await settle(() => saves[0].reject(new Error('disk full')));
  expect(screen.queryByRole('button', { name: REPLAY })).toBeNull();
  expect(kinds()).toEqual(['shown', 'shown', 'shown', 'shown']);
});

// One stage of chunk practice, from the moment it is shown to the whole answer.
async function expectOneCardStage() {
  const n = kinds().length;
  expect(cardOrder()).toEqual([REPLAY, 'native-sentence', 'time-left', 'words']);
  expectNativeLook();
  expect(kinds()).toEqual(hidden(n));
  expectMarksWaiting();
  expect(screen.getByTestId('listen-space')).toBeTruthy();
  expect(listen()).toBeNull();
  await advance(1999);
  expect(kinds()).toEqual(hidden(n));
  expect(styleOf(screen.getByTestId('time-left')).opacity).toBe(1);
  await advance(1);
  expect(kinds()).toEqual(['fresh', ...hidden(n - 1)]);
  expect(styleOf(screen.getByTestId('time-left')).opacity).toBe(0);
  expectMarksWaiting();
  await advance(240 * n - 1);
  expect(kinds()).toEqual([...Array(n - 1).fill('shown'), 'fresh']);
  expectMarksWaiting();
  await advance(1);
  expect(kinds()).toEqual(Array(n).fill('shown'));
  expectNativeLook();
  expectMarksUsable();
  expect(listen()).not.toBeNull();
  expect(screen.queryByTestId('listen-space')).toBeNull();
  expect(screen.queryByText('答えを見る')).toBeNull();
}

test('chunk stages use the one card', async () => {
  const { onMark, saves } = controlledSaves();
  await render(<Practice phrases={[headOut]} onMark={onMark} onClose={jest.fn()} />);
  await toFirst();
  await expectOneCardStage();
  await fireEvent.press(screen.getByText('言えた'));
  await settle(() => saves[0].resolve());
  await expectOneCardStage();
});

test('every showing starts on the card with nothing shown', async () => {
  const { onMark, saves } = controlledSaves();
  await render(<Practice phrases={[nice, other]} onMark={onMark} onClose={jest.fn()} />);
  const startsHidden = async (n: number) => {
    expect(kinds()).toEqual(hidden(n));
    await advance(2000);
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
  await advance(2000);
  expect(kinds()).toEqual(['fresh', ...hidden(3)]);
});

// Look A (spec 030).

test('the answer card is a sticker', async () => {
  await render(<Practice phrases={[nice]} onMark={jest.fn()} onClose={jest.fn()} />);
  const colours = { shown: palette.text, fresh: palette.textSoft, hidden: palette.sticker1 };
  const check = () => {
    const card = styleOf(screen.getByTestId('answer-card'));
    expect(card.backgroundColor).toBe(palette.sticker1);
    expect(card.borderWidth).toBe(4);
    expect(card.borderColor).toBe(palette.card);
    expect(styleOf(screen.getByText('Nice to meet you')).color).toBe(palette.text);
    wordElements().forEach((w, i) => expect(styleOf(w).color).toBe(colours[kinds()[i]]));
  };
  // Waiting, hinting (one fresh word) and answered.
  check();
  expect(kinds()).toEqual(mark('hidden', 'hidden', 'hidden', 'hidden'));
  await advance(2240);
  check();
  expect(kinds()).toEqual(mark('shown', 'fresh', 'hidden', 'hidden'));
  await reveal();
  check();
  expect(kinds()).toEqual(mark('shown', 'shown', 'shown', 'shown'));
});

test('the chunk stickers', async () => {
  const { onMark, saves } = controlledSaves();
  await render(<Practice phrases={[headOut]} onMark={onMark} onClose={jest.fn()} />);
  const sticker = (testID: string) => {
    const style = styleOf(screen.getByTestId(testID));
    expect(style.backgroundColor).toBe(palette.sticker1);
    expect(style.borderWidth).toBe(4);
    expect(style.borderColor).toBe(palette.card);
  };
  sticker('pattern-card');
  expect(styleOf(within(screen.getByTestId('pattern-card')).getByText(PATTERN)).color).toBe(palette.pattern);
  await toFirst();
  sticker('pattern-chip');
  sticker('answer-card');
  expect(styleOf(within(screen.getByTestId('pattern-chip')).getByText(PATTERN)).color).toBe(palette.pattern);
  await reveal();
  expect(wordColours()).toEqual([palette.pattern, palette.pattern, palette.pattern, palette.text, palette.text]);
  await finishFirst(saves);
  sticker('pattern-chip');
  expect(styleOf(within(screen.getByTestId('pattern-chip')).getByText(PATTERN)).color).toBe(palette.pattern);
});

test('the time bars', async () => {
  await render(<Practice phrases={[headOut]} onMark={jest.fn()} onClose={jest.fn()} />);
  expect(styleOf(screen.getByTestId('say-time')).backgroundColor).toBe(palette.card);
  expect(styleOf(screen.getByTestId('say-time-fill')).backgroundColor).toBe(palette.text);
  await toFirst();
  expect(styleOf(screen.getByTestId('time-left')).backgroundColor).toBe(palette.raised);
  expect(styleOf(screen.getByTestId('time-left-fill')).backgroundColor).toBe(palette.text);
});

test('the steps of chunk practice', async () => {
  await render(<Practice phrases={[headOut]} onMark={jest.fn()} onClose={jest.fn()} />);
  const labels = ['声に出す', '作文1', '作文2', '作文3', '作文4'];
  const expectStep = (current: number) =>
    labels.forEach((label, i) => {
      const item = styleOf(stepItem(label));
      const text = styleOf(screen.getByText(label));
      expect(item.backgroundColor).toBe(i === current ? palette.accent : palette.card);
      expect(text.color).toBe(i === current ? palette.text : palette.textSoft);
    });
  expectStep(0);
  // The dots of the saying: not done is `line`, done is `accent`.
  const dotColours = (id: string) => screen.queryAllByTestId(id).map((d) => styleOf(d).backgroundColor);
  expect(dotColours('say-dot-todo')).toEqual([palette.line, palette.line, palette.line]);
  await advance(3000);
  expect(dotColours('say-dot-done')).toEqual([palette.accent]);
  expect(dotColours('say-dot-todo')).toEqual([palette.line, palette.line]);
  await advance(6000);
  expectStep(1);
});

test('the timers are cleared when the view is closed', async () => {
  for (const at of [1000, 2240, 2960, 'replay'] as const) {
    const view = await render(<Practice phrases={[nice]} onMark={jest.fn()} onClose={jest.fn()} />);
    if (at === 'replay') {
      await advance(2240);
      await fireEvent.press(screen.getByRole('button', { name: REPLAY }));
    } else {
      await advance(at);
    }
    await view.unmount();
    expectNoTimerLeft();
  }
});
