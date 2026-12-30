import { CHUNK_EXTENSIONS } from './phraseSets/chunkExtensions';
import type { Phrase } from './storage';

// Spec 204 (#806): the longer sentence of a pattern, practised between the steps of a ladder: after its sentences
// (基本のひとこと, where the short core is said) and before the next step (替えて言う, or 続きを言う and 場面で言う). It is
// the extension of spec 202, the short core with one chunk after it, as a phrase that is shown like one and never
// stored: its id starts with `extension:`. A pattern with no extension (one not in the chunk set) has none, so the
// ladder goes on as before.
export function extensionCardOf(chunkId: string): Phrase | undefined {
  if (!Object.prototype.hasOwnProperty.call(CHUNK_EXTENSIONS, chunkId)) return undefined;
  const x = CHUNK_EXTENSIONS[chunkId];
  return { id: `extension:${chunkId}`, native: x.native, target: x.target, nativeLang: 'ja', targetLang: 'en', createdAt: '' };
}
