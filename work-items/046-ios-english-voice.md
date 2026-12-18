# Work item 046: Listen on iPhone does not pick a novelty voice

## Request

The owner said on 2026-12-18 that 「聞く」 on their iPhone sounds very strange, while Android sounds very good. On Android the owner had updated to versionCode 4 the same day and heard 「聞く」 in English, which confirms spec 036 on Android. The owner also found that the iPhone is silent on silent mode, and decided to keep it that way.

## What we know

- Spec 036 picks an `en-US` voice: `Enhanced` first, otherwise the first one in the list.
- `AVSpeechSynthesisVoice.speechVoices()` on the owner's Mac lists 29 `en-US` voices: Samantha (2), eight Eloquence voices (`com.apple.eloquence.en-US.*`, such as Eddy and Grandma) and nineteen novelty voices (`com.apple.speech.synthesis.voice.*`, such as Bubbles, Whisper and Zarvox). All are `Default` quality.
- On the Mac, Samantha comes first. The order on the owner's iPhone is not confirmed; a novelty or Eloquence voice coming first would explain the strange sound.
- `expo-speech` on iOS reports `Enhanced` only for `.enhanced`; other qualities are `Default`.
- `expo-speech` on iOS sets no audio session category, so the silent switch mutes it (Apple: `AVAudioSession.Category.soloAmbient`). The owner confirmed this on the device.

## Decisions

1. Leave out the novelty and Eloquence voices by their identifier; keep the rest of spec 036's choice.
2. No audio session change: silent mode stays silent.
