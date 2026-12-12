import { chunkFor, chunks, type Chunk } from './chunks';

const ex = (native: string, target: string) => ({ native, target });

test('the chunks of the spec', () => {
  expect(chunks).toEqual([
    {
      pattern: "I'm about to ~",
      gloss: 'ちょうど〜するところ',
      examples: [
        ex('ちょうど電話するところです', "I'm about to make a call."),
        ex('ちょうど会議に入るところです', "I'm about to join a meeting."),
        ex('ちょうどそれを送るところです', "I'm about to send it."),
      ],
    },
    {
      pattern: "I'm still working on ~",
      gloss: 'まだ〜に取り組んでいる',
      examples: [
        ex('まだ資料を作っています', "I'm still working on the slides."),
        ex('まだその不具合を直しています', "I'm still working on that bug."),
        ex('まだ見積もりを作っています', "I'm still working on the estimate."),
      ],
    },
    {
      pattern: "I'm figuring out how to ~",
      gloss: '〜する方法を考えている',
      examples: [
        ex('テストのやり方を考えています', "I'm figuring out how to test it."),
        ex('費用を減らす方法を考えています', "I'm figuring out how to cut the cost."),
        ex('説明のしかたを考えています', "I'm figuring out how to explain it."),
      ],
    },
    {
      pattern: "I'm planning to ~",
      gloss: '〜するつもり',
      examples: [
        ex('来週それを公開するつもりです', "I'm planning to release it next week."),
        ex('金曜は休むつもりです', "I'm planning to take Friday off."),
        ex('明日彼らに聞くつもりです', "I'm planning to ask them tomorrow."),
      ],
    },
    {
      pattern: 'It depends on ~',
      gloss: '〜次第',
      examples: [
        ex('予算次第です', 'It depends on the budget.'),
        ex('天気次第です', 'It depends on the weather.'),
        ex('お客さんの返事次第です', "It depends on the customer's answer."),
      ],
    },
    {
      pattern: 'The hard part is ~',
      gloss: '難しいのは〜',
      examples: [
        ex('難しいのは時間を見つけることです', 'The hard part is finding the time.'),
        ex('難しいのは最初の一歩です', 'The hard part is the first step.'),
        ex('難しいのはシンプルに保つことです', 'The hard part is keeping it simple.'),
      ],
    },
    {
      pattern: "I couldn't make it to ~",
      gloss: '〜に出られなかった',
      examples: [
        ex('昨日の会議に出られませんでした', "I couldn't make it to yesterday's meeting."),
        ex('朝会に出られませんでした', "I couldn't make it to the stand-up."),
        ex('懇親会に出られませんでした', "I couldn't make it to the party."),
      ],
    },
    {
      pattern: "I'll walk you through ~",
      gloss: '〜を順に説明する',
      examples: [
        ex('手順を順に説明します', "I'll walk you through the steps."),
        ex('変更点を順に説明します', "I'll walk you through the changes."),
        ex('画面を順に説明します', "I'll walk you through the screen."),
      ],
    },
    {
      pattern: 'I came across ~',
      gloss: '〜をたまたま見つけた',
      examples: [
        ex('たまたま便利なツールを見つけました', 'I came across a useful tool.'),
        ex('たまたま古いメモを見つけました', 'I came across an old note.'),
        ex('たまたま似た問題を見つけました', 'I came across a similar problem.'),
      ],
    },
    {
      pattern: "We're still looking for ~",
      gloss: '引き続き〜を探している',
      examples: [
        ex('引き続き原因を探しています', "We're still looking for the cause."),
        ex('引き続き会場を探しています', "We're still looking for a venue."),
        ex('引き続きもっと良い方法を探しています', "We're still looking for a better way."),
      ],
    },
  ]);
});

test('the chunk of a sentence', () => {
  expect(chunkFor("I'm about to head out.")?.pattern).toBe("I'm about to ~");
  expect(chunkFor('i’m  about to go')?.pattern).toBe("I'm about to ~");
  expect(chunkFor("I'm about to")).toBeUndefined();
  expect(chunkFor("I'm about.")).toBeUndefined();
  expect(chunkFor('Hello')).toBeUndefined();
  expect(chunkFor('')).toBeUndefined();
});

test('every example has its own chunk', () => {
  for (const chunk of chunks) {
    for (const example of chunk.examples) expect(chunkFor(example.target)).toBe(chunk);
  }
});

test('the longer fixed part wins', () => {
  const short: Chunk = { pattern: "I'm ~", gloss: 'short', examples: [] };
  const long: Chunk = { pattern: "I'm about to ~", gloss: 'long', examples: [] };
  expect(chunkFor("I'm about to head out.", [short, long])).toBe(long);
  expect(chunkFor("I'm about to head out.", [long, short])).toBe(long);
  expect(chunkFor("I'm late.", [long, short])).toBe(short);
});
