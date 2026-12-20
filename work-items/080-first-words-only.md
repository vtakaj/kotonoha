# Work item 080: First-words mode

## Request

#302 (owner): a practice mode whose unit of judgement is whether the first chunk came out. Japanese and the timer → only the first chunk shown and judged → the whole sentence. Separate the practice of the whole sentence from the practice of getting the first words out fast.

## What we know

- Decision 009 makes the first words the main practice and defines them as the opening chunk of the sentence.
- Spec 052 showed the first words first, with `firstWordCount`; spec 058 went back to one word at a time at the owner's wish and removed it. This mode is a separate choice, so normal practice keeps the word-by-word flow.
- The delay setting is read at start and stored in the `settings` table.

## Decisions

1. A setting 「判定するところ」: 文ぜんぶ (default) / ひと言目だけ.
2. The first words: spec 052's `firstWordCount`, restored.
3. After the mark, the whole answer for 1500 ms, then the next phrase.
