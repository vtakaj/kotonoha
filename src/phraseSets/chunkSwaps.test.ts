import { chunks } from '../chunks';
import { patternWords } from '../patternWords';
import { CHUNK_SET } from './chunkSet';
import { CHUNK_SWAPS, SWAP_KINDS } from './chunkSwaps';
import { SWAP_LABELS } from '../swapCards';

const swapsOf = (id: string) => CHUNK_SWAPS[id] ?? [];

describe('swaps of the chunk set (spec 126)', () => {
  it('every swap has a Japanese native and an English target, built on a phrase of its pattern (spec 126)', () => {
    for (const c of CHUNK_SET.chunks) {
      expect([c.id, swapsOf(c.id).length]).toEqual([c.id, 3]);
      for (const s of swapsOf(c.id)) {
        expect(Object.keys(s).sort()).toEqual(['base', 'kind', 'native', 'target']);
        expect(s.native).toMatch(/[぀-ヿ一-鿿]/);
        expect(s.target).toMatch(/^[A-Z][^぀-ヿ一-鿿]*[.?!]$/);
        for (const text of [s.native, s.target]) {
          expect(text).toBe(text.trim());
          expect(text).not.toMatch(/[\t\r\n]|\s{2}/);
        }
        expect(Number.isInteger(s.base) && s.base >= 0 && s.base < c.phrases.length).toBe(true);
        expect(s.target).not.toBe(c.phrases[s.base].target);
        expect(s.native).not.toBe(c.phrases[s.base].native);
      }
    }
  });

  it('no swap repeats an example of the patterns or another swap (spec 126)', () => {
    const examples = new Set([
      ...CHUNK_SET.chunks.flatMap((c) => c.phrases.map((p) => p.target)),
      ...chunks.flatMap((c) => c.examples.map((e) => e.target)),
    ]);
    const targets = CHUNK_SET.chunks.flatMap((c) => swapsOf(c.id).map((s) => s.target));
    expect(targets).toHaveLength(96);
    expect(targets.filter((t) => examples.has(t))).toEqual([]);
    expect(new Set(targets).size).toBe(targets.length);
    const natives = CHUNK_SET.chunks.flatMap((c) => swapsOf(c.id).map((s) => s.native));
    expect(new Set(natives).size).toBe(natives.length);
  });
});

describe('swaps keep the fixed part of their pattern (spec 137)', () => {
  it('every pattern of the chunk set has three swaps of three different kinds, each kind with a label (spec 137)', () => {
    expect(CHUNK_SET.chunks).toHaveLength(32);
    expect(Object.keys(CHUNK_SWAPS).sort()).toEqual(CHUNK_SET.chunks.map((c) => c.id).sort());
    expect(Object.keys(SWAP_LABELS).sort()).toEqual([...SWAP_KINDS].sort());
    for (const c of CHUNK_SET.chunks) {
      const kinds = swapsOf(c.id).map((s) => s.kind);
      expect([c.id, kinds.length, new Set(kinds).size]).toEqual([c.id, 3, 3]);
      for (const k of kinds) expect([c.id, SWAP_KINDS.includes(k)]).toEqual([c.id, true]);
    }
  });

  it('every swap follows its pattern, with no exception: the fixed part of the 型 chip stays (spec 137)', () => {
    const breaks = CHUNK_SET.chunks.flatMap((c) =>
      swapsOf(c.id)
        .filter((s) => patternWords(c.pattern, s.target) === undefined)
        .map((s) => `${c.id}:${s.kind}`),
    );
    expect(breaks).toEqual([]);
  });

  it('The hard part is ~ (#557): every swap says "The hard part is" and changes what follows (spec 137)', () => {
    const hard = CHUNK_SET.chunks.find((c) => c.id === 'hard-part-is')!;
    expect(hard.pattern).toBe('The hard part is ~');
    // What follows the fixed part, without the case and the punctuation.
    const rest = (text: string) => text.slice('The hard part is '.length).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    expect(swapsOf('hard-part-is')).toHaveLength(3);
    for (const s of swapsOf('hard-part-is')) {
      const base = hard.phrases[s.base].target;
      expect(base.startsWith('The hard part is ')).toBe(true);
      expect(s.target.startsWith('The hard part is ')).toBe(true);
      expect(s.native.startsWith('難しいのは')).toBe(true);
      expect(rest(s.target)).not.toBe('');
      expect(rest(s.target)).not.toBe(rest(base));
    }
  });

  it('a subject or tense swap is only where the subject or the tense is inside the 〜 part (spec 137)', () => {
    const of = (kind: string) => CHUNK_SET.chunks.filter((c) => swapsOf(c.id).some((s) => s.kind === kind)).map((c) => c.id);
    expect(of('subject')).toEqual(['wondering-if', 'turned-out-to-be']);
    expect(of('tense')).toEqual(['ideally', 'wondering-if']);
  });

  it('a number swap says a number that its base sentence does not (spec 137)', () => {
    const numberOf = (text: string) => text.match(/\d+|\b(?:one|two|three|four|five)\b/gi)?.join(' ') ?? '';
    // Without a number swap the loop below would check nothing.
    expect(CHUNK_SET.chunks.some((c) => swapsOf(c.id).some((s) => s.kind === 'number'))).toBe(true);
    for (const c of CHUNK_SET.chunks) {
      for (const s of swapsOf(c.id).filter((x) => x.kind === 'number')) {
        expect([c.id, numberOf(s.target) !== '' && numberOf(s.target) !== numberOf(c.phrases[s.base].target)]).toEqual([c.id, true]);
      }
    }
  });
});
