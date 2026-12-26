import { CHUNK_SET } from '../phraseSets/chunkSet';
import { DAILY_SETS } from '../phraseSets/dailySets';
import { DEFAULT_SET } from '../phraseSets/defaultSet';
import { HEALTH_SET } from '../phraseSets/healthSet';
import { MORE_SETS, type MoreSet } from '../phraseSets/moreSets';
import { migrate, type Database } from './database';
import { uuid } from './uuid';

type PhraseSet = { id: string; phrases: { native: string; target: string }[] };
type ChunkSet = { id: string; chunks: { id: string; phrases: { native: string; target: string }[] }[] };

const insertPhrases = async (db: Database, set: PhraseSet, createdAt: string) => {
  for (const p of [...set.phrases].reverse()) {
    await db.runAsync(
      'INSERT INTO phrases (id, native, target, nativeLang, targetLang, createdAt, setId) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [uuid(), p.native, p.target, 'ja', 'en', createdAt, set.id],
    );
  }
};

// All or none. The pairs share one createdAt and go in last-first, so the first pair is listed on top.
export async function addPhraseSet(db: Database, set: PhraseSet): Promise<void> {
  const createdAt = new Date().toISOString();
  await db.execAsync('BEGIN');
  try {
    await insertPhrases(db, set, createdAt);
    await db.execAsync('COMMIT');
  } catch (e) {
    await db.execAsync('ROLLBACK');
    throw e;
  }
}

// Spec 094: the phrases, tags and an OFF row of each set, all or none. The sets share one createdAt.
export async function addMoreSets(db: Database, sets: MoreSet[]): Promise<void> {
  const createdAt = new Date().toISOString();
  await db.execAsync('BEGIN');
  try {
    for (const set of sets) {
      await insertPhrases(db, set, createdAt);
      for (const [position, tag] of set.tags.entries()) {
        await db.runAsync('INSERT INTO set_tags (setId, tag, position) VALUES (?, ?, ?)', [set.id, tag, position]);
      }
      await db.runAsync('INSERT INTO set_off (setId) VALUES (?)', [set.id]);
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

// The patterns added to the chunk set by spec 045, in the order of CHUNK_SET.
export const CHUNKS_ADDED_IN_V6 = [
  'waiting-for',
  'let-me-confirm',
  'what-do-you-mean-by',
  'check-and-get-back',
  'say-again',
  'recently-ive-been',
  'looking-forward-to',
  'feel-like',
  'takes-about',
  'first-time',
  'recommendation-for',
  'more-slowly',
];

// The patterns added to the chunk set by spec 157, in the order of CHUNK_SET.
export const CHUNKS_ADDED_IN_V13 = ['what-do-you-think-about', 'why-dont-we', 'when-can-you', 'where-is', 'how-was'];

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
  else if (before < 6) {
    // A device that has the chunk set in gets the patterns added in version 6; one that took it out gets them with the whole set later.
    const has = await db.getAllAsync<{ n: number }>('SELECT COUNT(*) AS n FROM phrases WHERE setId = ?', [CHUNK_SET.id]);
    if ((has[0]?.n ?? 0) > 0) {
      await addChunkSet(db, { id: CHUNK_SET.id, chunks: CHUNK_SET.chunks.filter((c) => CHUNKS_ADDED_IN_V6.includes(c.id)) });
    }
  }
  if (before < 9) await addMoreSets(db, MORE_SETS);
  if (before < 10) await addMoreSets(db, [HEALTH_SET]);
  if (before < 12) await addMoreSets(db, DAILY_SETS);
  if (before >= 3 && before < 13) {
    // As in version 6: a device that has the chunk set in (on or off) gets the patterns added in version 13; one that took
    // it out gets them with the whole set later.
    const has = await db.getAllAsync<{ n: number }>('SELECT COUNT(*) AS n FROM phrases WHERE setId = ?', [CHUNK_SET.id]);
    if ((has[0]?.n ?? 0) > 0) {
      await addChunkSet(db, { id: CHUNK_SET.id, chunks: CHUNK_SET.chunks.filter((c) => CHUNKS_ADDED_IN_V13.includes(c.id)) });
    }
  }
  if (created) await addPhraseSet(db, DEFAULT_SET);
}
