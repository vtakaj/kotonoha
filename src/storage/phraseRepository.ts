import type { Database } from './database';
import type { Phrase } from './types';
import { uuid } from './uuid';

function insertPhrase(db: Database, p: Phrase, setId?: string) {
  const base = [p.id, p.native, p.target, p.nativeLang, p.targetLang, p.createdAt];
  return setId === undefined
    ? db.runAsync('INSERT INTO phrases (id, native, target, nativeLang, targetLang, createdAt) VALUES (?, ?, ?, ?, ?, ?)', base)
    : db.runAsync('INSERT INTO phrases (id, native, target, nativeLang, targetLang, createdAt, setId) VALUES (?, ?, ?, ?, ?, ?, ?)', [...base, setId]);
}

export function phraseRepository(db: Database) {
  const requirePhrase = async (id: string) => {
    const rows = await db.getAllAsync<{ id: string }>('SELECT id FROM phrases WHERE id = ?', [id]);
    if (rows.length === 0) throw new Error(`unknown phrase: ${id}`);
  };
  return {
    // With setId, the phrase belongs to that set of one's own; without it, to 自分のフレーズ.
    async add(input: { native: string; target: string }, setId?: string): Promise<Phrase> {
      const phrase: Phrase = {
        id: uuid(),
        native: input.native.trim(),
        target: input.target.trim(),
        nativeLang: 'ja',
        targetLang: 'en',
        createdAt: new Date().toISOString(),
      };
      await insertPhrase(db, phrase, setId);
      return phrase;
    },
    // All or none. The batch shares one createdAt and is inserted last-first, so the first one is listed on top.
    async addMany(inputs: { native: string; target: string }[], setId?: string): Promise<Phrase[]> {
      const createdAt = new Date().toISOString();
      const phrases: Phrase[] = inputs.map((input) => ({
        id: uuid(),
        native: input.native.trim(),
        target: input.target.trim(),
        nativeLang: 'ja',
        targetLang: 'en',
        createdAt,
      }));
      await db.execAsync('BEGIN');
      try {
        for (const p of [...phrases].reverse()) {
          await insertPhrase(db, p, setId);
        }
        await db.execAsync('COMMIT');
      } catch (e) {
        await db.execAsync('ROLLBACK');
        throw e;
      }
      return phrases;
    },
    // Only the two sentences change; id, languages, createdAt and the place in the list stay.
    async update(id: string, input: { native: string; target: string }): Promise<void> {
      await requirePhrase(id);
      await db.runAsync('UPDATE phrases SET native = ?, target = ? WHERE id = ?', [
        input.native.trim(),
        input.target.trim(),
        id,
      ]);
    },
    // The phrase and its results go together or not at all.
    async remove(id: string): Promise<void> {
      await requirePhrase(id);
      await db.execAsync('BEGIN');
      try {
        await db.runAsync('DELETE FROM attempts WHERE phraseId = ?', [id]);
        await db.runAsync('DELETE FROM phrases WHERE id = ?', [id]);
        await db.execAsync('COMMIT');
      } catch (e) {
        await db.execAsync('ROLLBACK');
        throw e;
      }
    },
    // Newest first; rowid breaks ties between phrases saved in the same millisecond.
    list(): Promise<Phrase[]> {
      return db.getAllAsync<Phrase>(
        'SELECT id, native, target, nativeLang, targetLang, createdAt FROM phrases ORDER BY createdAt DESC, rowid DESC',
        [],
      );
    },
  };
}
