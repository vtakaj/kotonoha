// One extension of each pattern of the chunk set (spec 202, #806): a short core of the pattern (subject and verb, with
// what the verb needs) and exactly one chunk after it (when, where, how, why, with whom or for whom), the finished
// sentence the learner practises between steps of a longer sentence. `extensionCard.ts` and
// `answerBlocks.ts` read it (spec 204).
//
// - `target` is `${core} ${chunk}` and the end mark of the pattern's phrases: `?` for a pattern whose phrases are
//   questions, `.` for the others. `core` and `chunk` carry no end mark. The chunk is one to four words.
// - `from` (optional) is the index, in the pattern's phrases, of the sentence whose core this is: that sentence is
//   `${core}` and the end mark, and it is one of the 60 sentences of the chunk set said in one block (no `core` in
//   spec 200). The learner moves from a sentence already said to the same core and one chunk. Without `from`, the core
//   is new (the pattern has no sentence in one block that takes a chunk well), and is not the `core` of a phrase of the
//   pattern either (spec 203).
// - The extension is none of the pattern's phrases, swaps (spec 126) or examples (spec 130).
//
// The sentences are a proposal for the owner to check, as the swaps of spec 126 and the examples of spec 130 were.
export type ChunkExtension = { core: string; chunk: string; native: string; target: string; from?: number };

export const CHUNK_EXTENSIONS: Record<string, ChunkExtension> = {
  'about-to': { from: 1, core: "I'm about to join a meeting", chunk: 'with the client', native: 'ちょうどクライアントとの会議に入るところです', target: "I'm about to join a meeting with the client." },
  'still-working-on': { from: 1, core: "I'm still working on that bug", chunk: 'with the team', native: 'まだチームでその不具合を直しています', target: "I'm still working on that bug with the team." },
  'figuring-out-how-to': { from: 0, core: "I'm figuring out how to test it", chunk: 'on the new server', native: '新しいサーバーでのテストのやり方を考えています', target: "I'm figuring out how to test it on the new server." },
  'planning-to': { from: 1, core: "I'm planning to take Friday off", chunk: 'this week', native: '今週の金曜は休むつもりです', target: "I'm planning to take Friday off this week." },
  'depends-on': { from: 1, core: 'It depends on the weather', chunk: 'on the day', native: '当日の天気次第です', target: 'It depends on the weather on the day.' },
  'hard-part-is': { from: 0, core: 'The hard part is finding the time', chunk: 'on weekdays', native: '難しいのは平日に時間を見つけることです', target: 'The hard part is finding the time on weekdays.' },
  'couldnt-make-it-to': { from: 1, core: "I couldn't make it to the stand-up", chunk: 'this morning', native: '今朝の朝会に出られませんでした', target: "I couldn't make it to the stand-up this morning." },
  'walk-you-through': { from: 0, core: "I'll walk you through the steps", chunk: 'after lunch', native: '昼食のあとで手順を順に説明します', target: "I'll walk you through the steps after lunch." },
  'came-across': { from: 1, core: 'I came across an old note', chunk: 'in a drawer', native: 'たまたま引き出しで古いメモを見つけました', target: 'I came across an old note in a drawer.' },
  'still-looking-for': { from: 1, core: "We're still looking for a venue", chunk: 'for the party', native: '引き続きパーティーの会場を探しています', target: "We're still looking for a venue for the party." },
  'be-out': { core: "I'll be out of the office", chunk: 'next Monday', native: '来週の月曜は会社にいません', target: "I'll be out of the office next Monday." },
  'keep-doing': { from: 1, core: "I'll keep an eye on it", chunk: 'for a while', native: 'しばらく様子を見ます', target: "I'll keep an eye on it for a while." },
  ideally: { core: "Ideally, we'd meet", chunk: 'in person', native: '理想を言えば、直接会いたいです', target: "Ideally, we'd meet in person." },
  'nothing-has-changed-on': { from: 0, core: 'Nothing has changed on that issue', chunk: 'since Monday', native: '例の件は月曜から変わりありません', target: 'Nothing has changed on that issue since Monday.' },
  'havent-yet': { from: 1, core: "I haven't read the document yet", chunk: 'this week', native: '今週はまだその資料を読んでいません', target: "I haven't read the document yet this week." },
  'once-we-know': { from: 1, core: "Once we know the cause, I'll fix it", chunk: 'right away', native: '原因がわかったらすぐに直します', target: "Once we know the cause, I'll fix it right away." },
  'wondering-if': { from: 0, core: "I'm wondering if we can make the deadline", chunk: 'this time', native: '今回は締め切りに間に合うかなと思っています', target: "I'm wondering if we can make the deadline this time." },
  'looks-like-theres': { core: "Looks like there's a typo", chunk: 'on this slide', native: 'このスライドに誤字があるようです', target: "Looks like there's a typo on this slide." },
  'turned-out-to-be': { from: 1, core: 'The meeting turned out to be really useful', chunk: 'for everyone', native: 'その会議は結局、みんなにとってとても役に立ちました', target: 'The meeting turned out to be really useful for everyone.' },
  'wrap-up-and-move-on': { from: 1, core: "Let's wrap up the demo and move on to questions", chunk: 'now', native: 'では、デモを終えて質問に移りましょう', target: "Let's wrap up the demo and move on to questions now." },
  'waiting-for': { from: 1, core: "I'm waiting for the review", chunk: 'at the moment', native: '今はレビューを待っています', target: "I'm waiting for the review at the moment." },
  'let-me-confirm': { from: 1, core: 'Let me confirm the schedule', chunk: 'with my manager', native: '日程を上司に確認させてください', target: 'Let me confirm the schedule with my manager.' },
  'what-do-you-mean-by': { from: 1, core: 'What do you mean by that number', chunk: 'exactly', native: 'その数字って、正確にはどういう意味ですか', target: 'What do you mean by that number exactly?' },
  'check-and-get-back': { from: 0, core: "I'll check the schedule and get back to you", chunk: 'by tomorrow', native: '日程を確認して、明日までに折り返します', target: "I'll check the schedule and get back to you by tomorrow." },
  'say-again': { from: 0, core: 'Could you say that again', chunk: 'a little louder', native: 'もう少し大きな声でもう一度言ってもらえますか', target: 'Could you say that again a little louder?' },
  'recently-ive-been': { from: 0, core: "Recently, I've been making an English app", chunk: 'on weekends', native: '最近、週末に英語のアプリを作っています', target: "Recently, I've been making an English app on weekends." },
  'looking-forward-to': { from: 0, core: "I'm looking forward to the ski trip", chunk: 'next month', native: '来月のスキー旅行を楽しみにしています', target: "I'm looking forward to the ski trip next month." },
  'feel-like': { from: 0, core: 'I feel like having a beer', chunk: 'after work', native: '仕事のあとでビールが飲みたい気分です', target: 'I feel like having a beer after work.' },
  'takes-about': { core: 'It takes about an hour', chunk: 'by car', native: '車で約1時間かかります', target: 'It takes about an hour by car.' },
  'first-time': { from: 0, core: 'This is our first time skiing', chunk: 'here', native: 'ここでスキーをするのは初めてです', target: 'This is our first time skiing here.' },
  'recommendation-for': { from: 0, core: 'Do you have a recommendation for lunch', chunk: 'near the station', native: '駅の近くでランチのおすすめはありますか', target: 'Do you have a recommendation for lunch near the station?' },
  'more-slowly': { from: 0, core: 'Please speak more slowly', chunk: 'for the new members', native: '新しいメンバーのために、もっとゆっくり話してください', target: 'Please speak more slowly for the new members.' },
  'what-do-you-think-about': { from: 0, core: 'What do you think about the new plan', chunk: 'so far', native: '今のところ、新しい案をどう思いますか', target: 'What do you think about the new plan so far?' },
  'why-dont-we': { from: 0, core: "Why don't we take a short break", chunk: 'before the next topic', native: '次の議題の前に少し休憩しませんか', target: "Why don't we take a short break before the next topic?" },
  'when-can-you': { from: 1, core: 'When can you take a look', chunk: 'this week', native: '今週いつ見てもらえますか', target: 'When can you take a look this week?' },
  'where-is': { from: 1, core: 'Where is the nearest restroom', chunk: 'from here', native: 'ここから一番近いトイレはどこですか', target: 'Where is the nearest restroom from here?' },
  'how-was': { from: 1, core: 'How was your business trip', chunk: 'last week', native: '先週の出張はどうでしたか', target: 'How was your business trip last week?' },
};
