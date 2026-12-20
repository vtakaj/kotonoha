import { answerDelayFor } from './answerDelay';

test.each([
  [7000, 0, 7000],
  [7000, 1, 7000],
  [7000, 2, 5000],
  [7000, 3, 5000],
  [7000, 4, 3000],
  [7000, 5, 3000],
  [7000, 6, 2000],
  [7000, 20, 2000],
  [9000, 2, 5000],
  [5000, 2, 5000],
  [3000, 2, 3000],
  [3000, 4, 3000],
  [3000, 6, 2000],
])('a setting of %i ms, said %i times: %i ms', (setting, said, expected) => {
  expect(answerDelayFor(setting, said)).toBe(expected);
});
