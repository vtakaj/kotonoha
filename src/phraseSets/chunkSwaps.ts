// The three swaps of each pattern of the chunk set (R-27, decision 011 item 4, spec 126): the sentence of one of the
// pattern's phrases (`base`, an index into its phrases) said again with one thing changed.
// Spec 137 (#557): every swap keeps the fixed part of its pattern (the words of the 型 chip) and changes one thing
// inside the 〜 part; `kind` names what it changes (the label of the card, `SWAP_LABELS`). The third swap of each
// pattern says the same words as the 〜 part swap of spec 126 (in the 32 patterns of specs 034 and 045).
// Spec 157 (#657): a `question` swap says its sentence as a question (Do you...? / Did you...? / Can you...?), so it
// changes the fixed part; it is the second swap of a pattern where the question is natural, and the only kind that may
// leave the pattern.
export type SwapKind = 'subject' | 'tense' | 'object' | 'verb' | 'time' | 'place' | 'number' | 'person' | 'part' | 'question';

export type ChunkSwap = { kind: SwapKind; base: number; native: string; target: string };

// Every kind a swap can have, in the order of their labels.
export const SWAP_KINDS: SwapKind[] = ['subject', 'tense', 'object', 'verb', 'time', 'place', 'number', 'person', 'part', 'question'];

export const CHUNK_SWAPS: Record<string, ChunkSwap[]> = {
  'about-to': [
    { kind: 'verb', base: 0, native: 'ちょうど電話に出るところです', target: "I'm about to take a call." },
    { kind: 'object', base: 1, native: 'ちょうど通話に入るところです', target: "I'm about to join a call." },
    { kind: 'part', base: 0, native: 'ちょうど会社を出るところです', target: "I'm about to leave the office." },
  ],
  'still-working-on': [
    { kind: 'time', base: 0, native: '明日の資料をまだ作っています', target: "I'm still working on tomorrow's slides." },
    { kind: 'question', base: 0, native: 'まだ資料を作っていますか', target: 'Are you still working on the slides?' },
    { kind: 'object', base: 0, native: 'まだ報告書を作っています', target: "I'm still working on the report." },
  ],
  'figuring-out-how-to': [
    { kind: 'object', base: 1, native: 'リスクを減らす方法を考えています', target: "I'm figuring out how to cut the risk." },
    { kind: 'time', base: 0, native: '今週どうテストするかを考えています', target: "I'm figuring out how to test it this week." },
    { kind: 'part', base: 0, native: '直し方を考えています', target: "I'm figuring out how to fix it." },
  ],
  'planning-to': [
    { kind: 'time', base: 0, native: '来月それを公開するつもりです', target: "I'm planning to release it next month." },
    { kind: 'question', base: 1, native: '金曜は休むつもりですか', target: 'Are you planning to take Friday off?' },
    { kind: 'part', base: 0, native: '来週それを更新するつもりです', target: "I'm planning to update it next week." },
  ],
  'depends-on': [
    { kind: 'time', base: 0, native: '来年の予算次第です', target: "It depends on next year's budget." },
    { kind: 'question', base: 1, native: '天気次第ですか', target: 'Does it depend on the weather?' },
    { kind: 'object', base: 0, native: '日程次第です', target: 'It depends on the schedule.' },
  ],
  'hard-part-is': [
    { kind: 'object', base: 0, native: '難しいのは適任の人を見つけることです', target: 'The hard part is finding the right people.' },
    { kind: 'time', base: 0, native: '難しいのは毎週時間を見つけることです', target: 'The hard part is finding the time each week.' },
    { kind: 'part', base: 0, native: '難しいのは全員を集めることです', target: 'The hard part is getting everyone together.' },
  ],
  'couldnt-make-it-to': [
    { kind: 'time', base: 0, native: '今朝の会議に出られませんでした', target: "I couldn't make it to this morning's meeting." },
    { kind: 'question', base: 0, native: '昨日の会議に出られましたか', target: "Did you make it to yesterday's meeting?" },
    { kind: 'object', base: 1, native: 'レビュー会に出られませんでした', target: "I couldn't make it to the review." },
  ],
  'walk-you-through': [
    { kind: 'time', base: 1, native: '今週の変更点を順に説明します', target: "I'll walk you through this week's changes." },
    { kind: 'question', base: 0, native: '手順を順に説明してもらえますか', target: 'Can you walk me through the steps?' },
    { kind: 'object', base: 0, native: '新しい設計を順に説明します', target: "I'll walk you through the new design." },
  ],
  'came-across': [
    { kind: 'time', base: 1, native: 'たまたま去年の古いメモを見つけました', target: 'I came across an old note from last year.' },
    { kind: 'place', base: 0, native: 'ネットでたまたま便利なツールを見つけました', target: 'I came across a useful tool online.' },
    { kind: 'object', base: 0, native: 'たまたま面白い記事を見つけました', target: 'I came across an interesting article.' },
  ],
  'still-looking-for': [
    { kind: 'time', base: 1, native: '引き続き来月の会場を探しています', target: "We're still looking for a venue for next month." },
    { kind: 'question', base: 1, native: 'まだ会場を探していますか', target: 'Are you still looking for a venue?' },
    { kind: 'object', base: 0, native: '引き続き新しいメンバーを探しています', target: "We're still looking for a new member." },
  ],
  'be-out': [
    { kind: 'time', base: 0, native: '月曜日は一日いません', target: "I'll be out all day on Monday." },
    { kind: 'question', base: 0, native: '金曜日は一日不在ですか', target: 'Will you be out all day on Friday?' },
    { kind: 'part', base: 0, native: '明日は昼までいません', target: "I'll be out until noon tomorrow." },
  ],
  'keep-doing': [
    { kind: 'time', base: 0, native: '明日も引き続きテストします', target: "I'll keep testing it tomorrow." },
    { kind: 'question', base: 1, native: '引き続き様子を見てもらえますか', target: 'Can you keep an eye on it?' },
    { kind: 'part', base: 1, native: '引き続き状況を知らせます', target: "I'll keep you posted." },
  ],
  ideally: [
    { kind: 'time', base: 0, native: '理想を言えば、今週中に終わらせたいです', target: "Ideally, we'd finish it this week." },
    { kind: 'tense', base: 0, native: '理想を言えば、先月のうちに終わらせたかったです', target: "Ideally, we'd have finished it last month." },
    { kind: 'part', base: 0, native: '理想を言えば、実機でテストしたいです', target: "Ideally, we'd test it on real devices." },
  ],
  'nothing-has-changed-on': [
    { kind: 'time', base: 1, native: '予算の件は先週から変わりありません', target: 'Nothing has changed on the budget since last week.' },
    { kind: 'question', base: 1, native: '予算の件は何か変わりましたか', target: 'Has anything changed on the budget?' },
    { kind: 'object', base: 1, native: 'こちらは変わりありません', target: 'Nothing has changed on our side.' },
  ],
  'havent-yet': [
    { kind: 'object', base: 1, native: 'まだその報告書を読んでいません', target: "I haven't read the report yet." },
    { kind: 'question', base: 0, native: 'もう返事をしましたか', target: 'Have you replied yet?' },
    { kind: 'part', base: 1, native: 'まだ数字を確認していません', target: "I haven't checked the numbers yet." },
  ],
  'once-we-know': [
    { kind: 'object', base: 1, native: '詳細がわかったら直します', target: "Once we know the details, I'll fix it." },
    { kind: 'verb', base: 1, native: '原因がわかったら報告します', target: "Once we know the cause, I'll report it." },
    { kind: 'part', base: 1, native: '費用がわかったら計画を更新します', target: "Once we know the cost, I'll update the plan." },
  ],
  'wondering-if': [
    { kind: 'subject', base: 1, native: '彼らはこのことを知っているのかなと思っています', target: "I'm wondering if they know about this." },
    { kind: 'tense', base: 1, native: '彼はこのことを知っていたのかなと思っています', target: "I'm wondering if he knew about this." },
    { kind: 'part', base: 1, native: '彼は参加できるのかなと思っています', target: "I'm wondering if he can join us." },
  ],
  'looks-like-theres': [
    { kind: 'time', base: 1, native: '来週の予定が重なっているようです', target: "Looks like there's a conflict in next week's schedule." },
    { kind: 'place', base: 0, native: 'テスト環境に問題があるようです', target: "Looks like there's a problem in the test environment." },
    { kind: 'part', base: 0, native: 'スライドに誤字があるようです', target: "Looks like there's a typo on the slide." },
  ],
  'turned-out-to-be': [
    { kind: 'subject', base: 0, native: 'その遅れは結局、設定のミスでした', target: 'The delay turned out to be a setting mistake.' },
    { kind: 'time', base: 0, native: '先週の不具合は結局、設定のミスでした', target: 'The bug from last week turned out to be a setting mistake.' },
    { kind: 'part', base: 0, native: 'その不具合は結局、タイプミスでした', target: 'The bug turned out to be a typo.' },
  ],
  'wrap-up-and-move-on': [
    { kind: 'object', base: 1, native: 'プレゼンを終えて、質問に移りましょう', target: "Let's wrap up the presentation and move on to questions." },
    { kind: 'question', base: 1, native: 'デモを終えて、質問に移りましょうか', target: 'Shall we wrap up the demo and move on to questions?' },
    { kind: 'part', base: 1, native: 'レビューを終えて、次の項目に移りましょう', target: "Let's wrap up the review and move on to the next item." },
  ],
  'waiting-for': [
    { kind: 'time', base: 1, native: '今日の午後のレビューを待っています', target: "I'm waiting for this afternoon's review." },
    { kind: 'question', base: 1, native: 'レビューを待っていますか', target: 'Are you waiting for the review?' },
    { kind: 'object', base: 1, native: 'テストの結果を待っています', target: "I'm waiting for the test results." },
  ],
  'let-me-confirm': [
    { kind: 'number', base: 0, native: '2点確認させてください', target: 'Let me confirm two things.' },
    { kind: 'question', base: 1, native: '日程を確認してもらえますか', target: 'Can you confirm the schedule?' },
    { kind: 'object', base: 1, native: '締め切りを確認させてください', target: 'Let me confirm the deadline.' },
  ],
  'what-do-you-mean-by': [
    { kind: 'place', base: 1, native: 'このスライドの数字ってどういう意味ですか', target: 'What do you mean by the number on this slide?' },
    { kind: 'number', base: 1, native: 'その2つの数字ってどういう意味ですか', target: 'What do you mean by those two numbers?' },
    { kind: 'object', base: 1, native: '「完了」ってどういう意味ですか', target: 'What do you mean by "done"?' },
  ],
  'check-and-get-back': [
    { kind: 'time', base: 0, native: '明日の日程を確認して折り返します', target: "I'll check tomorrow's schedule and get back to you." },
    { kind: 'question', base: 0, native: '日程を確認して折り返してもらえますか', target: 'Can you check the schedule and get back to me?' },
    { kind: 'object', base: 0, native: '数字を確認して折り返します', target: "I'll check the numbers and get back to you." },
  ],
  'say-again': [
    { kind: 'number', base: 1, native: '最後の2語をもう一度言ってもらえますか', target: 'Could you say the last two words again?' },
    { kind: 'part', base: 0, native: '今言ったことをもう一度言ってもらえますか', target: 'Could you say what you just said again?' },
    { kind: 'object', base: 1, native: '名前をもう一度言ってもらえますか', target: 'Could you say the name again?' },
  ],
  'recently-ive-been': [
    { kind: 'object', base: 0, native: '最近、旅行のアプリを作っています', target: "Recently, I've been making a travel app." },
    { kind: 'question', base: 1, native: '最近、よく走っていますか', target: 'Have you been running a lot recently?' },
    { kind: 'part', base: 0, native: '最近、在宅で働いています', target: "Recently, I've been working from home." },
  ],
  'looking-forward-to': [
    { kind: 'time', base: 1, native: '来週末を楽しみにしています', target: "I'm looking forward to next weekend." },
    { kind: 'question', base: 1, native: '週末を楽しみにしていますか', target: 'Are you looking forward to the weekend?' },
    { kind: 'part', base: 1, native: '一緒に働けるのを楽しみにしています', target: "I'm looking forward to working with you." },
  ],
  'feel-like': [
    { kind: 'object', base: 0, native: 'コーヒーが飲みたい気分です', target: 'I feel like having a coffee.' },
    { kind: 'question', base: 0, native: 'ビールが飲みたい気分ですか', target: 'Do you feel like having a beer?' },
    { kind: 'part', base: 0, native: '散歩したい気分です', target: 'I feel like taking a walk.' },
  ],
  'takes-about': [
    { kind: 'number', base: 1, native: '電車で約30分かかります', target: 'It takes about 30 minutes by train.' },
    { kind: 'question', base: 1, native: '電車で約20分かかりますか', target: 'Does it take about 20 minutes by train?' },
    { kind: 'part', base: 1, native: 'バスで約1時間かかります', target: 'It takes about an hour by bus.' },
  ],
  'first-time': [
    { kind: 'place', base: 0, native: '日本でスキーをするのは初めてです', target: 'This is our first time skiing in Japan.' },
    { kind: 'question', base: 1, native: 'ここに来るのは初めてですか', target: 'Is this your first time here?' },
    { kind: 'part', base: 1, native: '一緒に仕事をするのは初めてです', target: 'This is our first time working together.' },
  ],
  'recommendation-for': [
    { kind: 'place', base: 0, native: 'この辺りでランチのおすすめはありますか', target: 'Do you have a recommendation for lunch around here?' },
    { kind: 'person', base: 1, native: '子ども向けのスキースクールのおすすめはありますか', target: 'Do you have a recommendation for a ski school for kids?' },
    { kind: 'object', base: 0, native: 'ホテルのおすすめはありますか', target: 'Do you have a recommendation for a hotel?' },
  ],
  'more-slowly': [
    { kind: 'verb', base: 0, native: 'もっとゆっくり運転してください', target: 'Please drive more slowly.' },
    { kind: 'question', base: 0, native: 'もっとゆっくり話してもらえますか', target: 'Can you speak more slowly?' },
    { kind: 'part', base: 0, native: 'もっとゆっくり読んでください', target: 'Please read it more slowly.' },
  ],
  'what-do-you-think-about': [
    { kind: 'object', base: 0, native: '新しい名前をどう思いますか', target: 'What do you think about the new name?' },
    { kind: 'time', base: 0, native: '来年の計画をどう思いますか', target: "What do you think about next year's plan?" },
    { kind: 'part', base: 0, native: '来月に延ばすのをどう思いますか', target: 'What do you think about moving it to next month?' },
  ],
  'why-dont-we': [
    { kind: 'time', base: 1, native: '明日また話しませんか', target: "Why don't we talk again tomorrow?" },
    { kind: 'number', base: 0, native: '10分休憩しませんか', target: "Why don't we take a 10-minute break?" },
    { kind: 'part', base: 0, native: '先にランチにしませんか', target: "Why don't we have lunch first?" },
  ],
  'when-can-you': [
    { kind: 'object', base: 0, native: 'いつ報告書を送ってもらえますか', target: 'When can you send me the report?' },
    { kind: 'person', base: 0, native: 'いつチームに資料を送ってもらえますか', target: 'When can you send the slides to the team?' },
    { kind: 'verb', base: 1, native: 'いつ始められますか', target: 'When can you start?' },
  ],
  'where-is': [
    { kind: 'object', base: 0, native: 'バス停はどこですか', target: 'Where is the bus stop?' },
    { kind: 'place', base: 1, native: 'この階のトイレはどこですか', target: 'Where is the restroom on this floor?' },
    { kind: 'number', base: 0, native: '5番ゲートはどこですか', target: 'Where is Gate 5?' },
  ],
  'how-was': [
    { kind: 'time', base: 0, native: '夏休みはどうでしたか', target: 'How was your summer vacation?' },
    { kind: 'place', base: 1, native: '大阪への出張はどうでしたか', target: 'How was your business trip to Osaka?' },
    { kind: 'part', base: 0, native: '初日はどうでしたか', target: 'How was your first day?' },
  ],
};
