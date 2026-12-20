import { CHUNK_SET } from './phraseSets/chunkSet';
import { SCENES } from './scenes';

test('every pattern has one scene', () => {
  expect(SCENES.map((s) => [s.id, s.name])).toEqual([
    ['meeting', '会議で'],
    ['progress', '進み具合を伝える'],
    ['thoughts', '考えを伝える'],
    ['chat', '雑談で'],
    ['travel', '旅行で'],
  ]);
  expect(SCENES.map((s) => s.chunkIds.length)).toEqual([7, 11, 6, 4, 4]);
  expect(SCENES.map((s) => s.chunkIds)).toEqual([
    ['couldnt-make-it-to', 'walk-you-through', 'wrap-up-and-move-on', 'let-me-confirm', 'what-do-you-mean-by', 'check-and-get-back', 'say-again'],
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
    ['came-across', 'recently-ive-been', 'looking-forward-to', 'feel-like'],
    ['takes-about', 'first-time', 'recommendation-for', 'more-slowly'],
  ]);

  const all = SCENES.flatMap((s) => s.chunkIds);
  const known = CHUNK_SET.chunks.map((c) => c.id);
  expect(all).toHaveLength(known.length);
  expect([...all].sort()).toEqual([...known].sort());
  expect(new Set(all).size).toBe(all.length);
});
