import { CHUNK_SET } from './phraseSets/chunkSet';
import { CHUNK_SWAPS, type SwapKind } from './phraseSets/chunkSwaps';
import type { Phrase } from './storage';

// Spec 128 (decision 011, items 1 and 4): the cards of 替えて言う a ladder shows after the sentences of its pattern.
// The data keeps three a pattern (spec 126); the owner may show two, so the number is this one constant.
export const SWAP_CARDS = 3;

// The small label of a card of 替えて言う: what the card changes inside the 〜 part (spec 137).
export const SWAP_LABELS: Record<SwapKind, string> = {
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
};

// `base` (spec 131): the English of the chunk's sentence the swap is built on (its `base`), the one said just before
// the swaps; a missed card comes back with it.
export type SwapCard = { kind: SwapKind; phrase: Phrase; base: string };

// The first `count` swaps of a chunk, each as a phrase that is shown like one and never stored: its id starts with
// `swap:`. A chunk with no swaps (a pattern not in the chunk set) has none, so the ladder skips the step.
export function swapCardsOf(chunkId: string, count: number = SWAP_CARDS): SwapCard[] {
  const sentences = CHUNK_SET.chunks.find((c) => c.id === chunkId)?.phrases ?? [];
  return (CHUNK_SWAPS[chunkId] ?? []).slice(0, Math.max(0, count)).map((s) => ({
    kind: s.kind,
    base: sentences[s.base]?.target ?? '',
    phrase: { id: `swap:${chunkId}:${s.kind}`, native: s.native, target: s.target, nativeLang: 'ja', targetLang: 'en', createdAt: '' },
  }));
}
