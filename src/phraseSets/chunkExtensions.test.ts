import { splitWords } from '../chunks';
import { patternWords } from '../patternWords';
import { CHUNK_EXAMPLES } from './chunkExamples';
import { CHUNK_EXTENSIONS } from './chunkExtensions';
import { CHUNK_SET } from './chunkSet';
import { CHUNK_SWAPS } from './chunkSwaps';

const plain = (s: string) => s.trim().toLowerCase();
// The end mark of a pattern: `?` when its phrases are questions, `.` otherwise.
const markOf = (c: (typeof CHUNK_SET.chunks)[number]) => (c.phrases.every((p) => p.target.endsWith('?')) ? '?' : '.');

describe('the extensions of the chunk set (spec 202)', () => {
  it('every pattern of the chunk set has exactly one extension, and there is no other (spec 202)', () => {
    expect(Object.keys(CHUNK_EXTENSIONS).sort()).toEqual(CHUNK_SET.chunks.map((c) => c.id).sort());
    expect(Object.keys(CHUNK_EXTENSIONS)).toHaveLength(37);
  });

  it('the target is the core, one chunk of one to four words after it, and the end mark of the pattern (spec 202)', () => {
    for (const c of CHUNK_SET.chunks) {
      // The phrases of a pattern all end alike, so the end mark is the pattern's.
      expect([c.id, c.phrases.every((p) => p.target.endsWith(markOf(c)))]).toEqual([c.id, true]);
      const x = CHUNK_EXTENSIONS[c.id];
      expect(x.target).toBe(`${x.core} ${x.chunk}${markOf(c)}`);
      expect(x.target.startsWith(`${x.core} `)).toBe(true);
      expect([x.core, x.chunk]).toEqual([x.core.trim(), x.chunk.trim()]);
      expect([c.id, /[.?!,]$/.test(x.core), /[.?!,]$/.test(x.chunk)]).toEqual([c.id, false, false]);
      const n = splitWords(x.chunk).length;
      expect([c.id, n >= 1 && n <= 4]).toEqual([c.id, true]);
      expect([c.id, x.native.trim() !== '']).toEqual([c.id, true]);
    }
  });

  it('the target is its pattern with a chunk after it, and every fixed word of the pattern is in the core (spec 202)', () => {
    for (const c of CHUNK_SET.chunks) {
      const x = CHUNK_EXTENSIONS[c.id];
      // A chunk comes after the pattern, also after a pattern that ends in fixed words (yet, again, more slowly).
      const fixed = patternWords(`${c.pattern} ~`, x.target);
      expect([c.id, fixed !== undefined]).toEqual([c.id, true]);
      const coreWords = splitWords(x.core).length;
      expect([c.id, (fixed ?? []).every((i) => i < coreWords)]).toEqual([c.id, true]);
    }
  });

  it('33 extensions build on a sentence in one block of their pattern (the same core, one chunk more); the 4 others have a new core (spec 202)', () => {
    const reused: string[] = [];
    for (const c of CHUNK_SET.chunks) {
      const x = CHUNK_EXTENSIONS[c.id];
      const said = `${x.core}${markOf(c)}`;
      if (x.from !== undefined) {
        const base = c.phrases[x.from];
        expect([c.id, base.target, base.core]).toEqual([c.id, said, undefined]);
        reused.push(c.id);
      } else {
        expect([c.id, c.phrases.some((p) => plain(p.target) === plain(said))]).toEqual([c.id, false]);
        // Nor is it a core the pattern's phrases are split at (spec 200): that core is not new (spec 203).
        expect([c.id, c.phrases.some((p) => p.core !== undefined && plain(p.core) === plain(x.core))]).toEqual([c.id, false]);
      }
    }
    expect(reused).toHaveLength(33);
    expect(CHUNK_SET.chunks.map((c) => c.id).filter((id) => !reused.includes(id))).toEqual(['be-out', 'ideally', 'looks-like-theres', 'takes-about']);
  });

  it('the extension is none of the phrases, swaps or examples of its pattern, in English or in Japanese (spec 202)', () => {
    for (const c of CHUNK_SET.chunks) {
      const x = CHUNK_EXTENSIONS[c.id];
      const shown = [...c.phrases, ...(CHUNK_SWAPS[c.id] ?? []), CHUNK_EXAMPLES[c.id]];
      expect([c.id, shown.some((p) => plain(p.target) === plain(x.target))]).toEqual([c.id, false]);
      expect([c.id, shown.some((p) => p.native === x.native)]).toEqual([c.id, false]);
    }
  });
});
