import { CHUNK_SWAPS } from './phraseSets/chunkSwaps';
import { SWAP_CARDS, SWAP_LABELS, swapCardsOf } from './swapCards';

test('SWAP_CARDS is 3; swapCardsOf gives the first swaps of a chunk as phrases never stored, and none for a pattern not in the chunk set (spec 128)', () => {
  expect(SWAP_CARDS).toBe(3);
  const cards = swapCardsOf('about-to');
  expect(cards.map((c) => c.kind)).toEqual(['subject', 'tense', 'part']);
  expect(cards.map((c) => [c.phrase.native, c.phrase.target])).toEqual(CHUNK_SWAPS['about-to'].map((s) => [s.native, s.target]));
  expect(cards.every((c) => c.phrase.id.startsWith('swap:about-to:'))).toBe(true);
  expect(new Set(cards.map((c) => c.phrase.id)).size).toBe(3);
  expect(swapCardsOf('about-to', 2).map((c) => c.kind)).toEqual(['subject', 'tense']);
  expect(swapCardsOf('about-to', 0)).toEqual([]);
  expect(swapCardsOf('not-a-chunk')).toEqual([]);
  expect(SWAP_LABELS).toEqual({ subject: '主語', tense: '時制', part: '〜の部分' });
});
