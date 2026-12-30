export type ChunkSetChunk = {
  id: string;
  pattern: string;
  gloss: string;
  // `core` (spec 200, #806): the core the sentence starts with (subject and verb, with its object or complement), when
  // one chunk follows it; the delayed display shows the core first and the chunk after it. It is the first words of
  // `target`, never cut inside the fixed words of the pattern or between a verb and its object. Without it the sentence
  // is one block. The splits are a proposal for the owner to check, as the swaps of spec 126 were.
  // `chunks` (spec 210, #836): the units for saying and recalling the English aloud, the first an opening one can say on
  // its own. Joined with one space they are `target` exactly; a core ends where a chunk ends. Nothing reads them yet.
  // A proposal for the owner to check, like the cores.
  phrases: { native: string; target: string; core?: string; chunks: string[] }[];
};

// 37 patterns with two phrases each (specs 034, 045 and 157). Chunks 1 to 10 are the patterns of src/chunks.ts.
export const CHUNK_SET: { id: 'chunks-1'; chunks: ChunkSetChunk[] } = {
  id: 'chunks-1',
  chunks: [
    {
      id: 'about-to',
      pattern: "I'm about to ~",
      gloss: 'ちょうど〜するところ',
      phrases: [
        { native: 'ちょうど電話するところです', target: "I'm about to make a call.", chunks: ["I'm about to", 'make a call.'] },
        { native: 'ちょうど会議に入るところです', target: "I'm about to join a meeting.", chunks: ["I'm about to", 'join a meeting.'] },
      ],
    },
    {
      id: 'still-working-on',
      pattern: "I'm still working on ~",
      gloss: 'まだ〜に取り組んでいる',
      phrases: [
        { native: 'まだ資料を作っています', target: "I'm still working on the slides.", chunks: ["I'm still working on", 'the slides.'] },
        { native: 'まだその不具合を直しています', target: "I'm still working on that bug.", chunks: ["I'm still working on", 'that bug.'] },
      ],
    },
    {
      id: 'figuring-out-how-to',
      pattern: "I'm figuring out how to ~",
      gloss: '〜する方法を考えている',
      phrases: [
        { native: 'テストのやり方を考えています', target: "I'm figuring out how to test it.", chunks: ["I'm figuring out", 'how to test it.'] },
        { native: '費用を減らす方法を考えています', target: "I'm figuring out how to cut the cost.", chunks: ["I'm figuring out", 'how to cut the cost.'] },
      ],
    },
    {
      id: 'planning-to',
      pattern: "I'm planning to ~",
      gloss: '〜するつもり',
      phrases: [
        { native: '来週それを公開するつもりです', target: "I'm planning to release it next week.", core: "I'm planning to release it", chunks: ["I'm planning to", 'release it', 'next week.'] },
        { native: '金曜は休むつもりです', target: "I'm planning to take Friday off.", chunks: ["I'm planning to", 'take Friday off.'] },
      ],
    },
    {
      id: 'depends-on',
      pattern: 'It depends on ~',
      gloss: '〜次第',
      phrases: [
        { native: '予算次第です', target: 'It depends on the budget.', chunks: ['It depends on', 'the budget.'] },
        { native: '天気次第です', target: 'It depends on the weather.', chunks: ['It depends on', 'the weather.'] },
      ],
    },
    {
      id: 'hard-part-is',
      pattern: 'The hard part is ~',
      gloss: '難しいのは〜',
      phrases: [
        { native: '難しいのは時間を見つけることです', target: 'The hard part is finding the time.', chunks: ['The hard part is', 'finding the time.'] },
        { native: '難しいのは最初の一歩です', target: 'The hard part is the first step.', chunks: ['The hard part is', 'the first step.'] },
      ],
    },
    {
      id: 'couldnt-make-it-to',
      pattern: "I couldn't make it to ~",
      gloss: '〜に出られなかった',
      phrases: [
        { native: '昨日の会議に出られませんでした', target: "I couldn't make it to yesterday's meeting.", chunks: ["I couldn't make it", "to yesterday's meeting."] },
        { native: '朝会に出られませんでした', target: "I couldn't make it to the stand-up.", chunks: ["I couldn't make it", 'to the stand-up.'] },
      ],
    },
    {
      id: 'walk-you-through',
      pattern: "I'll walk you through ~",
      gloss: '〜を順に説明する',
      phrases: [
        { native: '手順を順に説明します', target: "I'll walk you through the steps.", chunks: ["I'll walk you through", 'the steps.'] },
        { native: '変更点を順に説明します', target: "I'll walk you through the changes.", chunks: ["I'll walk you through", 'the changes.'] },
      ],
    },
    {
      id: 'came-across',
      pattern: 'I came across ~',
      gloss: '〜をたまたま見つけた',
      phrases: [
        { native: 'たまたま便利なツールを見つけました', target: 'I came across a useful tool.', chunks: ['I came across', 'a useful tool.'] },
        { native: 'たまたま古いメモを見つけました', target: 'I came across an old note.', chunks: ['I came across', 'an old note.'] },
      ],
    },
    {
      id: 'still-looking-for',
      pattern: "We're still looking for ~",
      gloss: '引き続き〜を探している',
      phrases: [
        { native: '引き続き原因を探しています', target: "We're still looking for the cause.", chunks: ["We're still looking for", 'the cause.'] },
        { native: '引き続き会場を探しています', target: "We're still looking for a venue.", chunks: ["We're still looking for", 'a venue.'] },
      ],
    },
    {
      id: 'be-out',
      pattern: "I'll be out ~",
      gloss: '〜は不在です',
      phrases: [
        { native: '金曜日は一日いません', target: "I'll be out all day on Friday.", core: "I'll be out", chunks: ["I'll be out", 'all day', 'on Friday.'] },
        { native: '来週は休暇でいません', target: "I'll be out on vacation next week.", core: "I'll be out", chunks: ["I'll be out", 'on vacation', 'next week.'] },
      ],
    },
    {
      id: 'keep-doing',
      pattern: "I'll keep ~",
      gloss: '引き続き〜する',
      phrases: [
        { native: '今日も引き続きテストします', target: "I'll keep testing it today.", core: "I'll keep testing it", chunks: ["I'll keep", 'testing it', 'today.'] },
        { native: '引き続き様子を見ます', target: "I'll keep an eye on it.", chunks: ["I'll keep", 'an eye on it.'] },
      ],
    },
    {
      id: 'ideally',
      pattern: "Ideally, we'd ~",
      gloss: '理想を言えば〜したい',
      phrases: [
        { native: '理想を言えば、今月中に終わらせたいです', target: "Ideally, we'd finish it this month.", core: "Ideally, we'd finish it", chunks: ["Ideally, we'd", 'finish it', 'this month.'] },
        { native: '理想を言えば、チームにもう一人ほしいです', target: "Ideally, we'd have one more person on the team.", core: "Ideally, we'd have one more person", chunks: ["Ideally, we'd", 'have one more person', 'on the team.'] },
      ],
    },
    {
      id: 'nothing-has-changed-on',
      pattern: 'Nothing has changed on ~',
      gloss: '〜は変わりない',
      phrases: [
        { native: '例の件は変わりありません', target: 'Nothing has changed on that issue.', chunks: ['Nothing has changed', 'on that issue.'] },
        { native: '予算の件は変わりありません', target: 'Nothing has changed on the budget.', chunks: ['Nothing has changed', 'on the budget.'] },
      ],
    },
    {
      id: 'havent-yet',
      pattern: "I haven't ~ yet",
      gloss: 'まだ〜していない',
      phrases: [
        { native: 'まだ返事をしていません', target: "I haven't replied yet.", chunks: ["I haven't", 'replied yet.'] },
        { native: 'まだその資料を読んでいません', target: "I haven't read the document yet.", chunks: ["I haven't", 'read the document yet.'] },
      ],
    },
    {
      id: 'once-we-know',
      pattern: "Once we know ~, I'll ~",
      gloss: '〜がわかったら〜する',
      phrases: [
        { native: '日程がわかったら知らせます', target: "Once we know the date, I'll let you know.", chunks: ['Once we know the date,', "I'll let you know."] },
        { native: '原因がわかったら直します', target: "Once we know the cause, I'll fix it.", chunks: ['Once we know the cause,', "I'll fix it."] },
      ],
    },
    {
      id: 'wondering-if',
      pattern: "I'm wondering if ~",
      gloss: '〜かなと思っている',
      phrases: [
        { native: '締め切りに間に合うかなと思っています', target: "I'm wondering if we can make the deadline.", chunks: ["I'm wondering if", 'we can make the deadline.'] },
        { native: '彼はこのことを知っているのかなと思っています', target: "I'm wondering if he knows about this.", chunks: ["I'm wondering if", 'he knows about this.'] },
      ],
    },
    {
      id: 'looks-like-theres',
      pattern: "Looks like there's ~",
      gloss: '〜があるようです',
      phrases: [
        { native: '接続に問題があるようです', target: "Looks like there's a problem with the connection.", core: "Looks like there's a problem", chunks: ["Looks like there's", 'a problem', 'with the connection.'] },
        { native: '予定が重なっているようです', target: "Looks like there's a conflict in the schedule.", core: "Looks like there's a conflict", chunks: ["Looks like there's", 'a conflict', 'in the schedule.'] },
      ],
    },
    {
      id: 'turned-out-to-be',
      pattern: '~ turned out to be ~',
      gloss: '〜は結局〜だった',
      phrases: [
        { native: 'その不具合は結局、設定のミスでした', target: 'The bug turned out to be a setting mistake.', chunks: ['The bug turned out to be', 'a setting mistake.'] },
        { native: 'その会議は結局、とても役に立ちました', target: 'The meeting turned out to be really useful.', chunks: ['The meeting turned out to be', 'really useful.'] },
      ],
    },
    {
      id: 'wrap-up-and-move-on',
      pattern: "Let's wrap up ~ and move on to ~",
      gloss: '〜を終えて〜に移りましょう',
      phrases: [
        { native: 'この話を終えて、次の議題に移りましょう', target: "Let's wrap up this topic and move on to the next one.", chunks: ["Let's wrap up", 'this topic', 'and move on to', 'the next one.'] },
        { native: 'デモを終えて、質問に移りましょう', target: "Let's wrap up the demo and move on to questions.", chunks: ["Let's wrap up", 'the demo', 'and move on to', 'questions.'] },
      ],
    },
    {
      id: 'waiting-for',
      pattern: "I'm waiting for ~",
      gloss: '〜を待っています',
      phrases: [
        { native: 'クライアントの返事を待っています', target: "I'm waiting for the client's reply.", chunks: ["I'm waiting for", "the client's reply."] },
        { native: 'レビューを待っています', target: "I'm waiting for the review.", chunks: ["I'm waiting for", 'the review.'] },
      ],
    },
    {
      id: 'let-me-confirm',
      pattern: 'Let me confirm ~',
      gloss: '〜を確認させてください',
      phrases: [
        { native: '1点確認させてください', target: 'Let me confirm one thing.', chunks: ['Let me confirm', 'one thing.'] },
        { native: '日程を確認させてください', target: 'Let me confirm the schedule.', chunks: ['Let me confirm', 'the schedule.'] },
      ],
    },
    {
      id: 'what-do-you-mean-by',
      pattern: 'What do you mean by ~',
      gloss: '〜ってどういう意味ですか',
      phrases: [
        { native: '「シフトレフト」ってどういう意味ですか', target: 'What do you mean by "shift left"?', chunks: ['What do you mean by', '"shift left"?'] },
        { native: 'その数字ってどういう意味ですか', target: 'What do you mean by that number?', chunks: ['What do you mean by', 'that number?'] },
      ],
    },
    {
      id: 'check-and-get-back',
      pattern: "I'll check ~ and get back to you",
      gloss: '〜を確認して折り返します',
      phrases: [
        { native: '日程を確認して折り返します', target: "I'll check the schedule and get back to you.", chunks: ["I'll check the schedule", 'and get back to you.'] },
        { native: 'チームに確認して折り返します', target: "I'll check with the team and get back to you.", chunks: ["I'll check with the team", 'and get back to you.'] },
      ],
    },
    {
      id: 'say-again',
      pattern: 'Could you say ~ again',
      gloss: '〜をもう一度言ってもらえますか',
      phrases: [
        { native: 'もう一度言ってもらえますか', target: 'Could you say that again?', chunks: ['Could you say', 'that again?'] },
        { native: '最後の部分をもう一度言ってもらえますか', target: 'Could you say the last part again?', chunks: ['Could you say', 'the last part again?'] },
      ],
    },
    {
      id: 'recently-ive-been',
      pattern: "Recently, I've been ~",
      gloss: '最近〜しています',
      phrases: [
        { native: '最近、英語のアプリを作っています', target: "Recently, I've been making an English app.", chunks: ["Recently, I've been", 'making an English app.'] },
        { native: '最近、よく走っています', target: "Recently, I've been running a lot.", core: "Recently, I've been running", chunks: ["Recently, I've been running", 'a lot.'] },
      ],
    },
    {
      id: 'looking-forward-to',
      pattern: "I'm looking forward to ~",
      gloss: '〜を楽しみにしています',
      phrases: [
        { native: 'スキー旅行を楽しみにしています', target: "I'm looking forward to the ski trip.", chunks: ["I'm looking forward to", 'the ski trip.'] },
        { native: '週末を楽しみにしています', target: "I'm looking forward to the weekend.", chunks: ["I'm looking forward to", 'the weekend.'] },
      ],
    },
    {
      id: 'feel-like',
      pattern: 'I feel like ~',
      gloss: '〜したい気分です',
      phrases: [
        { native: 'ビールが飲みたい気分です', target: 'I feel like having a beer.', chunks: ['I feel like', 'having a beer.'] },
        { native: '今日は早く寝たい気分です', target: 'I feel like going to bed early today.', core: 'I feel like going to bed', chunks: ['I feel like', 'going to bed', 'early today.'] },
      ],
    },
    {
      id: 'takes-about',
      pattern: 'It takes about ~',
      gloss: '約〜かかります',
      phrases: [
        { native: '駅まで約10分かかります', target: 'It takes about 10 minutes to get to the station.', core: 'It takes about 10 minutes', chunks: ['It takes about', '10 minutes', 'to get to the station.'] },
        { native: '電車で約20分かかります', target: 'It takes about 20 minutes by train.', core: 'It takes about 20 minutes', chunks: ['It takes about', '20 minutes', 'by train.'] },
      ],
    },
    {
      id: 'first-time',
      pattern: 'This is our first time ~',
      gloss: '〜は初めてです',
      phrases: [
        { native: 'スキーは初めてです', target: 'This is our first time skiing.', chunks: ['This is our first time', 'skiing.'] },
        { native: 'ここに来るのは初めてです', target: 'This is our first time here.', core: 'This is our first time', chunks: ['This is our first time', 'here.'] },
      ],
    },
    {
      id: 'recommendation-for',
      pattern: 'Do you have a recommendation for ~',
      gloss: '〜のおすすめはありますか',
      phrases: [
        { native: 'ランチのおすすめはありますか', target: 'Do you have a recommendation for lunch?', chunks: ['Do you have a recommendation', 'for lunch?'] },
        { native: 'スキースクールのおすすめはありますか', target: 'Do you have a recommendation for a ski school?', chunks: ['Do you have a recommendation', 'for a ski school?'] },
      ],
    },
    {
      id: 'more-slowly',
      pattern: 'Please ~ more slowly',
      gloss: 'ゆっくり〜してください',
      phrases: [
        { native: 'もっとゆっくり話してください', target: 'Please speak more slowly.', chunks: ['Please speak', 'more slowly.'] },
        { native: 'もっとゆっくり言ってください', target: 'Please say it more slowly.', chunks: ['Please say it', 'more slowly.'] },
      ],
    },
    {
      id: 'what-do-you-think-about',
      pattern: 'What do you think about ~',
      gloss: '〜をどう思いますか',
      phrases: [
        { native: '新しい案をどう思いますか', target: 'What do you think about the new plan?', chunks: ['What do you think about', 'the new plan?'] },
        { native: 'このデザインをどう思いますか', target: 'What do you think about this design?', chunks: ['What do you think about', 'this design?'] },
      ],
    },
    {
      id: 'why-dont-we',
      pattern: "Why don't we ~",
      gloss: '〜しませんか',
      phrases: [
        { native: '少し休憩しませんか', target: "Why don't we take a short break?", chunks: ["Why don't we", 'take a short break?'] },
        { native: '来週また話しませんか', target: "Why don't we talk again next week?", core: "Why don't we talk again", chunks: ["Why don't we", 'talk again', 'next week?'] },
      ],
    },
    {
      id: 'when-can-you',
      pattern: 'When can you ~',
      gloss: 'いつ〜できますか',
      phrases: [
        { native: 'いつ資料を送ってもらえますか', target: 'When can you send me the slides?', chunks: ['When can you', 'send me the slides?'] },
        { native: 'いつ見てもらえますか', target: 'When can you take a look?', chunks: ['When can you', 'take a look?'] },
      ],
    },
    {
      id: 'where-is',
      pattern: 'Where is ~',
      gloss: '〜はどこですか',
      phrases: [
        { native: 'チケット売り場はどこですか', target: 'Where is the ticket office?', chunks: ['Where is', 'the ticket office?'] },
        { native: '一番近いトイレはどこですか', target: 'Where is the nearest restroom?', chunks: ['Where is', 'the nearest restroom?'] },
      ],
    },
    {
      id: 'how-was',
      pattern: 'How was ~',
      gloss: '〜はどうでしたか',
      phrases: [
        { native: '休暇はどうでしたか', target: 'How was your vacation?', chunks: ['How was your', 'vacation?'] },
        { native: '出張はどうでしたか', target: 'How was your business trip?', chunks: ['How was your', 'business trip?'] },
      ],
    },
  ],
};
