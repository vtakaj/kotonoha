import { chunks } from '../chunks';
import { CHUNK_SET } from './chunkSet';
import { DEFAULT_SET } from './defaultSet';
import { HEALTH_SET } from './healthSet';
import { MORE_SETS } from './moreSets';

// Spec 096, change 1, as written in the spec.
const EXPECTED: [string, string][] = [
  ['今日は体調がよくない', "I'm not feeling well today."],
  ['風邪をひいたみたい', 'I think I caught a cold.'],
  ['熱はない', "I don't have a fever."],
  ['喉が痛い', 'I have a sore throat.'],
  ['鼻水が出る', 'I have a runny nose.'],
  ['頭が痛い', 'I have a headache.'],
  ['少しめまいがする', 'I feel a little dizzy.'],
  ['昨夜よく眠れなかった', "I couldn't sleep well last night."],
  ['今夜は早く休む', "I'm going to rest early tonight."],
  ['休む必要があるかもしれない', 'I might need to take the day off.'],
];

// Case, punctuation and the kind of apostrophe do not tell two phrases apart.
const normalize = (s: string) =>
  s
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[^a-z0-9' ]/g, ' ')
    .replace(/'/g, '')
    .replace(/\s+/g, ' ')
    .trim();

describe('the set of spec 096', () => {
  it('the set is the set of issue 407, with its ten phrases in order', () => {
    expect(HEALTH_SET).toEqual({
      id: 'feeling-unwell',
      name: '体調が悪いとき',
      tags: ['日常'],
      phrases: EXPECTED.map(([native, target]) => ({ native, target })),
    });
    expect(Object.keys(HEALTH_SET).sort()).toEqual(['id', 'name', 'phrases', 'tags']);
    for (const p of HEALTH_SET.phrases) expect(Object.keys(p).sort()).toEqual(['native', 'target']);
    expect(HEALTH_SET.phrases).toHaveLength(10);
  });

  it('every pair is well formed, and the id and name are new', () => {
    for (const p of HEALTH_SET.phrases) {
      expect(p.native).toMatch(/[぀-ヿ一-鿿]/);
      expect(p.target).toMatch(/[A-Za-z]/);
      for (const s of [p.native, p.target]) {
        expect(s).not.toMatch(/[\t\r\n]/);
        expect(s).toBe(s.trim());
        expect(s).not.toMatch(/\.\.\.|…|~|〜/);
      }
    }
    const others = [
      { id: DEFAULT_SET.id as string, name: '会議のひとこと' },
      { id: CHUNK_SET.id as string, name: '型で言う' },
      ...MORE_SETS,
      { id: 'mine', name: '自分のフレーズ' },
    ];
    expect(others.map((s) => s.id)).not.toContain(HEALTH_SET.id);
    expect(others.map((s) => s.name)).not.toContain(HEALTH_SET.name);
  });

  it('the tag is a tag the sets of the app already have', () => {
    expect(HEALTH_SET.tags).toEqual(['日常']);
    expect(MORE_SETS.flatMap((s) => s.tags)).toContain('日常');
  });

  it('no phrase repeats a phrase of the app', () => {
    const others = [
      ...DEFAULT_SET.phrases,
      ...CHUNK_SET.chunks.flatMap((c) => c.phrases),
      ...chunks.flatMap((c) => c.examples),
      ...MORE_SETS.flatMap((s) => s.phrases),
    ];
    const appTargets = others.map((p) => normalize(p.target));
    const appNative = others.map((p) => p.native);
    const targets = HEALTH_SET.phrases.map((p) => normalize(p.target));
    expect(new Set(targets).size).toBe(10);
    expect(new Set(HEALTH_SET.phrases.map((p) => p.native)).size).toBe(10);
    for (const t of targets) expect(appTargets).not.toContain(t);
    for (const p of HEALTH_SET.phrases) expect(appNative).not.toContain(p.native);
  });
});
