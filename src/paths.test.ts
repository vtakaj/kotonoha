import { PATH_SCENES, PRACTICE_MODES, STEPS, exampleOf, type PracticeMode } from './paths';
import { patternWords } from './patternWords';
import { CHUNK_EXAMPLES } from './phraseSets/chunkExamples';
import { CHUNK_SET } from './phraseSets/chunkSet';
import { selectChallenge, selectContinue, selectPatterns, selectSceneSay } from './practiceSelection';
import type { Phrase } from './storage/types';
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
