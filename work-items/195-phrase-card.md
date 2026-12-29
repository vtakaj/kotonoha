# Work item 195: the Phrase Card of the design system

## Request

#769: the owner's design system (Hitokotome Design System v1.0) defines a Phrase Card: a white card with a small label, a large English phrase and its Japanese translation, and puts it in `src/design-system/components/PhraseCard.tsx`, taking colour and spacing from the tokens; sizes, spacing, corners and shadow are left to the implementation. The owner decided on #769 (comment of 2026-12-28 13:11 UTC, on spec 189's open points): spacing snaps to the steps (4, 8, 12, 16, 24, 32) without new steps; the token names stay; the spacing inside a component moves to the tokens in that component's spec; a card has corners of 16 (`radius.card`); #769 stays open. Make the Phrase Card of the design system, drawn from the tokens only, and make the places of the app that are #769's Phrase Card use it, keeping texts, accessibility, test IDs and behaviour.

## Decisions

1. `issues` is []: #769 is a larger redesign and stays open (Refs #769), as the owner decided.
2. `PhraseCard` (props `label`, `phrase`, `translation`, `phraseStyle`, `testID`, `style`) imports the colour, type, spacing and radius tokens and nothing of `theme.ts`.
3. The card: `colors.surface`, corners `radius.card` (16), `spacing.xl` (24) inside, `spacing.sm` (8) between the texts, centred; flat, no border and no shadow (spec 093). No token is added.
4. The label at the caption size in Secondary Text; the phrase at `typography.size.phrase` (30) in the semibold of Inter in the text colour, centred; the translation at the body size in Secondary Text. No text is capped at `MAX_FONT_SCALE` (they wrap, spec 139); the card is not one accessibility element, so the texts are read one after the other.
5. The one place that is #769's Phrase Card is the pattern card of practice (`pattern-card`, spec 035): a white card with an English pattern and its Japanese gloss. It takes the Phrase Card with no label; the pattern keeps its look (32, the teal of the pattern words, Noto Sans JP) through `phraseStyle`, since phrase sizes and the pattern colour change only by the owner's decision (spec 190, decision 003). The card looks as before.
6. Not here: the answer card of practice, the talk card, the cards of 出だしチャレンジ, 続きを言う and 場面で言う, the example and the first words of today's card on home, the hint もとの文, the phrase lists (the contents of a set, the pair cards, the list of a day, 型をえらぶ, the end of practice), `docs/`.
7. Tests: 5 added (`src/design-system/components/PhraseCard.test.tsx`), 1 renamed and changed (`radiusAndLines.test.ts` accepts `radius.card`). The tests go from 1061 to 1066.
8. The patch covers `src` and is made on `proto/194` at `82d4745` (spec 194 on `origin/main` at `7471fdc`). It applies once spec 194 is merged; if it no longer applies, it is made again and not merged by hand.

Refs #769.
