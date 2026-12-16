import { attemptRepository } from './attemptRepository';
import { chunkPhrases } from './chunkSets';
import { openDatabase } from './openDatabase';
import { phraseRepository } from './phraseRepository';
import { settingsRepository } from './settingsRepository';

export type { Attempt, AttemptResult, Phrase } from './types';
export { DELAY_CHOICES, DEFAULT_DELAY_MS } from './settingsRepository';

// The only entry point the screens use for saving and reading.
export async function openGateway() {
  const db = await openDatabase();
  return {
    phrases: phraseRepository(db),
    attempts: attemptRepository(db),
    settings: settingsRepository(db),
    chunkPhrases: () => chunkPhrases(db),
  };
}

export type Gateway = Awaited<ReturnType<typeof openGateway>>;
