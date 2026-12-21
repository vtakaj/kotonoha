import { CHUNK_SET } from './phraseSets/chunkSet';
import { SCENE_LOOKS, SCENE_QUESTIONS } from './sceneQuestions';
import { SCENES } from './scenes';

const JAPANESE = /[぀-ヿ㐀-鿿]/;

test('every scene has three to five English questions, an English label and a look', () => {
  expect(SCENE_QUESTIONS).toHaveLength(22);
  for (const scene of SCENES) {
    const own = SCENE_QUESTIONS.filter((q) => q.sceneId === scene.id);
    expect(own.length).toBeGreaterThanOrEqual(3);
    expect(own.length).toBeLessThanOrEqual(5);
    const look = SCENE_LOOKS[scene.id];
    expect(look).toBeDefined();
    expect(look.label.length).toBeGreaterThan(0);
    expect(JAPANESE.test(look.label)).toBe(false);
  }
  expect(Object.keys(SCENE_LOOKS).sort()).toEqual(SCENES.map((s) => s.id).sort());
  expect(SCENE_LOOKS.meeting).toEqual({ label: 'At a meeting', icon: 'calendar' });
  expect(SCENE_LOOKS.progress).toEqual({ label: 'Giving an update', icon: 'refresh' });
  expect(SCENE_LOOKS.thoughts).toEqual({ label: 'Sharing your thoughts' });
  expect(SCENE_LOOKS.chat).toEqual({ label: 'Small talk' });
  expect(SCENE_LOOKS.travel).toEqual({ label: 'Traveling' });
  for (const q of SCENE_QUESTIONS) {
    expect(JAPANESE.test(q.question)).toBe(false);
    expect(q.question.endsWith('?')).toBe(true);
  }
  expect(new Set(SCENE_QUESTIONS.map((q) => q.question)).size).toBe(SCENE_QUESTIONS.length);
  expect(new Set(Object.values(SCENE_LOOKS).map((l) => l.label)).size).toBe(SCENES.length);
});

test("the chunks of a question exist, belong to the question's scene, and each has two sentences", () => {
  for (const q of SCENE_QUESTIONS) {
    const scene = SCENES.find((s) => s.id === q.sceneId)!;
    expect(scene).toBeDefined();
    expect(q.chunkIds.length).toBeGreaterThan(0);
    expect(new Set(q.chunkIds).size).toBe(q.chunkIds.length);
    for (const id of q.chunkIds) {
      const chunk = CHUNK_SET.chunks.find((c) => c.id === id);
      expect(chunk).toBeDefined();
      expect(scene.chunkIds).toContain(id);
      expect(chunk!.phrases).toHaveLength(2);
    }
  }
});
