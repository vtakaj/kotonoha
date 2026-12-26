import { chunks } from '../chunks';
import { CHUNK_SET } from './chunkSet';
import { DAILY_SETS } from './dailySets';
import { DEFAULT_SET } from './defaultSet';
import { HEALTH_SET } from './healthSet';
import { MORE_SETS } from './moreSets';

type Expected = { id: string; name: string; tags: string[]; phrases: [string, string][] };

// Issue 609, as written there.
const EXPECTED: Expected[] = [
  {
    id: 'make-plans',
    name: '予定を決める・変える',
    tags: ['ビジネス', '日常'],
    phrases: [
      ['明日の午後は空いていますか', 'Are you free tomorrow afternoon?'],
      ['3時でどうですか', "How does three o'clock sound?"],
      ['その時間は都合が悪いです', "That time doesn't work for me."],
      ['30分ずらせますか', 'Could we move it by thirty minutes?'],
      ['金曜日に変更できますか', 'Can we move it to Friday?'],
      ['予定が入ってしまいました', 'Something came up.'],
      ['少し遅れるかもしれません', 'I might be a little late.'],
      ['先に始めておいてください', 'Please start without me.'],
      ['終わるのは何時ごろですか', 'What time will it finish?'],
      ['また改めて決めましょう', "Let's decide again later."],
    ],
  },
  {
    id: 'requests-and-thanks',
    name: '依頼とお礼をやわらかく',
    tags: ['ビジネス'],
    phrases: [
      ['ちょっと手伝ってもらえますか', 'Could you give me a hand?'],
      ['これを見てもらえますか', 'Could you take a look at this?'],
      ['急ぎではないので、時間のあるときで大丈夫です', 'No rush. Whenever you have time.'],
      ['助かりました、ありがとうございます', 'That really helps. Thank you.'],
      ['おかげで間に合いました', 'Thanks to you, we made it in time.'],
      ['私がやりましょうか', 'Shall I do it?'],
      ['代わりに私がやります', "I'll take care of it instead."],
      ['遠慮なく言ってください', "Please don't hesitate to ask."],
      ['ご迷惑をおかけしてすみません', 'Sorry for the trouble.'],
      ['また何かあれば声をかけてください', 'Let me know if you need anything else.'],
    ],
  },
  {
    id: 'bugs-and-trouble',
    name: '不具合とトラブルを伝える',
    tags: ['ビジネス'],
    phrases: [
      ['ボタンを押しても何も起きません', 'Nothing happens when I tap the button.'],
      ['画面が真っ白になります', 'The screen goes blank.'],
      ['毎回再現します', 'It happens every time.'],
      ['たまにしか起きません', 'It only happens sometimes.'],
      ['昨日までは動いていました', 'It was working yesterday.'],
      ['エラーメッセージが出ます', "I'm getting an error message."],
      ['原因はまだ分かっていません', "We don't know the cause yet."],
      ['一時的な回避策があります', "There's a workaround for now."],
      ['修正版を明日出します', "We'll release a fix tomorrow."],
      ['直ったら連絡します', "I'll let you know when it's fixed."],
    ],
  },
  {
    id: 'family-mornings-and-nights',
    name: '朝と夜の家族',
    tags: ['日常'],
    phrases: [
      ['もう起きる時間だよ', "It's time to get up."],
      ['顔を洗ってきて', 'Go wash your face.'],
      ['歯を磨いた？', 'Did you brush your teeth?'],
      ['忘れ物はない？', 'Do you have everything?'],
      ['行ってらっしゃい、気をつけてね', 'Have a good day. Be safe.'],
      ['お風呂に入ろう', "Let's take a bath."],
      ['髪を乾かしてね', 'Dry your hair, please.'],
      ['絵本を1冊読もう', "Let's read one book."],
      ['もう寝る時間だよ', "It's bedtime now."],
      ['おやすみ、いい夢を', 'Good night. Sweet dreams.'],
    ],
  },
  {
    id: 'restaurant',
    name: 'レストランで注文する',
    tags: ['日常'],
    phrases: [
      ['2人です、席はありますか', 'A table for two, please.'],
      ['メニューを見せてください', 'Could we see the menu?'],
      ['おすすめは何ですか', 'What do you recommend?'],
      ['これをください', "I'll have this one."],
      ['辛くしないでください', 'Not spicy, please.'],
      ['子ども用の椅子はありますか', 'Do you have a chair for kids?'],
      ['お水をもらえますか', 'Could we have some water?'],
      ['持ち帰りできますか', 'Can we take this to go?'],
      ['お会計をお願いします', 'Could we have the bill?'],
      ['とてもおいしかったです', 'Everything was delicious.'],
    ],
  },
  {
    id: 'getting-around',
    name: '移動と道を聞く',
    tags: ['日常'],
    phrases: [
      ['駅はどちらですか', 'Which way is the station?'],
      ['この電車は空港に行きますか', 'Does this train go to the airport?'],
      ['どこで乗り換えればいいですか', 'Where should I change trains?'],
      ['次のバスは何時ですか', 'When is the next bus?'],
      ['ここで降ります', 'I get off here.'],
      ['歩いて行けますか', 'Can I walk there?'],
      ['近くにコンビニはありますか', 'Is there a convenience store nearby?'],
      ['地図で見せてもらえますか', 'Could you show me on the map?'],
      ['まっすぐ行って右に曲がってください', 'Go straight and turn right.'],
      ['思ったより近かったです', 'It was closer than I thought.'],
    ],
  },
  {
    id: 'hobbies',
    name: '趣味を話す',
    tags: ['日常'],
    phrases: [
      ['週に3回走っています', 'I run three times a week.'],
      ['土曜日は子どもとプールに行きます', 'I go to the pool with my kids on Saturdays.'],
      ['週末は私が料理をします', 'I cook on weekends.'],
      ['小説を読むのが好きです', 'I like reading novels.'],
      ['最近、新しいアプリを作っています', "I've been building a new app lately."],
      ['まだ下手ですが、楽しいです', "I'm not good at it yet, but it's fun."],
      ['3年くらい続けています', "I've been doing it for about three years."],
      ['目標は来年のマラソンです', "My goal is next year's marathon."],
      ['疲れるけど、気持ちいいです', "It's tiring, but it feels great."],
      ['一緒にやってみませんか', 'Would you like to try it with me?'],
    ],
  },
];

// Case, punctuation and the kind of apostrophe do not tell two phrases apart.
const normalize = (s: string) =>
  s
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[^a-z0-9' ]/g, ' ')
    .replace(/'/g, '')
    .replace(/\s+/g, ' ')
    .trim();

const earlier = [...MORE_SETS, HEALTH_SET];

describe('the sets of spec 145', () => {
  it('the seven sets are the sets of issue 609, in order (spec 145)', () => {
    expect(DAILY_SETS).toEqual(
      EXPECTED.map((e) => ({ id: e.id, name: e.name, tags: e.tags, phrases: e.phrases.map(([native, target]) => ({ native, target })) })),
    );
    expect(DAILY_SETS.map((s) => s.phrases.length)).toEqual([10, 10, 10, 10, 10, 10, 10]);
  });

  it('every pair is well formed (spec 145)', () => {
    for (const p of DAILY_SETS.flatMap((s) => s.phrases)) {
      expect(p.native).toMatch(/[\u3040-\u30ff\u4e00-\u9fff]/);
      expect(p.target).toMatch(/[A-Za-z]/);
      for (const s of [p.native, p.target]) {
        expect(s).not.toMatch(/[\t\r\n]/);
        expect(s).toBe(s.trim());
        expect(s).not.toMatch(/\.\.\.|…|~|〜/);
      }
    }
  });

  it('the ids and names are new, and the tags are tags the sets of the app already have (spec 145)', () => {
    const others = [
      { id: DEFAULT_SET.id as string, name: '会議のひとこと' },
      { id: CHUNK_SET.id as string, name: '型で言う' },
      ...earlier,
      { id: 'mine', name: '自分のフレーズ' },
    ];
    const ids = [...others, ...DAILY_SETS].map((s) => s.id);
    const names = [...others, ...DAILY_SETS].map((s) => s.name);
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(names).size).toBe(names.length);
    for (const s of DAILY_SETS) {
      expect(s.tags.length).toBeGreaterThan(0);
      expect(new Set(s.tags).size).toBe(s.tags.length);
      for (const t of s.tags) expect(['ビジネス', '会議', '日常']).toContain(t);
    }
  });

  it('no phrase repeats a phrase of the app (spec 145)', () => {
    const others = [
      ...DEFAULT_SET.phrases,
      ...CHUNK_SET.chunks.flatMap((c) => c.phrases),
      ...chunks.flatMap((c) => c.examples),
      ...earlier.flatMap((s) => s.phrases),
    ];
    const appTargets = others.map((p) => normalize(p.target));
    const appNative = others.map((p) => p.native);
    const mine = DAILY_SETS.flatMap((s) => s.phrases);
    const targets = mine.map((p) => normalize(p.target));
    expect(new Set(targets).size).toBe(70);
    expect(new Set(mine.map((p) => p.native)).size).toBe(70);
    for (const t of targets) expect(appTargets).not.toContain(t);
    for (const p of mine) expect(appNative).not.toContain(p.native);
  });
});
