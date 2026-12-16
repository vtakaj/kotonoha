import { CHUNK_SET } from '../phraseSets/chunkSet';
import { DEFAULT_SET } from '../phraseSets/defaultSet';
import { migrate, type Database } from './database';
import { uuid } from './uuid';

type PhraseSet = { id: string; phrases: { native: string; target: string }[] };
type ChunkSet = { id: string; chunks: { id: string; phrases: { native: string; target: string }[] }[] };

// All or none. The pairs share one createdAt and go in last-first, so the first pair is listed on top.
export async function addPhraseSet(db: Database, set: PhraseSet): Promise<void> {
  const createdAt = new Date().toISOString();
  await db.execAsync('BEGIN');
  try {
    for (const p of [...set.phrases].reverse()) {
      await db.runAsync(
        'INSERT INTO phrases (id, native, target, nativeLang, targetLang, createdAt, setId) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [uuid(), p.native, p.target, 'ja', 'en', createdAt, set.id],
      );
    }
    await db.execAsync('COMMIT');
  } catch (e) {
    await db.execAsync('ROLLBACK');
    throw e;
  }
}

// Like addPhraseSet, with the id of the pattern each phrase belongs to (spec 034).
export async function addChunkSet(db: Database, set: ChunkSet): Promise<void> {
  const createdAt = new Date().toISOString();
  const entries = set.chunks.flatMap((c) => c.phrases.map((p) => ({ chunkId: c.id, ...p })));
  await db.execAsync('BEGIN');
  try {
    for (const p of entries.reverse()) {
      await db.runAsync(
        'INSERT INTO phrases (id, native, target, nativeLang, targetLang, createdAt, setId, chunkId) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [uuid(), p.native, p.target, 'ja', 'en', createdAt, set.id, p.chunkId],
      );
    }
    await db.execAsync('COMMIT');
  } catch (e) {
    await db.execAsync('ROLLBACK');
    throw e;
  }
}

// The chunk set goes into every database brought to version 3 by this call; the default set only into a database this
// call created. A stop between the steps leaves the database without the set it was due.
// skipDefaultSet (the E2E flows, spec 033) leaves out both sets of a new database, so that a flow starts from an empty list.
export async function prepareDatabase(db: Database, options?: { skipDefaultSet?: boolean }): Promise<void> {
  const rows = await db.getAllAsync<{ user_version: number }>('PRAGMA user_version', []);
  const before = rows[0]?.user_version ?? 0;
  const { created } = await migrate(db);
  // Only a database this call created is left empty; an existing one is prepared as without the option.
  if (created && options?.skipDefaultSet === true) return;
  if (before < 3) await addChunkSet(db, CHUNK_SET);
  if (created) await addPhraseSet(db, DEFAULT_SET);
}
