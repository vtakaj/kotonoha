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

// Without an explicit voice, iOS may read English with the device's Japanese voice.
let englishVoice: string | undefined;
// Every stop or new speech bumps this; a speech waiting for the voice list gives up if it changed.
let generation = 0;

const language = (v: { language: string }) => v.language.replace('_', '-').toLowerCase();

// iOS novelty voices (Bubbles, Zarvox...) and the old Eloquence voices sound strange when reading a phrase.
const leftOut = (v: Speech.Voice) =>
  v.identifier.includes('com.apple.speech.synthesis.voice.') || v.identifier.includes('com.apple.eloquence.');

function pickEnglishVoice(all: Speech.Voice[]): string | undefined {
  const voices = all.filter((v) => !leftOut(v));
  const best = (list: Speech.Voice[]) => (list.find((v) => v.quality === 'Enhanced') ?? list[0])?.identifier;
  return (
    best(voices.filter((v) => language(v) === 'en-us')) ??
    best(voices.filter((v) => language(v) === 'en' || language(v).startsWith('en-')))
  );
}

export function stopSpeaking(): void {
  generation += 1;
  quietly(() => Speech.stop());
}

export function speak(text: string, targetLang: string): void {
  stopSpeaking();
  if (targetLang !== 'en') {
    quietly(() => Speech.speak(text, { language: targetLang }));
    return;
  }
  if (englishVoice) {
    const voice = englishVoice;
    quietly(() => Speech.speak(text, { language: 'en-US', voice }));
    return;
  }
  const mine = generation;
  void (async () => {
    let voice: string | undefined;
    try {
      voice = pickEnglishVoice(await Speech.getAvailableVoicesAsync());
    } catch {
      voice = undefined;
    }
    if (mine !== generation) return;
    // Only a found voice is kept; an empty list or a failure is asked for again next time.
    if (voice) englishVoice = voice;
    quietly(() => Speech.speak(text, voice ? { language: 'en-US', voice } : { language: 'en-US' }));
  })();
}

// For tests: forget the kept voice.
export function resetVoiceCache(): void {
  englishVoice = undefined;
}
