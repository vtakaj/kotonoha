# Work item 126: the data of 替えて言う (R-27), three swaps for each of the 32 patterns

## Request

Decision 011 (ladder), the third step of its order, data only: item 4 has 替えて言う (R-27) with three cards a pattern (subject, tense, the 〜 part) and leaves the data (32 patterns × 3) to its own spec. Write that data with tests; the screen comes later.

## Decisions

1. Before this spec, the chunk set (`src/phraseSets/chunkSet.ts`) had 32 patterns with two phrases each, and nothing held swaps; R-27 was not started (found in `src/phraseSets/chunkSet.ts` and `docs/requirements.md`). The count of 32 in decision 011 matches.
2. The swaps live in a new table `CHUNK_SWAPS` keyed by chunk id, not in `CHUNK_SET` (assistant's choice: the chunk set is stored as phrases and its shape test stays as it is).
3. Each swap names its base phrase by index (`base`), so the screen can show the sentence it changes (assistant's choice).
4. Every 〜 part swap follows its pattern. Subject and tense swaps change the fixed part where the pattern holds the subject or the tense (60 of 64); the test lists them by name rather than picking only swaps that keep the pattern (assistant's choice: otherwise most patterns would have no subject or tense swap).
5. Where a pattern has no natural past or future, the tense swap is a modal or aspect change (`Could you` → `Can you`, `turned out` → `may turn out`) (assistant's choice).
6. The change is kept as `work-items/126-swap-data.patch` (assistant's choice).
