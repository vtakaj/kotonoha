# Work item 137: 替えて言う keeps the 型

## Request

#557: the 型 chip 「The hard part is ~」 was shown with the answer 「The main problem is finding the time.」 (替えて言う・主語); the swap changed the fixed part of the pattern. Rewrite the data of 替えて言う so that every swap keeps the fixed part and changes another slot, check all of `CHUNK_SWAPS` (including the swaps listed in `BREAKS_FIXED_PART`), and fix every mismatch of the same kind.

## Decisions

1. Before this spec, `CHUNK_SWAPS` gave each of the 32 patterns three swaps `subject`, `tense`, `part`; 60 of the 64 subject and tense swaps did not follow their pattern, and the test of spec 126 allowed them by name (`BREAKS_FIXED_PART` in `src/phraseSets/chunkSwaps.test.ts`). The fixed part is the pattern without its `~`, as `patternWords` (spec 034) reads it, so the check is mechanical (found in `src/phraseSets/chunkSwaps.ts`, `src/patternWords.ts`, `src/swapCards.ts` and the tests).
2. Spec 134 is in main; the patch is made on main 2fcad21 with the change of spec 134 applied, the `src/` of main 3734ca1. Spec 135 (`e2e/`, `docs/`) and spec 136 (home in `src/App.tsx`) change other files; this spec does not touch `src/App.tsx`.
3. Keep the 型 and change the data, not the chip (the issue's recommendation).
4. Every swap follows its pattern, with no exception; the list `BREAKS_FIXED_PART` goes (owner's direction in the request).
5. Since the subject or the tense is in the fixed part of 29 patterns, a card names what it changes inside the 〜 part: 主語, 時制, 目的語, 動詞, 時, 場所, 数, 相手, 〜の部分 (assistant's choice; R-27 names subject, object and tense "and so on"). Each pattern keeps three cards, of three different kinds, so the card ids stay as they are.
6. The 60 swaps that broke the fixed part are replaced; the spec 126 〜 part swap of each pattern keeps its words and stays third; 13 of them only swap the noun the fixed part takes and are relabelled 目的語; the four swaps that already kept the fixed part stay (assistant's choice).
7. Tests check what can be checked mechanically: every swap follows its pattern, three different kinds with labels, the case of #557, subject and tense only where they are inside the 〜 part, a number swap says a new number. Whether the other labels fit is the human check (assistant's choice).
8. Decision 011 item 4 (subject, tense, the 〜 part) and `docs/requirements*.md` are not changed; listed for the owner.
9. 5 tests are added, 3 removed (with `BREAKS_FIXED_PART`), 3 changed, none renamed; the loose name of the spec 128 test "swapCards 2 shows the subject and the tense only…" is left as it is (assistant's choice).
10. The owner said the spec may be written as approved.
11. The change is kept as `work-items/137-swaps-keep-pattern.patch` (assistant's choice).

Refs #557.
