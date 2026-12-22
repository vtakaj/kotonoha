import { useShareIntent } from 'expo-share-intent';

// The native side of adding a phrase from the share menu of another app (R-34, #390); what is done with the text is
// in App. A URL alone comes as webUrl with no text on iOS, so it is taken when there is no text.

// The text of the latest share, or null when nothing is waiting; clear() lets the next share come.
export function useSharedText(): { text: string | null; clear: () => void } {
  // Kept across the background: the app holds the text itself once it is read, so it is cleared at once anyway.
  const { shareIntent, resetShareIntent } = useShareIntent({ resetOnBackground: false });
  const text = shareIntent.text || shareIntent.webUrl || null;
  return { text, clear: () => resetShareIntent() };
}

// The English of a share: the spaces and line breaks in a row become one space, and the ends are cut.
// A title and its URL on two lines become one line, which the 意味を足す screen can then shorten.
export function sharedEnglish(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}

// The same sentence is the same text after sharedEnglish. Case is kept: the registered phrases and the paste
// (spec 012) compare text as it is, and "US" and "us" are not the same English.
export function alreadyThere(english: string, targets: string[]): boolean {
  return targets.some((t) => sharedEnglish(t) === english);
}
