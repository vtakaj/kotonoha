import { splitWords } from './chunks';
import { CHUNK_SET } from './phraseSets/chunkSet';

// Spec 200 (#806): each sentence of the chunk set, with its core when one chunk follows it.
const CORES = new Map(CHUNK_SET.chunks.flatMap((c) => c.phrases.map((p) => [p.target, p.core] as const)));

// The blocks the delayed display shows a sentence of the chunk set in, each as the number of words out once it is shown:
// the core and then the whole sentence when it has a core, else the whole sentence in one block. A sentence that is not
// word for word one of the chunk set (the learner's own, another set, a swap, an edited one) has no blocks: undefined,
// and it keeps the word at a time of specs 014 and 123.
export function answerBlocks(target: string): number[] | undefined {
  if (!CORES.has(target)) return undefined;
  const n = splitWords(target).length;
  const core = CORES.get(target);
  const c = core === undefined ? n : splitWords(core).length;
  return c > 0 && c < n ? [c, n] : [n];
}
