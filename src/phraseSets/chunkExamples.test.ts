import { patternWords } from '../patternWords';
import { CHUNK_EXAMPLES } from './chunkExamples';
import { CHUNK_SET } from './chunkSet';
import { CHUNK_SWAPS } from './chunkSwaps';

const plain = (s: string) => s.trim().toLowerCase();

test('every pattern of the chunk set has one example that follows it and is none of its phrases or swaps (spec 130)', () => {
  expect(Object.keys(CHUNK_EXAMPLES).sort()).toEqual(CHUNK_SET.chunks.map((c) => c.id).sort());
  for (const c of CHUNK_SET.chunks) {
    const ex = CHUNK_EXAMPLES[c.id];
    expect([c.id, ex.native.trim() !== '', ex.target.trim() !== '']).toEqual([c.id, true, true]);
    // The pattern words can be coloured, as in practice.
    expect([c.id, patternWords(c.pattern, ex.target) !== undefined]).toEqual([c.id, true]);
    const shown = [...c.phrases, ...(CHUNK_SWAPS[c.id] ?? [])];
    expect([c.id, shown.some((p) => plain(p.target) === plain(ex.target))]).toEqual([c.id, false]);
    expect([c.id, shown.some((p) => p.native === ex.native)]).toEqual([c.id, false]);
  }
});
