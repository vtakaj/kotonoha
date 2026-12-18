import { CHUNK_SET } from '../phraseSets/chunkSet';
import { DEFAULT_SET } from '../phraseSets/defaultSet';
import type { Database } from './database';
import { addChunkSet, addPhraseSet } from './phraseSets';

export type PhraseSetInfo = { id: string; name: string; size: string; on: boolean; tags: string[] };

// The id of 自分のフレーズ in set_off.
const MINE = 'mine';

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
      const off = new Set((await db.getAllAsync<{ setId: string }>('SELECT setId FROM set_off', [])).map((r) => r.setId));
      for (const s of KNOWN) {
        if ((await count(s.id)) === 0) continue;
        const tags = await db.getAllAsync<{ tag: string }>('SELECT tag FROM set_tags WHERE setId = ? ORDER BY position', [s.id]);
        out.push({ ...s, on: !off.has(s.id), tags: tags.map((t) => t.tag) });
      }
      return out;
    },
    // 自分のフレーズ: the phrases with no setId. Its ON/OFF is the row `mine` in set_off.
    async mine(): Promise<{ count: number; on: boolean }> {
      const n = await db.getAllAsync<{ n: number }>('SELECT COUNT(*) AS n FROM phrases WHERE setId IS NULL', []);
      const off = await db.getAllAsync<{ setId: string }>('SELECT setId FROM set_off WHERE setId = ?', [MINE]);
      return { count: n[0]?.n ?? 0, on: off.length === 0 };
    },
    async setOn(id: string, on: boolean): Promise<void> {
      if (id !== MINE && !KNOWN.some((s) => s.id === id)) throw new Error(`unknown phrase set: ${id}`);
      if (on) await db.runAsync('DELETE FROM set_off WHERE setId = ?', [id]);
      else await db.runAsync('INSERT OR IGNORE INTO set_off (setId) VALUES (?)', [id]);
    },
    // The ids of the phrases of the sets that are off.
    async offPhraseIds(): Promise<string[]> {
      const rows = await db.getAllAsync<{ id: string }>(
        'SELECT id FROM phrases WHERE setId IN (SELECT setId FROM set_off) OR (setId IS NULL AND EXISTS (SELECT 1 FROM set_off WHERE setId = ?))',
        [MINE],
      );
      return rows.map((r) => r.id);
    },
    // The ids of the phrases of the set, in the order of phrases.list().
    async phraseIds(id: string): Promise<string[]> {
      const order = 'ORDER BY createdAt DESC, rowid DESC';
      if (id !== MINE && !KNOWN.some((s) => s.id === id)) throw new Error(`unknown phrase set: ${id}`);
      const rows =
        id === MINE
          ? await db.getAllAsync<{ id: string }>(`SELECT id FROM phrases WHERE setId IS NULL ${order}`, [])
          : await db.getAllAsync<{ id: string }>(`SELECT id FROM phrases WHERE setId = ? ${order}`, [id]);
      return rows.map((r) => r.id);
    },
    // Replaces the tags of the set; all or none.
    async setTags(id: string, tags: string[]): Promise<void> {
      if (!KNOWN.some((s) => s.id === id)) throw new Error(`unknown phrase set: ${id}`);
      const clean = [...new Set(tags.map((t) => t.trim()).filter((t) => t !== ''))];
      await db.execAsync('BEGIN');
      try {
        await db.runAsync('DELETE FROM set_tags WHERE setId = ?', [id]);
        for (const [position, tag] of clean.entries()) {
          await db.runAsync('INSERT INTO set_tags (setId, tag, position) VALUES (?, ?, ?)', [id, tag, position]);
        }
        await db.execAsync('COMMIT');
      } catch (e) {
        await db.execAsync('ROLLBACK');
        throw e;
      }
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
