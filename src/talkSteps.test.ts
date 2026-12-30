import { CHUNK_EXTENSIONS } from './phraseSets/chunkExtensions';
import { CHUNK_SET } from './phraseSets/chunkSet';
import type { Phrase } from './storage';
import { selectContinue } from './practiceSelection';
import { SCENE_QUESTIONS } from './sceneQuestions';
import { continueStepOf, sceneStepOf } from './talkSteps';

const chunk = (id: string) => CHUNK_SET.chunks.find((c) => c.id === id)!;
const targets = (id: string) => chunk(id).phrases.map((p) => p.target);

test('continueStepOf gives the opening of 続きを言う and sceneStepOf the first question of the chunk, each with its own sentences; none where the data has none (spec 129)', () => {
  // The same opening as the screen of 続きを言う.
  const phrase: Phrase = { id: 'p', native: 'n', target: 't', nativeLang: 'ja', targetLang: 'en', createdAt: '' };
  const entry = { chunkId: 'once-we-know', phrase };
  expect(continueStepOf('once-we-know')).toEqual(selectContinue([entry], () => 0)[0]);
  // Spec 206: with the extension of the pattern as its model.
  expect(continueStepOf('once-we-know')).toEqual({ chunkId: 'once-we-know', opening: 'Once we know...', examples: targets('once-we-know'), model: "Once we know the cause, I'll fix it right away." });
  // A pattern that starts with ~ has no English to start from, and a pattern of one's own has no data.
  expect(chunk('turned-out-to-be').pattern.trim().startsWith('~')).toBe(true);
  expect(continueStepOf('turned-out-to-be')).toBeUndefined();
  expect(continueStepOf('own-pattern')).toBeUndefined();
  // The first question that lists the chunk, though another lists it too.
  expect(SCENE_QUESTIONS.filter((q) => q.chunkIds.includes('waiting-for')).map((q) => q.question)).toEqual([
    'Any updates on that issue?',
    'When will it be ready?',
  ]);
  expect(sceneStepOf('waiting-for')).toEqual({ sceneId: 'progress', question: 'Any updates on that issue?', examples: targets('waiting-for') });
  expect(sceneStepOf('turned-out-to-be')).toEqual({ sceneId: 'thoughts', question: "How's it going so far?", examples: targets('turned-out-to-be') });
  // No question lists this chunk.
  expect(SCENE_QUESTIONS.some((q) => q.chunkIds.includes('havent-yet'))).toBe(false);
  expect(sceneStepOf('havent-yet')).toBeUndefined();
  expect(sceneStepOf('own-pattern')).toBeUndefined();
});

describe('the model of 続きを言う (spec 206)', () => {
  test('every question of 続きを言う has the extension of its pattern as its model: it starts with the opening and is none of the examples (spec 206)', () => {
    const phrase: Phrase = { id: 'p', native: 'n', target: 't', nativeLang: 'ja', targetLang: 'en', createdAt: '' };
    const usable = CHUNK_SET.chunks.filter((c) => !c.pattern.trim().startsWith('~'));
    expect(usable).toHaveLength(36);
    for (const c of usable) {
      const step = continueStepOf(c.id)!;
      expect(step.model).toBe(CHUNK_EXTENSIONS[c.id].target);
      expect(step.model!.startsWith(step.opening.replace(/\.\.\.$/, ''))).toBe(true);
      expect(step.examples).not.toContain(step.model);
      // The screen of 続きを言う gives the same.
      expect(selectContinue([{ chunkId: c.id, phrase }], () => 0)).toEqual([step]);
    }
  });
});
