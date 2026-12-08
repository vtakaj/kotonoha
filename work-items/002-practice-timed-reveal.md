# Work item 002: Practice a phrase with a timed reveal

## Request

Pressing 「練習する」 shows the native-language sentence of one registered phrase. The sentence in the language being learned appears a few seconds later. The idea is to say it aloud before it appears. The user can go on to the next phrase until all have been shown.

## Background

The core of the app: seeing the native language and recalling the phrase before the answer is shown. This is the first item that depends on time.

## What is already decided

- Phrases are read through the gateway in `src/storage/`. This item does not change the data shape or the gateway
- Saving the result of a practice (could say it / could not) is a later item
- Time-dependent behaviour is checked by advancing a fake clock, not by waiting
