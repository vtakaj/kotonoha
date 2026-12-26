import { palette } from './theme';

export type Scene = { id: string; name: string; chunkIds: string[] };

// Fixed by the scene, not by the chips shown, so a colour does not move when another scene is hidden.
export const SCENE_COLOURS: Record<string, string> = {
  meeting: palette.sticker2,
  progress: palette.sticker3,
  thoughts: palette.sticker5,
  chat: palette.sticker1,
  travel: palette.sticker4,
};

// The scenes that narrow pattern practice (spec 064; on 型をえらぶ since spec 143). Every chunk of CHUNK_SET is in exactly one scene.
export const SCENES: Scene[] = [
  {
    id: 'meeting',
    name: '会議で',
    chunkIds: [
      'couldnt-make-it-to',
      'walk-you-through',
      'wrap-up-and-move-on',
      'let-me-confirm',
      'what-do-you-mean-by',
      'check-and-get-back',
      'say-again',
      'what-do-you-think-about',
      'why-dont-we',
      'when-can-you',
    ],
  },
  {
    id: 'progress',
    name: '進み具合を伝える',
    chunkIds: [
      'about-to',
      'still-working-on',
      'figuring-out-how-to',
      'planning-to',
      'still-looking-for',
      'be-out',
      'keep-doing',
      'nothing-has-changed-on',
      'havent-yet',
      'once-we-know',
      'waiting-for',
    ],
  },
  {
    id: 'thoughts',
    name: '考えを伝える',
    chunkIds: ['depends-on', 'hard-part-is', 'ideally', 'wondering-if', 'looks-like-theres', 'turned-out-to-be'],
  },
  { id: 'chat', name: '雑談で', chunkIds: ['came-across', 'recently-ive-been', 'looking-forward-to', 'feel-like', 'how-was'] },
  { id: 'travel', name: '旅行で', chunkIds: ['takes-about', 'first-time', 'recommendation-for', 'more-slowly', 'where-is'] },
];
