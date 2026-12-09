import { attemptRepository } from './attemptRepository';
import { openDatabase } from './openDatabase';
import { phraseRepository } from './phraseRepository';

export type { Attempt, AttemptResult, Phrase } from './types';

// The only entry point the screens use for saving and reading.
export async function openGateway() {
  const db = await openDatabase();
  return { phrases: phraseRepository(db), attempts: attemptRepository(db) };
}

export type Gateway = Awaited<ReturnType<typeof openGateway>>;
