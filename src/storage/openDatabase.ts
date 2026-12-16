import { Platform, Settings } from 'react-native';
import { openDatabaseAsync } from 'expo-sqlite';
import { DATABASE_NAME, type Database } from './database';
import { skipDefaultSetFrom } from './e2eOptions';
import { prepareDatabase } from './phraseSets';

export async function openDatabase(): Promise<Database> {
  const db = await openDatabaseAsync(DATABASE_NAME);
  await prepareDatabase(db, { skipDefaultSet: skipDefaultSetFrom(Platform.OS, (key) => Settings.get(key)) });
  return db;
}
