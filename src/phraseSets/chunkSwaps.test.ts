import { chunks } from '../chunks';
import { patternWords } from '../patternWords';
import { CHUNK_SET } from './chunkSet';
import { CHUNK_SWAPS, SWAP_KINDS } from './chunkSwaps';

// The subject and tense swaps that change the fixed part of their pattern, so they do not follow it:
// the pattern holds the subject (`I'm`, `We're`, `It`, `Let's`) or the tense (`'ll`, `couldn't`, `has changed`).
// The other four (`wondering-if` subject and tense, `turned-out-to-be` subject, `ideally` tense) change only the 〜 part.
const BREAKS_FIXED_PART: Record<'subject' | 'tense', string[]> = {
  subject: [
    'about-to', 'still-working-on', 'figuring-out-how-to', 'planning-to', 'depends-on', 'hard-part-is',
    'couldnt-make-it-to', 'walk-you-through', 'came-across', 'still-looking-for', 'be-out', 'keep-doing', 'ideally',
    'nothing-has-changed-on', 'havent-yet', 'once-we-know', 'looks-like-theres', 'wrap-up-and-move-on', 'waiting-for',
    'let-me-confirm', 'what-do-you-mean-by', 'check-and-get-back', 'say-again', 'recently-ive-been',
    'looking-forward-to', 'feel-like', 'takes-about', 'first-time', 'recommendation-for', 'more-slowly',
  ],
  tense: [
    'about-to', 'still-working-on', 'figuring-out-how-to', 'planning-to', 'depends-on', 'hard-part-is',
    'couldnt-make-it-to', 'walk-you-through', 'came-across', 'still-looking-for', 'be-out', 'keep-doing',
    'nothing-has-changed-on', 'havent-yet', 'once-we-know', 'looks-like-theres', 'turned-out-to-be',
    'wrap-up-and-move-on', 'waiting-for', 'let-me-confirm', 'what-do-you-mean-by', 'check-and-get-back', 'say-again',
    'recently-ive-been', 'looking-forward-to', 'feel-like', 'takes-about', 'first-time', 'recommendation-for',
    'more-slowly',
  ],
};

const swapsOf = (id: string) => CHUNK_SWAPS[id] ?? [];

describe('swaps of the chunk set (spec 126)', () => {
  it('every pattern of the chunk set has three swaps: subject, tense, the 〜 part, in that order (spec 126)', () => {
    expect(CHUNK_SET.chunks).toHaveLength(32);
    expect(Object.keys(CHUNK_SWAPS).sort()).toEqual(CHUNK_SET.chunks.map((c) => c.id).sort());
    for (const c of CHUNK_SET.chunks) {
      expect([c.id, swapsOf(c.id).map((s) => s.kind)]).toEqual([c.id, SWAP_KINDS]);
    }
  });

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

  it('every swap of the 〜 part follows its pattern (spec 126)', () => {
    for (const c of CHUNK_SET.chunks) {
      const part = swapsOf(c.id).find((s) => s.kind === 'part');
      expect([c.id, part !== undefined && patternWords(c.pattern, part.target) !== undefined]).toEqual([c.id, true]);
    }
  });

  it('a subject or tense swap follows its pattern unless it is listed as changing the fixed part (spec 126)', () => {
    for (const kind of ['subject', 'tense'] as const) {
      const breaks = CHUNK_SET.chunks
        .filter((c) => {
          const swap = swapsOf(c.id).find((s) => s.kind === kind);
          return swap === undefined || patternWords(c.pattern, swap.target) === undefined;
        })
        .map((c) => c.id);
      expect([kind, breaks]).toEqual([kind, BREAKS_FIXED_PART[kind]]);
    }
  });
});
