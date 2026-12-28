import { PATH_SCENES, PRACTICE_MODES, STEPS, currentScene, entriesOfScene, exampleOf, recommendedScene, saidPatterns, type PracticeMode } from './paths';
import { patternWords } from './patternWords';
import { CHUNK_EXAMPLES } from './phraseSets/chunkExamples';
import { CHUNK_SET } from './phraseSets/chunkSet';
import { selectChallenge, selectContinue, selectPatterns, selectSceneSay } from './practiceSelection';
import type { Attempt, Phrase } from './storage/types';
import { swapCardsOf } from './swapCards';

// The entries the app builds when the chunk set is on (one per sentence), for the patterns given.
const entriesOf = (chunkIds: string[]) =>
  CHUNK_SET.chunks
    .filter((c) => chunkIds.includes(c.id))
    .flatMap((c) =>
      c.phrases.map((p, i) => {
        const phrase: Phrase = { id: `${c.id}-${i}`, native: p.native, target: p.target, nativeLang: 'ja', targetLang: 'en', createdAt: '' };
        return { chunkId: c.id, phrase };
      }),
    );

// How many questions each practice gives for the patterns of a scene, with the data the app has and nothing tried yet.
const QUESTIONS: Record<PracticeMode, (chunkIds: string[]) => number> = {
  pattern: (ids) => selectPatterns(entriesOf(ids), []).length,
  swap: (ids) => ids.flatMap((id) => swapCardsOf(id)).length,
  continue: (ids) => selectContinue(entriesOf(ids), () => 0).length,
  say: (ids) => selectSceneSay(entriesOf(ids), () => 0).length,
  challenge: (ids) => selectChallenge(entriesOf(ids), []).length,
};

describe('scenes × steps (spec 175)', () => {
  test('two scenes, 仕事 and 日常生活, with unique ids and the patterns of the scenes of 型をえらぶ', () => {
    expect(PATH_SCENES.map((s) => [s.id, s.name, s.icon, s.chunkIds.length])).toEqual([
      ['work', '仕事', 'calendar', 27],
      ['daily', '日常生活', 'bubble', 10],
    ]);
    expect(new Set(PATH_SCENES.map((s) => s.id)).size).toBe(PATH_SCENES.length);
    expect(new Set(STEPS.map((s) => s.id)).size).toBe(STEPS.length);
  });

  test('every pattern of the chunk set sits in at least one scene; a scene holds each of its patterns once', () => {
    const known = new Set(CHUNK_SET.chunks.map((c) => c.id));
    const placed = new Set(PATH_SCENES.flatMap((s) => s.chunkIds));
    expect(CHUNK_SET.chunks.filter((c) => !placed.has(c.id)).map((c) => c.id)).toEqual([]);
    for (const scene of PATH_SCENES) {
      expect(scene.chunkIds.filter((id) => !known.has(id))).toEqual([]);
      expect(new Set(scene.chunkIds).size).toBe(scene.chunkIds.length);
    }
  });

  test('the four steps, in order, are made of the practices that exist, each practice in one step', () => {
    expect(STEPS.map((s) => [s.name, s.modes.map((m) => PRACTICE_MODES[m])])).toEqual([
      ['基本のひとこと', ['型で言う']],
      ['表現を広げる', ['替えて言う']],
      ['会話で使う', ['続きを言う', '質問に答える']],
      ['実践', ['3秒で言える？']],
    ]);
    const used = STEPS.flatMap((s) => s.modes);
    expect([...used].sort()).toEqual(Object.keys(PRACTICE_MODES).sort());
  });

  test('every step of every scene has questions with the data the app has', () => {
    const empty = PATH_SCENES.flatMap((scene) =>
      STEPS.flatMap((step) => step.modes.filter((m) => QUESTIONS[m](scene.chunkIds) === 0).map((m) => `${scene.id}/${step.id}/${m}`)),
    );
    expect(empty).toEqual([]);
  });

  test('the example of a scene is the sentence of CHUNK_EXAMPLES of one of its own patterns', () => {
    for (const scene of PATH_SCENES) {
      expect(scene.chunkIds).toContain(scene.example);
      const example = exampleOf(scene);
      expect(example).toBe(CHUNK_EXAMPLES[scene.example]);
      const chunk = CHUNK_SET.chunks.find((c) => c.id === scene.example)!;
      expect(patternWords(chunk.pattern, example!.target)).toBeDefined();
    }
    expect(PATH_SCENES.map((s) => exampleOf(s)?.target)).toEqual(["I'll walk you through the plan.", "I'm looking forward to the holidays."]);
  });
});

// Spec 176: the scene of 今日の練習. All the sentences of every pattern, as the app builds them with the chunk set on.
const ALL = entriesOf(CHUNK_SET.chunks.map((c) => c.id));
const WORK = PATH_SCENES[0].chunkIds;
// One saved try for the first sentence of each pattern given.
const tries = (chunkIds: string[], result: Attempt['result'] = 'ok'): Attempt[] =>
  chunkIds.map((id, i) => ({ id: `t${i}`, phraseId: `${id}-0`, result, at: '2026-12-01T09:00:00.000Z' }));

describe('the chosen scene, and the example of a scene (spec 176)', () => {
  test('a pattern counts as said once one of its sentences has a saved 言えた; a miss, or a try of a phrase of no pattern, does not count', () => {
    const [a, b, c] = WORK;
    const attempts = [
      ...tries([a]),
      ...tries([b], 'ng'),
      { id: 'x', phraseId: `${c}-1`, result: 'ng', at: '2026-12-01T09:00:00.000Z' },
      { id: 'y', phraseId: `${c}-1`, result: 'ok', at: '2026-12-02T09:00:00.000Z' },
      { id: 'z', phraseId: 'my-own-phrase', result: 'ok', at: '2026-12-02T09:00:00.000Z' },
    ] satisfies Attempt[];
    expect([...saidPatterns({ entries: ALL, attempts })].sort()).toEqual([a, c].sort());
    expect(saidPatterns({ entries: ALL, attempts: [] }).size).toBe(0);
  });

  test('the recommended scene has the most patterns not yet said; at equal counts it is the first scene', () => {
    const recommended = (attempts: Attempt[]) => recommendedScene({ entries: ALL, attempts }).id;
    // 27 against 10 left.
    expect(recommended([])).toBe('work');
    // 10 against 10: the first.
    expect(recommended(tries(WORK.slice(0, 17)))).toBe('work');
    // 9 against 10.
    expect(recommended(tries(WORK.slice(0, 18)))).toBe('daily');
    // Misses leave a pattern not yet said.
    expect(recommended(tries(WORK.slice(0, 18), 'ng'))).toBe('work');
    // With the chunk set off there are no sentences, so nothing is said.
    expect(recommendedScene({ entries: [], attempts: tries(WORK) }).id).toBe('work');
  });

  test('the current scene is the saved one when it is a scene; with nothing saved or an id that is not a scene, the recommended one', () => {
    const said = { entries: ALL, attempts: tries(WORK.slice(0, 18)) };
    expect(currentScene('work', said).id).toBe('work');
    expect(currentScene('daily', { entries: ALL, attempts: [] }).id).toBe('daily');
    expect(currentScene(null, said).id).toBe('daily');
    expect(currentScene('travel', said).id).toBe('daily');
    expect(currentScene(null, { entries: ALL, attempts: [] }).id).toBe('work');
  });

  test('the example of a scene is none of the sentences practised of its pattern (#736)', () => {
    for (const scene of PATH_SCENES) {
      const chunk = CHUNK_SET.chunks.find((c) => c.id === scene.example)!;
      expect(chunk.phrases.map((p) => p.target)).not.toContain(exampleOf(scene)!.target);
    }
  });
});

describe('the patterns of 今日の練習 (spec 178)', () => {
  test('the patterns of today are those of the scene while any of them is on; with none on, every pattern on (spec 178)', () => {
    const [work, daily] = PATH_SCENES;
    const on = entriesOf(['about-to', 'came-across', 'walk-you-through']);
    expect(entriesOfScene(work, on).map((e) => e.chunkId)).toEqual(['about-to', 'about-to', 'walk-you-through', 'walk-you-through']);
    expect(entriesOfScene(daily, on).map((e) => e.phrase.id)).toEqual(['came-across-0', 'came-across-1']);
    const workOnly = entriesOf(['about-to']);
    expect(entriesOfScene(daily, workOnly)).toEqual(workOnly);
    expect(entriesOfScene(work, [])).toEqual([]);
  });
});
