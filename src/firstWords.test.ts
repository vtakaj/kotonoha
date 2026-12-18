import { firstWordCount } from './firstWords';

test('the first words of a pattern', () => {
  expect(firstWordCount("I'm about to leave.", "I'm about to ~")).toBe(3);
  expect(firstWordCount("Once we know the date, I'll book it.", "Once we know ~, I'll ~")).toBe(3);
  expect(firstWordCount('Could you say that again?', 'Could you say ~ again')).toBe(3);
  expect(firstWordCount('It depends on the day.', 'It depends on ~')).toBe(3);
});

test('the first words without a pattern', () => {
  expect(firstWordCount('Nice to meet you')).toBe(3);
  expect(firstWordCount('Sorry, could you say that again?')).toBe(1);
  expect(firstWordCount('Thanks.')).toBe(1);
  expect(firstWordCount('Hi there')).toBe(2);
  expect(firstWordCount('The bug turned out to be a typo.', '~ turned out to be ~')).toBe(3);
  // The phrase does not follow the pattern, so rule B applies.
  expect(firstWordCount('I left early today.', "I'm about to ~")).toBe(3);
});
