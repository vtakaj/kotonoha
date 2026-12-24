import { CHUNK_SWAPS, type SwapKind } from './phraseSets/chunkSwaps';
import type { Phrase } from './storage';

// Spec 128 (decision 011, items 1 and 4): the cards of 替えて言う a ladder shows after the sentences of its pattern.
// The data keeps three a pattern (spec 126); the owner may show two, so the number is this one constant.
export const SWAP_CARDS = 3;

// The small label of a card of 替えて言う: what the card changes.
export const SWAP_LABELS: Record<SwapKind, string> = { subject: '主語', tense: '時制', part: '〜の部分' };

export type SwapCard = { kind: SwapKind; phrase: Phrase };

// The first `count` swaps of a chunk, each as a phrase that is shown like one and never stored: its id starts with
// `swap:`. A chunk with no swaps (a pattern not in the chunk set) has none, so the ladder skips the step.
export function swapCardsOf(chunkId: string, count: number = SWAP_CARDS): SwapCard[] {
  return (CHUNK_SWAPS[chunkId] ?? []).slice(0, Math.max(0, count)).map((s) => ({
    kind: s.kind,
    phrase: { id: `swap:${chunkId}:${s.kind}`, native: s.native, target: s.target, nativeLang: 'ja', targetLang: 'en', createdAt: '' },
  }));
}
