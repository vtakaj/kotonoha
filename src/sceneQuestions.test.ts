import { CHUNK_SET } from './phraseSets/chunkSet';
import { SAY_HEADING, SCENE_LOOKS, SCENE_QUESTIONS } from './sceneQuestions';
import { SCENES } from './scenes';

const JAPANESE = /[぀-ヿ㐀-鿿]/;

test('every scene has three to five English questions, a label and a look', () => {
  expect(SCENE_QUESTIONS).toHaveLength(22);
  for (const scene of SCENES) {
    const own = SCENE_QUESTIONS.filter((q) => q.sceneId === scene.id);
    expect(own.length).toBeGreaterThanOrEqual(3);
    expect(own.length).toBeLessThanOrEqual(5);
    const look = SCENE_LOOKS[scene.id];
    expect(look).toBeDefined();
    expect(look.label.length).toBeGreaterThan(0);
  }
  expect(Object.keys(SCENE_LOOKS).sort()).toEqual(SCENES.map((s) => s.id).sort());
  expect(SCENE_LOOKS.meeting.icon).toBe('calendar');
  expect(SCENE_LOOKS.progress.icon).toBe('refresh');
  for (const id of ['thoughts', 'chat', 'travel']) expect(SCENE_LOOKS[id].icon).toBeUndefined();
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

test('the label of each scene is its Japanese name on 型をえらぶ, every question has one, and the heading of a question is 英語で答えよう (spec 164)', () => {
  expect(SCENE_LOOKS.meeting).toEqual({ label: '会議で', icon: 'calendar' });
  expect(SCENE_LOOKS.progress).toEqual({ label: '進み具合を伝える', icon: 'refresh' });
  expect(SCENE_LOOKS.thoughts).toEqual({ label: '考えを伝える' });
  expect(SCENE_LOOKS.chat).toEqual({ label: '雑談で' });
  expect(SCENE_LOOKS.travel).toEqual({ label: '旅行で' });
  for (const scene of SCENES) {
    expect(SCENE_LOOKS[scene.id].label).toBe(scene.name);
    expect(JAPANESE.test(SCENE_LOOKS[scene.id].label)).toBe(true);
  }
  for (const q of SCENE_QUESTIONS) expect(SCENES.map((s) => s.name)).toContain(SCENE_LOOKS[q.sceneId].label);
  expect(SAY_HEADING).toBe('英語で答えよう');
});
