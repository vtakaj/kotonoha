# Work item 131: the way a missed step of the ladder comes back

## Request

Decision 011 (ladder), the third step of its order, the last part 「言えなかった段の戻り方」: a missed step of the ladder comes back at the end of the round with one hint added (the part of fade that decision 011 says ladder already has). The hint must not hand over the first words of the answer before they are said (decision 009, #201). Other practices, the records and the counts do not change. The owner's ladder mock (`design/redesign2/ladder/`, its README and screen 14) shows how a missed step comes back.

## Decisions

1. Before this spec, a missed sentence (the two of the pattern, today's share) and a missed card of 替えて言う came back at the end as they were, at most 3 showings (spec 006, spec 128); a missed step of 続きを言う or 場面で言う showed the examples with 次へ and 言い直した and did not come back (spec 129); after a miss the answer stayed with 次へ and 言い直した (R-32) (found in `src/Practice.tsx` and its tests).
2. **Specs 123 to 130 come first.** The patch is made on main 0daa3cb with the patches of specs 123, 124, 125, 127, 126, 128, 129 and 130 applied (assistant's choice: it adds to the swap cards of spec 128 and uses `RADIUS` of spec 127).
3. A missed card of 替えて言う comes back with the sentence of the pattern it is built on (「もとの文」), on its second and third showings (assistant's choice: the mock's swap card showed that sentence, and its Japanese, which the mock added on the way back, is on the card from the start since spec 128; the sentence does not give the first words of the answer beyond the 型 chip, checked over the data, with one exception for a pattern that starts with ~).
4. A missed sentence comes back as it was (the mock's answer 3: the only hint left would be its first words).
5. 続きを言う and 場面で言う do not come back, as before (assistant's choice: the smaller change; the mock's way of bringing 場面で言う back as 続きを言う hands over the opening, which is the first words; listed for the owner with a way that keeps decision 009).
6. Nothing new is recorded or counted; the swap is still not saved (as spec 128).
7. The box is flat with `RADIUS` and no line (spec 127), under the label of the card; its label 「もとの文」 is new (assistant's choice).
8. No existing test is changed; 4 tests are added (assistant's choice).
9. The change is kept as `work-items/131-missed-step-return.patch` (assistant's choice).
