export type Phrase = {
  id: string;
  native: string;
  target: string;
  nativeLang: 'ja';
  targetLang: 'en';
  createdAt: string;
};

export type AttemptResult = 'ok' | 'ng';

export type Attempt = {
  id: string;
  phraseId: string;
  result: AttemptResult;
  at: string;
  // Milliseconds from the card being shown to the mark (R-31). Absent on attempts saved before it was recorded.
  durationMs?: number;
};
