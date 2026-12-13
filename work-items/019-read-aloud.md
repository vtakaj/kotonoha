# Work item 019: Hear the answer in the system voice

## Request

The answer can be heard, read by the operating system's voice (R-14, issue #56).

## Requirements served

- R-14 in `docs/requirements.md` (text-to-speech; the operating system's own feature is enough)
- Purpose 1 (thorough practice of output): the user says the sentence, then hears it and says it again

## Background

Practice shows the native sentence, then the answer a word at a time (spec 014), then the two marks. Nothing is heard. [Decision 002](../docs/decisions/002-cloud-and-costs.md) says speech is the operating system's and needs no cloud.

Issue #56 leaves two points for the spec: when it speaks (by itself when the answer is whole, or on a press), and the new dependency.

## What is already decided

By the owner:

1. The operating system's voice is enough (R-14). No service is called and nothing is paid
2. Text-to-speech is part of version 1.0 (issue #54)
3. The owner reads the pull request of the work, not the spec: the choices below are approved or turned down there

Proposed here:

4. It speaks on a press, not by itself: a button 「聞く」 under the answer, shown when the whole answer is shown. A voice that starts by itself would speak over the user, who is saying the sentence at that moment
5. The button is there in every showing with an answer: a phrase alone, and compositions 1 to 4 of chunk practice. Not on the top screen, and not while the pattern is said
6. Speech stops when the showing changes or practice closes
7. The library is `expo-speech`, the speech module of the Expo SDK the app is built on
8. The voice, its speed and its pitch are the system's defaults. The language is English (United States) for a target language `en`

## Not in this work

- Speaking by itself, a setting for it, and settings for the voice or its speed
- Reading the native sentence
- Speech-to-text (withdrawn by the owner)
- Android (issue #59)
