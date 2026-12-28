import { STEPS, type Step } from './paths';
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
