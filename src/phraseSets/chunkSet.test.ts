import { chunks } from '../chunks';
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
];

const literal = EXPECTED.map(([id, pattern, gloss, phrases]) => ({
  id,
  pattern,
  gloss,
  phrases: phrases.map(([native, target]) => ({ native, target })),
}));

const allPhrases = CHUNK_SET.chunks.flatMap((c) => c.phrases);

describe('chunk set', () => {
  it('the chunk set is the 20 patterns of spec 034', () => {
    expect(CHUNK_SET.id).toBe('chunks-1');
    expect(CHUNK_SET.chunks).toEqual(literal);
    for (const c of CHUNK_SET.chunks) {
      expect(Object.keys(c).sort()).toEqual(['gloss', 'id', 'pattern', 'phrases']);
      for (const p of c.phrases) expect(Object.keys(p).sort()).toEqual(['native', 'target']);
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
      expect(c.phrases).toEqual(old.examples.slice(0, 2));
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
