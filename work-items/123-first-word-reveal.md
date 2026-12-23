# Work item 123: the first words of the answer first, 答えを見る at the bottom, no もう一度 on the card, the answer left-aligned

## Request

The first step of the redesign under review ("spec A" of its review, the parts that need no decision of the owner): decision 009, item 5 (the first words of the answer first, the rest a little later), a clear button 「答えを見る」 at the bottom instead of the tap on the card, no もう一度 on the card, and the answer left-aligned. The owner, on the mock `design/redesign2/ladder/`: the tap on the card is hard to understand, a clear 答えを見る button is better, and もう一度 is not needed. Gathering 聞く and 言い直した at the bottom, and the marks in two rows at the largest text size, are left for later specs.

## Decisions

1. Before this spec the answer flowed in one word every 240 ms with no pause; the first words (`firstWordCount`) were used only by first-words mode (spec 080). Item 5 of decision 009 was not built (found in `src/Practice.tsx`).
2. The first words still flow in one word at a time (spec 014); after them the rest waits `FIRST_WORDS_PAUSE_MS` (500 ms, provisional, from the review). The pause is a step of its own in which the first words are all shown and none is fresh, so the last first word does not stay pale during the pause (assistant's choice).
3. No pause when the first words are the whole answer (a phrase of three words or fewer) or in first-words mode, where nothing follows the first words before the mark (assistant's choice).
4. While the answer is not whole, the bottom shows only 答えを見る (primary); the marks come in its place once the answer is whole, so they are never shown disabled. The card is a plain View: no tap, no もう一度 (owner, on the mock). The save retry もう一度 stays.
5. The answer is left-aligned; the native sentence and the note of the shortened delay stay centred (assistant's choice: the request names the answer only).
6. The change is kept as `work-items/123-first-word-reveal.patch` (assistant's choice).
