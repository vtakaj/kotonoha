import { splitWords } from './chunks';
import { CHUNK_EXTENSIONS } from './phraseSets/chunkExtensions';
import { CHUNK_SET } from './phraseSets/chunkSet';

// Spec 200 (#806): each sentence of the chunk set, with its core when one chunk follows it. Spec 204: and the extension
// of each pattern (spec 202), its core and the one chunk after it.
const CORES = new Map<string, string | undefined>([
  ...CHUNK_SET.chunks.flatMap((c) => c.phrases.map((p) => [p.target, p.core] as const)),
  ...Object.values(CHUNK_EXTENSIONS).map((x) => [x.target, x.core] as const),
]);

// The blocks the delayed display shows a sentence of the chunk set in, each as the number of words out once it is shown:
// the core and then the whole sentence when it has a core, else the whole sentence in one block. An extension (spec 204)
// is always its core and then the whole. A sentence that is not word for word one of the chunk set or an extension (the
// learner's own, another set, a swap, an edited one) has no blocks: undefined, and it keeps the word at a time of specs
// 014 and 123.
export function answerBlocks(target: string): number[] | undefined {
  if (!CORES.has(target)) return undefined;
  const n = splitWords(target).length;
  const core = CORES.get(target);
  const c = core === undefined ? n : splitWords(core).length;
  return c > 0 && c < n ? [c, n] : [n];
}
