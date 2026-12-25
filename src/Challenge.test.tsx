import { useState } from 'react';
import { act, fireEvent, render, screen, within } from '@testing-library/react-native';
import { Animated } from 'react-native';
import Challenge from './Challenge';
import { expectButton, expectEveryTextThemed, styleOf } from './lookHelpers.testutil';
import { CHUNK_SET } from './phraseSets/chunkSet';
import { speak, stopSpeaking } from './speech';
import { fonts, palette } from './theme';
import type { Phrase } from './storage/types';
import { firstOf } from './todayPattern';

jest.mock('./speech');

const CHUNKS = CHUNK_SET.chunks;
const items = (count = 5) =>
  CHUNKS.slice(0, count).map((chunk, i) => ({
    pattern: chunk.pattern,
    phrase: {
      id: `p${i + 1}`,
      native: `日本語${i + 1}`,
      target: `Target sentence ${i + 1}`,
      nativeLang: 'ja',
      targetLang: 'en',
      createdAt: '2026-12-09T00:00:00.000Z',
    } as Phrase,
  }));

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

// Every string of every Text on the screen, in tree order.
function texts(): string[] {
  const out: string[] = [];
  const walk = (n: unknown) => {
    if (!n) return;
    if (typeof n === 'string') return;
    if (Array.isArray(n)) return n.forEach(walk);
    const node = n as { type: string; children?: unknown[] | null };
    if (node.type === 'Text') {
      out.push((node.children ?? []).filter((c) => typeof c === 'string').join(''));
      return;
    }
    node.children?.forEach(walk);
  };
  walk(screen.toJSON());
  return out;
}

const enabled = (name: string) => screen.getByRole('button', { name }).props.accessibilityState?.disabled !== true;

// Shows the challenge until it is closed, as home does.
function Harness({ list, onClosed }: { list: ReturnType<typeof items>; onClosed?: () => void }) {
  const [open, setOpen] = useState(true);
  return open ? (
    <Challenge
      items={list}
      onClose={() => {
        setOpen(false);
        onClosed?.();
      }}
    />
  ) : null;
}

const expectNoTimerLeft = () => {
  // Runs only the 0 ms timers React Native queues, so a timer of 1 ms or more left after やめる is still counted.
  jest.advanceTimersByTime(0);
  expect(jest.getTimerCount()).toBe(0);
};

test('three seconds with the Japanese only', async () => {
  const list = items();
  await render(<Challenge items={list} onClose={jest.fn()} />);
  for (const ms of [0, 2999]) {
    if (ms > 0) await advance(ms);
    expect(screen.getByText('残り 5')).toBeTruthy();
    expect(screen.getByText('3秒で、出だしを言ってみよう')).toBeTruthy();
    expect(screen.getByText('日本語1')).toBeTruthy();
    expect(screen.getByTestId('challenge-bar')).toBeTruthy();
    expect(enabled('言えた')).toBe(false);
    expect(enabled('言えなかった')).toBe(false);
    expect(screen.queryByTestId('challenge-first')).toBeNull();
    expect(screen.queryByTestId('challenge-target')).toBeNull();
    expect(screen.queryByText(list[0].phrase.target)).toBeNull();
    expect(screen.queryByText(firstOf(list[0].pattern))).toBeNull();
    expect(screen.queryByText('聞く')).toBeNull();
    expect(screen.queryByRole('button', { name: '聞く' })).toBeNull();
  }
});

test('the bar drains in three seconds', async () => {
  const real = Animated.timing;
  const startValues: number[] = [];
  const timing = jest.spyOn(Animated, 'timing').mockImplementation(((value: Animated.Value, config: Animated.TimingAnimationConfig) => {
    startValues.push((value as unknown as { __getValue(): number }).__getValue());
    return real(value, config);
  }) as never);
  await render(<Challenge items={items()} onClose={jest.fn()} />);
  expect(timing).toHaveBeenCalledTimes(1);
  expect(timing).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ toValue: 0, duration: 3000 }));
  expect(startValues).toEqual([1]);

  const before = texts();
  const stray = before.filter((t) => t !== '3秒で、出だしを言ってみよう' && /\d+(\.\d+)?\s*(秒|s\b)/.test(t));
  expect(stray).toEqual([]);
  await advance(1500);
  expect(texts()).toEqual(before);
  await advance(1499);
  expect(texts()).toEqual(before);
  expect(timing).toHaveBeenCalledTimes(1);
});

test('the first words when time is up', async () => {
  const list = items();
  await render(<Challenge items={list} onClose={jest.fn()} />);
  await advance(3000);
  expect(screen.getByText('出だしはこれ')).toBeTruthy();
  expect(screen.getByText('日本語1')).toBeTruthy();
  expect(screen.getByTestId('challenge-first').props.children).toBe(firstOf(list[0].pattern));
  expect(screen.getByTestId('challenge-target').props.children).toBe(list[0].phrase.target);
  expect(screen.getByText('出だしが出れば、あとは続くよ')).toBeTruthy();
  expect(screen.getAllByTestId('leaf-mark', { includeHiddenElements: true })).toHaveLength(1);
  expect(enabled('言えた')).toBe(true);
  expect(enabled('言えなかった')).toBe(true);

  await fireEvent.press(screen.getByRole('button', { name: '聞く' }));
  expect(speak).toHaveBeenCalledTimes(1);
  expect(speak).toHaveBeenCalledWith(list[0].phrase.target, 'en');
});

test('the marks go on', async () => {
  const list = items();
  await render(<Challenge items={list} onClose={jest.fn()} />);
  await advance(3000);
  await fireEvent.press(screen.getByRole('button', { name: '言えた' }));
  expect(screen.getByText('残り 4')).toBeTruthy();
  expect(screen.getByText('日本語2')).toBeTruthy();
  expect(screen.queryByText('日本語1')).toBeNull();
  // The next phrase starts at waiting again.
  expect(screen.getByText('3秒で、出だしを言ってみよう')).toBeTruthy();
  expect(screen.queryByTestId('challenge-first')).toBeNull();
  expect(enabled('言えた')).toBe(false);

  await advance(3000);
  expect(screen.getByTestId('challenge-first').props.children).toBe(firstOf(list[1].pattern));
  await fireEvent.press(screen.getByRole('button', { name: '言えなかった' }));
  expect(screen.getByText('残り 3')).toBeTruthy();
  expect(screen.getByText('日本語3')).toBeTruthy();
  expect(screen.queryByTestId('challenge-target')).toBeNull();
  expect(enabled('言えなかった')).toBe(false);

  // The screen saves nothing: it has no prop to save with (the type check rejects one).
  // @ts-expect-error Challenge takes no save callback
  const withSave = <Challenge items={list} onClose={jest.fn()} onMark={jest.fn()} />;
  expect(withSave.props.onMark).toBeDefined();
});

test('the end of the challenge', async () => {
  const onClose = jest.fn();
  const list = items();
  await render(<Challenge items={list} onClose={onClose} />);
  const results = ['言えた', '言えなかった', '言えた', '言えなかった', '言えた'];
  for (const name of results) {
    await advance(3000);
    await fireEvent.press(screen.getByRole('button', { name }));
  }
  expect(screen.getByText('おつかれさま')).toBeTruthy();
  expect(screen.getByTestId('challenge-score').props.children).toBe('3 / 5 言えた');
  expect(screen.getAllByTestId('leaf-mark', { includeHiddenElements: true })).toHaveLength(1);
  expect(screen.queryByText('日本語5')).toBeNull();
  expect(onClose).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByRole('button', { name: 'ホームへ' }));
  expect(onClose).toHaveBeenCalledTimes(1);
});

test('やめる closes and leaves no timer', async () => {
  for (const stage of ['waiting', 'time up', 'end'] as const) {
    jest.clearAllMocks();
    const closed = jest.fn();
    const view = await render(<Harness list={items(1)} onClosed={closed} />);
    if (stage === 'time up') await advance(3000);
    if (stage === 'end') {
      await advance(3000);
      await fireEvent.press(screen.getByRole('button', { name: '言えた' }));
      expect(screen.getByTestId('challenge-score')).toBeTruthy();
    } else if (stage === 'waiting') {
      await advance(1000);
    }
    await fireEvent.press(screen.getByRole('button', { name: 'やめる' }));
    expect(closed).toHaveBeenCalledTimes(1);
    expect(stopSpeaking).toHaveBeenCalled();
    expect(screen.queryByTestId('challenge-bar')).toBeNull();
    expectNoTimerLeft();
    await view.unmount();
  }
});

test('the look of the challenge', async () => {
  const list = items();
  await render(<Challenge items={list} onClose={jest.fn()} />);
  expect(styleOf(screen.getByTestId('challenge-card')).backgroundColor).toBe(palette.card);
  expect(styleOf(screen.getByTestId('challenge-bar')).backgroundColor).toBe(palette.accent);
  expect(styleOf(screen.getByText('日本語1'))).toMatchObject({ ...fonts.heavy, color: palette.text });
  expect(Number(styleOf(screen.getByRole('button', { name: 'やめる' })).minHeight)).toBeGreaterThanOrEqual(44);
  expectButton('言えなかった', 'secondary');
  expectButton('言えた', 'primary');
  expectEveryTextThemed();

  await advance(3000);
  expect(styleOf(screen.getByTestId('challenge-first'))).toMatchObject({ ...fonts.heavy, fontSize: 36, color: palette.text });
  expect(styleOf(screen.getByTestId('challenge-target'))).toMatchObject({ ...fonts.body, fontSize: 16, color: palette.textSoft });
  expect(Number(styleOf(screen.getByRole('button', { name: '聞く' })).minHeight)).toBeGreaterThanOrEqual(44);
  expectEveryTextThemed();

  for (let i = 0; i < 5; i++) {
    await fireEvent.press(screen.getByRole('button', { name: '言えた' }));
    if (i < 4) await advance(3000);
  }
  expect(screen.getByTestId('challenge-score')).toBeTruthy();
  expectButton('ホームへ', 'primary');
  expectEveryTextThemed();
});

// ---- Spec 140: the middle scrolls at large text sizes, so やめる stays on the screen (#576) ----

test('the heading, the card and 聞く scroll; 残り and やめる stay above them and the marks below; the end has no scroll (spec 140)', async () => {
  type Node = { parent: Node | null; children: unknown[] };
  // The place, in the column of the screen, of the child that holds a node.
  const placeIn = (column: Node, node: unknown) => {
    let n = node as Node;
    while (n.parent && n.parent !== column) n = n.parent;
    expect(n.parent).toBe(column);
    return column.children.indexOf(n);
  };
  await render(<Challenge items={items(1)} onClose={jest.fn()} />);
  for (const shown of ['before', 'after']) {
    if (shown === 'after') await advance(3000);
    const middle = screen.getByTestId('practice-middle');
    expect(middle.type).toBe('RCTScrollView');
    expect(within(middle).getByTestId('challenge-card')).toBeTruthy();
    expect(within(middle).getByText(shown === 'after' ? '出だしはこれ' : '3秒で、出だしを言ってみよう')).toBeTruthy();
    if (shown === 'after') expect(within(middle).getByText('聞く')).toBeTruthy();
    const column = middle.parent as unknown as Node;
    const at = placeIn(column, middle);
    expect(within(middle).queryByText('やめる')).toBeNull();
    expect(placeIn(column, screen.getByTestId('remaining-pill'))).toBeLessThan(at);
    expect(placeIn(column, screen.getByText('やめる'))).toBeLessThan(at);
    expect(placeIn(column, screen.getByText('言えなかった'))).toBeGreaterThan(at);
    expect(placeIn(column, screen.getByText('言えた'))).toBeGreaterThan(at);
  }
  await fireEvent.press(screen.getByText('言えた'));
  expect(screen.getByTestId('challenge-score')).toBeTruthy();
  expect(screen.queryByTestId('practice-middle')).toBeNull();
});
