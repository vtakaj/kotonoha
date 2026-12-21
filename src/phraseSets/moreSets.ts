export type MoreSet = {
  id: string;
  name: string;
  tags: string[];
  phrases: { native: string; target: string }[];
};

const p = (native: string, target: string) => ({ native, target });

// Eight more plain phrase sets (spec 094, issues 397 to 404), added off.
export const MORE_SETS: MoreSet[] = [
  {
    id: 'run-meetings',
    name: '会議を回す',
    tags: ['ビジネス', '会議'],
    phrases: [
      p('始めましょう', "Let's get started."),
      p('参加ありがとうございます', 'Thanks everyone for joining.'),
      p('誰からいきますか', 'Who wants to go first?'),
      p('次の話題に移りましょう', "Let's move on to the next topic."),
      p('あと10分くらいです', 'We have about ten minutes left.'),
      p('その話は後でもいいですか', 'Could we come back to that later?'),
      p('今日決めましょう', "Let's decide this today."),
      p('追加はありますか', 'Does anyone have anything to add?'),
      p('決まったことをまとめます', 'Let me summarize what we decided.'),
    ],
  },
  {
    id: 'ask-and-check',
    name: '質問する・確認する',
    tags: ['ビジネス', '会議'],
    phrases: [
      p('例を挙げてもらえますか', 'Could you give me an example?'),
      p('「すぐ」というのは、今週ということですか', 'When you say "soon", do you mean this week?'),
      p('理解できているか確認させてください', 'Let me make sure I understand.'),
      p('画面を共有してもいいですか', 'Is it okay if I share my screen?'),
      p('締め切りに間に合わなかったらどうなりますか', 'What happens if we miss the deadline?'),
      p('新しい計画についてもっと教えてもらえますか', 'Could you tell me more about the new plan?'),
      p('合っていますか', 'Did I get that right?'),
    ],
  },
  {
    id: 'progress-and-delays',
    name: '進捗と遅れを伝える',
    tags: ['ビジネス'],
    phrases: [
      p('テスト計画に取り組んでいます', "I'm working on the test plan."),
      p('最初の下書きが終わりました', "I've finished the first draft."),
      p('まだレビューが終わっていません', "I haven't finished the review yet."),
      p('まだテスト結果を待っています', "I'm still waiting for the test results."),
      p('もう少し時間がかかるかもしれません', 'It might take a little longer.'),
      p('少し遅れています', "I'm a bit behind schedule."),
      p('もう少し時間が必要です', 'I need a little more time.'),
      p('明日、進捗を共有します', "I'll share an update tomorrow."),
      p('今のところ順調です', "We're on track so far."),
      p('金曜日に変更してもらいました', 'I got it rescheduled to Friday.'),
    ],
  },
  {
    id: 'give-opinions',
    name: '意見を言う',
    tags: ['ビジネス', '会議'],
    phrases: [
      p('先にテストすべきだと思います', 'I think we should test it first.'),
      p('私の意見では、最初の案のほうがいいです', 'In my opinion, the first plan is better.'),
      p('なるほど、でも費用がかかりすぎるかもしれません', 'That makes sense, but it might cost too much.'),
      p('月曜日はどうですか', 'How about Monday?'),
      p('それはどうかなと思います', "I'm not sure about that."),
      p('問題は締め切りです', 'The problem is the deadline.'),
      p('作業を分けたらどうでしょう', 'What if we split the work?'),
      p('その点は同意します', 'I agree with you on that.'),
      p('ユーザーの立場で考えましょう', "Let's think about it from the user's perspective."),
    ],
  },
  {
    id: 'small-talk',
    name: '雑談をつなぐ',
    tags: ['日常'],
    phrases: [
      p('ところで、旅行はどうでしたか', 'By the way, how was your trip?'),
      p('そういえば、聞きたいことがありました', 'That reminds me, I wanted to ask you something.'),
      p('週末はどうでしたか', 'How was your weekend?'),
      p('何か楽しいことしましたか', 'Did you do anything fun?'),
      p('昨日は練習できませんでした', "I didn't get to practice yesterday."),
      p('今日はゆっくりできました', 'I got to relax today.'),
      p('スキーといえば、今年はどこに行きますか', 'Speaking of skiing, where are you going this year?'),
      p('そろそろ行きますね', 'Anyway, I should get going.'),
    ],
  },
  {
    id: 'family',
    name: '家族と話す',
    tags: ['日常'],
    phrases: [
      p('あと5分ね', 'Five more minutes.'),
      p('帰ろう', "Let's go home."),
      p('今、帰っているところ', "I'm on my way home."),
      p('夕ごはんの時間だよ', "It's time for dinner."),
      p('かばんを忘れないで', "Don't forget your bag."),
      p('気をつけて行ってね', 'Be careful on your way.'),
      p('一緒にやろう', "Let's do it together."),
      p('すごいね、誇らしいよ', "I'm proud of you."),
      p('よく頑張ったね', 'You did a great job.'),
    ],
  },
  {
    id: 'travel-trouble',
    name: '旅行で困ったとき',
    tags: ['日常'],
    phrases: [
      p('手伝ってもらえますか', 'Could you help me?'),
      p('スマホをここに忘れたと思います', 'I think I left my phone here.'),
      p('空港までどのくらいかかりますか', 'How long does it take to get to the airport?'),
      p('荷物を預かってもらえますか', 'Could you hold our luggage?'),
      p('朝食は含まれていますか', 'Is breakfast included?'),
      p('子ども向けレッスンはありますか', 'Do you have lessons for kids?'),
      p('スキー板をレンタルしたいです', "I'd like to rent skis."),
      p('チケットはどこで買えますか', 'Where can I buy tickets?'),
      p('私の名前で予約しています', 'We have a reservation under my name.'),
    ],
  },
  {
    id: 'prepositions',
    name: '前置詞チャンク',
    tags: ['ビジネス', '日常'],
    phrases: [
      p('帰る途中で', 'on my way home'),
      p('朝に', 'in the morning'),
      p('結局のところ／一日の終わりに', 'at the end of the day'),
      p('今週中に', 'by the end of this week'),
      p('駅の前で', 'in front of the station'),
      p('ドアの隣に', 'next to the door'),
      p('銀行と郵便局の間に', 'between the bank and the post office'),
      p('月曜日から金曜日まで', 'from Monday to Friday'),
      p('2階に', 'on the second floor'),
      p('約10分後に', 'in about ten minutes'),
    ],
  },
];
