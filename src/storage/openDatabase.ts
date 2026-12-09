import { openDatabaseAsync } from 'expo-sqlite';
import { DATABASE_NAME, migrate, type Database } from './database';

export async function openDatabase(): Promise<Database> {
  const db = await openDatabaseAsync(DATABASE_NAME);
  await migrate(db);
  return db;
}
