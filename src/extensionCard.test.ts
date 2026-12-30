import { extensionCardOf } from './extensionCard';
import { CHUNK_EXTENSIONS } from './phraseSets/chunkExtensions';
import { CHUNK_SET } from './phraseSets/chunkSet';

describe('the extension card of a pattern (spec 204)', () => {
  it('every pattern of the chunk set has its extension as a phrase shown like one and never stored; any other pattern has none (spec 204)', () => {
    for (const c of CHUNK_SET.chunks) {
      const x = CHUNK_EXTENSIONS[c.id];
      expect(extensionCardOf(c.id)).toEqual({ id: `extension:${c.id}`, native: x.native, target: x.target, nativeLang: 'ja', targetLang: 'en', createdAt: '' });
    }
    // Spec 205 (#823): one card written out, not built from the data as the loop above is.
    expect(extensionCardOf('walk-you-through')).toEqual({ id: 'extension:walk-you-through', native: '昼食のあとで手順を順に説明します', target: "I'll walk you through the steps after lunch.", nativeLang: 'ja', targetLang: 'en', createdAt: '' });
    expect(extensionCardOf('own-pattern')).toBeUndefined();
    expect(extensionCardOf('toString')).toBeUndefined();
    expect(extensionCardOf('')).toBeUndefined();
  });
});
