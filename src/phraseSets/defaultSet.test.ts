import { chunkFor, chunks } from '../chunks';
import { DEFAULT_SET } from './defaultSet';

const EXPECTED: [string, string][] = [
  ['聞き取れませんでした。もう一度言ってもらえますか', "Sorry, I didn't catch that. Could you say it again?"],
  ['もう少しゆっくり話してもらえますか', 'Could you speak a little more slowly?'],
  ['画面は見えていますか', 'Can you see my screen?'],
  ['音声が途切れています', 'Your audio is cutting out.'],
  ['少し考えさせてください', 'Let me think about that for a second.'],
  ['確認ですが、来週からということですね', 'Just to confirm, you mean starting next week?'],
  ['いい質問ですね', "That's a good question."],
  ['確認して、あとで連絡します', "I'll check and get back to you."],
  ['今日はここまでにしましょう', "Let's wrap up here for today."],
  ['お時間をいただきありがとうございます', 'Thanks for your time.'],
  ['少し話がそれますが', 'This is a bit off topic, but...'],
  ['それはまだ決まっていません', "That hasn't been decided yet."],
  ['何か質問はありますか', 'Do you have any questions?'],
  ['遅れてすみません', "Sorry I'm late."],
  ['先に始めていてください', 'Please go ahead and start without me.'],
  ['それはどういう意味ですか', 'What do you mean by that?'],
  ['それは知りませんでした', "I didn't know that."],
  ['なるほど、そういうことですね', 'I see. That makes sense.'],
  ['私もそう思います', 'I think so too.'],
  ['いつもそうとは限らないと思います', "I'm not sure that's always the case."],
  ['週末は何をしていましたか', 'What did you do over the weekend?'],
  ['最近忙しいです', "I've been busy lately."],
  ['何かおすすめはありますか', 'Do you have any recommendations?'],
  ['道に迷ったみたいです', "I think I'm lost."],
  ['これはいくらですか', 'How much is this?'],
  ['ちょうど仕事に出るところです', "I'm about to leave for work."],
  ['まだ宿題をやっています', "I'm still working on my homework."],
  ['来月、京都に行く予定です', "I'm planning to visit Kyoto next month."],
  ['気分によります', 'It depends on my mood.'],
  ['難しいのは、続けることです', 'The hard part is keeping it up.'],
];

describe('the default set', () => {
  it('the default set is the 30 pairs of spec 032', () => {
    expect(DEFAULT_SET.id).toBe('default');
    expect(DEFAULT_SET.phrases).toEqual(EXPECTED.map(([native, target]) => ({ native, target })));
  });

  it('every pair of the default set is well formed', () => {
    const { phrases } = DEFAULT_SET;
    expect(phrases).toHaveLength(30);
    const exampleTargets = new Set(chunks.flatMap((c) => c.examples.map((e) => e.target)));
    for (const p of phrases) {
      expect(p.native).toMatch(/[぀-ヿ一-鿿]/);
      expect(p.target).toMatch(/[A-Za-z]/);
      for (const s of [p.native, p.target]) {
        expect(s).not.toMatch(/[\t\r\n]/);
        expect(s).toBe(s.trim());
        expect(s).not.toMatch(/^ | $/);
      }
      expect(exampleTargets.has(p.target)).toBe(false);
    }
    expect(new Set(phrases.map((p) => p.native)).size).toBe(30);
    expect(new Set(phrases.map((p) => p.target)).size).toBe(30);
  });

  it('five pairs of the default set open with a pattern', () => {
    const withPattern = DEFAULT_SET.phrases
      .map((p, i) => (chunkFor(p.target) ? i + 1 : 0))
      .filter((n) => n > 0);
    expect(withPattern).toEqual([26, 27, 28, 29, 30]);
  });
});
