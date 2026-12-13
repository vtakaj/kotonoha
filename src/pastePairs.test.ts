import { readPairs } from './pastePairs';

const pair = (native: string, target: string) => ({ native, target });
const read = (text: string, registered: { native: string; target: string }[] = []) => readPairs(text, registered);

test('one line, one pair, with each separator', () => {
  const separators = ['\t', '|', '｜', ' / ', ' - ', ' – ', ' — ', '→', '->', '=', ':', '：'];
  for (const sep of separators) {
    const result = read(`聞き取れなかった${sep}I didn't catch that.`);
    expect({ sep, pairs: result.pairs }).toEqual({ sep, pairs: [pair('聞き取れなかった', "I didn't catch that.")] });
    expect(result.unpaired).toBe(0);
    expect(result.duplicates).toBe(0);
  }
});

test('English first, and brackets', () => {
  const expected = [pair('聞き取れなかった', "I didn't catch that.")];
  expect(read("I didn't catch that. (聞き取れなかった)").pairs).toEqual(expected);
  expect(read("I didn't catch that.（聞き取れなかった）").pairs).toEqual(expected);
  expect(read("I didn't catch that. — 聞き取れなかった").pairs).toEqual(expected);
  expect(read('Got it (I think) / 了解です').pairs).toEqual([pair('了解です', 'Got it (I think)')]);
});

test('a Markdown table', () => {
  const table = [
    '| 日本語 | English |',
    '|---|---|',
    "| 聞き取れなかった | I didn't catch that. |",
    '| もう一度お願いします | Could you say that again? |',
  ].join('\n');
  const result = read(table);
  expect(result.pairs).toEqual([
    pair('聞き取れなかった', "I didn't catch that."),
    pair('もう一度お願いします', 'Could you say that again?'),
  ]);
  expect(result.unpaired).toBe(0);
  // The header rule applies only to a rule that contains |.
  const plain = read('日本語 / English\n---');
  expect(plain.pairs).toEqual([pair('日本語', 'English')]);
});

test('list markers, emphasis and quotation marks', () => {
  const text = ['1. **I\'m on it.** - すぐやります', '- 「了解です」→ "Got it."', '・助かります / That helps.'].join('\n');
  expect(read(text).pairs).toEqual([
    pair('すぐやります', "I'm on it."),
    pair('了解です', 'Got it.'),
    pair('助かります', 'That helps.'),
  ]);
});

test('alternating lines', () => {
  const expected = [
    pair('聞き取れなかった', "I didn't catch that."),
    pair('もう一度お願いします', 'Could you say that again?'),
  ];
  const lines = ['聞き取れなかった', "I didn't catch that.", 'もう一度お願いします', 'Could you say that again?'];
  expect(read(lines.join('\n')).pairs).toEqual(expected);
  const blank = [lines[0], lines[1], '', lines[2], lines[3]].join('\n');
  expect(read(blank).pairs).toEqual(expected);
  const swapped = [lines[1], lines[0], lines[3], lines[2]].join('\n');
  expect(read(swapped).pairs).toEqual(expected);
  expect(read(lines.join('\n')).unpaired).toBe(0);
});

test('a separator inside one language', () => {
  expect(read('Well - I think so. / まあ、そう思います').pairs).toEqual([pair('まあ、そう思います', 'Well - I think so.')]);
  expect(read("Let's meet at 3:00. / 3時に会いましょう").pairs).toEqual([pair('3時に会いましょう', "Let's meet at 3:00.")]);
  expect(read('例：よろしくお願いします / Nice to meet you.').pairs).toEqual([
    pair('例：よろしくお願いします', 'Nice to meet you.'),
  ]);
});

test('pieces without a partner', () => {
  const text = ['今日のフレーズ', "聞き取れなかった / I didn't catch that.", 'Thanks!'].join('\n');
  const result = read(text);
  expect(result.pairs).toEqual([pair('聞き取れなかった', "I didn't catch that.")]);
  expect(result.unpaired).toBe(2);
  const withRule = read(text + '\n---- 12 ----');
  expect(withRule.pairs).toEqual(result.pairs);
  expect(withRule.unpaired).toBe(2);
});

test('a chat reply', () => {
  const text = [
    "Here are today's phrases:",
    '',
    "1. **I didn't catch that.**（聞き取れなかった）",
    '2. **Could you say that again?** - もう一度お願いします',
    '3. 助かります → That helps.',
    '',
    'Let me know if you want more!',
  ].join('\n');
  const result = read(text);
  expect(result.pairs).toEqual([
    pair('聞き取れなかった', "I didn't catch that."),
    pair('もう一度お願いします', 'Could you say that again?'),
    pair('助かります', 'That helps.'),
  ]);
  expect(result.unpaired).toBe(2);
  expect(result.duplicates).toBe(0);
});

test('duplicates', () => {
  const registered = [pair('了解です', 'Got it.')];
  const result = read('了解です / Got it.\n助かります / That helps.\n助かります / That helps.', registered);
  expect(result.pairs).toEqual([pair('助かります', 'That helps.')]);
  expect(result.duplicates).toBe(2);
  const other = read('了解です / Understood.', registered);
  expect(other.pairs).toEqual([pair('了解です', 'Understood.')]);
  expect(other.duplicates).toBe(0);
});

test('nothing to pair', () => {
  expect(read('').pairs).toEqual([]);
  expect(read('Hello.\nThanks!').pairs).toEqual([]);
});

test('a line with one tab is one pair as written', () => {
  const cases = [
    ['会議は3:00から（予定）\tThe meeting is at 3:00 (planned) - maybe.', '会議は3:00から（予定）', 'The meeting is at 3:00 (planned) - maybe.'],
    ['「はい」\t"Yes."', '「はい」', '"Yes."'],
    ['Hello-ja\tHello-en', 'Hello-ja', 'Hello-en'],
    ["  - **聞き取れなかった** \t I didn't `catch` that.  ", '- **聞き取れなかった**', "I didn't `catch` that."],
  ];
  for (const [line, native, target] of cases) {
    const result = read(line);
    expect({ line, pairs: result.pairs }).toEqual({ line, pairs: [pair(native, target)] });
    expect(result.unpaired).toBe(0);
  }
});

test('a tab line with English first', () => {
  const result = read("I didn't catch that.\t聞き取れなかった");
  expect(result.pairs).toEqual([pair('聞き取れなかった', "I didn't catch that.")]);
  expect(result.unpaired).toBe(0);
});

test('only a line with exactly one tab and two sides is taken whole', () => {
  const expected = [pair('聞き取れなかった', "I didn't catch that.")];
  expect(read("聞き取れなかった\t\tI didn't catch that.").pairs).toEqual(expected);
  expect(read("聞き取れなかった\t\nI didn't catch that.").pairs).toEqual(expected);
});

test('a tab pair can be a duplicate', () => {
  const twice = read('Hello-ja\tHello-en\nHello-ja\tHello-en');
  expect(twice.pairs).toEqual([pair('Hello-ja', 'Hello-en')]);
  expect(twice.duplicates).toBe(1);
  const registered = read('Hello-ja\tHello-en', [pair('Hello-ja', 'Hello-en')]);
  expect(registered.pairs).toEqual([]);
  expect(registered.duplicates).toBe(1);
});

test('a tab line does not join its neighbours', () => {
  const result = read(['今日のフレーズ', 'Hello-ja\tHello-en', 'Thanks!'].join('\n'));
  expect(result.pairs).toEqual([pair('Hello-ja', 'Hello-en')]);
  expect(result.unpaired).toBe(2);
  expect(read('123\t456').pairs).toEqual([]);
});
