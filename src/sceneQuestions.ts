import type { IconName } from './Icon';

// The look of a scene on the question screen of 場面で言う (spec 101): an English label and, where an icon of Icon.tsx
// fits, the icon. A scene without one shows a dot in the scene's colour.
export const SCENE_LOOKS: Record<string, { label: string; icon?: IconName }> = {
  meeting: { label: 'At a meeting', icon: 'calendar' },
  progress: { label: 'Giving an update', icon: 'refresh' },
  thoughts: { label: 'Sharing your thoughts' },
  chat: { label: 'Small talk' },
  travel: { label: 'Traveling' },
};

export type SceneQuestion = { sceneId: string; question: string; chunkIds: string[] };

// The chunks of a question are chunks of its own scene whose sentences answer it, best first.
export const SCENE_QUESTIONS: SceneQuestion[] = [
  { sceneId: 'meeting', question: "Were you at yesterday's meeting?", chunkIds: ['couldnt-make-it-to'] },
  { sceneId: 'meeting', question: 'Can you show us how it works?', chunkIds: ['walk-you-through'] },
  { sceneId: 'meeting', question: 'Do you have any questions?', chunkIds: ['let-me-confirm', 'what-do-you-mean-by', 'say-again'] },
  { sceneId: 'meeting', question: 'Can we finish this by Friday?', chunkIds: ['check-and-get-back'] },
  { sceneId: 'meeting', question: 'Anything else on this topic?', chunkIds: ['wrap-up-and-move-on'] },
  { sceneId: 'progress', question: 'What are you working on?', chunkIds: ['still-working-on', 'figuring-out-how-to', 'keep-doing'] },
  { sceneId: 'progress', question: 'Are you free now?', chunkIds: ['about-to'] },
  { sceneId: 'progress', question: "What's the plan for next week?", chunkIds: ['planning-to', 'be-out'] },
  { sceneId: 'progress', question: 'Any updates on that issue?', chunkIds: ['nothing-has-changed-on', 'still-looking-for', 'waiting-for'] },
  { sceneId: 'progress', question: 'When will it be ready?', chunkIds: ['once-we-know', 'waiting-for'] },
  { sceneId: 'thoughts', question: "How's it going so far?", chunkIds: ['hard-part-is', 'turned-out-to-be'] },
  { sceneId: 'thoughts', question: 'When should we finish it?', chunkIds: ['ideally', 'depends-on'] },
  { sceneId: 'thoughts', question: "Why isn't it working?", chunkIds: ['looks-like-theres', 'turned-out-to-be'] },
  { sceneId: 'thoughts', question: 'Are we on schedule?', chunkIds: ['wondering-if', 'hard-part-is'] },
  { sceneId: 'chat', question: 'What have you been up to?', chunkIds: ['recently-ive-been', 'came-across'] },
  { sceneId: 'chat', question: 'Any plans for the weekend?', chunkIds: ['looking-forward-to'] },
  { sceneId: 'chat', question: 'What do you want to do tonight?', chunkIds: ['feel-like'] },
  { sceneId: 'chat', question: 'Anything interesting lately?', chunkIds: ['came-across', 'recently-ive-been'] },
  { sceneId: 'travel', question: 'How far is the station?', chunkIds: ['takes-about'] },
  { sceneId: 'travel', question: 'Have you been here before?', chunkIds: ['first-time'] },
  { sceneId: 'travel', question: 'Can I help you with anything?', chunkIds: ['recommendation-for'] },
  { sceneId: 'travel', question: 'Did you get all that?', chunkIds: ['more-slowly'] },
];
