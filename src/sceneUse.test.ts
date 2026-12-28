import { PATH_SCENES, type PathScene } from './paths';
import { sceneUse, sceneUseText, scenesUsedInLastSevenDays, scenesUsedText } from './sceneUse';

// Two sentences a pattern; what the functions read of an entry is its chunk and the id of its phrase.
const entriesOf = (chunkIds: string[]) => chunkIds.flatMap((chunkId) => [0, 1].map((i) => ({ chunkId, phrase: { id: `${chunkId}-${i}` } })));
const work = PATH_SCENES.find((s) => s.id === 'work')!;
const daily = PATH_SCENES.find((s) => s.id === 'daily')!;
const allIds = [...work.chunkIds, ...daily.chunkIds];
// WEDNESDAY 2026-07-01 at noon, local time; `daysAgo` keeps the hour.
const NOW = new Date(2026, 6, 1, 12);
const at = (daysAgo: number) => new Date(2026, 6, 1 - daysAgo, 12).toISOString();
const ok = (phraseId: string, daysAgo = 0) => ({ phraseId, result: 'ok' as const, at: at(daysAgo) });
const miss = (phraseId: string, daysAgo = 0) => ({ phraseId, result: 'ng' as const, at: at(daysAgo) });

describe('the scenes the patterns said are used in (spec 182)', () => {
  test('with nothing said each scene counts 0 of its patterns on, and its line says so (spec 182)', () => {
    const uses = sceneUse({ entries: entriesOf(allIds), attempts: [] });
    expect(uses).toEqual([
      { sceneId: 'work', used: 0, total: work.chunkIds.length },
      { sceneId: 'daily', used: 0, total: daily.chunkIds.length },
    ]);
    expect(uses.map(sceneUseText)).toEqual([`この場面で使えた型 0 / ${work.chunkIds.length}`, `この場面で使えた型 0 / ${daily.chunkIds.length}`]);
  });

  test('a pattern counts once one of its sentences has a 言えた; a miss alone, or a second 言えた, does not count again (spec 182)', () => {
    const [a, b] = work.chunkIds;
    const attempts = [ok(`${a}-0`), ok(`${a}-1`), miss(`${b}-0`), ok(`${daily.chunkIds[0]}-1`)];
    expect(sceneUse({ entries: entriesOf(allIds), attempts }).map((u) => [u.sceneId, u.used])).toEqual([
      ['work', 1],
      ['daily', 1],
    ]);
  });

  test('a pattern said counts for every scene it sits in (spec 182)', () => {
    const shared = work.chunkIds[0];
    const scenes: PathScene[] = [work, { ...daily, chunkIds: [...daily.chunkIds, shared] }];
    const uses = sceneUse({ entries: entriesOf(allIds), attempts: [ok(`${shared}-0`)] }, scenes);
    expect(uses.map((u) => [u.sceneId, u.used, u.total])).toEqual([
      ['work', 1, work.chunkIds.length],
      ['daily', 1, daily.chunkIds.length + 1],
    ]);
  });

  test('only the patterns with a sentence on count, and a scene with none on has no line (spec 182)', () => {
    const on = work.chunkIds.slice(0, 3);
    const uses = sceneUse({ entries: entriesOf(on), attempts: [ok(`${on[0]}-0`), ok(`${daily.chunkIds[0]}-0`)] });
    expect(uses).toEqual([
      { sceneId: 'work', used: 1, total: 3 },
      { sceneId: 'daily', used: 0, total: 0 },
    ]);
    expect(uses.map(sceneUseText)).toEqual(['この場面で使えた型 1 / 3', undefined]);
  });

  test('この7日間 counts the scenes with a pattern said today or in the six days before; at 0 it shows nothing (spec 182)', () => {
    const entries = entriesOf(allIds);
    const count = (attempts: (ReturnType<typeof ok> | ReturnType<typeof miss>)[]) => scenesUsedInLastSevenDays({ entries, attempts, now: NOW });
    expect(count([])).toBe(0);
    expect(count([ok(`${work.chunkIds[0]}-0`, 7), ok(`${daily.chunkIds[0]}-0`, 30)])).toBe(0);
    expect(count([ok(`${work.chunkIds[0]}-0`, 6), miss(`${daily.chunkIds[0]}-0`)])).toBe(1);
    expect(count([ok(`${work.chunkIds[0]}-0`, 6), ok(`${work.chunkIds[1]}-0`), ok(`${daily.chunkIds[0]}-0`, 3)])).toBe(2);
    expect([0, 1, 2].map(scenesUsedText)).toEqual([undefined, '1場面で使えました', '2場面で使えました']);
  });
});
