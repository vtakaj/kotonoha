# Work item 122: a screen reader cannot read the hidden answer in practice

## Request

#507, found in the UI/UX review of 2026-12-23: while the answer is hidden in practice, VoiceOver reads it, because the answer's label is the empty string and iOS treats an empty label as no label.

## Decisions

1. The answer is not an accessibility element (`accessible={false}`) while no word of it shows; once one word shows it is, with the label of the words shown, as before (assistant's choice).
2. `accessibilityElementsHidden` and `importantForAccessibility` are not used: React Native Testing Library leaves out elements hidden that way, and 35 existing tests that look at the hidden words would have to change (assistant's choice, from a prototype).
3. The change is kept as `work-items/122-hidden-answer-a11y.patch` (assistant's choice).
