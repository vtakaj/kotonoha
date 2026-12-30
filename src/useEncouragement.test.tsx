import { act, fireEvent, render, screen, within } from '@testing-library/react-native';
import { AccessibilityInfo, Platform } from 'react-native';
import Challenge from './Challenge';
import ContinueIt from './ContinueIt';
import { styleOf } from './lookHelpers.testutil';
import { CHUNK_SET } from './phraseSets/chunkSet';
import Practice from './Practice';
import SceneSay from './SceneSay';
import { SCENE_QUESTIONS } from './sceneQuestions';
import type { Phrase } from './storage/types';
import { MAX_FONT_SCALE } from './textStyles';
import { palette } from './theme';
import { ENCOURAGEMENTS, pickEncouragement } from './useEncouragement';

jest.mock('./speech');

const phrase = (id: string, native: string, target: string): Phrase => ({
  id,
  native,
  target,
  nativeLang: 'ja',
  targetLang: 'en',
  createdAt: '2026-12-09T00:00:00.000Z',
});
const phrases = [phrase('a', 'おはよう', 'Good morning'), phrase('b', 'ありがとう', 'Thank you')];
const chunk = CHUNK_SET.chunks.find((c) => !c.pattern.startsWith('~') && SCENE_QUESTIONS.some((q) => q.chunkIds.includes(c.id)))!;
const patterns = [{ chunkId: chunk.id, pattern: chunk.pattern, gloss: '意味', phrases: [phrases[0]] }];

const advance = (ms: number) =>
  act(async () => {
    jest.advanceTimersByTime(ms);
  });
// Long enough for the whole answer of every phrase here.
const reveal = () => advance(11500);
const press = (name: string) => fireEvent.press(screen.getByRole('button', { name }));
// The mark of a phrase of Practice, after its answer; the save of jest.fn() settles in the act.
const mark = async (name: '言えた' | '言えなかった') => {
  await reveal();
  await press(name);
  await act(async () => {});
};
const line = () => screen.queryByTestId('encouragement')?.props.children ?? null;
const inMiddle = () => within(screen.getByTestId('practice-middle')).queryByTestId('encouragement') !== null;

let announce: jest.SpyInstance;
beforeEach(() => {
  jest.clearAllMocks();
  jest.useFakeTimers();
  jest.spyOn(Math, 'random').mockReturnValue(0);
  announce = jest.spyOn(AccessibilityInfo, 'announceForAccessibilityWithOptions').mockImplementation(() => {});
});
afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});

test('the twelve lines of encouragement are those of the issue, as written (spec 150)', () => {
  expect([...ENCOURAGEMENTS]).toEqual([
    'いいよ、その調子。詰まるのが練習だよ',
    '大丈夫、また出てくるからね',
    '間違えた分だけ、覚えやすくなるよ',
    '6割言えたら十分だよ',
    '口を動かした時点で前進だよ',
    '最初は言えないのが普通だよ',
    'のびしろ、見つけたね',
    '次はきっと口から出るよ',
    '恥ずかしくないよ、ここは練習室だよ',
    '言えなかったのは、覚えるチャンスだよ',
    'どんどん間違えていこう',
    'その一言が、次の一言目になるよ',
  ]);
});

test('a line is taken at random from all of them, and never the line before (spec 150)', () => {
  expect(ENCOURAGEMENTS.map((_, i) => pickEncouragement(null, () => i / 12))).toEqual([...ENCOURAGEMENTS]);
  for (const previous of ENCOURAGEMENTS) {
    const picked = Array.from({ length: 11 }, (_, i) => pickEncouragement(previous, () => i / 11));
    expect(picked).toEqual(ENCOURAGEMENTS.filter((l) => l !== previous));
  }
  expect(pickEncouragement(null, () => 0.999999)).toBe(ENCOURAGEMENTS[11]);
  // With no function given, Math.random is used.
  expect(pickEncouragement(null)).toBe(ENCOURAGEMENTS[0]);
});

test('practice: 言えなかった goes on at once, with no press and no wait, and a line stands on top of the next card (spec 150)', async () => {
  const onMark = jest.fn();
  await render(<Practice phrases={phrases} onMark={onMark} onClose={jest.fn()} />);
  expect(line()).toBeNull();
  await mark('言えなかった');
  // No timer has run since the press.
  expect(screen.getByText('ありがとう')).toBeTruthy();
  expect(line()).toBe(ENCOURAGEMENTS[0]);
  expect(inMiddle()).toBe(true);
  expect(screen.getByRole('button', { name: '答えを見る' })).toBeTruthy();
  expect(onMark).toHaveBeenCalledWith('a', 'ng', expect.any(Number));
  // It stays while the card is practised, up to the next mark.
  await reveal();
  expect(line()).toBe(ENCOURAGEMENTS[0]);
  await press('言えた');
  await act(async () => {});
  expect(screen.getByText('おはよう')).toBeTruthy();
  expect(line()).toBeNull();
});

test('practice: no line is shown twice in a row, also with 言えた between (spec 150)', async () => {
  await render(<Practice phrases={phrases} onMark={jest.fn()} onClose={jest.fn()} />);
  await mark('言えなかった');
  expect(line()).toBe(ENCOURAGEMENTS[0]);
  await mark('言えなかった');
  expect(line()).toBe(ENCOURAGEMENTS[1]);
  await mark('言えた');
  expect(line()).toBeNull();
  await mark('言えなかった');
  expect(line()).toBe(ENCOURAGEMENTS[0]);
});

test('practice: after the last mark, a 言えなかった shows its line on the end screen (spec 150)', async () => {
  await render(<Practice phrases={[phrases[0]]} onMark={jest.fn()} onClose={jest.fn()} />);
  // A missed phrase is shown three times.
  for (let i = 0; i < 3; i++) await mark('言えなかった');
  expect(screen.getByTestId('end-counts')).toBeTruthy();
  expect(line()).toBe(ENCOURAGEMENTS[0]);
});

test('practice in first-words mode: the line comes with the next card, after the same 1.5 seconds as before (spec 150)', async () => {
  await render(<Practice phrases={phrases} firstWordsOnly onMark={jest.fn()} onClose={jest.fn()} />);
  await mark('言えなかった');
  expect(screen.getByText('おはよう')).toBeTruthy();
  expect(line()).toBeNull();
  await advance(1499);
  expect(line()).toBeNull();
  await advance(1);
  expect(screen.getByText('ありがとう')).toBeTruthy();
  expect(line()).toBe(ENCOURAGEMENTS[0]);
});

test('practice: a failed save of 言えなかった shows no line until 次へ goes on (spec 150)', async () => {
  const onMark = jest.fn().mockRejectedValue(new Error('full'));
  await render(<Practice phrases={phrases} onMark={onMark} onClose={jest.fn()} />);
  await mark('言えなかった');
  expect(screen.getByText('記録できませんでした')).toBeTruthy();
  expect(line()).toBeNull();
  await press('次へ');
  expect(line()).toBe(ENCOURAGEMENTS[0]);
});

test('practice: after a failed save of 言えなかった, a もう一度 that saves goes on and shows the line (spec 151)', async () => {
  const onMark = jest.fn().mockRejectedValueOnce(new Error('full'));
  await render(<Practice phrases={phrases} onMark={onMark} onClose={jest.fn()} />);
  await mark('言えなかった');
  expect(screen.getByText('記録できませんでした')).toBeTruthy();
  expect(line()).toBeNull();
  await press('もう一度');
  await act(async () => {});
  expect(onMark).toHaveBeenCalledTimes(2);
  expect(onMark).toHaveBeenLastCalledWith('a', 'ng', expect.any(Number));
  expect(screen.queryByText('記録できませんでした')).toBeNull();
  expect(screen.getByText('ありがとう')).toBeTruthy();
  expect(line()).toBe(ENCOURAGEMENTS[0]);
  expect(inMiddle()).toBe(true);
});

test('practice: the line shows also on the pattern card, when that is what comes next (spec 150)', async () => {
  const two = [{ ...patterns[0], chunkId: 'none', phrases: [phrases[0]] }, { ...patterns[0], chunkId: 'none-2', phrases: [phrases[1]] }];
  await render(<Practice patterns={two} onMark={jest.fn()} onClose={jest.fn()} />);
  await advance(3000);
  await mark('言えなかった');
  expect(screen.getByTestId('pattern-card')).toBeTruthy();
  expect(inMiddle()).toBe(true);
  expect(line()).toBe(ENCOURAGEMENTS[0]);
});

test('practice: on the steps of 続きを言う and 場面で言う, 言えなかった shows a line and 言えた none (spec 150)', async () => {
  await render(<Practice patterns={patterns} noCard talkSteps onMark={jest.fn()} onClose={jest.fn()} />);
  await mark('言えた');
  // The extension of the pattern comes between the sentence and the steps (spec 204).
  await mark('言えた');
  expect(screen.getByTestId('talk-label')).toBeTruthy();
  await press('言えなかった');
  expect(screen.getByTestId('talk-label')).toBeTruthy();
  expect(line()).toBe(ENCOURAGEMENTS[0]);
  await press('言えた');
  expect(screen.getByTestId('end-counts')).toBeTruthy();
  expect(line()).toBeNull();
});

test('3秒チャレンジ: 言えなかった shows a line on the next card and after the last one; 言えた shows none (spec 150)', async () => {
  const items = phrases.map((p) => ({ pattern: chunk.pattern, phrase: p }));
  await render(<Challenge items={[...items, ...items]} onClose={jest.fn()} />);
  await advance(3000);
  await press('言えなかった');
  expect(line()).toBe(ENCOURAGEMENTS[0]);
  expect(inMiddle()).toBe(true);
  await advance(3000);
  await press('言えた');
  expect(line()).toBeNull();
  await advance(3000);
  await press('言えなかった');
  expect(line()).toBe(ENCOURAGEMENTS[1]);
  await advance(3000);
  await press('言えなかった');
  expect(screen.getByTestId('challenge-score')).toBeTruthy();
  expect(line()).toBe(ENCOURAGEMENTS[0]);
});

const continueItems = [1, 2].map((i) => ({ chunkId: `c${i}`, opening: `Opening ${i}...`, examples: ['One.', 'Two.'] }));
const sayItems = SCENE_QUESTIONS.slice(0, 2).map((q) => ({ sceneId: q.sceneId, question: q.question, examples: ['One.'] }));

test.each([
  ['続きを言う', () => <ContinueIt items={continueItems} onClose={jest.fn()} />, 'continue-score'],
  ['場面で言う', () => <SceneSay items={sayItems} onClose={jest.fn()} />, 'say-score'],
])('%s: 言えなかった shows a line on the next card and after the last one (spec 150)', async (_name, view, score) => {
  await render(view());
  expect(line()).toBeNull();
  await press('言えなかった');
  expect(line()).toBe(ENCOURAGEMENTS[0]);
  expect(inMiddle()).toBe(true);
  await press('言えなかった');
  expect(screen.getByTestId(score)).toBeTruthy();
  expect(line()).toBe(ENCOURAGEMENTS[1]);
});

test('the line is small soft text capped at MAX_FONT_SCALE, with nothing to press; VoiceOver is told it, queued (spec 150)', async () => {
  await render(<ContinueIt items={continueItems} onClose={jest.fn()} />);
  await press('言えた');
  expect(announce).not.toHaveBeenCalled();
  await screen.unmount();
  await render(<ContinueIt items={continueItems} onClose={jest.fn()} />);
  await press('言えなかった');
  expect(announce.mock.calls).toEqual([[ENCOURAGEMENTS[0], { queue: true }]]);
  const shown = screen.getByTestId('encouragement');
  expect(shown.props.maxFontSizeMultiplier).toBe(MAX_FONT_SCALE);
  expect(shown.props.accessibilityLiveRegion).toBe('polite');
  expect(shown.props.onPress).toBeUndefined();
  expect(styleOf(shown)).toMatchObject({ color: palette.textSoft, fontSize: 14, textAlign: 'center' });
});

test('on Android the live region alone reads the line, so it is not read twice (spec 150)', async () => {
  jest.replaceProperty(Platform, 'OS', 'android');
  await render(<ContinueIt items={continueItems} onClose={jest.fn()} />);
  await press('言えなかった');
  expect(screen.getByTestId('encouragement').props.accessibilityLiveRegion).toBe('polite');
  expect(announce).not.toHaveBeenCalled();
});
