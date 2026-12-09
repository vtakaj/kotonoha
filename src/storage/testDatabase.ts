import { DatabaseSync } from 'node:sqlite';
import { migrate, type Database } from './database';

// An in-memory database with the shipped schema, for unit tests (Node has no native expo-sqlite).
export async function createTestDatabase(): Promise<Database> {
  const raw = new DatabaseSync(':memory:');
  const db: Database = {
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
  await migrate(db);
  return db;
}
