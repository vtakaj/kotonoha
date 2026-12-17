import { DatabaseSync } from 'node:sqlite';
import { migrate, type Database } from './database';

// An in-memory database with the shipped schema, for unit tests (Node has no native expo-sqlite).
export function wrapDatabase(raw: DatabaseSync): Database {
  return {
    async execAsync(sql) {
      raw.exec(sql);
    },
    async runAsync(sql, params) {
      return raw.prepare(sql).run(...params);
    },
    async getAllAsync<T>(sql: string, params: (string | number)[]) {
      return raw.prepare(sql).all(...params) as T[];
    },
  };
}

export async function createTestDatabase(): Promise<Database> {
  const db = wrapDatabase(new DatabaseSync(':memory:'));
  await migrate(db);
  return db;
}
