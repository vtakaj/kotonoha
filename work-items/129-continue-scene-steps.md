# Work item 129: 続きを言う and 場面で言う as the last steps of the ladder, after the swaps of the pattern

## Request

Decision 011 (ladder), the third step of its order, the part 「続きを言うと場面で言うを段にする」: the ladder of today's pattern is 声に出す → 文で言う×2 → 替えて言う×3 → 続きを言う → 場面で言う (item 1). After the swaps of spec 128, show one opening of 続きを言う and one question of 場面で言う for the pattern, then today's share. The way a missed step comes back with a hint is left for a later spec. Nothing is taken away (item 7): the screens of 続きを言う and 場面で言う and their entrances stay.

## Decisions

1. Before this spec, a ladder (練習する, the notice, もう少し練習する) was the pattern card, the two sentences of the pattern, its swaps, then today's share (specs 124, 125 and 128); 続きを言う (spec 099) and 場面で言う (spec 101) were only their own screens, opened from home (found in `src/App.tsx`, `src/Practice.tsx`, `src/ContinueIt.tsx`, `src/SceneSay.tsx` and `src/practiceSelection.ts`).
2. **Specs 123 to 128 come first.** The patch is made on main 0daa3cb with the patches of specs 123, 124, 125, 127, 126 and 128 applied (assistant's choice: it adds after the swaps of spec 128, reuses its label, and changes its test helper).
3. The steps are drawn inside `Practice` as entries of its queue, from the data of the two screens (`CHUNK_SET` with `firstOf`, `SCENE_QUESTIONS`, `SCENE_LOOKS`); the screens are not opened and not changed (assistant's choice: switching screens would end the practice, and a shared part would change both screens).
4. The opening is the one 続きを言う gives for the chunk; the question is the first of `SCENE_QUESTIONS` that lists the chunk, with the chunk's own sentences as the examples. A step the data has none for is skipped (`havent-yet` has no question, `turned-out-to-be` no opening, a pattern of one's own neither) (assistant's choice).
5. The steps are shown only in a ladder; the ▶ of 今日のひとこと目, pattern practice and a scene keep their sentences only (assistant's choice, as spec 128).
6. The steps are not counted: not among the ten sentences (`PRACTICE_SIZE`), not in 「今日 N / M」, and not saved, so neither the spaced repetition nor the study time (R-31) sees them (as spec 128 and the two screens; the mock does not record them).
7. The notice shows them too, after its swaps (assistant's choice, as spec 128).
8. A step has no timer and no 答えを見る; 言えた and 言えなかった can be pressed at once, as on the two screens and in the mock. 言えなかった shows the examples with 次へ and 言い直した, which both go on; the step does not come back (assistant's choice: the mock's way of bringing it back is a later spec).
9. The step has the small label 「続きを言う」 or 「場面で言う」 (the pill of spec 128) and no 型 chip; 場面で言う shows the scene's English label without the disc of spec 101 (assistant's choice: a smaller step; the owner may want the disc).
10. The change is kept as `work-items/129-continue-scene-steps.patch` (assistant's choice).
