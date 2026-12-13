import { exportText } from './exportText';
import { readPairs } from './pastePairs';

test('one line for each phrase', () => {
  const list = [
    { native: 'おはよう', target: 'Good morning' },
    { native: 'ありがとう', target: 'Thank you' },
    { native: 'またね', target: 'See you' },
  ];
  expect(exportText(list)).toBe('おはよう\tGood morning\nありがとう\tThank you\nまたね\tSee you\n');
  expect(exportText([])).toBe('');
});

test('a sentence stays on its line', () => {
  expect(exportText([{ native: 'あ\tい\r\nう', target: 'a\n\nb' }])).toBe('あ い う\ta b\n');
});

test('what is written out is read back', () => {
  const list = [
    { native: '会議は3:00から（予定）', target: 'The meeting is at 3:00 (planned): maybe.' },
    { native: '右 - 左 / 上', target: 'right - left / up' },
    { native: '「はい」', target: '"Yes."' },
    { native: 'Hello-ja', target: 'Hello-en' },
    { native: '聞き取れなかった', target: "I didn't catch that." },
  ];
  const result = readPairs(exportText(list), []);
  expect(result.pairs).toEqual(list);
  expect(result.unpaired).toBe(0);
  expect(result.duplicates).toBe(0);
});
