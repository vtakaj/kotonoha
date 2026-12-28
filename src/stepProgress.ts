import { STEPS, type Step, type StepId } from './paths';
import type { StepRecord } from './storage';

// Spec 177 (#730): the progress of a scene, from the steps practised as the gateway gives them (stepProgress.list()).
// Every step of STEPS is listed, in its order, practised or not: progress is shown, never used to lock a step.
export type StepProgress = { step: Step; count: number; lastAt: string | null };
export type SceneProgress = { practised: number; total: number; steps: StepProgress[] };

export function sceneProgress(sceneId: string, records: StepRecord[]): SceneProgress {
  const steps = STEPS.map((step) => {
    const found = records.find((r) => r.sceneId === sceneId && r.stepId === step.id && r.count > 0);
    return { step, count: found?.count ?? 0, lastAt: found?.lastAt ?? null };
  });
  return { practised: steps.filter((s) => s.count > 0).length, total: STEPS.length, steps };
}

// Spec 178 (#730): the steps a practice of 今日の練習 runs. Its ladder (練習する, specs 124, 128 and 129) takes the pattern
// card and the sentences (基本のひとこと), the cards of 替えて言う (表現を広げる) and the questions of 続きを言う and
// 質問に答える (会話で使う); 実践 (3秒で言える？) runs on its own screen and is never the step of 今日の練習.
export const TODAY_STEPS: StepId[] = ['basic', 'widen', 'talk'];

// The step 今日の練習 counts as practised: the first of TODAY_STEPS not yet practised in the scene; once each of them
// is, the one whose last practice is the oldest (at the same time, the first in STEPS).
export function todayStep(sceneId: string, records: StepRecord[]): Step {
  const steps = sceneProgress(sceneId, records).steps.filter((s) => TODAY_STEPS.includes(s.step.id));
  const notYet = steps.find((s) => s.count === 0);
  if (notYet) return notYet.step;
  return steps.reduce((oldest, s) => (s.lastAt! < oldest.lastAt! ? s : oldest)).step;
}
