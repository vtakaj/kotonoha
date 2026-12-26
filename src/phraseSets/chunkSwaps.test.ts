import { chunks } from '../chunks';
import { patternWords } from '../patternWords';
import { CHUNK_EXAMPLES } from './chunkExamples';
import { CHUNK_SET } from './chunkSet';
import { CHUNK_SWAPS, SWAP_KINDS } from './chunkSwaps';
import { SWAP_LABELS } from '../swapCards';

const swapsOf = (id: string) => CHUNK_SWAPS[id] ?? [];

describe('swaps of the chunk set (spec 126)', () => {
  it('every swap has a Japanese native and an English target, built on a phrase of its pattern (spec 126)', () => {
    for (const c of CHUNK_SET.chunks) {
      expect([c.id, swapsOf(c.id).length]).toEqual([c.id, 3]);
      for (const s of swapsOf(c.id)) {
        expect(Object.keys(s).sort()).toEqual(['base', 'kind', 'native', 'target']);
        expect(s.native).toMatch(/[぀-ヿ一-鿿]/);
        expect(s.target).toMatch(/^[A-Z][^぀-ヿ一-鿿]*[.?!]$/);
        for (const text of [s.native, s.target]) {
          expect(text).toBe(text.trim());
          expect(text).not.toMatch(/[\t\r\n]|\s{2}/);
        }
        expect(Number.isInteger(s.base) && s.base >= 0 && s.base < c.phrases.length).toBe(true);
        expect(s.target).not.toBe(c.phrases[s.base].target);
        expect(s.native).not.toBe(c.phrases[s.base].native);
      }
    }
  });

  it('no swap repeats an example of the patterns or another swap (spec 126)', () => {
    const examples = new Set([
      ...CHUNK_SET.chunks.flatMap((c) => c.phrases.map((p) => p.target)),
      ...chunks.flatMap((c) => c.examples.map((e) => e.target)),
    ]);
    const targets = CHUNK_SET.chunks.flatMap((c) => swapsOf(c.id).map((s) => s.target));
    expect(targets).toHaveLength(111);
    expect(targets.filter((t) => examples.has(t))).toEqual([]);
    expect(new Set(targets).size).toBe(targets.length);
    const natives = CHUNK_SET.chunks.flatMap((c) => swapsOf(c.id).map((s) => s.native));
    expect(new Set(natives).size).toBe(natives.length);
  });
});

describe('swaps keep the fixed part of their pattern (spec 137)', () => {
  it('every pattern of the chunk set has three swaps of three different kinds, each kind with a label (spec 137)', () => {
    expect(CHUNK_SET.chunks).toHaveLength(37);
    expect(Object.keys(CHUNK_SWAPS).sort()).toEqual(CHUNK_SET.chunks.map((c) => c.id).sort());
    expect(Object.keys(SWAP_LABELS).sort()).toEqual([...SWAP_KINDS].sort());
    for (const c of CHUNK_SET.chunks) {
      const kinds = swapsOf(c.id).map((s) => s.kind);
      expect([c.id, kinds.length, new Set(kinds).size]).toEqual([c.id, 3, 3]);
      for (const k of kinds) expect([c.id, SWAP_KINDS.includes(k)]).toEqual([c.id, true]);
    }
  });

  it('every swap but a 疑問形 swap follows its pattern: the fixed part of the 型 chip stays (spec 137)', () => {
    const breaks = CHUNK_SET.chunks.flatMap((c) =>
      swapsOf(c.id)
        .filter((s) => s.kind !== 'question' && patternWords(c.pattern, s.target) === undefined)
        .map((s) => `${c.id}:${s.kind}`),
    );
    expect(breaks).toEqual([]);
  });

  it('The hard part is ~ (#557): every swap says "The hard part is" and changes what follows (spec 137)', () => {
    const hard = CHUNK_SET.chunks.find((c) => c.id === 'hard-part-is')!;
    expect(hard.pattern).toBe('The hard part is ~');
    // What follows the fixed part, without the case and the punctuation.
    const rest = (text: string) => text.slice('The hard part is '.length).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    expect(swapsOf('hard-part-is')).toHaveLength(3);
    for (const s of swapsOf('hard-part-is')) {
      const base = hard.phrases[s.base].target;
      expect(base.startsWith('The hard part is ')).toBe(true);
      expect(s.target.startsWith('The hard part is ')).toBe(true);
      expect(s.native.startsWith('難しいのは')).toBe(true);
      expect(rest(s.target)).not.toBe('');
      expect(rest(s.target)).not.toBe(rest(base));
    }
  });

  it('a subject or tense swap is only where the subject or the tense is inside the 〜 part (spec 137)', () => {
    const of = (kind: string) => CHUNK_SET.chunks.filter((c) => swapsOf(c.id).some((s) => s.kind === kind)).map((c) => c.id);
    expect(of('subject')).toEqual(['wondering-if', 'turned-out-to-be']);
    expect(of('tense')).toEqual(['ideally', 'wondering-if']);
  });

  it('a number swap says a number that its base sentence does not (spec 137)', () => {
    const numberOf = (text: string) => text.match(/\d+|\b(?:one|two|three|four|five)\b/gi)?.join(' ') ?? '';
    // Without a number swap the loop below would check nothing.
    expect(CHUNK_SET.chunks.some((c) => swapsOf(c.id).some((s) => s.kind === 'number'))).toBe(true);
    for (const c of CHUNK_SET.chunks) {
      for (const s of swapsOf(c.id).filter((x) => x.kind === 'number')) {
        expect([c.id, numberOf(s.target) !== '' && numberOf(s.target) !== numberOf(c.phrases[s.base].target)]).toEqual([c.id, true]);
      }
    }
  });
});

describe('疑問形 and the question patterns (spec 157)', () => {
  // [chunk id, base, Japanese, English]: the 疑問形 swap of each pattern that has one, in the order of CHUNK_SET.
  const QUESTIONS: [string, number, string, string][] = [
    ['still-working-on', 0, 'まだ資料を作っていますか', 'Are you still working on the slides?'],
    ['planning-to', 1, '金曜は休むつもりですか', 'Are you planning to take Friday off?'],
    ['depends-on', 1, '天気次第ですか', 'Does it depend on the weather?'],
    ['couldnt-make-it-to', 0, '昨日の会議に出られましたか', "Did you make it to yesterday's meeting?"],
    ['walk-you-through', 0, '手順を順に説明してもらえますか', 'Can you walk me through the steps?'],
    ['still-looking-for', 1, 'まだ会場を探していますか', 'Are you still looking for a venue?'],
    ['be-out', 0, '金曜日は一日不在ですか', 'Will you be out all day on Friday?'],
    ['keep-doing', 1, '引き続き様子を見てもらえますか', 'Can you keep an eye on it?'],
    ['nothing-has-changed-on', 1, '予算の件は何か変わりましたか', 'Has anything changed on the budget?'],
    ['havent-yet', 0, 'もう返事をしましたか', 'Have you replied yet?'],
    ['wrap-up-and-move-on', 1, 'デモを終えて、質問に移りましょうか', 'Shall we wrap up the demo and move on to questions?'],
    ['waiting-for', 1, 'レビューを待っていますか', 'Are you waiting for the review?'],
    ['let-me-confirm', 1, '日程を確認してもらえますか', 'Can you confirm the schedule?'],
    ['check-and-get-back', 0, '日程を確認して折り返してもらえますか', 'Can you check the schedule and get back to me?'],
    ['recently-ive-been', 1, '最近、よく走っていますか', 'Have you been running a lot recently?'],
    ['looking-forward-to', 1, '週末を楽しみにしていますか', 'Are you looking forward to the weekend?'],
    ['feel-like', 0, 'ビールが飲みたい気分ですか', 'Do you feel like having a beer?'],
    ['takes-about', 1, '電車で約20分かかりますか', 'Does it take about 20 minutes by train?'],
    ['first-time', 1, 'ここに来るのは初めてですか', 'Is this your first time here?'],
    ['more-slowly', 0, 'もっとゆっくり話してもらえますか', 'Can you speak more slowly?'],
  ];
  const ASKED = ['what-do-you-think-about', 'why-dont-we', 'when-can-you', 'where-is', 'how-was'];

  it('the 疑問形 swaps are the 20 of spec 157, each the second swap of its pattern and a question on its base sentence (spec 157)', () => {
    const found = CHUNK_SET.chunks.flatMap((c) =>
      swapsOf(c.id)
        .filter((s) => s.kind === 'question')
        .map((s) => [c.id, s.base, s.native, s.target]),
    );
    expect(found).toEqual(QUESTIONS);
    for (const [id] of QUESTIONS) {
      const chunk = CHUNK_SET.chunks.find((c) => c.id === id)!;
      const swaps = swapsOf(id);
      expect([id, swaps.map((s) => s.kind).indexOf('question')]).toEqual([id, 1]);
      const q = swaps[1];
      expect(q.target.endsWith('?')).toBe(true);
      expect(chunk.phrases[q.base].target.endsWith('?')).toBe(false);
      expect(q.native.endsWith('か')).toBe(true);
    }
    expect(SWAP_LABELS.question).toBe('疑問形');
  });

  it('only a 疑問形 swap leaves its pattern; the patterns that already ask and the five of spec 157 have none (spec 157)', () => {
    for (const c of CHUNK_SET.chunks) {
      for (const s of swapsOf(c.id)) {
        expect([c.id, s.kind, patternWords(c.pattern, s.target) === undefined]).toEqual([c.id, s.kind, s.kind === 'question']);
      }
    }
    const withQuestion = CHUNK_SET.chunks.filter((c) => swapsOf(c.id).some((s) => s.kind === 'question')).map((c) => c.id);
    for (const id of [...ASKED, 'what-do-you-mean-by', 'say-again', 'recommendation-for']) expect(withQuestion).not.toContain(id);
  });

  it('the five patterns of spec 157 have three swaps of three kinds each, as the others, and an example (spec 157)', () => {
    expect(CHUNK_SET.chunks.slice(32).map((c) => c.id)).toEqual(ASKED);
    for (const id of ASKED) {
      const kinds = swapsOf(id).map((s) => s.kind);
      expect([id, kinds.length, new Set(kinds).size]).toEqual([id, 3, 3]);
    }
    // The examples are the ones of table B of spec 157, word for word (spec 158).
    expect(ASKED.map((id) => [id, CHUNK_EXAMPLES[id]])).toEqual([
      ['what-do-you-think-about', { native: 'その考えをどう思いますか', target: 'What do you think about the idea?' }],
      ['why-dont-we', { native: '一緒にやってみませんか', target: "Why don't we try it together?" }],
      ['when-can-you', { native: 'いつ来られますか', target: 'When can you come?' }],
      ['where-is', { native: '出口はどこですか', target: 'Where is the exit?' }],
      ['how-was', { native: '会議はどうでしたか', target: 'How was the meeting?' }],
    ]);
    expect(swapsOf('where-is').map((s) => s.target)).toEqual(['Where is the bus stop?', 'Where is the restroom on this floor?', 'Where is Gate 5?']);
  });
});
