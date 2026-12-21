import { chunks } from '../chunks';
import { CHUNK_SET } from './chunkSet';
import { DEFAULT_SET } from './defaultSet';
import { MORE_SETS } from './moreSets';

type Expected = { id: string; name: string; tags: string[]; phrases: [string, string][] };

// Spec 094, change 1, as written in the spec.
const EXPECTED: Expected[] = [
  {
    id: 'run-meetings',
    name: '会議を回す',
    tags: ['ビジネス', '会議'],
    phrases: [
      ['始めましょう', "Let's get started."],
      ['参加ありがとうございます', 'Thanks everyone for joining.'],
      ['誰からいきますか', 'Who wants to go first?'],
      ['次の話題に移りましょう', "Let's move on to the next topic."],
      ['あと10分くらいです', 'We have about ten minutes left.'],
      ['その話は後でもいいですか', 'Could we come back to that later?'],
      ['今日決めましょう', "Let's decide this today."],
      ['追加はありますか', 'Does anyone have anything to add?'],
      ['決まったことをまとめます', 'Let me summarize what we decided.'],
    ],
  },
  {
    id: 'ask-and-check',
    name: '質問する・確認する',
    tags: ['ビジネス', '会議'],
    phrases: [
      ['例を挙げてもらえますか', 'Could you give me an example?'],
      ['「すぐ」というのは、今週ということですか', 'When you say "soon", do you mean this week?'],
      ['理解できているか確認させてください', 'Let me make sure I understand.'],
      ['画面を共有してもいいですか', 'Is it okay if I share my screen?'],
      ['締め切りに間に合わなかったらどうなりますか', 'What happens if we miss the deadline?'],
      ['新しい計画についてもっと教えてもらえますか', 'Could you tell me more about the new plan?'],
      ['合っていますか', 'Did I get that right?'],
    ],
  },
  {
    id: 'progress-and-delays',
    name: '進捗と遅れを伝える',
    tags: ['ビジネス'],
    phrases: [
      ['テスト計画に取り組んでいます', "I'm working on the test plan."],
      ['最初の下書きが終わりました', "I've finished the first draft."],
      ['まだレビューが終わっていません', "I haven't finished the review yet."],
      ['まだテスト結果を待っています', "I'm still waiting for the test results."],
      ['もう少し時間がかかるかもしれません', 'It might take a little longer.'],
      ['少し遅れています', "I'm a bit behind schedule."],
      ['もう少し時間が必要です', 'I need a little more time.'],
      ['明日、進捗を共有します', "I'll share an update tomorrow."],
      ['今のところ順調です', "We're on track so far."],
      ['金曜日に変更してもらいました', 'I got it rescheduled to Friday.'],
    ],
  },
  {
    id: 'give-opinions',
    name: '意見を言う',
    tags: ['ビジネス', '会議'],
    phrases: [
      ['先にテストすべきだと思います', 'I think we should test it first.'],
      ['私の意見では、最初の案のほうがいいです', 'In my opinion, the first plan is better.'],
      ['なるほど、でも費用がかかりすぎるかもしれません', 'That makes sense, but it might cost too much.'],
      ['月曜日はどうですか', 'How about Monday?'],
      ['それはどうかなと思います', "I'm not sure about that."],
      ['問題は締め切りです', 'The problem is the deadline.'],
      ['作業を分けたらどうでしょう', 'What if we split the work?'],
      ['その点は同意します', 'I agree with you on that.'],
      ['ユーザーの立場で考えましょう', "Let's think about it from the user's perspective."],
    ],
  },
  {
    id: 'small-talk',
    name: '雑談をつなぐ',
    tags: ['日常'],
    phrases: [
      ['ところで、旅行はどうでしたか', 'By the way, how was your trip?'],
      ['そういえば、聞きたいことがありました', 'That reminds me, I wanted to ask you something.'],
      ['週末はどうでしたか', 'How was your weekend?'],
      ['何か楽しいことしましたか', 'Did you do anything fun?'],
      ['昨日は練習できませんでした', "I didn't get to practice yesterday."],
      ['今日はゆっくりできました', 'I got to relax today.'],
      ['スキーといえば、今年はどこに行きますか', 'Speaking of skiing, where are you going this year?'],
      ['そろそろ行きますね', 'Anyway, I should get going.'],
    ],
  },
  {
    id: 'family',
    name: '家族と話す',
    tags: ['日常'],
    phrases: [
      ['あと5分ね', 'Five more minutes.'],
      ['帰ろう', "Let's go home."],
      ['今、帰っているところ', "I'm on my way home."],
      ['夕ごはんの時間だよ', "It's time for dinner."],
      ['かばんを忘れないで', "Don't forget your bag."],
      ['気をつけて行ってね', 'Be careful on your way.'],
      ['一緒にやろう', "Let's do it together."],
      ['すごいね、誇らしいよ', "I'm proud of you."],
      ['よく頑張ったね', 'You did a great job.'],
    ],
  },
  {
    id: 'travel-trouble',
    name: '旅行で困ったとき',
    tags: ['日常'],
    phrases: [
      ['手伝ってもらえますか', 'Could you help me?'],
      ['スマホをここに忘れたと思います', 'I think I left my phone here.'],
      ['空港までどのくらいかかりますか', 'How long does it take to get to the airport?'],
      ['荷物を預かってもらえますか', 'Could you hold our luggage?'],
      ['朝食は含まれていますか', 'Is breakfast included?'],
      ['子ども向けレッスンはありますか', 'Do you have lessons for kids?'],
      ['スキー板をレンタルしたいです', "I'd like to rent skis."],
      ['チケットはどこで買えますか', 'Where can I buy tickets?'],
      ['私の名前で予約しています', 'We have a reservation under my name.'],
    ],
  },
  {
    id: 'prepositions',
    name: '前置詞チャンク',
    tags: ['ビジネス', '日常'],
    phrases: [
      ['帰る途中で', 'on my way home'],
      ['朝に', 'in the morning'],
      ['結局のところ／一日の終わりに', 'at the end of the day'],
      ['今週中に', 'by the end of this week'],
      ['駅の前で', 'in front of the station'],
      ['ドアの隣に', 'next to the door'],
      ['銀行と郵便局の間に', 'between the bank and the post office'],
      ['月曜日から金曜日まで', 'from Monday to Friday'],
      ['2階に', 'on the second floor'],
      ['約10分後に', 'in about ten minutes'],
    ],
  },
];

// Candidates left out as repeats (Decisions of the spec).
const LEFT_OUT = [
  "Let's wrap up here.",
  'Could you say that again?',
  'What do you mean by ...?',
  'Just to confirm, ...',
  'It depends on ...',
  "Recently, I've been ...",
  "I'm looking forward to ...",
  "I'm about to ...",
  'This is our first time skiing.',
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

describe('the sets of spec 094', () => {
  it('the eight sets are the sets of issues 397 to 404, in order', () => {
    expect(MORE_SETS).toHaveLength(8);
    expect(MORE_SETS).toEqual(
      EXPECTED.map((e) => ({
        id: e.id,
        name: e.name,
        tags: e.tags,
        phrases: e.phrases.map(([native, target]) => ({ native, target })),
      })),
    );
    expect(MORE_SETS.map((s) => s.phrases.length)).toEqual([9, 7, 10, 9, 8, 9, 9, 10]);
    expect(MORE_SETS.flatMap((s) => s.phrases)).toHaveLength(71);
    for (const s of MORE_SETS) {
      expect(Object.keys(s).sort()).toEqual(['id', 'name', 'phrases', 'tags']);
      for (const p of s.phrases) expect(Object.keys(p).sort()).toEqual(['native', 'target']);
    }
  });

  it('every pair of the eight sets is well formed, with its slot filled', () => {
    const all = MORE_SETS.flatMap((s) => s.phrases);
    for (const p of all) {
      expect(p.native).toMatch(/[぀-ヿ一-鿿]/);
      expect(p.target).toMatch(/[A-Za-z]/);
      for (const s of [p.native, p.target]) {
        expect(s).not.toMatch(/[\t\r\n]/);
        expect(s).toBe(s.trim());
        expect(s).not.toMatch(/\.\.\.|…|~|〜/);
      }
    }
    for (const p of MORE_SETS[7].phrases) {
      expect(p.target).toMatch(/^[a-z]/);
      expect(p.target).not.toMatch(/\.$/);
    }
    const reserved = ['default', 'chunks-1', 'mine'];
    const ids = MORE_SETS.map((s) => s.id);
    expect(new Set(ids).size).toBe(8);
    expect(ids.filter((id) => reserved.includes(id))).toEqual([]);
    expect(new Set(MORE_SETS.map((s) => s.name)).size).toBe(8);
  });

  it('the tags are tags the sets of the app already have', () => {
    for (const s of MORE_SETS) {
      expect(s.tags.length).toBeGreaterThan(0);
      expect(new Set(s.tags).size).toBe(s.tags.length);
      for (const t of s.tags) expect(['ビジネス', '会議', '日常']).toContain(t);
    }
  });

  it('no phrase of the eight sets repeats a phrase of the app', () => {
    const app = [
      ...DEFAULT_SET.phrases.map((p) => p.target),
      ...CHUNK_SET.chunks.flatMap((c) => c.phrases.map((p) => p.target)),
      ...chunks.flatMap((c) => c.examples.map((e) => e.target)),
    ].map(normalize);
    const appNative = [
      ...DEFAULT_SET.phrases.map((p) => p.native),
      ...CHUNK_SET.chunks.flatMap((c) => c.phrases.map((p) => p.native)),
      ...chunks.flatMap((c) => c.examples.map((e) => e.native)),
    ];
    const mine = MORE_SETS.flatMap((s) => s.phrases);
    const targets = mine.map((p) => normalize(p.target));
    expect(new Set(targets).size).toBe(71);
    expect(new Set(mine.map((p) => p.native)).size).toBe(71);
    for (const t of targets) expect(app).not.toContain(t);
    for (const p of mine) expect(appNative).not.toContain(p.native);
    // None starts with a candidate left out.
    for (const left of LEFT_OUT) {
      const stem = normalize(left);
      for (const t of targets) expect(t.startsWith(stem)).toBe(false);
    }
  });
});
