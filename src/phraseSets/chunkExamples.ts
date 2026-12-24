// One example of each pattern of the chunk set, shown on the card of 今日のひとこと目 on home (decision 011, item 8;
// spec 130). It is none of the pattern's phrases and none of its swaps, so the card does not show an answer before the
// learner says it. The sentences are a proposal for the owner to check, as the swaps of spec 126 were.
export type ChunkExample = { native: string; target: string };

export const CHUNK_EXAMPLES: Record<string, ChunkExample> = {
  'about-to': { native: 'ちょうど帰るところです', target: "I'm about to head home." },
  'still-working-on': { native: 'まだ予算に取り組んでいます', target: "I'm still working on the budget." },
  'figuring-out-how-to': { native: '設定のしかたを考えています', target: "I'm figuring out how to set it up." },
  'planning-to': { native: '取引先を訪ねるつもりです', target: "I'm planning to visit the client." },
  'depends-on': { native: 'チーム次第です', target: 'It depends on the team.' },
  'hard-part-is': { native: '難しいのはテストです', target: 'The hard part is the testing.' },
  'couldnt-make-it-to': { native: 'パーティーに行けませんでした', target: "I couldn't make it to the party." },
  'walk-you-through': { native: '計画を順に説明します', target: "I'll walk you through the plan." },
  'came-across': { native: 'たまたま昔の写真を見つけました', target: 'I came across an old photo.' },
  'still-looking-for': { native: '引き続きデザイナーを探しています', target: "We're still looking for a designer." },
  'be-out': { native: '今日の午後はいません', target: "I'll be out this afternoon." },
  'keep-doing': { native: '引き続きやってみます', target: "I'll keep trying." },
  ideally: { native: '理想を言えば、来週始めたいです', target: "Ideally, we'd start next week." },
  'nothing-has-changed-on': { native: '計画は変わりありません', target: 'Nothing has changed on the plan.' },
  'havent-yet': { native: 'まだ決めていません', target: "I haven't decided yet." },
  'once-we-know': { native: '値段がわかったら伝えます', target: "Once we know the price, I'll tell you." },
  'wondering-if': { native: 'もう遅いかなと思っています', target: "I'm wondering if it's too late." },
  'looks-like-theres': { native: '間違いがあるようです', target: "Looks like there's a mistake." },
  'turned-out-to-be': { native: '旅行は結局、楽しかったです', target: 'The trip turned out to be fun.' },
  'wrap-up-and-move-on': { native: 'ここを終えて、予算に移りましょう', target: "Let's wrap up this part and move on to the budget." },
  'waiting-for': { native: 'バスを待っています', target: "I'm waiting for the bus." },
  'let-me-confirm': { native: '値段を確認させてください', target: 'Let me confirm the price.' },
  'what-do-you-mean-by': { native: 'それってどういう意味ですか', target: 'What do you mean by that?' },
  'check-and-get-back': { native: '予定表を確認して折り返します', target: "I'll check the calendar and get back to you." },
  'say-again': { native: '日付をもう一度言ってもらえますか', target: 'Could you say the date again?' },
  'recently-ive-been': { native: '最近、よく本を読んでいます', target: "Recently, I've been reading a lot." },
  'looking-forward-to': { native: '休みを楽しみにしています', target: "I'm looking forward to the holidays." },
  'feel-like': { native: '今夜は外で食べたい気分です', target: 'I feel like eating out tonight.' },
  'takes-about': { native: '約1週間かかります', target: 'It takes about a week.' },
  'first-time': { native: '日本は初めてです', target: 'This is our first time in Japan.' },
  'recommendation-for': { native: '夕食のおすすめはありますか', target: 'Do you have a recommendation for dinner?' },
  'more-slowly': { native: 'もっとゆっくり歩いてください', target: 'Please walk more slowly.' },
};
