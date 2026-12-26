import type { HintName } from './storage';

// Spec 153 (#631): what a first use is told, one line at a time, over the thing it is about. There is no screen of its
// own and no tour: practice goes on whether it is read or not.
export const PRACTICE_LINES = ['日本語を見て、英語を声に出そう', '間違えても大丈夫'] as const;
export const SAID_BUBBLE = '噛んでも小さな声でも、言えたら「言えた」でOK';
export type TileHint = Extract<HintName, `tile-${string}`>;
export const TILE_LINES: Record<TileHint, string> = {
  'tile-patterns': '場面で型をしぼって、その型を練習します',
  'tile-say': '場面の質問に、自分の言葉で答えます',
  'tile-continue': '文の出だしに続けて、自分の言葉で言います',
  'tile-challenge': '日本語を見て、3秒で出だしを言います',
};

// Spec 159 (#667, the part with no decision): the button on each note reads 閉じる, but is named for what it closes, so
// that VoiceOver tells the two lines and the bubble apart when both are on the screen.
export const CLOSE_LABELS = { lines: '案内を閉じる', bubble: '吹き出しを閉じる', tile: '説明を閉じる' } as const;
