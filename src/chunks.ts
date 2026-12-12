// Patterns of everyday work phrases whose last word `~` stands for the part the learner swaps (spec 015).
export type Chunk = {
  pattern: string;
  gloss: string;
  examples: { native: string; target: string }[];
};

export const chunks: Chunk[] = [
  {
    pattern: "I'm about to ~",
    gloss: 'ちょうど〜するところ',
    examples: [
      { native: 'ちょうど電話するところです', target: "I'm about to make a call." },
      { native: 'ちょうど会議に入るところです', target: "I'm about to join a meeting." },
      { native: 'ちょうどそれを送るところです', target: "I'm about to send it." },
    ],
  },
  {
    pattern: "I'm still working on ~",
    gloss: 'まだ〜に取り組んでいる',
    examples: [
      { native: 'まだ資料を作っています', target: "I'm still working on the slides." },
      { native: 'まだその不具合を直しています', target: "I'm still working on that bug." },
      { native: 'まだ見積もりを作っています', target: "I'm still working on the estimate." },
    ],
  },
  {
    pattern: "I'm figuring out how to ~",
    gloss: '〜する方法を考えている',
    examples: [
      { native: 'テストのやり方を考えています', target: "I'm figuring out how to test it." },
      { native: '費用を減らす方法を考えています', target: "I'm figuring out how to cut the cost." },
      { native: '説明のしかたを考えています', target: "I'm figuring out how to explain it." },
    ],
  },
  {
    pattern: "I'm planning to ~",
    gloss: '〜するつもり',
    examples: [
      { native: '来週それを公開するつもりです', target: "I'm planning to release it next week." },
      { native: '金曜は休むつもりです', target: "I'm planning to take Friday off." },
      { native: '明日彼らに聞くつもりです', target: "I'm planning to ask them tomorrow." },
    ],
  },
  {
    pattern: 'It depends on ~',
    gloss: '〜次第',
    examples: [
      { native: '予算次第です', target: 'It depends on the budget.' },
      { native: '天気次第です', target: 'It depends on the weather.' },
      { native: 'お客さんの返事次第です', target: "It depends on the customer's answer." },
    ],
  },
  {
    pattern: 'The hard part is ~',
    gloss: '難しいのは〜',
    examples: [
      { native: '難しいのは時間を見つけることです', target: 'The hard part is finding the time.' },
      { native: '難しいのは最初の一歩です', target: 'The hard part is the first step.' },
      { native: '難しいのはシンプルに保つことです', target: 'The hard part is keeping it simple.' },
    ],
  },
  {
    pattern: "I couldn't make it to ~",
    gloss: '〜に出られなかった',
    examples: [
      { native: '昨日の会議に出られませんでした', target: "I couldn't make it to yesterday's meeting." },
      { native: '朝会に出られませんでした', target: "I couldn't make it to the stand-up." },
      { native: '懇親会に出られませんでした', target: "I couldn't make it to the party." },
    ],
  },
  {
    pattern: "I'll walk you through ~",
    gloss: '〜を順に説明する',
    examples: [
      { native: '手順を順に説明します', target: "I'll walk you through the steps." },
      { native: '変更点を順に説明します', target: "I'll walk you through the changes." },
      { native: '画面を順に説明します', target: "I'll walk you through the screen." },
    ],
  },
  {
    pattern: 'I came across ~',
    gloss: '〜をたまたま見つけた',
    examples: [
      { native: 'たまたま便利なツールを見つけました', target: 'I came across a useful tool.' },
      { native: 'たまたま古いメモを見つけました', target: 'I came across an old note.' },
      { native: 'たまたま似た問題を見つけました', target: 'I came across a similar problem.' },
    ],
  },
  {
    pattern: "We're still looking for ~",
    gloss: '引き続き〜を探している',
    examples: [
      { native: '引き続き原因を探しています', target: "We're still looking for the cause." },
      { native: '引き続き会場を探しています', target: "We're still looking for a venue." },
      { native: '引き続きもっと良い方法を探しています', target: "We're still looking for a better way." },
    ],
  },
];

export const splitWords = (sentence: string) => sentence.trim().split(/\s+/);

const normalised = (sentence: string) =>
  splitWords(sentence).map((w) => w.toLowerCase().replace(/’/g, "'"));

// The pattern without its last word `~`.
const fixedWords = (chunk: Chunk) => splitWords(chunk.pattern).slice(0, -1);

// How many first words of a sentence stand in the place of the fixed part.
export const patternWordCount = (chunk: Chunk) => fixedWords(chunk).length;

// The chunk whose fixed part opens the sentence with at least one more word after it; the longer fixed part wins.
export function chunkFor(target: string, list: Chunk[] = chunks): Chunk | undefined {
  const words = normalised(target);
  let best: Chunk | undefined;
  let bestLength = 0;
  for (const chunk of list) {
    const fixed = normalised(fixedWords(chunk).join(' '));
    if (words.length > fixed.length && fixed.length > bestLength && fixed.every((w, i) => w === words[i])) {
      best = chunk;
      bestLength = fixed.length;
    }
  }
  return best;
}
