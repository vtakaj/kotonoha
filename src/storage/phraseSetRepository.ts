import { CHUNK_SET } from '../phraseSets/chunkSet';
import { DAILY_SETS } from '../phraseSets/dailySets';
import { DEFAULT_SET } from '../phraseSets/defaultSet';
import { HEALTH_SET } from '../phraseSets/healthSet';
import { MORE_SETS } from '../phraseSets/moreSets';
import type { Database } from './database';
import { addChunkSet, addPhraseSet } from './phraseSets';
import { uuid } from './uuid';

export type PhraseSetInfo = { id: string; name: string; size: string; on: boolean; tags: string[] };

// What create and update reject with when the name is used by another set.
export class NameTakenError extends Error {
  constructor(name: string) {
    super(`name taken: ${name}`);
    this.name = 'NameTakenError';
    // Keeps instanceof working when classes are compiled down.
    Object.setPrototypeOf(this, NameTakenError.prototype);
  }
}

// The id of 自分のフレーズ in set_off.
const MINE = 'mine';
const MINE_NAME = '自分のフレーズ';

const chunkPhraseCount = CHUNK_SET.chunks.reduce((n, c) => n + c.phrases.length, 0);

// The plain phrase sets after 型で言う: the eight of spec 094, then spec 096, then the seven of spec 145.
const APP_SETS = [...MORE_SETS, HEALTH_SET, ...DAILY_SETS];

// The sets the app knows, in the order they are shown.
const KNOWN = [
  { id: DEFAULT_SET.id as string, name: '会議のひとこと', size: `${DEFAULT_SET.phrases.length}フレーズ` },
  { id: CHUNK_SET.id as string, name: '型で言う', size: `${CHUNK_SET.chunks.length}の型・${chunkPhraseCount}フレーズ` },
  ...APP_SETS.map((s) => ({ id: s.id, name: s.name, size: `${s.phrases.length}フレーズ` })),
];

const cleanTags = (tags: string[]) => [...new Set(tags.map((t) => t.trim()).filter((t) => t !== ''))];

export function phraseSetRepository(db: Database) {
  const isOwn = async (id: string) =>
    (await db.getAllAsync<{ id: string }>('SELECT id FROM phrase_sets WHERE id = ?', [id])).length > 0;
  const requireOwn = async (id: string) => {
    if (!(await isOwn(id))) throw new Error(`not a phrase set of one's own: ${id}`);
  };
  const requireKnown = (id: string) => {
    if (!KNOWN.some((s) => s.id === id)) throw new Error(`unknown phrase set: ${id}`);
  };
  // The name, trimmed. It must not be empty or the name of another set (the sets of the app, 自分のフレーズ, or one's own).
  const checkName = async (raw: string, exceptId?: string) => {
    const name = raw.trim();
    if (name === '') throw new Error('the name is empty');
    const used = await db.getAllAsync<{ id: string }>('SELECT id FROM phrase_sets WHERE name = ?', [name]);
    // A set of one's own made before spec 094 may already have one of the new names; it keeps it.
    const keepsOwnName = exceptId !== undefined && used.some((r) => r.id === exceptId);
    if (name === MINE_NAME || (!keepsOwnName && KNOWN.some((s) => s.name === name)) || used.some((r) => r.id !== exceptId)) {
      throw new NameTakenError(name);
    }
    return name;
  };
  const writeTags = async (id: string, tags: string[]) => {
    await db.runAsync('DELETE FROM set_tags WHERE setId = ?', [id]);
    for (const [position, tag] of tags.entries()) {
      await db.runAsync('INSERT INTO set_tags (setId, tag, position) VALUES (?, ?, ?)', [id, tag, position]);
    }
  };
  const inTransaction = async (work: () => Promise<void>) => {
    await db.execAsync('BEGIN');
    try {
      await work();
      await db.execAsync('COMMIT');
    } catch (e) {
      await db.execAsync('ROLLBACK');
      throw e;
    }
  };
  const count = async (id: string) => {
    if (!KNOWN.some((s) => s.id === id)) await requireOwn(id);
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
    // The sets of one's own, oldest first.
    async own(): Promise<PhraseSetInfo[]> {
      const rows = await db.getAllAsync<{ id: string; name: string }>('SELECT id, name FROM phrase_sets ORDER BY createdAt, rowid', []);
      const off = new Set((await db.getAllAsync<{ setId: string }>('SELECT setId FROM set_off', [])).map((r) => r.setId));
      const out: PhraseSetInfo[] = [];
      for (const r of rows) {
        const tags = await db.getAllAsync<{ tag: string }>('SELECT tag FROM set_tags WHERE setId = ? ORDER BY position', [r.id]);
        out.push({ id: r.id, name: r.name, size: `${await count(r.id)}フレーズ`, on: !off.has(r.id), tags: tags.map((t) => t.tag) });
      }
      return out;
    },
    // Gives the id of the new set.
    async create(name: string, tags: string[]): Promise<string> {
      const clean = await checkName(name);
      const id = uuid();
      await inTransaction(async () => {
        await db.runAsync('INSERT INTO phrase_sets (id, name, createdAt) VALUES (?, ?, ?)', [id, clean, new Date().toISOString()]);
        await writeTags(id, cleanTags(tags));
      });
      return id;
    },
    // Replaces the name and the tags; all or none.
    async update(id: string, name: string, tags: string[]): Promise<void> {
      await requireOwn(id);
      const clean = await checkName(name, id);
      await inTransaction(async () => {
        await db.runAsync('UPDATE phrase_sets SET name = ? WHERE id = ?', [clean, id]);
        await writeTags(id, cleanTags(tags));
      });
    },
    // The attempts of its phrases, its phrases, its tags, its OFF and the set itself go together or not at all.
    async delete(id: string): Promise<void> {
      await requireOwn(id);
      await inTransaction(async () => {
        await db.runAsync('DELETE FROM attempts WHERE phraseId IN (SELECT id FROM phrases WHERE setId = ?)', [id]);
        await db.runAsync('DELETE FROM phrases WHERE setId = ?', [id]);
        await db.runAsync('DELETE FROM set_tags WHERE setId = ?', [id]);
        await db.runAsync('DELETE FROM set_off WHERE setId = ?', [id]);
        await db.runAsync('DELETE FROM phrase_sets WHERE id = ?', [id]);
      });
    },
    // 自分のフレーズ: the phrases with no setId. Its ON/OFF is the row `mine` in set_off.
    async mine(): Promise<{ count: number; on: boolean }> {
      const n = await db.getAllAsync<{ n: number }>('SELECT COUNT(*) AS n FROM phrases WHERE setId IS NULL', []);
      const off = await db.getAllAsync<{ setId: string }>('SELECT setId FROM set_off WHERE setId = ?', [MINE]);
      return { count: n[0]?.n ?? 0, on: off.length === 0 };
    },
    async setOn(id: string, on: boolean): Promise<void> {
      if (id !== MINE && !KNOWN.some((s) => s.id === id)) await requireOwn(id);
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
      if (id !== MINE && !KNOWN.some((s) => s.id === id)) await requireOwn(id);
      const rows =
        id === MINE
          ? await db.getAllAsync<{ id: string }>(`SELECT id FROM phrases WHERE setId IS NULL ${order}`, [])
          : await db.getAllAsync<{ id: string }>(`SELECT id FROM phrases WHERE setId = ? ${order}`, [id]);
      return rows.map((r) => r.id);
    },
    // Replaces the tags of a set of the app; all or none.
    async setTags(id: string, tags: string[]): Promise<void> {
      requireKnown(id);
      await inTransaction(() => writeTags(id, cleanTags(tags)));
    },
    // The number of phrases of the set now in the database.
    count,
    // The attempts go first, then the phrases; all or none.
    async remove(id: string): Promise<void> {
      requireKnown(id);
      await inTransaction(async () => {
        await db.runAsync('DELETE FROM attempts WHERE phraseId IN (SELECT id FROM phrases WHERE setId = ?)', [id]);
        await db.runAsync('DELETE FROM phrases WHERE setId = ?', [id]);
      });
    },
    async add(id: string): Promise<void> {
      requireKnown(id);
      if ((await count(id)) > 0) return;
      if (id === DEFAULT_SET.id) await addPhraseSet(db, DEFAULT_SET);
      else {
        const more = APP_SETS.find((s) => s.id === id);
        if (more) await addPhraseSet(db, more);
        else await addChunkSet(db, CHUNK_SET);
      }
    },
  };
}
