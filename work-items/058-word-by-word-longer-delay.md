# Work item 058: Word by word again, longer delays

## Request

On 2026-12-19 the owner wrote #248: the opening chunk shown together (spec 052) read worse than the old word-by-word flow, so go back to it; and make the delay before the answer 3, 5, 7 or 9 seconds, 7 by default. On 2026-12-20 they asked to go ahead with it as spec 058.

## What we know

- Before spec 052 (`git show 40b3062^:src/Practice.tsx`), step i + 1 came at D + 240 × i ms and word k was fresh at step k, so the answer was whole at D + 240 × N ms.
- Spec 052 added `src/firstWords.ts`, `FIRST_WORDS_PAUSE_MS` in `src/Practice.tsx`, and `firstPatterns` in `src/App.tsx`. Nothing else uses them.
- `DELAY_CHOICES` and `DEFAULT_DELAY_MS` are in `src/storage/settingsRepository.ts`; a stored value outside the choices already reads as the default.
- `src/Practice.tsx` has its own `DEFAULT_ANSWER_DELAY_MS = 2000`.
- `docs/requirements*.md` line 140 says the answer starts after 2 seconds.

## Decisions

1. Bring back the old flow exactly, and remove the first-words code rather than leave it unused.
2. A stored 1000 or 2000 reads as the new default, 7000, without a write; 3000 and 5000 stay.
3. Update the one line of the requirements that gives the delay. Decision 009 is left as it is.
