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
  expect(SCENES[3].chunkIds).toEqual(['came-across', 'recently-ive-been', 'looking-forward-to', 'feel-like']);

  const all = SCENES.flatMap((s) => s.chunkIds);
  const known = CHUNK_SET.chunks.map((c) => c.id);
  expect(all).toHaveLength(known.length);
  expect([...all].sort()).toEqual([...known].sort());
  expect(new Set(all).size).toBe(all.length);
});
