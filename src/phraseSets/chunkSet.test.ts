import { chunks, splitWords } from '../chunks';
import { patternWords } from '../patternWords';
import { CHUNK_SET } from './chunkSet';
import { DEFAULT_SET } from './defaultSet';

type Row = [string, string, string, [string, string][]];

const EXPECTED: Row[] = [
  ['about-to', "I'm about to ~", 'ちょうど〜するところ', [['ちょうど電話するところです', "I'm about to make a call."], ['ちょうど会議に入るところです', "I'm about to join a meeting."]]],
  ['still-working-on', "I'm still working on ~", 'まだ〜に取り組んでいる', [['まだ資料を作っています', "I'm still working on the slides."], ['まだその不具合を直しています', "I'm still working on that bug."]]],
  ['figuring-out-how-to', "I'm figuring out how to ~", '〜する方法を考えている', [['テストのやり方を考えています', "I'm figuring out how to test it."], ['費用を減らす方法を考えています', "I'm figuring out how to cut the cost."]]],
  ['planning-to', "I'm planning to ~", '〜するつもり', [['来週それを公開するつもりです', "I'm planning to release it next week."], ['金曜は休むつもりです', "I'm planning to take Friday off."]]],
  ['depends-on', 'It depends on ~', '〜次第', [['予算次第です', 'It depends on the budget.'], ['天気次第です', 'It depends on the weather.']]],
  ['hard-part-is', 'The hard part is ~', '難しいのは〜', [['難しいのは時間を見つけることです', 'The hard part is finding the time.'], ['難しいのは最初の一歩です', 'The hard part is the first step.']]],
  ['couldnt-make-it-to', "I couldn't make it to ~", '〜に出られなかった', [['昨日の会議に出られませんでした', "I couldn't make it to yesterday's meeting."], ['朝会に出られませんでした', "I couldn't make it to the stand-up."]]],
  ['walk-you-through', "I'll walk you through ~", '〜を順に説明する', [['手順を順に説明します', "I'll walk you through the steps."], ['変更点を順に説明します', "I'll walk you through the changes."]]],
  ['came-across', 'I came across ~', '〜をたまたま見つけた', [['たまたま便利なツールを見つけました', 'I came across a useful tool.'], ['たまたま古いメモを見つけました', 'I came across an old note.']]],
  ['still-looking-for', "We're still looking for ~", '引き続き〜を探している', [['引き続き原因を探しています', "We're still looking for the cause."], ['引き続き会場を探しています', "We're still looking for a venue."]]],
  ['be-out', "I'll be out ~", '〜は不在です', [['金曜日は一日いません', "I'll be out all day on Friday."], ['来週は休暇でいません', "I'll be out on vacation next week."]]],
  ['keep-doing', "I'll keep ~", '引き続き〜する', [['今日も引き続きテストします', "I'll keep testing it today."], ['引き続き様子を見ます', "I'll keep an eye on it."]]],
  ['ideally', "Ideally, we'd ~", '理想を言えば〜したい', [['理想を言えば、今月中に終わらせたいです', "Ideally, we'd finish it this month."], ['理想を言えば、チームにもう一人ほしいです', "Ideally, we'd have one more person on the team."]]],
  ['nothing-has-changed-on', 'Nothing has changed on ~', '〜は変わりない', [['例の件は変わりありません', 'Nothing has changed on that issue.'], ['予算の件は変わりありません', 'Nothing has changed on the budget.']]],
  ['havent-yet', "I haven't ~ yet", 'まだ〜していない', [['まだ返事をしていません', "I haven't replied yet."], ['まだその資料を読んでいません', "I haven't read the document yet."]]],
  ['once-we-know', "Once we know ~, I'll ~", '〜がわかったら〜する', [['日程がわかったら知らせます', "Once we know the date, I'll let you know."], ['原因がわかったら直します', "Once we know the cause, I'll fix it."]]],
  ['wondering-if', "I'm wondering if ~", '〜かなと思っている', [['締め切りに間に合うかなと思っています', "I'm wondering if we can make the deadline."], ['彼はこのことを知っているのかなと思っています', "I'm wondering if he knows about this."]]],
  ['looks-like-theres', "Looks like there's ~", '〜があるようです', [['接続に問題があるようです', "Looks like there's a problem with the connection."], ['予定が重なっているようです', "Looks like there's a conflict in the schedule."]]],
  ['turned-out-to-be', '~ turned out to be ~', '〜は結局〜だった', [['その不具合は結局、設定のミスでした', 'The bug turned out to be a setting mistake.'], ['その会議は結局、とても役に立ちました', 'The meeting turned out to be really useful.']]],
  ['wrap-up-and-move-on', "Let's wrap up ~ and move on to ~", '〜を終えて〜に移りましょう', [['この話を終えて、次の議題に移りましょう', "Let's wrap up this topic and move on to the next one."], ['デモを終えて、質問に移りましょう', "Let's wrap up the demo and move on to questions."]]],
  ['waiting-for', "I'm waiting for ~", '〜を待っています', [['クライアントの返事を待っています', "I'm waiting for the client's reply."], ['レビューを待っています', "I'm waiting for the review."]]],
  ['let-me-confirm', 'Let me confirm ~', '〜を確認させてください', [['1点確認させてください', 'Let me confirm one thing.'], ['日程を確認させてください', 'Let me confirm the schedule.']]],
  ['what-do-you-mean-by', 'What do you mean by ~', '〜ってどういう意味ですか', [['「シフトレフト」ってどういう意味ですか', 'What do you mean by "shift left"?'], ['その数字ってどういう意味ですか', 'What do you mean by that number?']]],
  ['check-and-get-back', "I'll check ~ and get back to you", '〜を確認して折り返します', [['日程を確認して折り返します', "I'll check the schedule and get back to you."], ['チームに確認して折り返します', "I'll check with the team and get back to you."]]],
  ['say-again', 'Could you say ~ again', '〜をもう一度言ってもらえますか', [['もう一度言ってもらえますか', 'Could you say that again?'], ['最後の部分をもう一度言ってもらえますか', 'Could you say the last part again?']]],
  ['recently-ive-been', "Recently, I've been ~", '最近〜しています', [['最近、英語のアプリを作っています', "Recently, I've been making an English app."], ['最近、よく走っています', "Recently, I've been running a lot."]]],
  ['looking-forward-to', "I'm looking forward to ~", '〜を楽しみにしています', [['スキー旅行を楽しみにしています', "I'm looking forward to the ski trip."], ['週末を楽しみにしています', "I'm looking forward to the weekend."]]],
  ['feel-like', 'I feel like ~', '〜したい気分です', [['ビールが飲みたい気分です', 'I feel like having a beer.'], ['今日は早く寝たい気分です', 'I feel like going to bed early today.']]],
  ['takes-about', 'It takes about ~', '約〜かかります', [['駅まで約10分かかります', 'It takes about 10 minutes to get to the station.'], ['電車で約20分かかります', 'It takes about 20 minutes by train.']]],
  ['first-time', 'This is our first time ~', '〜は初めてです', [['スキーは初めてです', 'This is our first time skiing.'], ['ここに来るのは初めてです', 'This is our first time here.']]],
  ['recommendation-for', 'Do you have a recommendation for ~', '〜のおすすめはありますか', [['ランチのおすすめはありますか', 'Do you have a recommendation for lunch?'], ['スキースクールのおすすめはありますか', 'Do you have a recommendation for a ski school?']]],
  ['more-slowly', 'Please ~ more slowly', 'ゆっくり〜してください', [['もっとゆっくり話してください', 'Please speak more slowly.'], ['もっとゆっくり言ってください', 'Please say it more slowly.']]],
  ['what-do-you-think-about', 'What do you think about ~', '〜をどう思いますか', [['新しい案をどう思いますか', 'What do you think about the new plan?'], ['このデザインをどう思いますか', 'What do you think about this design?']]],
  ['why-dont-we', "Why don't we ~", '〜しませんか', [['少し休憩しませんか', "Why don't we take a short break?"], ['来週また話しませんか', "Why don't we talk again next week?"]]],
  ['when-can-you', 'When can you ~', 'いつ〜できますか', [['いつ資料を送ってもらえますか', 'When can you send me the slides?'], ['いつ見てもらえますか', 'When can you take a look?']]],
  ['where-is', 'Where is ~', '〜はどこですか', [['チケット売り場はどこですか', 'Where is the ticket office?'], ['一番近いトイレはどこですか', 'Where is the nearest restroom?']]],
  ['how-was', 'How was ~', '〜はどうでしたか', [['休暇はどうでしたか', 'How was your vacation?'], ['出張はどうでしたか', 'How was your business trip?']]],
];

// Spec 200 (#806): the core of each sentence that has one chunk after it, a proposal for the owner to check. Every other
// sentence is one block.
const CORES: Record<string, string> = {
  "I'm planning to release it next week.": "I'm planning to release it",
  "I'll be out all day on Friday.": "I'll be out",
  "I'll be out on vacation next week.": "I'll be out",
  "I'll keep testing it today.": "I'll keep testing it",
  "Ideally, we'd finish it this month.": "Ideally, we'd finish it",
  "Ideally, we'd have one more person on the team.": "Ideally, we'd have one more person",
  "Looks like there's a problem with the connection.": "Looks like there's a problem",
  "Looks like there's a conflict in the schedule.": "Looks like there's a conflict",
  "Recently, I've been running a lot.": "Recently, I've been running",
  'I feel like going to bed early today.': 'I feel like going to bed',
  'It takes about 10 minutes to get to the station.': 'It takes about 10 minutes',
  'It takes about 20 minutes by train.': 'It takes about 20 minutes',
  'This is our first time here.': 'This is our first time',
  "Why don't we talk again next week?": "Why don't we talk again",
};

// Spec 210 (#836): the chunks of each of the 74 sentences, in the order of the set, a proposal for the owner to check.
const CHUNKS: string[][] = [
  ["I'm about to", 'make a call.'],
  ["I'm about to", 'join a meeting.'],
  ["I'm still working on", 'the slides.'],
  ["I'm still working on", 'that bug.'],
  ["I'm figuring out", 'how to test it.'],
  ["I'm figuring out", 'how to cut the cost.'],
  ["I'm planning to", 'release it', 'next week.'],
  ["I'm planning to", 'take Friday off.'],
  ['It depends on', 'the budget.'],
  ['It depends on', 'the weather.'],
  ['The hard part is', 'finding the time.'],
  ['The hard part is', 'the first step.'],
  ["I couldn't make it", "to yesterday's meeting."],
  ["I couldn't make it", 'to the stand-up.'],
  ["I'll walk you through", 'the steps.'],
  ["I'll walk you through", 'the changes.'],
  ['I came across', 'a useful tool.'],
  ['I came across', 'an old note.'],
  ["We're still looking for", 'the cause.'],
  ["We're still looking for", 'a venue.'],
  ["I'll be out", 'all day', 'on Friday.'],
  ["I'll be out", 'on vacation', 'next week.'],
  ["I'll keep", 'testing it', 'today.'],
  ["I'll keep", 'an eye on it.'],
  ["Ideally, we'd", 'finish it', 'this month.'],
  ["Ideally, we'd", 'have one more person', 'on the team.'],
  ['Nothing has changed', 'on that issue.'],
  ['Nothing has changed', 'on the budget.'],
  ["I haven't", 'replied yet.'],
  ["I haven't", 'read the document yet.'],
  ['Once we know the date,', "I'll let you know."],
  ['Once we know the cause,', "I'll fix it."],
  ["I'm wondering if", 'we can make the deadline.'],
  ["I'm wondering if", 'he knows about this.'],
  ["Looks like there's", 'a problem', 'with the connection.'],
  ["Looks like there's", 'a conflict', 'in the schedule.'],
  ['The bug turned out to be', 'a setting mistake.'],
  ['The meeting turned out to be', 'really useful.'],
  ["Let's wrap up", 'this topic', 'and move on to', 'the next one.'],
  ["Let's wrap up", 'the demo', 'and move on to', 'questions.'],
  ["I'm waiting for", "the client's reply."],
  ["I'm waiting for", 'the review.'],
  ['Let me confirm', 'one thing.'],
  ['Let me confirm', 'the schedule.'],
  ['What do you mean by', '"shift left"?'],
  ['What do you mean by', 'that number?'],
  ["I'll check the schedule", 'and get back to you.'],
  ["I'll check with the team", 'and get back to you.'],
  ['Could you say', 'that again?'],
  ['Could you say', 'the last part again?'],
  ["Recently, I've been", 'making an English app.'],
  ["Recently, I've been running", 'a lot.'],
  ["I'm looking forward to", 'the ski trip.'],
  ["I'm looking forward to", 'the weekend.'],
  ['I feel like', 'having a beer.'],
  ['I feel like', 'going to bed', 'early today.'],
  ['It takes about', '10 minutes', 'to get to the station.'],
  ['It takes about', '20 minutes', 'by train.'],
  ['This is our first time', 'skiing.'],
  ['This is our first time', 'here.'],
  ['Do you have a recommendation', 'for lunch?'],
  ['Do you have a recommendation', 'for a ski school?'],
  ['Please speak', 'more slowly.'],
  ['Please say it', 'more slowly.'],
  ['What do you think about', 'the new plan?'],
  ['What do you think about', 'this design?'],
  ["Why don't we", 'take a short break?'],
  ["Why don't we", 'talk again', 'next week?'],
  ['When can you', 'send me the slides?'],
  ['When can you', 'take a look?'],
  ['Where is', 'the ticket office?'],
  ['Where is', 'the nearest restroom?'],
  ['How was your', 'vacation?'],
  ['How was your', 'business trip?'],
];
const chunksOf = new Map(CHUNKS.map((c) => [c.join(' '), c]));

const literal = EXPECTED.map(([id, pattern, gloss, phrases]) => ({
  id,
  pattern,
  gloss,
  phrases: phrases.map(([native, target]) => ({ ...(CORES[target] === undefined ? { native, target } : { native, target, core: CORES[target] }), chunks: chunksOf.get(target) })),
}));

const allPhrases = CHUNK_SET.chunks.flatMap((c) => c.phrases);

describe('chunk set', () => {
  it('the chunk set is the 37 patterns of specs 034, 045 and 157', () => {
    expect(CHUNK_SET.id).toBe('chunks-1');
    expect(CHUNK_SET.chunks).toEqual(literal);
    for (const c of CHUNK_SET.chunks) {
      expect(Object.keys(c).sort()).toEqual(['gloss', 'id', 'pattern', 'phrases']);
      for (const p of c.phrases) expect(Object.keys(p).sort()).toEqual(p.core === undefined ? ['chunks', 'native', 'target'] : ['chunks', 'core', 'native', 'target']);
    }
  });

  it('every chunk of the set is well formed', () => {
    const ids = CHUNK_SET.chunks.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const c of CHUNK_SET.chunks) {
      expect(c.pattern).toContain('~');
      expect(c.gloss).toContain('〜');
      expect(c.phrases).toHaveLength(2);
      for (const p of c.phrases) {
        expect(p.native).toMatch(/[぀-ヿ一-鿿]/);
        expect(p.target).toMatch(/[A-Za-z]/);
        for (const s of [p.native, p.target]) {
          expect(s).not.toMatch(/[\t\r\n]/);
          expect(s).toBe(s.trim());
          expect(s).not.toMatch(/^ | $/);
        }
      }
    }
    const targets = allPhrases.map((p) => p.target);
    expect(new Set(targets).size).toBe(targets.length);
    const defaults = new Set(DEFAULT_SET.phrases.map((p) => p.target));
    expect(targets.filter((t) => defaults.has(t))).toEqual([]);
  });

  it('the first ten chunks come from spec 015', () => {
    expect(chunks).toHaveLength(10);
    chunks.forEach((old, i) => {
      const c = CHUNK_SET.chunks[i];
      expect(c.pattern).toBe(old.pattern);
      expect(c.gloss).toBe(old.gloss);
      expect(c.phrases.map(({ native, target }) => ({ native, target }))).toEqual(old.examples.slice(0, 2));
    });
  });

  it('every phrase follows its pattern', () => {
    for (const c of CHUNK_SET.chunks) {
      for (const p of c.phrases) {
        expect([c.id, p.target, patternWords(c.pattern, p.target) === undefined]).toEqual([c.id, p.target, false]);
      }
    }
  });
});

describe('the core and the chunk after it (spec 200)', () => {
  it('every sentence of the chunk set has a valid split: a core is its first words, at least one and fewer than all, and holds every fixed word of its pattern (spec 200)', () => {
    for (const c of CHUNK_SET.chunks) {
      for (const p of c.phrases) {
        if (p.core === undefined) continue;
        const words = splitWords(p.target);
        const core = splitWords(p.core);
        expect([p.target, core.length > 0, core.length < words.length]).toEqual([p.target, true, true]);
        expect(words.slice(0, core.length)).toEqual(core);
        expect(p.target.startsWith(`${p.core} `)).toBe(true);
        expect(p.core).toBe(p.core.trim());
        // Not cut inside the pattern: its fixed words are all in the core.
        // Spec 201 (#813): the fixed words must be found; with none found, the check below would pass whatever the core is.
        const fixed = patternWords(c.pattern, p.target);
        expect([p.target, fixed === undefined]).toEqual([p.target, false]);
        expect([p.target, fixed?.every((i) => i < core.length)]).toEqual([p.target, true]);
      }
    }
  });

  it('14 of the 74 sentences are split into a core and a chunk; the other 60 are one block (spec 200)', () => {
    const all = CHUNK_SET.chunks.flatMap((c) => c.phrases);
    expect(all).toHaveLength(74);
    const split = all.filter((p) => p.core !== undefined);
    expect(split.map((p) => [p.target, p.core])).toEqual(Object.entries(CORES));
    expect(all.length - split.length).toBe(60);
  });
});

describe('the chunks of each sentence (spec 210)', () => {
  it('every one of the 74 sentences has chunks that, joined with one space, are its target exactly; each chunk is trimmed words, and only the last ends in the end mark (spec 210)', () => {
    expect(allPhrases).toHaveLength(74);
    for (const p of allPhrases) {
      expect([p.target, Array.isArray(p.chunks)]).toEqual([p.target, true]);
      expect(p.chunks.join(' ')).toBe(p.target);
      for (const chunk of p.chunks) {
        expect([p.target, chunk.length > 0, chunk === chunk.trim(), /\s\s/.test(chunk)]).toEqual([p.target, true, true, false]);
      }
      expect([p.target, p.chunks.slice(0, -1).filter((chunk) => /[.?!]$/.test(chunk))]).toEqual([p.target, []]);
    }
  });

  it('the 74 sentences are in two to four chunks (60 in two, 12 in three, 2 in four), none in one; the first chunk is an opening of two words or more, and no chunk is longer than six words (spec 210)', () => {
    expect(allPhrases.map((p) => p.chunks)).toEqual(CHUNKS);
    const byCount = (n: number) => allPhrases.filter((p) => p.chunks.length === n).length;
    expect([1, 2, 3, 4, 5].map(byCount)).toEqual([0, 60, 12, 2, 0]);
    for (const p of allPhrases) {
      expect([p.target, splitWords(p.chunks[0]).length >= 2]).toEqual([p.target, true]);
      expect([p.target, p.chunks.filter((chunk) => splitWords(chunk).length > 6)]).toEqual([p.target, []]);
    }
  });

  it('where a sentence has a core (spec 200), the core is its first chunks joined: a chunk ends where the core ends, and at least one chunk follows it (spec 210)', () => {
    const cored = allPhrases.filter((p) => p.core !== undefined);
    expect(cored).toHaveLength(14);
    for (const p of cored) {
      const k = p.chunks.findIndex((_, i) => p.chunks.slice(0, i + 1).join(' ') === p.core);
      expect([p.target, k >= 0, k < p.chunks.length - 1]).toEqual([p.target, true, true]);
    }
  });
});

describe('the question patterns of spec 157', () => {

  it('the five patterns of spec 157 ask with What, Why, When, Where and How, and come after the 32 (spec 157)', () => {
    const asked = CHUNK_SET.chunks.slice(32);
    expect(asked.map((c) => c.pattern)).toEqual(['What do you think about ~', "Why don't we ~", 'When can you ~', 'Where is ~', 'How was ~']);
    for (const c of asked) {
      expect(c.pattern.endsWith('~')).toBe(true);
      for (const p of c.phrases) {
        expect([c.id, p.target.endsWith('?'), p.native.endsWith('か')]).toEqual([c.id, true, true]);
        expect(p.target.startsWith(c.pattern.slice(0, -2))).toBe(true);
      }
    }
  });
});
