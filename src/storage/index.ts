import { attemptRepository } from './attemptRepository';
import { chunkPhrases } from './chunkSets';
import { openDatabase } from './openDatabase';
import { phraseRepository } from './phraseRepository';
import { phraseSetRepository } from './phraseSetRepository';
import { settingsRepository } from './settingsRepository';
import { stepProgressRepository } from './stepProgressRepository';

export type { Attempt, AttemptResult, Phrase } from './types';
export type { StepRecord } from './stepProgressRepository';
export { NameTakenError, type PhraseSetInfo } from './phraseSetRepository';
export { DEFAULT_NOTICE_MINUTES, DELAY_CHOICES, DEFAULT_DELAY_MS, HINTS, NOTICE_STEP_MINUTES, type HintName } from './settingsRepository';

// The only entry point the screens use for saving and reading.
export async function openGateway() {
  const db = await openDatabase();
  return {
    phrases: phraseRepository(db),
    attempts: attemptRepository(db),
    settings: settingsRepository(db),
    phraseSets: phraseSetRepository(db),
    stepProgress: stepProgressRepository(db),
    chunkPhrases: () => chunkPhrases(db),
  };
}

export type Gateway = Awaited<ReturnType<typeof openGateway>>;
