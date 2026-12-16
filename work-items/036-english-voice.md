# Work item 036: Listen uses an English voice

## Request

The owner heard 「聞く」 read the English phrase with a Japanese voice on their iPhone (TestFlight 0.9.0), and asked for a native English voice (issue #140).

## What we know

- `src/speech.ts` passes only `language: 'en-US'` to `expo-speech`.
- On iOS, `expo-speech` sets `utterance.voice = AVSpeechSynthesisVoice(language:)`. When that gives no voice, iOS reads with the device's default voice, Japanese on the owner's iPhone (guess, not confirmed on the device).
- `expo-speech` has `getAvailableVoicesAsync()`, which lists each voice's `identifier`, `language` and `quality`, and `speak` takes a `voice` identifier.

## Decisions

1. The app picks an installed English voice itself and passes its identifier, instead of relying on the language alone.
2. Preference: a voice whose language is exactly `en-US`, `Enhanced` quality first; else any voice whose language starts with `en`. If there is no English voice at all, keep today's call (language only).
3. No new setting or screen.
