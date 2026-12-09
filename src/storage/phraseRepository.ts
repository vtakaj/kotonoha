import type { Database } from './database';
import type { Phrase } from './types';
import { uuid } from './uuid';

export function phraseRepository(db: Database) {
  return {
    async add(input: { native: string; target: string }): Promise<Phrase> {
      const phrase: Phrase = {
        id: uuid(),
        native: input.native.trim(),
        target: input.target.trim(),
        nativeLang: 'ja',
        targetLang: 'en',
        createdAt: new Date().toISOString(),
      };
      await db.runAsync(
        'INSERT INTO phrases (id, native, target, nativeLang, targetLang, createdAt) VALUES (?, ?, ?, ?, ?, ?)',
        [phrase.id, phrase.native, phrase.target, phrase.nativeLang, phrase.targetLang, phrase.createdAt],
      );
      return phrase;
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
