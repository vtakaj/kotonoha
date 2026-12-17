import { CHUNK_SET } from '../phraseSets/chunkSet';
import { DEFAULT_SET } from '../phraseSets/defaultSet';
import type { Database } from './database';
import { addChunkSet, addPhraseSet } from './phraseSets';

export type PhraseSetInfo = { id: string; name: string; size: string; in: boolean };

const chunkPhraseCount = CHUNK_SET.chunks.reduce((n, c) => n + c.phrases.length, 0);

// The sets the app knows, in the order they are shown.
const KNOWN = [
  { id: DEFAULT_SET.id as string, name: '会議のひとこと', size: `${DEFAULT_SET.phrases.length}フレーズ` },
  { id: CHUNK_SET.id as string, name: '型で言う', size: `${CHUNK_SET.chunks.length}の型・${chunkPhraseCount}フレーズ` },
];

export function phraseSetRepository(db: Database) {
  const count = async (id: string) => {
    if (!KNOWN.some((s) => s.id === id)) throw new Error(`unknown phrase set: ${id}`);
    const rows = await db.getAllAsync<{ n: number }>('SELECT COUNT(*) AS n FROM phrases WHERE setId = ?', [id]);
    return rows[0]?.n ?? 0;
  };
  return {
    async list(): Promise<PhraseSetInfo[]> {
      const out: PhraseSetInfo[] = [];
      for (const s of KNOWN) out.push({ ...s, in: (await count(s.id)) > 0 });
      return out;
    },
    // The number of phrases of the set now in the database.
    count,
    // The attempts go first, then the phrases; all or none.
    async remove(id: string): Promise<void> {
      await count(id);
      await db.execAsync('BEGIN');
      try {
        await db.runAsync('DELETE FROM attempts WHERE phraseId IN (SELECT id FROM phrases WHERE setId = ?)', [id]);
        await db.runAsync('DELETE FROM phrases WHERE setId = ?', [id]);
        await db.execAsync('COMMIT');
      } catch (e) {
        await db.execAsync('ROLLBACK');
        throw e;
      }
    },
    async add(id: string): Promise<void> {
      if ((await count(id)) > 0) return;
      if (id === DEFAULT_SET.id) await addPhraseSet(db, DEFAULT_SET);
      else await addChunkSet(db, CHUNK_SET);
    },
  };
}
