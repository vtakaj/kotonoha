# Work item 076: Hide the answers in the list

## Request

#301 (owner): in the phrase list, do not show the English answer at first; show it on a tap. Reading the list then means saying it in one's head first, so the list itself becomes practice.

## What we know

- The list is the contents of a set (`SetContents.tsx`). Each card shows the Japanese, the answer, the leaf, the pencil (own sets) and the said count.
- Many existing tests find the answer by its text, so it has to stay in the tree.

## Decisions

1. Hide with `opacity: 0` in place, with a hint over it, so the card keeps its height and no existing test changes.
2. A tap shows one card's answer; another tap hides it. Not saved.
3. The same for every set.
