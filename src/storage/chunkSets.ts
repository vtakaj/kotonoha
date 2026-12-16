import { CHUNK_SET } from '../phraseSets/chunkSet';
import type { Database } from './database';
import type { Phrase } from './types';

// The phrases that belong to a pattern of the chunk set, by pattern and then in the order they were inserted.
export async function chunkPhrases(db: Database): Promise<{ chunkId: string; phrase: Phrase }[]> {
  // The phrases go in last-first, so the first phrase of a chunk has the higher rowid.
  const rows = await db.getAllAsync<Phrase & { chunkId: string }>(
    'SELECT id, native, target, nativeLang, targetLang, createdAt, chunkId FROM phrases WHERE chunkId IS NOT NULL ORDER BY rowid DESC',
    [],
  );
  const place = new Map(CHUNK_SET.chunks.map((c, i) => [c.id, i]));
  const found = rows.filter((r) => place.has(r.chunkId));
  // Array.prototype.sort is stable, so the rowid order stays within a chunk.
  found.sort((a, b) => (place.get(a.chunkId) ?? 0) - (place.get(b.chunkId) ?? 0));
  return found.map((r) => ({
    chunkId: r.chunkId,
    phrase: {
      id: r.id,
      native: r.native,
      target: r.target,
      nativeLang: r.nativeLang,
      targetLang: r.targetLang,
      createdAt: r.createdAt,
    },
  }));
}
