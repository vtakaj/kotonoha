# Work item 123: the first words of the answer first, a button to show the answer at once, the answer left-aligned

## Request

The first step of the redesign under review ("spec A" of its review, the parts that need no decision of the owner): decision 009, item 5 (the first words of the answer first, the rest a little later), the tap on the answer card as a button for a screen reader (「答えをすぐ出す」), and the answer left-aligned. Gathering 聞く, the marks and 言い直した at the bottom, and the marks in two rows at the largest text size, are left for later specs.

## Decisions

1. Before this spec the answer flowed in one word every 240 ms with no pause; the first words (`firstWordCount`) were used only by first-words mode (spec 080). Item 5 of decision 009 was not built (found in `src/Practice.tsx`).
2. The first words still flow in one word at a time (spec 014); after them the rest waits `FIRST_WORDS_PAUSE_MS` (500 ms, provisional, from the review). The pause is a step of its own in which the first words are all shown and none is fresh, so the last first word does not stay pale during the pause (assistant's choice).
3. No pause when the first words are the whole answer (a phrase of three words or fewer) or in first-words mode, where nothing follows the first words before the mark (assistant's choice).
4. The button 「答えをすぐ出す」 is a `Pressable` that covers the card, under its other children, only while the answer is not whole, as in the prototypes of the redesign. The card itself stays `accessible={false}`, so もう一度, the native sentence and the answer stay elements of their own (assistant's choice).
5. The answer is left-aligned; the native sentence and the note of the shortened delay stay centred (assistant's choice: the request names the answer only).
6. The change is kept as `work-items/123-first-word-reveal.patch` (assistant's choice).
