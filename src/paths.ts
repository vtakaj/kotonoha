import type { ImageSourcePropType } from 'react-native';
import type { IconName } from './Icon';
import { CHUNK_EXAMPLES, type ChunkExample } from './phraseSets/chunkExamples';
import { SCENES } from './scenes';
import type { AttemptResult } from './storage/types';

// Spec 175 (#730): the scenes × steps of the home for adults. Nothing in the app reads this yet; the next specs of #730
// keep the chosen scene, record the steps and start them from here.

// The practices that exist, by the name the app gives them today. Each step is made of these, so a step starts one of
// them over the patterns of its scene: `pattern` with selectPatterns, `swap` with swapCardsOf, `continue` with
// selectContinue (continueStepOf for one pattern), `say` with selectSceneSay (sceneStepOf), `challenge` with
// selectChallenge.
export const PRACTICE_MODES = {
  pattern: '型で言う',
  swap: '替えて言う',
  continue: '続きを言う',
  say: '質問に答える',
  challenge: '3秒で言える？',
} as const;

export type PracticeMode = keyof typeof PRACTICE_MODES;

export type StepId = 'basic' | 'widen' | 'talk' | 'use';

export type Step = { id: StepId; name: string; modes: PracticeMode[] };

// The four steps of every scene, in their order. None is locked by another.
export const STEPS: Step[] = [
  { id: 'basic', name: '基本のひとこと', modes: ['pattern'] },
  { id: 'widen', name: '表現を広げる', modes: ['swap'] },
  { id: 'talk', name: '会話で使う', modes: ['continue', 'say'] },
  { id: 'use', name: '実践', modes: ['challenge'] },
];

// `chunkIds` are patterns of CHUNK_SET; a pattern may sit in more than one scene. `example` is the chunk whose sentence of
// CHUNK_EXAMPLES the card of 今日の練習 shows (none of the sentences practised, as on the card of spec 130). Spec 180: `photo`
// is the picture of the scene's card on home (練習する場面); none is set until the owner adds the files, and the card
// shows the drawn icon meanwhile.
export type PathScene = { id: string; name: string; icon?: IconName; photo?: ImageSourcePropType; chunkIds: string[]; example: string };

const chunksOf = (...sceneIds: string[]) => sceneIds.flatMap((id) => SCENES.find((s) => s.id === id)?.chunkIds ?? []);

export const PATH_SCENES: PathScene[] = [
  { id: 'work', name: '仕事', icon: 'calendar', chunkIds: chunksOf('meeting', 'progress', 'thoughts'), example: 'walk-you-through' },
  { id: 'daily', name: '日常生活', icon: 'bubble', chunkIds: chunksOf('chat', 'travel'), example: 'looking-forward-to' },
];

export const exampleOf = (scene: PathScene): ChunkExample | undefined => CHUNK_EXAMPLES[scene.example];

// Spec 176 (#730): the scene 今日の練習 follows. A pattern counts as said once one of its sentences has a saved 言えた, as
// 言えた回数 and 最近言えた count; a miss alone does not count.
type Entries = { chunkId: string; phrase: { id: string } }[];
type Results = { phraseId: string; result: AttemptResult }[];

export function saidPatterns({ entries, attempts }: { entries: Entries; attempts: Results }): Set<string> {
  const ok = new Set(attempts.filter((a) => a.result === 'ok').map((a) => a.phraseId));
  return new Set(entries.filter((e) => ok.has(e.phrase.id)).map((e) => e.chunkId));
}

// The scene with the most patterns not yet said; at equal counts, the first in PATH_SCENES.
export function recommendedScene(said: { entries: Entries; attempts: Results }): PathScene {
  const done = saidPatterns(said);
  const left = (scene: PathScene) => scene.chunkIds.filter((id) => !done.has(id)).length;
  return PATH_SCENES.reduce((best, scene) => (left(scene) > left(best) ? scene : best));
}

// The scene the learner chose, as saved; with nothing saved, or an id that is no longer a scene, the recommended one.
export function currentScene(saved: string | null, said: { entries: Entries; attempts: Results }): PathScene {
  return PATH_SCENES.find((s) => s.id === saved) ?? recommendedScene(said);
}

// Spec 178 (#730): the patterns 今日の練習 takes its pattern from: those of the scene, while any of them is on; with none
// on, every pattern on, as before spec 178.
export function entriesOfScene<E extends { chunkId: string }>(scene: PathScene, entries: E[]): E[] {
  const mine = entries.filter((e) => scene.chunkIds.includes(e.chunkId));
  return mine.length > 0 ? mine : entries;
}
