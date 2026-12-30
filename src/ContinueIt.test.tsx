import { useState } from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react-native';
import ContinueIt from './ContinueIt';
import { type TreeNode, expectButton, expectEveryTextThemed, expectOneFlatLook, placeIn, styleOf } from './lookHelpers.testutil';
import { CHUNK_SET } from './phraseSets/chunkSet';
import { fonts, palette, RADIUS } from './theme';
import { firstOf } from './todayPattern';

// Ten chunks of CHUNK_SET, each with its first words and its two sentences (the pattern starting with ~ has no opening).
const usable = CHUNK_SET.chunks.filter((c) => !c.pattern.trim().startsWith('~'));
const items = (count = 10) =>
  usable.slice(0, count).map((chunk) => ({
    chunkId: chunk.id,
    opening: firstOf(chunk.pattern),
    examples: chunk.phrases.map((p) => p.target),
  }));

const JAPANESE = /[぀-ヿ㐀-鿿]/;
const FIXED = ['やめる', '自分の言葉で続けよう', '例を見る', '言えなかった', '言えた', 'おつかれさま', 'ホームへ'];
const isFixed = (text: string) => FIXED.includes(text) || /^残り \d+$/.test(text) || /^\d+ \/ \d+ 言えた$/.test(text);

// Every string of every Text on the screen, in tree order.
function texts(): string[] {
  const out: string[] = [];
  const walk = (n: unknown) => {
    if (!n || typeof n === 'string') return;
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

const japaneseOutsideFixed = () => texts().filter((t) => JAPANESE.test(t) && !isFixed(t));
const enabled = (name: string) => screen.getByRole('button', { name }).props.accessibilityState?.disabled !== true;
const press = (name: string) => fireEvent.press(screen.getByRole('button', { name }));

function Harness({ list, onClosed }: { list: ReturnType<typeof items>; onClosed?: () => void }) {
  const [open, setOpen] = useState(true);
  return open ? (
    <ContinueIt
      items={list}
      onClose={() => {
        setOpen(false);
        onClosed?.();
      }}
    />
  ) : null;
}

test('the items are ten chunks with their first words and their two sentences', () => {
  const list = items();
  expect(list).toHaveLength(10);
  expect(new Set(list.map((i) => i.chunkId)).size).toBe(10);
  for (const item of list) {
    const chunk = CHUNK_SET.chunks.find((c) => c.id === item.chunkId)!;
    expect(chunk).toBeDefined();
    expect(item.opening).toBe(firstOf(chunk.pattern));
    expect(item.opening.endsWith('...')).toBe(true);
    expect(item.examples).toEqual(chunk.phrases.map((p) => p.target));
    expect(item.examples).toHaveLength(2);
  }
});

test('the English opening only: no Japanese but the fixed labels, and no example yet', async () => {
  const list = items();
  await render(<ContinueIt items={list} onClose={jest.fn()} />);
  const chunk = CHUNK_SET.chunks.find((c) => c.id === list[0].chunkId)!;
  expect(screen.getByText('残り 10')).toBeTruthy();
  expect(screen.getByText('自分の言葉で続けよう')).toBeTruthy();
  expect(screen.getByTestId('continue-opening').props.children).toBe(list[0].opening);
  expect(screen.queryByTestId('continue-examples')).toBeNull();
  expect(screen.queryByTestId('continue-example')).toBeNull();
  for (const example of list[0].examples) expect(screen.queryByText(example)).toBeNull();
  for (const p of chunk.phrases) expect(screen.queryByText(p.native)).toBeNull();
  expect(screen.queryByText(chunk.gloss)).toBeNull();
  expect(screen.getByRole('button', { name: '例を見る' })).toBeTruthy();
  expect(japaneseOutsideFixed()).toEqual([]);
  expect(enabled('言えた')).toBe(true);
  expect(enabled('言えなかった')).toBe(true);
});

test('例を見る shows the two sentences of the chunk, still with no Japanese', async () => {
  const list = items();
  await render(<ContinueIt items={list} onClose={jest.fn()} />);
  await press('例を見る');
  const chunk = CHUNK_SET.chunks.find((c) => c.id === list[0].chunkId)!;
  expect(screen.getByTestId('continue-examples')).toBeTruthy();
  expect(screen.getAllByTestId('continue-example').map((n) => n.props.children)).toEqual(chunk.phrases.map((p) => p.target));
  expect(screen.queryByRole('button', { name: '例を見る' })).toBeNull();
  expect(screen.queryByText('例を見る')).toBeNull();
  expect(screen.getByTestId('continue-opening').props.children).toBe(list[0].opening);
  expect(japaneseOutsideFixed()).toEqual([]);
  expect(enabled('言えた')).toBe(true);
  expect(enabled('言えなかった')).toBe(true);
});

test('a mark goes to the next opening, with its examples hidden again', async () => {
  const list = items();
  await render(<ContinueIt items={list} onClose={jest.fn()} />);
  await press('例を見る');
  expect(screen.getAllByTestId('continue-example')).toHaveLength(2);
  await press('言えた');
  expect(screen.getByText('残り 9')).toBeTruthy();
  expect(screen.getByTestId('continue-opening').props.children).toBe(list[1].opening);
  expect(screen.queryByTestId('continue-examples')).toBeNull();
  for (const example of list[0].examples) expect(screen.queryByText(example)).toBeNull();
  expect(screen.getByRole('button', { name: '例を見る' })).toBeTruthy();

  // A mark without looking at the examples goes on too.
  await press('言えなかった');
  expect(screen.getByText('残り 8')).toBeTruthy();
  expect(screen.getByTestId('continue-opening').props.children).toBe(list[2].opening);
  expect(screen.queryByTestId('continue-examples')).toBeNull();

  // The screen takes only the items and the way to close it (the type check rejects another prop).
  // @ts-expect-error ContinueIt takes no save callback
  const withSave = <ContinueIt items={list} onClose={jest.fn()} onMark={jest.fn()} />;
  expect(withSave.props.onMark).toBeDefined();
});

test('ten questions, then the end with the count of 言えた, and ホームへ closes it', async () => {
  const onClose = jest.fn();
  const list = items();
  await render(<ContinueIt items={list} onClose={onClose} />);
  for (let i = 0; i < 10; i++) {
    expect(screen.getByText(`残り ${10 - i}`)).toBeTruthy();
    expect(screen.getByTestId('continue-opening').props.children).toBe(list[i].opening);
    await press(i < 6 ? '言えた' : '言えなかった');
  }
  expect(screen.getByText('おつかれさま')).toBeTruthy();
  expect(screen.getByTestId('continue-score').props.children).toBe('6 / 10 言えた');
  expect(screen.getAllByTestId('leaf-mark', { includeHiddenElements: true })).toHaveLength(1);
  expect(screen.queryByTestId('continue-opening')).toBeNull();
  expect(screen.queryByRole('button', { name: '言えた' })).toBeNull();
  expect(onClose).not.toHaveBeenCalled();
  await press('ホームへ');
  expect(onClose).toHaveBeenCalledTimes(1);
});

test('やめる closes it on a question, with the examples shown, and on the end screen', async () => {
  for (const stage of ['question', 'examples', 'end'] as const) {
    const closed = jest.fn();
    const view = await render(<Harness list={items(1)} onClosed={closed} />);
    if (stage === 'examples') {
      await press('例を見る');
      expect(screen.getAllByTestId('continue-example')).toHaveLength(2);
    }
    if (stage === 'end') {
      await press('言えた');
      expect(screen.getByTestId('continue-score').props.children).toBe('1 / 1 言えた');
    }
    await press('やめる');
    expect(closed).toHaveBeenCalledTimes(1);
    expect(screen.queryByTestId('continue-opening')).toBeNull();
    expect(screen.queryByTestId('continue-score')).toBeNull();
    await view.unmount();
  }
});

test('the look: what is tapped has a face and the border, the opening and the examples are only shown', async () => {
  const list = items();
  await render(<ContinueIt items={list} onClose={jest.fn()} />);
  expect(expectOneFlatLook()).toBeGreaterThan(0);
  const card = styleOf(screen.getByTestId('continue-card'));
  expect(card).toMatchObject({ backgroundColor: palette.card, borderRadius: RADIUS });
  for (const key of ['borderWidth', 'borderColor', 'borderTopWidth', 'borderBottomWidth', 'borderLeftWidth', 'borderRightWidth']) {
    expect(card[key]).toBeUndefined();
  }
  expect(styleOf(screen.getByTestId('continue-opening'))).toMatchObject({ ...fonts.phraseHeavy, fontSize: 36, color: palette.text });
  expect(Number(styleOf(screen.getByRole('button', { name: 'やめる' })).minHeight)).toBeGreaterThanOrEqual(44);
  expectButton('例を見る', 'outline');
  expectButton('言えなかった', 'secondary');
  expectButton('言えた', 'primary');
  expectEveryTextThemed();

  await press('例を見る');
  expect(expectOneFlatLook()).toBeGreaterThan(0);
  const panel = styleOf(screen.getByTestId('continue-examples'));
  expect(panel.backgroundColor).toBe(palette.flat);
  for (const key of ['borderWidth', 'borderColor', 'borderTopWidth', 'borderBottomWidth', 'borderLeftWidth', 'borderRightWidth']) {
    expect(panel[key]).toBeUndefined();
  }
  for (const example of screen.getAllByTestId('continue-example')) {
    expect(styleOf(example)).toMatchObject({ ...fonts.phrase, fontSize: 18, color: palette.text });
  }
  expectButton('言えなかった', 'secondary');
  expectButton('言えた', 'primary');
  expectEveryTextThemed();

  for (let i = 0; i < 10; i++) await press('言えた');
  expect(screen.getByTestId('continue-score')).toBeTruthy();
  expect(expectOneFlatLook()).toBeGreaterThan(0);
  expectButton('ホームへ', 'primary');
  expectEveryTextThemed();
});

// ---- Spec 140: the middle scrolls at large text sizes, so やめる stays on the screen (#576) ----

test('the card and the examples scroll; 残り and やめる stay above them and the marks below; the end has no scroll (spec 140)', async () => {
  await render(<ContinueIt items={items(1)} onClose={jest.fn()} />);
  for (const shown of [false, true]) {
    if (shown) await fireEvent.press(screen.getByText('例を見る'));
    const middle = screen.getByTestId('practice-middle');
    expect(middle.type).toBe('RCTScrollView');
    expect(within(middle).getByTestId('continue-card')).toBeTruthy();
    expect(within(middle).queryAllByTestId('continue-examples')).toHaveLength(shown ? 1 : 0);
    if (!shown) expect(within(middle).getByText('例を見る')).toBeTruthy();
    const column = middle.parent as unknown as TreeNode;
    const at = placeIn(column, middle);
    expect(within(middle).queryByText('やめる')).toBeNull();
    expect(placeIn(column, screen.getByTestId('remaining-pill'))).toBeLessThan(at);
    expect(placeIn(column, screen.getByText('やめる'))).toBeLessThan(at);
    expect(placeIn(column, screen.getByText('言えなかった'))).toBeGreaterThan(at);
    expect(placeIn(column, screen.getByText('言えた'))).toBeGreaterThan(at);
  }
  await fireEvent.press(screen.getByText('言えた'));
  expect(screen.getByTestId('continue-score')).toBeTruthy();
  expect(screen.queryByTestId('practice-middle')).toBeNull();
});

// ---- Spec 206: the model, the finished sentence of a short core with one chunk after it (#806) ----

describe('the model of 続きを言う (spec 206)', () => {
  const { continueItemOf } = require('./practiceSelection') as typeof import('./practiceSelection');
  const { CHUNK_EXTENSIONS } = require('./phraseSets/chunkExtensions') as typeof import('./phraseSets/chunkExtensions');

  test('例を見る shows the model first, in heavy type, then the two sentences; an item with no model shows the two sentences only (spec 206)', async () => {
    const withModel = usable.slice(0, 2).map((c) => continueItemOf(c));
    await render(<ContinueIt items={[withModel[0], items(2)[1]]} onClose={jest.fn()} />);
    expect(screen.queryByTestId('continue-model')).toBeNull();
    expect(screen.queryByText(withModel[0].model!)).toBeNull();
    await press('例を見る');
    const model = screen.getByTestId('continue-model');
    expect(model.props.children).toBe(CHUNK_EXTENSIONS[usable[0].id].target);
    expect(styleOf(model)).toMatchObject({ ...fonts.phraseHeavy, fontSize: 18, color: palette.text });
    expect(texts().filter((t) => /[.?]$/.test(t) && !t.endsWith('...'))).toEqual([withModel[0].model, ...withModel[0].examples]);
    expect(japaneseOutsideFixed()).toEqual([]);
    await press('言えた');
    await press('例を見る');
    expect(screen.queryByTestId('continue-model')).toBeNull();
    expect(screen.getAllByTestId('continue-example')).toHaveLength(2);
  });
});
