import { leafState, runDays } from './leafState';
import type { AttemptResult } from './storage/types';

// Times are built from local date parts so the tests pass in any time zone.
const at = (day: number, hour = 12, minute = 0) => new Date(2026, 5, day, hour, minute).toISOString();
const r = (result: AttemptResult, when: string) => ({ result, at: when });

test('no results is pale', () => {
  expect(leafState([])).toBe('pale');
});

test('a miss at the end is pale', () => {
  expect(leafState([r('ng', at(1))])).toBe('pale');
  expect(leafState([r('ok', at(1)), r('ng', at(2))])).toBe('pale');
});

test('a turned phrase that is missed goes back to turning, not to pale', () => {
  const turned = [r('ok', at(1)), r('ok', at(2))];
  expect(leafState([...turned, r('ng', at(3))])).toBe('turning');
  expect(leafState([...turned, r('ng', at(3)), r('ng', at(4))])).toBe('turning');
  expect(leafState([...turned, r('ng', at(3)), r('ng', at(4)), r('ok', at(5))])).toBe('turning');
  expect(leafState([...turned, r('ng', at(3)), r('ng', at(4)), r('ok', at(5)), r('ok', at(6))])).toBe('turned');
});

test('runDays counts the days of the latest run of 言えた', () => {
  expect(runDays([])).toBe(0);
  expect(runDays([r('ok', at(1)), r('ng', at(2))])).toBe(0);
  expect(runDays([r('ok', at(1, 8)), r('ok', at(1, 9))])).toBe(1);
  expect(runDays([r('ok', at(1)), r('ng', at(2)), r('ok', at(3)), r('ok', at(4)), r('ok', at(6))])).toBe(3);
});

test('said within one day is turning', () => {
  expect(leafState([r('ok', at(1))])).toBe('turning');
  expect(leafState([r('ok', at(1, 8)), r('ok', at(1, 9)), r('ok', at(1, 20))])).toBe('turning');
  expect(leafState([r('ok', at(1)), r('ng', at(2)), r('ok', at(3, 8)), r('ok', at(3, 9))])).toBe('turning');
});

test('said on two days in a row is turned', () => {
  expect(leafState([r('ok', at(1)), r('ok', at(2))])).toBe('turned');
  expect(leafState([r('ng', at(1)), r('ok', at(2)), r('ok', at(5))])).toBe('turned');
});

test('a miss breaks the run', () => {
  expect(leafState([r('ok', at(1)), r('ng', at(2, 8)), r('ok', at(2, 9))])).toBe('turning');
});

test('a day is a local calendar day', () => {
  const before = new Date(2026, 5, 1, 23, 55).toISOString();
  const after = new Date(2026, 5, 2, 0, 5).toISOString();
  expect(leafState([r('ok', before), r('ok', after)])).toBe('turned');
  expect(leafState([r('ok', at(1, 0, 30)), r('ok', at(1, 23, 30))])).toBe('turning');
});

test('time passing alone changes nothing', () => {
  const results = [r('ok', at(1)), r('ok', at(2))];
  jest.useFakeTimers();
  try {
    jest.setSystemTime(new Date(2026, 5, 3));
    const soon = leafState(results);
    jest.setSystemTime(new Date(2027, 5, 3));
    const later = leafState(results);
    expect(soon).toBe('turned');
    expect(later).toBe('turned');
  } finally {
    jest.useRealTimers();
  }
});
