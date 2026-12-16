import { DEFAULT_SET } from '../phraseSets/defaultSet';
import { migrate, type Database } from './database';
import { uuid } from './uuid';

type PhraseSet = { id: string; phrases: { native: string; target: string }[] };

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

// The default set goes only into a database this call created. A stop between the two steps leaves it without the set.
export async function prepareDatabase(db: Database, options?: { skipDefaultSet?: boolean }): Promise<void> {
  const { created } = await migrate(db);
  if (created && options?.skipDefaultSet !== true) await addPhraseSet(db, DEFAULT_SET);
}
