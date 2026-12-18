English | [日本語](005-read-aloud.ja.md)

# Decision 005: Reading aloud is left to the operating system; it speaks only on a press, and English gets a chosen voice

Status: the decisions were approved by the owner through the merges of the pull requests of specs 019, 036 and 046, and by the owner's decision of 2026-12-18. The assistant wrote this record from the specs and the code on 2026-12-16; the merge of the pull request that adds this file approves it as a record.

## Decision

1. **The operating system's speech.** The library is `expo-speech`, called only from `src/speech.ts`. No cloud speech service (decision 002)
2. **Only on a press.** The button 「聞く」 can be used once the whole answer is shown. Nothing is read by itself
3. **No setting.** There is no screen to choose a speed or a voice
4. **English gets a chosen voice (spec 036).** From the device's list of voices, an `en-US` voice is chosen, Enhanced when there is one, otherwise another English voice. A voice that was found is kept. When the list is empty or cannot be read, nothing is kept and the sentence is read with `language: 'en-US'` only. Other languages are given the language only. Novelty and Eloquence voices are never chosen (spec 046)
5. **The silent switch mutes it.** On an iPhone the silent switch mutes 「聞く」, and the app keeps it that way (owner, 2026-12-18)

## Reasons

- Hearing the answer before it is whole would give it away before it is said (spec 019)
- Reading by itself would speak over the user who is saying the sentence (spec 019)
- Without a voice, Android read English sentences with a Japanese accent (#140). On Android, `expo-speech` does not accept the language `en-US` and falls back to the device's default language. A voice is applied after the language, so with a voice the sentence is read in English

## Not confirmed

- On an Android device with no English voice at all, `language: 'en-US'` alone should still fall back to Japanese (judged from the code). A fix would be a spec of its own

## Not decided here

- A setting for the speed or the voice
- How to choose a voice for target languages other than English
