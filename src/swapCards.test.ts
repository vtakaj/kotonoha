import { splitWords } from './chunks';
import { firstWordCount } from './firstWords';
import { CHUNK_SET } from './phraseSets/chunkSet';
import { CHUNK_SWAPS } from './phraseSets/chunkSwaps';
import { SWAP_CARDS, SWAP_LABELS, swapCardsOf } from './swapCards';

test('SWAP_CARDS is 3; swapCardsOf gives the first swaps of a chunk as phrases never stored, and none for a pattern not in the chunk set (spec 128)', () => {
  expect(SWAP_CARDS).toBe(3);
  const cards = swapCardsOf('about-to');
  expect(cards.map((c) => c.kind)).toEqual(['verb', 'object', 'part']);
  expect(cards.map((c) => [c.phrase.native, c.phrase.target])).toEqual(CHUNK_SWAPS['about-to'].map((s) => [s.native, s.target]));
  expect(cards.every((c) => c.phrase.id.startsWith('swap:about-to:'))).toBe(true);
  expect(new Set(cards.map((c) => c.phrase.id)).size).toBe(3);
  expect(swapCardsOf('about-to', 2).map((c) => c.kind)).toEqual(['verb', 'object']);
  expect(swapCardsOf('about-to', 0)).toEqual([]);
  expect(swapCardsOf('not-a-chunk')).toEqual([]);
  expect(SWAP_LABELS).toEqual({
    subject: '主語',
    tense: '時制',
    object: '目的語',
    verb: '動詞',
    time: '時',
    place: '場所',
    number: '数',
    person: '相手',
    part: '〜の部分',
    question: '疑問形',
  });
});

test('each swap card carries the sentence it is built on; it is not the answer, and starts like it only with words the 型 chip shows (spec 131)', () => {
  let shared = 0;
  const beyondChip: string[] = [];
  for (const chunk of CHUNK_SET.chunks) {
    const cards = swapCardsOf(chunk.id);
    const chipWords = splitWords(chunk.pattern);
    CHUNK_SWAPS[chunk.id].forEach((s, i) => {
      const { base, phrase } = cards[i];
      expect(base).toBe(chunk.phrases[s.base].target);
      expect(base).not.toBe(phrase.target);
      // The hint gives no first words of the answer that the 型 chip does not show already (decision 009, #201).
      const n = firstWordCount(phrase.target, chunk.pattern);
      const head = splitWords(phrase.target).slice(0, n);
      if (splitWords(base).slice(0, n).join(' ') === head.join(' ')) {
        shared++;
        if (!head.every((w) => chipWords.includes(w))) beyondChip.push(`${chunk.id}:${s.kind}`);
      }
    });
  }
  // Most 〜 part swaps keep the start of the pattern; the check above is not empty.
  expect(shared).toBeGreaterThan(0);
  // The one exception is a pattern that starts with ~, which has no first words of its own on the chip (decision 009,
  // item 8): its 〜 part swap keeps the subject of the sentence it is built on.
  expect(beyondChip).toEqual(['turned-out-to-be:part']);
  expect(swapCardsOf('not-a-chunk')).toEqual([]);
});

test('a 疑問形 card is labelled 疑問形 and comes second of the three; SWAP_CARDS stays 3, so SWAP_CARDS 2 still shows it (spec 157)', () => {
  expect(SWAP_CARDS).toBe(3);
  const cards = swapCardsOf('looking-forward-to');
  expect(cards.map((c) => c.kind)).toEqual(['time', 'question', 'part']);
  expect(SWAP_LABELS[cards[1].kind]).toBe('疑問形');
  expect(cards[1].phrase.id).toBe('swap:looking-forward-to:question');
  expect(cards[1].phrase.target).toBe('Are you looking forward to the weekend?');
  expect(cards[1].base).toBe("I'm looking forward to the weekend.");
  expect(swapCardsOf('looking-forward-to', 2).map((c) => c.kind)).toEqual(['time', 'question']);
  // A pattern with no 疑問形 keeps its three swaps of spec 137.
  expect(swapCardsOf('about-to').map((c) => c.kind)).toEqual(['verb', 'object', 'part']);
});
