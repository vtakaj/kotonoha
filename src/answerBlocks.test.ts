import { answerBlocks } from './answerBlocks';
import { splitWords } from './chunks';
import { CHUNK_SET } from './phraseSets/chunkSet';
import { CHUNK_SWAPS } from './phraseSets/chunkSwaps';
import { DEFAULT_SET } from './phraseSets/defaultSet';

describe('the blocks of the delayed display (spec 200)', () => {
  it('a sentence of the chunk set with a core is two blocks, the core and then the whole; one with no core is one block (spec 200)', () => {
    for (const p of CHUNK_SET.chunks.flatMap((c) => c.phrases)) {
      const n = splitWords(p.target).length;
      const expected = p.core === undefined ? [n] : [splitWords(p.core).length, n];
      expect([p.target, answerBlocks(p.target)]).toEqual([p.target, expected]);
    }
    expect(answerBlocks("I'll be out all day on Friday.")).toEqual([3, 7]);
    expect(answerBlocks("I'm about to make a call.")).toEqual([6]);
  });

  it("any other sentence has no blocks and keeps the word at a time: the learner's own, another set, a swap, a sentence of the chunk set changed by a word (spec 200)", () => {
    expect(answerBlocks('Nice to meet you')).toBeUndefined();
    expect(answerBlocks('Hello')).toBeUndefined();
    expect(answerBlocks("I'll be out all day on Monday.")).toBeUndefined();
    expect(answerBlocks("  I'll be out all day on Friday.")).toBeUndefined();
    for (const p of [...DEFAULT_SET.phrases, ...Object.values(CHUNK_SWAPS).flat()]) {
      expect([p.target, answerBlocks(p.target)]).toEqual([p.target, undefined]);
    }
  });
});
