import { CHUNK_SET } from './phraseSets/chunkSet';
import type { ContinueItem, SceneSayItem } from './practiceSelection';
import { SCENE_QUESTIONS } from './sceneQuestions';
import { firstOf } from './todayPattern';

// Spec 129 (decision 011, item 1): the last two steps of a ladder, after 替えて言う: one question of 続きを言う (spec 099)
// and one of 場面で言う (spec 101) for the pattern climbed, from the same data as their own screens.

// The opening of the chunk, as 続きを言う gives it; none for a pattern that starts with ~ (no English to start from) or
// one not in the chunk set (a pattern of one's own).
export function continueStepOf(chunkId: string): ContinueItem | undefined {
  const chunk = CHUNK_SET.chunks.find((c) => c.id === chunkId);
  if (!chunk || chunk.pattern.trim().startsWith('~')) return undefined;
  return { chunkId, opening: firstOf(chunk.pattern), examples: chunk.phrases.map((p) => p.target) };
}

// The first question of SCENE_QUESTIONS the chunk answers, with the chunk's own sentences as the examples (as 場面で言う
// gives them when this chunk is the only one on); none when no question lists the chunk.
export function sceneStepOf(chunkId: string): SceneSayItem | undefined {
  const chunk = CHUNK_SET.chunks.find((c) => c.id === chunkId);
  const q = SCENE_QUESTIONS.find((s) => s.chunkIds.includes(chunkId));
  if (!chunk || !q) return undefined;
  return { sceneId: q.sceneId, question: q.question, examples: chunk.phrases.map((p) => p.target) };
}
