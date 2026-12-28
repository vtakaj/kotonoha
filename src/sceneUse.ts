import { dayNumber } from './dashboard';
import { PATH_SCENES, saidPatterns, type PathScene } from './paths';
import type { AttemptResult } from './storage/types';

// Spec 182 (#730): progress told as where the patterns said can be used, not as points. A pattern counts as said as in
// spec 176 (a saved 言えた of one of its sentences), and it counts for every scene it sits in (spec 175).
type Entries = { chunkId: string; phrase: { id: string } }[];
type Results = { phraseId: string; result: AttemptResult; at: string }[];

// `total` is the patterns of the scene that have a sentence on; `used` is those of them said.
export type SceneUse = { sceneId: string; used: number; total: number };

export function sceneUse({ entries, attempts }: { entries: Entries; attempts: Results }, scenes: PathScene[] = PATH_SCENES): SceneUse[] {
  const said = saidPatterns({ entries, attempts });
  const on = new Set(entries.map((e) => e.chunkId));
  return scenes.map((scene) => {
    const mine = scene.chunkIds.filter((id) => on.has(id));
    return { sceneId: scene.id, used: mine.filter((id) => said.has(id)).length, total: mine.length };
  });
}

// The scene screen: 「この場面で使えた型 N / M」. With no pattern of the scene on there is nothing to count, and no line.
export const sceneUseText = (use: SceneUse): string | undefined => (use.total > 0 ? `この場面で使えた型 ${use.used} / ${use.total}` : undefined);

// この7日間 on home: the scenes in which a pattern was said in the last 7 days (today and the six local days before, as
// lastSevenDays of R-31).
export function scenesUsedInLastSevenDays({ entries, attempts, now }: { entries: Entries; attempts: Results; now: Date }): number {
  const today = dayNumber(now);
  const recent = attempts.filter((a) => {
    const n = dayNumber(new Date(a.at));
    return n > today - 7 && n <= today;
  });
  return sceneUse({ entries, attempts: recent }).filter((u) => u.used > 0).length;
}

// Not shown at 0, as 今週○日 (spec 147): nothing that reads as a loss.
export const scenesUsedText = (count: number): string | undefined => (count > 0 ? `${count}場面で使えました` : undefined);
