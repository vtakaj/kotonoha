English | [日本語](009-first-word-practice.ja.md)

# Decision 009: The main practice trains getting the first words out

Status: the owner decided points 1 and 2 on 2026-12-18 in a comment on #201, and on 2026-12-19 took all six of the assistant's proposals (points 3 to 8). The assistant wrote this record from that comment and the requirements on 2026-12-18 and updated it on 2026-12-19; the merge of the pull request that changes this file approves it as a record.

## Decision

The owner's words (#201):

> 難しいのは、まずひと言目が出ないこと。その鍛錬がメインの練習。画面はほかのissueでやってるので、ここでは検討しない。練習法に明確な方針を定める。ひと言目重視。

On the assistant's six proposals (2026-12-19):

> 全部採る

1. **Practice centres on getting the first words out.** The hardest part of speaking is that the first words will not come. Training that is the main practice of this app (the "focus on first-word chunks" of #176, made the policy for how practice works)
2. **Screens are not part of this decision.** Where buttons go and in what order is decided with the home dashboard (decision 008, #200)
3. **"The first words" are the opening chunk of a sentence**, for example `I'm about to` in `I'm about to ~`: not one word, but the part that comes out of the mouth first as one piece
4. **Pattern practice is the main practice; phrase practice comes second.** Pattern practice shows the first words (the pattern) and then has two sentences said that start with them, which is the training itself
5. **The answer shows the first words first.** After the native sentence, the first words appear alone, and the rest a moment later (the "two parts" display of #43, split into the first words and the rest)
6. **「言えた」 means the first words came out in time.** If the first words came before the answer, the phrase may count as 「言えた」 even if the rest was not exact. No speech recognition (the owner dropped it), so the user still presses the button
7. **A test for choosing features.** Below aims 1 and 2 of the requirements: "does it get the first words out faster?"
8. **Chunk sets favour patterns that open a sentence.** The set has patterns that start with 「〜」, such as `~ turned out to be ~`. New patterns open a sentence first; the ones there stay

## Why

- There are many English apps. Narrowing to one concrete problem, "the first words will not come", reaches people better than adding features (#176)
- Once the start of a sentence is out, the rest follows the pattern. If the start does not come, the whole sentence does not
- Within the first aim of the requirements, "thorough practice of output", it picks the one thing to train

## Not decided here

- The order and wording of the buttons on the home screen (decision 008, spec 051)
- The default seconds before the answer (stays as the setting of spec 040)
- For phrases of one's own (not from a pattern), how much counts as the first words: settled in a spec
- Writing this into the requirements (`docs/requirements*.md`): in a pull request the owner merges, under the aims or as an R row
