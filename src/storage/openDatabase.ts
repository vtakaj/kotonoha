import { openDatabaseAsync } from 'expo-sqlite';
import { DATABASE_NAME, type Database } from './database';
import { prepareDatabase } from './phraseSets';

export async function openDatabase(): Promise<Database> {
  const db = await openDatabaseAsync(DATABASE_NAME);
  await prepareDatabase(db);
  return db;
}
