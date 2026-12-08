# Work item 003: Record whether the phrase could be said

## Request

In practice, after the answer is shown, the user marks 「言えた」 or 「言えなかった」. The marks are saved on the device, and the list shows, for each phrase, how many times it was practised and how many times it could be said.

## Background

"Saving the record" from the original idea. Without it, the app cannot tell which phrases still need practice.

## What is already decided

- Data stays on the device (IndexedDB), through the gateway in `src/storage/`
- Existing phrases must survive the change to the database
- The flow of spec 002 stays as it is: 「次へ」 and 「終わる」 still move on, with or without a mark
