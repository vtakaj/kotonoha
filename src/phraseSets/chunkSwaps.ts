// The three swaps of each pattern of the chunk set (R-27, decision 011 item 4, spec 126): the sentence of one of the
// pattern's phrases (`base`, an index into its phrases) said again with one thing changed, in this order:
// the subject (`subject`), the tense (`tense`) and the 〜 part (`part`).
// A subject or tense swap can change the fixed part of the pattern (`I'm` to `She's`, `I'm` to `I was`);
// spec 126 lists which ones in its test.
export type SwapKind = 'subject' | 'tense' | 'part';

export type ChunkSwap = { kind: SwapKind; base: number; native: string; target: string };

export const SWAP_KINDS: SwapKind[] = ['subject', 'tense', 'part'];

export const CHUNK_SWAPS: Record<string, ChunkSwap[]> = {
  'about-to': [
    { kind: 'subject', base: 0, native: '私たちはちょうど電話するところです', target: "We're about to make a call." },
    { kind: 'tense', base: 0, native: 'ちょうど電話するところでした', target: "I was about to make a call." },
    { kind: 'part', base: 0, native: 'ちょうど会社を出るところです', target: "I'm about to leave the office." },
  ],
  'still-working-on': [
    { kind: 'subject', base: 0, native: '彼女はまだ資料を作っています', target: "She's still working on the slides." },
    { kind: 'tense', base: 0, native: 'そのときはまだ資料を作っていました', target: 'I was still working on the slides.' },
    { kind: 'part', base: 0, native: 'まだ報告書を作っています', target: "I'm still working on the report." },
  ],
  'figuring-out-how-to': [
    { kind: 'subject', base: 0, native: '私たちでテストのやり方を考えています', target: "We're figuring out how to test it." },
    { kind: 'tense', base: 0, native: 'テストのやり方がわかりました', target: 'I figured out how to test it.' },
    { kind: 'part', base: 0, native: '直し方を考えています', target: "I'm figuring out how to fix it." },
  ],
  'planning-to': [
    { kind: 'subject', base: 0, native: '私たちは来週それを公開するつもりです', target: "We're planning to release it next week." },
    { kind: 'tense', base: 0, native: '来週それを公開するつもりでした', target: 'I was planning to release it next week.' },
    { kind: 'part', base: 0, native: '来週それを更新するつもりです', target: "I'm planning to update it next week." },
  ],
  'depends-on': [
    { kind: 'subject', base: 0, native: '値段は予算次第です', target: 'The price depends on the budget.' },
    { kind: 'tense', base: 0, native: '予算次第でした', target: 'It depended on the budget.' },
    { kind: 'part', base: 0, native: '日程次第です', target: 'It depends on the schedule.' },
  ],
  'hard-part-is': [
    { kind: 'subject', base: 0, native: '一番の問題は時間を見つけることです', target: 'The main problem is finding the time.' },
    { kind: 'tense', base: 0, native: '難しかったのは時間を見つけることでした', target: 'The hard part was finding the time.' },
    { kind: 'part', base: 0, native: '難しいのは全員を集めることです', target: 'The hard part is getting everyone together.' },
  ],
  'couldnt-make-it-to': [
    { kind: 'subject', base: 1, native: '彼は朝会に出られませんでした', target: "He couldn't make it to the stand-up." },
    { kind: 'tense', base: 1, native: '朝会に出られません', target: "I can't make it to the stand-up." },
    { kind: 'part', base: 1, native: 'レビュー会に出られませんでした', target: "I couldn't make it to the review." },
  ],
  'walk-you-through': [
    { kind: 'subject', base: 0, native: '彼女が手順を順に説明します', target: "She'll walk you through the steps." },
    { kind: 'tense', base: 0, native: '手順は順に説明しました', target: 'I walked you through the steps.' },
    { kind: 'part', base: 0, native: '新しい設計を順に説明します', target: "I'll walk you through the new design." },
  ],
  'came-across': [
    { kind: 'subject', base: 0, native: '私たちはたまたま便利なツールを見つけました', target: 'We came across a useful tool.' },
    { kind: 'tense', base: 0, native: 'たまたま便利なツールを見つけたところです', target: "I've come across a useful tool." },
    { kind: 'part', base: 0, native: 'たまたま面白い記事を見つけました', target: 'I came across an interesting article.' },
  ],
  'still-looking-for': [
    { kind: 'subject', base: 0, native: '彼らは引き続き原因を探しています', target: "They're still looking for the cause." },
    { kind: 'tense', base: 0, native: 'そのときはまだ原因を探していました', target: 'We were still looking for the cause.' },
    { kind: 'part', base: 0, native: '引き続き新しいメンバーを探しています', target: "We're still looking for a new member." },
  ],
  'be-out': [
    { kind: 'subject', base: 0, native: '彼女は金曜日は一日いません', target: "She'll be out all day on Friday." },
    { kind: 'tense', base: 0, native: '金曜日は一日いませんでした', target: 'I was out all day on Friday.' },
    { kind: 'part', base: 0, native: '明日は昼までいません', target: "I'll be out until noon tomorrow." },
  ],
  'keep-doing': [
    { kind: 'subject', base: 1, native: '私たちで引き続き様子を見ます', target: "We'll keep an eye on it." },
    { kind: 'tense', base: 1, native: 'ずっと様子を見ていました', target: 'I kept an eye on it.' },
    { kind: 'part', base: 1, native: '引き続き状況を知らせます', target: "I'll keep you posted." },
  ],
  ideally: [
    { kind: 'subject', base: 0, native: '理想を言えば、私は今月中に終わらせたいです', target: "Ideally, I'd finish it this month." },
    { kind: 'tense', base: 0, native: '理想を言えば、先月のうちに終わらせたかったです', target: "Ideally, we'd have finished it last month." },
    { kind: 'part', base: 0, native: '理想を言えば、実機でテストしたいです', target: "Ideally, we'd test it on real devices." },
  ],
  'nothing-has-changed-on': [
    { kind: 'subject', base: 1, native: '予算の件はあまり変わっていません', target: 'Not much has changed on the budget.' },
    { kind: 'tense', base: 1, native: '予算の件は変わらないでしょう', target: 'Nothing will change on the budget.' },
    { kind: 'part', base: 1, native: 'こちらは変わりありません', target: 'Nothing has changed on our side.' },
  ],
  'havent-yet': [
    { kind: 'subject', base: 1, native: '彼女はまだその資料を読んでいません', target: "She hasn't read the document yet." },
    { kind: 'tense', base: 1, native: 'そのときはまだその資料を読んでいませんでした', target: "I hadn't read the document yet." },
    { kind: 'part', base: 1, native: 'まだ数字を確認していません', target: "I haven't checked the numbers yet." },
  ],
  'once-we-know': [
    { kind: 'subject', base: 1, native: '原因がわかったら彼女が直します', target: "Once we know the cause, she'll fix it." },
    { kind: 'tense', base: 1, native: '原因がわかってから直しました', target: 'Once we knew the cause, I fixed it.' },
    { kind: 'part', base: 1, native: '費用がわかったら計画を更新します', target: "Once we know the cost, I'll update the plan." },
  ],
  'wondering-if': [
    { kind: 'subject', base: 1, native: '彼らはこのことを知っているのかなと思っています', target: "I'm wondering if they know about this." },
    { kind: 'tense', base: 1, native: '彼はこのことを知っていたのかなと思っています', target: "I'm wondering if he knew about this." },
    { kind: 'part', base: 1, native: '彼は参加できるのかなと思っています', target: "I'm wondering if he can join us." },
  ],
  'looks-like-theres': [
    { kind: 'subject', base: 0, native: '接続に問題が2つあるようです', target: 'Looks like there are two problems with the connection.' },
    { kind: 'tense', base: 0, native: '接続に問題があったようです', target: 'Looks like there was a problem with the connection.' },
    { kind: 'part', base: 0, native: 'スライドに誤字があるようです', target: "Looks like there's a typo on the slide." },
  ],
  'turned-out-to-be': [
    { kind: 'subject', base: 0, native: 'その遅れは結局、設定のミスでした', target: 'The delay turned out to be a setting mistake.' },
    { kind: 'tense', base: 0, native: 'その不具合は結局、設定のミスかもしれません', target: 'The bug may turn out to be a setting mistake.' },
    { kind: 'part', base: 0, native: 'その不具合は結局、タイプミスでした', target: 'The bug turned out to be a typo.' },
  ],
  'wrap-up-and-move-on': [
    { kind: 'subject', base: 1, native: '私からデモを終えて、質問に移ります', target: 'Let me wrap up the demo and move on to questions.' },
    { kind: 'tense', base: 1, native: 'デモを終えて、質問に移りました', target: 'We wrapped up the demo and moved on to questions.' },
    { kind: 'part', base: 1, native: 'レビューを終えて、次の項目に移りましょう', target: "Let's wrap up the review and move on to the next item." },
  ],
  'waiting-for': [
    { kind: 'subject', base: 1, native: '私たちはレビューを待っています', target: "We're waiting for the review." },
    { kind: 'tense', base: 1, native: 'レビューを待っていました', target: 'I was waiting for the review.' },
    { kind: 'part', base: 1, native: 'テストの結果を待っています', target: "I'm waiting for the test results." },
  ],
  'let-me-confirm': [
    { kind: 'subject', base: 1, native: '日程は彼に確認させてください', target: 'Let him confirm the schedule.' },
    { kind: 'tense', base: 1, native: '日程を確認しました', target: 'I confirmed the schedule.' },
    { kind: 'part', base: 1, native: '締め切りを確認させてください', target: 'Let me confirm the deadline.' },
  ],
  'what-do-you-mean-by': [
    { kind: 'subject', base: 1, native: '彼の言うその数字ってどういう意味ですか', target: 'What does he mean by that number?' },
    { kind: 'tense', base: 1, native: 'さっきのその数字ってどういう意味でしたか', target: 'What did you mean by that number?' },
    { kind: 'part', base: 1, native: '「完了」ってどういう意味ですか', target: 'What do you mean by "done"?' },
  ],
  'check-and-get-back': [
    { kind: 'subject', base: 0, native: '彼女が日程を確認して折り返します', target: "She'll check the schedule and get back to you." },
    { kind: 'tense', base: 0, native: '日程を確認して先方に折り返しました', target: 'I checked the schedule and got back to them.' },
    { kind: 'part', base: 0, native: '数字を確認して折り返します', target: "I'll check the numbers and get back to you." },
  ],
  'say-again': [
    { kind: 'subject', base: 1, native: '彼女に最後の部分をもう一度言ってもらえますか', target: 'Could she say the last part again?' },
    { kind: 'tense', base: 1, native: '最後の部分をもう一度言ってくれますか', target: 'Can you say the last part again?' },
    { kind: 'part', base: 1, native: '名前をもう一度言ってもらえますか', target: 'Could you say the name again?' },
  ],
  'recently-ive-been': [
    { kind: 'subject', base: 0, native: '最近、私たちは英語のアプリを作っています', target: "Recently, we've been making an English app." },
    { kind: 'tense', base: 0, native: '最近、英語のアプリを作りました', target: 'Recently, I made an English app.' },
    { kind: 'part', base: 0, native: '最近、在宅で働いています', target: "Recently, I've been working from home." },
  ],
  'looking-forward-to': [
    { kind: 'subject', base: 1, native: '私たちは週末を楽しみにしています', target: "We're looking forward to the weekend." },
    { kind: 'tense', base: 1, native: '週末を楽しみにしていました', target: 'I was looking forward to the weekend.' },
    { kind: 'part', base: 1, native: '一緒に働けるのを楽しみにしています', target: "I'm looking forward to working with you." },
  ],
  'feel-like': [
    { kind: 'subject', base: 0, native: '彼はビールが飲みたい気分です', target: 'He feels like having a beer.' },
    { kind: 'tense', base: 0, native: 'ビールが飲みたい気分でした', target: 'I felt like having a beer.' },
    { kind: 'part', base: 0, native: '散歩したい気分です', target: 'I feel like taking a walk.' },
  ],
  'takes-about': [
    { kind: 'subject', base: 1, native: 'その移動は電車で約20分かかります', target: 'The trip takes about 20 minutes by train.' },
    { kind: 'tense', base: 1, native: '電車で約20分かかりました', target: 'It took about 20 minutes by train.' },
    { kind: 'part', base: 1, native: 'バスで約1時間かかります', target: 'It takes about an hour by bus.' },
  ],
  'first-time': [
    { kind: 'subject', base: 1, native: '私はここに来るのは初めてです', target: 'This is my first time here.' },
    { kind: 'tense', base: 1, native: 'ここに来たのは初めてでした', target: 'It was our first time here.' },
    { kind: 'part', base: 1, native: '一緒に仕事をするのは初めてです', target: 'This is our first time working together.' },
  ],
  'recommendation-for': [
    { kind: 'subject', base: 0, native: 'チームでランチのおすすめはありますか', target: 'Does your team have a recommendation for lunch?' },
    { kind: 'tense', base: 0, native: 'ランチのおすすめはありましたか', target: 'Did you have a recommendation for lunch?' },
    { kind: 'part', base: 0, native: 'ホテルのおすすめはありますか', target: 'Do you have a recommendation for a hotel?' },
  ],
  'more-slowly': [
    { kind: 'subject', base: 0, native: '私たちはもっとゆっくり話したほうがいいですね', target: 'We should speak more slowly.' },
    { kind: 'tense', base: 0, native: 'もっとゆっくり話します', target: "I'll speak more slowly." },
    { kind: 'part', base: 0, native: 'もっとゆっくり読んでください', target: 'Please read it more slowly.' },
  ],
};
