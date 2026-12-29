import { useState } from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react-native';
import { type TreeNode, expectButton, expectEveryTextThemed, expectOneFlatLook, placeIn, styleOf } from './lookHelpers.testutil';
import { CHUNK_SET } from './phraseSets/chunkSet';
import type { SceneSayItem } from './practiceSelection';
import SceneSay from './SceneSay';
import { SAY_HEADING, SCENE_LOOKS, SCENE_QUESTIONS } from './sceneQuestions';
import { SCENE_COLOURS, SCENES } from './scenes';
import { fonts, palette, PILL, RADIUS } from './theme';

const chunkOf = (id: string) => CHUNK_SET.chunks.find((c) => c.id === id)!;

// The examples as the rule of the spec gives them: the first sentence of each of the first two chunks, or both of one.
const examplesOf = (chunkIds: string[]) =>
  chunkIds.length === 1 ? chunkOf(chunkIds[0]).phrases.map((p) => p.target) : chunkIds.slice(0, 2).map((id) => chunkOf(id).phrases[0].target);

// Ten questions, taken across the scenes (every second one of the 22), each with its scene and its examples.
const items = (count = 10): SceneSayItem[] =>
  SCENE_QUESTIONS.filter((_, i) => i % 2 === 0)
    .slice(0, count)
    .map((q) => ({ sceneId: q.sceneId, question: q.question, examples: examplesOf(q.chunkIds) }));

const questionOf = (item: SceneSayItem) => SCENE_QUESTIONS.find((q) => q.question === item.question)!;

const JAPANESE = /[぀-ヿ㐀-鿿]/;
// Spec 164: the heading 英語で答えよう and the Japanese names of the scenes are fixed labels too.
const FIXED = ['やめる', '例を見る', '言えなかった', '言えた', 'おつかれさま', 'ホームへ', SAY_HEADING, ...SCENES.map((s) => s.name)];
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
const questionText = () => screen.getByTestId('say-question').props.children;
const NO_BORDER = ['borderWidth', 'borderColor', 'borderTopWidth', 'borderBottomWidth', 'borderLeftWidth', 'borderRightWidth'];

function Harness({ list, onClosed }: { list: SceneSayItem[]; onClosed?: () => void }) {
  const [open, setOpen] = useState(true);
  return open ? (
    <SceneSay
      items={list}
      onClose={() => {
        setOpen(false);
        onClosed?.();
      }}
    />
  ) : null;
}

test('the items are ten questions of the scenes, with two sentences of the chunks of their scene', () => {
  const list = items();
  expect(list).toHaveLength(10);
  expect(new Set(list.map((i) => i.question)).size).toBe(10);
  for (const item of list) {
    const q = questionOf(item);
    expect(item.sceneId).toBe(q.sceneId);
    const scene = SCENES.find((s) => s.id === item.sceneId)!;
    expect(item.examples).toHaveLength(2);
    const sentences = q.chunkIds.flatMap((id) => chunkOf(id).phrases.map((p) => p.target));
    for (const example of item.examples) {
      expect(sentences).toContain(example);
      const owner = CHUNK_SET.chunks.find((c) => c.phrases.some((p) => p.target === example))!;
      expect(scene.chunkIds).toContain(owner.id);
    }
  }
});

test('the scene and the English question only: no Japanese but the fixed labels, and no example yet', async () => {
  const list = items();
  await render(<SceneSay items={list} onClose={jest.fn()} />);
  const q = questionOf(list[0]);
  expect(screen.getByText('残り 10')).toBeTruthy();
  expect(screen.getByTestId('say-scene-label').props.children).toBe(SCENE_LOOKS[list[0].sceneId].label);
  expect(questionText()).toBe(list[0].question);
  expect(screen.getByTestId('say-scene-mark')).toBeTruthy();
  expect(screen.queryByTestId('say-examples')).toBeNull();
  expect(screen.queryByTestId('say-example')).toBeNull();
  for (const example of list[0].examples) expect(screen.queryByText(example)).toBeNull();
  for (const id of q.chunkIds) {
    const chunk = chunkOf(id);
    for (const p of chunk.phrases) expect(screen.queryByText(p.native)).toBeNull();
    expect(screen.queryByText(chunk.gloss)).toBeNull();
  }
  expect(screen.getByText(SCENES.find((s) => s.id === list[0].sceneId)!.name)).toBeTruthy();
  expect(screen.getByRole('button', { name: '例を見る' })).toBeTruthy();
  expect(japaneseOutsideFixed()).toEqual([]);
  expect(enabled('言えた')).toBe(true);
  expect(enabled('言えなかった')).toBe(true);
});

test('例を見る shows two sentences of the chunks of the scene, still with no Japanese', async () => {
  const list = items();
  await render(<SceneSay items={list} onClose={jest.fn()} />);
  await press('例を見る');
  const q = questionOf(list[0]);
  const sentences = q.chunkIds.flatMap((id) => chunkOf(id).phrases.map((p) => p.target));
  expect(screen.getByTestId('say-examples')).toBeTruthy();
  const shown = screen.getAllByTestId('say-example').map((n) => n.props.children);
  expect(shown).toEqual(list[0].examples);
  expect(shown).toHaveLength(2);
  for (const s of shown) expect(sentences).toContain(s);
  expect(screen.queryByRole('button', { name: '例を見る' })).toBeNull();
  expect(screen.queryByText('例を見る')).toBeNull();
  expect(questionText()).toBe(list[0].question);
  expect(japaneseOutsideFixed()).toEqual([]);
  expect(enabled('言えた')).toBe(true);
  expect(enabled('言えなかった')).toBe(true);
});

test('a mark goes to the next question, with its examples hidden again', async () => {
  const list = items();
  await render(<SceneSay items={list} onClose={jest.fn()} />);
  await press('例を見る');
  expect(screen.getAllByTestId('say-example')).toHaveLength(2);
  await press('言えた');
  expect(screen.getByText('残り 9')).toBeTruthy();
  expect(questionText()).toBe(list[1].question);
  expect(screen.queryByTestId('say-examples')).toBeNull();
  for (const example of list[0].examples) expect(screen.queryByText(example)).toBeNull();
  expect(screen.getByRole('button', { name: '例を見る' })).toBeTruthy();

  // A mark without looking at the examples goes on too.
  await press('言えなかった');
  expect(screen.getByText('残り 8')).toBeTruthy();
  expect(questionText()).toBe(list[2].question);
  expect(screen.queryByTestId('say-examples')).toBeNull();

  // The screen takes only the items and the way to close it (the type check rejects another prop).
  // @ts-expect-error SceneSay takes no save callback
  const withSave = <SceneSay items={list} onClose={jest.fn()} onMark={jest.fn()} />;
  expect(withSave.props.onMark).toBeDefined();
});

test('ten questions, then the end with the count of 言えた, and ホームへ closes it', async () => {
  const onClose = jest.fn();
  const list = items();
  await render(<SceneSay items={list} onClose={onClose} />);
  for (let i = 0; i < 10; i++) {
    expect(screen.getByText(`残り ${10 - i}`)).toBeTruthy();
    expect(questionText()).toBe(list[i].question);
    await press(i < 6 ? '言えた' : '言えなかった');
  }
  expect(screen.getByText('おつかれさま')).toBeTruthy();
  expect(screen.getByTestId('say-score').props.children).toBe('6 / 10 言えた');
  expect(screen.getAllByTestId('leaf-mark', { includeHiddenElements: true })).toHaveLength(1);
  expect(screen.queryByTestId('say-question')).toBeNull();
  expect(screen.queryByRole('button', { name: '言えた' })).toBeNull();
  expect(onClose).not.toHaveBeenCalled();
  await press('ホームへ');
  expect(onClose).toHaveBeenCalledTimes(1);
});

test('fewer questions give a shorter round', async () => {
  const list = items(3);
  expect(list).toHaveLength(3);
  await render(<SceneSay items={list} onClose={jest.fn()} />);
  expect(screen.getByText('残り 3')).toBeTruthy();
  await press('言えた');
  expect(screen.getByText('残り 2')).toBeTruthy();
  await press('言えなかった');
  expect(screen.getByText('残り 1')).toBeTruthy();
  await press('言えた');
  expect(screen.getByText('おつかれさま')).toBeTruthy();
  expect(screen.getByTestId('say-score').props.children).toBe('2 / 3 言えた');
});

test('やめる closes it on a question, with the examples shown, and on the end screen', async () => {
  for (const stage of ['question', 'examples', 'end'] as const) {
    const closed = jest.fn();
    const view = await render(<Harness list={items(1)} onClosed={closed} />);
    if (stage === 'examples') {
      await press('例を見る');
      expect(screen.getAllByTestId('say-example')).toHaveLength(2);
    }
    if (stage === 'end') {
      await press('言えた');
      expect(screen.getByTestId('say-score').props.children).toBe('1 / 1 言えた');
    }
    await press('やめる');
    expect(closed).toHaveBeenCalledTimes(1);
    expect(screen.queryByTestId('say-question')).toBeNull();
    expect(screen.queryByTestId('say-score')).toBeNull();
    await view.unmount();
  }
});

test('the scene mark: an existing icon where one fits, else a dot, in a ring of the scene\'s colour', async () => {
  for (const scene of SCENES) {
    const q = SCENE_QUESTIONS.find((x) => x.sceneId === scene.id)!;
    const item = { sceneId: scene.id, question: q.question, examples: examplesOf(q.chunkIds) };
    const view = await render(<SceneSay items={[item]} onClose={jest.fn()} />);
    const mark = screen.getByTestId('say-scene-mark');
    expect(styleOf(mark)).toMatchObject({
      width: 96,
      height: 96,
      borderRadius: PILL,
      backgroundColor: palette.card,
      borderWidth: 6,
      borderColor: SCENE_COLOURS[scene.id],
    });
    expect(SCENE_COLOURS[scene.id]).not.toBe(palette.text);
    const icon = SCENE_LOOKS[scene.id].icon;
    if (icon) {
      const drawn = within(mark).getByTestId(`icon-${icon}`, { includeHiddenElements: true });
      expect(drawn.props.width).toBe(48);
      expect(within(mark).queryByTestId('say-scene-dot')).toBeNull();
    } else {
      expect(within(mark).queryByTestId(/^icon-/, { includeHiddenElements: true })).toBeNull();
      expect(styleOf(within(mark).getByTestId('say-scene-dot'))).toMatchObject({
        width: 24,
        height: 24,
        backgroundColor: SCENE_COLOURS[scene.id],
      });
    }
    expect(styleOf(screen.getByTestId('say-scene-label'))).toMatchObject({ ...fonts.heavy, fontSize: 20, color: palette.text });
    await view.unmount();
  }
  expect(SCENE_LOOKS.meeting.icon).toBe('calendar');
  expect(SCENE_LOOKS.progress.icon).toBe('refresh');
});

test('the look: what is tapped has a face and the border, the scene, the question and the examples are only shown', async () => {
  const list = items();
  await render(<SceneSay items={list} onClose={jest.fn()} />);
  expect(expectOneFlatLook()).toBeGreaterThan(0);
  const card = styleOf(screen.getByTestId('say-card'));
  expect(card).toMatchObject({ backgroundColor: palette.card, borderRadius: RADIUS });
  for (const key of NO_BORDER) expect(card[key]).toBeUndefined();
  expect(styleOf(screen.getByTestId('say-question'))).toMatchObject({ ...fonts.phraseHeavy, fontSize: 30, color: palette.text });
  expect(Number(styleOf(screen.getByRole('button', { name: 'やめる' })).minHeight)).toBeGreaterThanOrEqual(44);
  expectButton('例を見る', 'outline');
  expectButton('言えなかった', 'secondary');
  expectButton('言えた', 'primary');
  expectEveryTextThemed();

  await press('例を見る');
  expect(expectOneFlatLook()).toBeGreaterThan(0);
  const panel = styleOf(screen.getByTestId('say-examples'));
  expect(panel.backgroundColor).toBe(palette.flat);
  for (const key of NO_BORDER) expect(panel[key]).toBeUndefined();
  for (const example of screen.getAllByTestId('say-example')) {
    expect(styleOf(example)).toMatchObject({ ...fonts.phrase, fontSize: 18, color: palette.text });
  }
  expectButton('言えなかった', 'secondary');
  expectButton('言えた', 'primary');
  expectEveryTextThemed();

  for (let i = 0; i < 10; i++) await press('言えた');
  expect(screen.getByTestId('say-score')).toBeTruthy();
  expect(expectOneFlatLook()).toBeGreaterThan(0);
  expectButton('ホームへ', 'primary');
  expectEveryTextThemed();
});

// ---- Spec 140: the middle scrolls at large text sizes, so やめる stays on the screen (#576) ----

test('the card and the examples scroll; 残り and やめる stay above them and the marks below; the end has no scroll (spec 140)', async () => {
  await render(<SceneSay items={items(1)} onClose={jest.fn()} />);
  for (const shown of [false, true]) {
    if (shown) await fireEvent.press(screen.getByText('例を見る'));
    const middle = screen.getByTestId('practice-middle');
    expect(middle.type).toBe('RCTScrollView');
    expect(within(middle).getByTestId('say-scene-mark')).toBeTruthy();
    expect(within(middle).getByTestId('say-scene-label')).toBeTruthy();
    expect(within(middle).getByTestId('say-card')).toBeTruthy();
    expect(within(middle).queryAllByTestId('say-examples')).toHaveLength(shown ? 1 : 0);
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
  expect(screen.getByTestId('say-score')).toBeTruthy();
  expect(screen.queryByTestId('practice-middle')).toBeNull();
});

// ---- Spec 164: the scene in Japanese, as on 型をえらぶ, and 英語で答えよう (#603) ----

describe('the scene named as on 型をえらぶ, and what to do (spec 164)', () => {
  test('each scene is named by its Japanese name on 型をえらぶ under a mark in the colour of its chip, with no English name; 英語で答えよう stands between the name and the question, uncapped and in the style of 自分の言葉で続けよう (spec 164)', async () => {
    const english = ['At a meeting', 'Giving an update', 'Sharing your thoughts', 'Small talk', 'Traveling'];
    for (const scene of SCENES) {
      const q = SCENE_QUESTIONS.find((x) => x.sceneId === scene.id)!;
      const view = await render(<SceneSay items={[{ sceneId: scene.id, question: q.question, examples: examplesOf(q.chunkIds) }]} onClose={jest.fn()} />);
      const label = screen.getByTestId('say-scene-label');
      expect(label.props.children).toBe(scene.name);
      expect(styleOf(screen.getByTestId('say-scene-mark')).borderColor).toBe(SCENE_COLOURS[scene.id]);
      const heading = screen.getByTestId('say-heading');
      expect(heading.props.children).toBe('英語で答えよう');
      expect(styleOf(heading)).toMatchObject({ ...fonts.heavy, fontSize: 24, color: palette.text, textAlign: 'center' });
      expect(heading.props.maxFontSizeMultiplier).toBeUndefined();
      expect(label.props.maxFontSizeMultiplier).toBeUndefined();
      const order = texts();
      expect(order.indexOf(scene.name)).toBeLessThan(order.indexOf('英語で答えよう'));
      expect(order.indexOf('英語で答えよう')).toBeLessThan(order.indexOf(q.question));
      for (const name of english) expect(screen.queryByText(name)).toBeNull();
      expect(within(screen.getByTestId('practice-middle')).getByTestId('say-heading')).toBe(heading);
      await view.unmount();
    }
  });
});
