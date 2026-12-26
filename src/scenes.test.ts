import { CHUNK_SET } from './phraseSets/chunkSet';
import { SCENE_QUESTIONS } from './sceneQuestions';
import { SCENES } from './scenes';
import { CHUNKS_ADDED_IN_V13 } from './storage/phraseSets';
import { continueStepOf, sceneStepOf } from './talkSteps';

test('every pattern has one scene', () => {
  expect(SCENES.map((s) => [s.id, s.name])).toEqual([
    ['meeting', '会議で'],
    ['progress', '進み具合を伝える'],
    ['thoughts', '考えを伝える'],
    ['chat', '雑談で'],
    ['travel', '旅行で'],
  ]);
  expect(SCENES.map((s) => s.chunkIds.length)).toEqual([10, 11, 6, 5, 5]);
  expect(SCENES.map((s) => s.chunkIds)).toEqual([
    [
      'couldnt-make-it-to',
      'walk-you-through',
      'wrap-up-and-move-on',
      'let-me-confirm',
      'what-do-you-mean-by',
      'check-and-get-back',
      'say-again',
      'what-do-you-think-about',
      'why-dont-we',
      'when-can-you',
    ],
    [
      'about-to',
      'still-working-on',
      'figuring-out-how-to',
      'planning-to',
      'still-looking-for',
      'be-out',
      'keep-doing',
      'nothing-has-changed-on',
      'havent-yet',
      'once-we-know',
      'waiting-for',
    ],
    ['depends-on', 'hard-part-is', 'ideally', 'wondering-if', 'looks-like-theres', 'turned-out-to-be'],
    ['came-across', 'recently-ive-been', 'looking-forward-to', 'feel-like', 'how-was'],
    ['takes-about', 'first-time', 'recommendation-for', 'more-slowly', 'where-is'],
  ]);

  const all = SCENES.flatMap((s) => s.chunkIds);
  const known = CHUNK_SET.chunks.map((c) => c.id);
  expect(all).toHaveLength(known.length);
  expect([...all].sort()).toEqual([...known].sort());
  expect(new Set(all).size).toBe(all.length);
});

test('the five patterns of spec 157 are in 会議で, 雑談で and 旅行で; no question of 質問に答える lists them, so their ladder skips 場面で言う (spec 157)', () => {
  const sceneOf = (id: string) => SCENES.find((s) => s.chunkIds.includes(id))?.id;
  expect(['what-do-you-think-about', 'why-dont-we', 'when-can-you', 'where-is', 'how-was'].map(sceneOf)).toEqual([
    'meeting',
    'meeting',
    'meeting',
    'travel',
    'chat',
  ]);
  expect(SCENE_QUESTIONS).toHaveLength(22);
  const listed = SCENE_QUESTIONS.flatMap((q) => q.chunkIds);
  for (const id of CHUNKS_ADDED_IN_V13) expect(listed).not.toContain(id);
  // So a ladder of one of them has 続きを言う and skips 場面で言う.
  expect(CHUNKS_ADDED_IN_V13.map((id) => continueStepOf(id)?.opening)).toEqual([
    'What do you think about...',
    "Why don't we...",
    'When can you...',
    'Where is...',
    'How was...',
  ]);
  expect(CHUNKS_ADDED_IN_V13.map((id) => sceneStepOf(id))).toEqual([undefined, undefined, undefined, undefined, undefined]);
});
