import { patternWords } from './patternWords';

describe('patternWords', () => {
  it('the pattern words of a sentence', () => {
    expect(patternWords("I'm about to ~", "I'm about to make a call.")).toEqual([0, 1, 2]);
    expect(patternWords("I'm about to ~", 'i’m  about to go')).toEqual([0, 1, 2]);
    expect(patternWords("Once we know ~, I'll ~", "Once we know the date, I'll let you know.")).toEqual([0, 1, 2, 5]);
    expect(patternWords('~ turned out to be ~', 'The bug turned out to be a setting mistake.')).toEqual([2, 3, 4, 5]);
    expect(patternWords("I haven't ~ yet", "I haven't read the document yet.")).toEqual([0, 1, 5]);
  });

  it('a sentence that does not follow the pattern', () => {
    expect(patternWords("I'm about to ~", "I'm about to")).toBeUndefined();
    expect(patternWords("I'm about to ~", 'Hello')).toBeUndefined();
    expect(patternWords("I haven't ~ yet", "I haven't yet.")).toBeUndefined();
    expect(patternWords("I haven't ~ yet", "I haven't read it.")).toBeUndefined();
    expect(patternWords('~ turned out to be ~', 'turned out to be fine')).toBeUndefined();
  });

  it('the leftmost place', () => {
    expect(patternWords('~ turned out to be ~', 'It turned out to be what turned out to be best.')).toEqual([1, 2, 3, 4]);
    expect(patternWords("I haven't ~ yet", "I haven't yet done it yet.")).toEqual([0, 1, 5]);
  });
});
