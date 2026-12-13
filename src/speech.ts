import * as Speech from 'expo-speech';

// The only file that uses expo-speech. A failure of the voice must never reach the screen.
const quietly = (run: () => unknown) => {
  try {
    // stop() returns a promise; a rejection is swallowed too.
    Promise.resolve(run()).catch(() => {});
  } catch {
    // nothing is shown
  }
};

export function stopSpeaking(): void {
  quietly(() => Speech.stop());
}

export function speak(text: string, targetLang: string): void {
  stopSpeaking();
  quietly(() => Speech.speak(text, { language: targetLang === 'en' ? 'en-US' : targetLang }));
}
