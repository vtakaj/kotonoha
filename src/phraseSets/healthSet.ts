import type { MoreSet } from './moreSets';

const p = (native: string, target: string) => ({ native, target });

// One more plain phrase set (spec 096, issue 407), added off.
export const HEALTH_SET: MoreSet = {
  id: 'feeling-unwell',
  name: '体調が悪いとき',
  tags: ['日常'],
  phrases: [
    p('今日は体調がよくない', "I'm not feeling well today."),
    p('風邪をひいたみたい', 'I think I caught a cold.'),
    p('熱はない', "I don't have a fever."),
    p('喉が痛い', 'I have a sore throat.'),
    p('鼻水が出る', 'I have a runny nose.'),
    p('頭が痛い', 'I have a headache.'),
    p('少しめまいがする', 'I feel a little dizzy.'),
    p('昨夜よく眠れなかった', "I couldn't sleep well last night."),
    p('今夜は早く休む', "I'm going to rest early tonight."),
    p('休む必要があるかもしれない', 'I might need to take the day off.'),
  ],
};
