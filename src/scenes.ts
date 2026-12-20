export type Scene = { id: string; name: string; chunkIds: string[] };

// The scenes home starts pattern practice from (spec 064). Every chunk of CHUNK_SET is in exactly one scene.
export const SCENES: Scene[] = [
  {
    id: 'meeting',
    name: '会議で',
    chunkIds: ['couldnt-make-it-to', 'walk-you-through', 'wrap-up-and-move-on', 'let-me-confirm', 'what-do-you-mean-by', 'check-and-get-back', 'say-again'],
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
  { id: 'chat', name: '雑談で', chunkIds: ['came-across', 'recently-ive-been', 'looking-forward-to', 'feel-like'] },
  { id: 'travel', name: '旅行で', chunkIds: ['takes-about', 'first-time', 'recommendation-for', 'more-slowly'] },
];
