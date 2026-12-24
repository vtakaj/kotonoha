# Work item 133: 言えなかった goes on at once

## Request

#549 (owner's decision, 2026-12-24): when 言えなかった is pressed, practice does not stay on the phrase with 次へ / 言い直した; it goes on to the next phrase at once. The 言い直した button and its screen go away. What is recorded, the intervals and the way a missed phrase comes back (at the end of the round, at most 3 showings, with the hint of spec 131) stay as they are. This reverses the say-again flow of #389 (R-32, spec 103).

## Decisions

1. Before this spec, after a saved 言えなかった the whole answer stayed with 聞く, 次へ and 言い直した until one was pressed (spec 103); a missed swap did the same (spec 128); a missed step of 続きを言う or 場面で言う showed its examples with 次へ and 言い直した (spec 129) (found in `src/Practice.tsx` and its tests).
2. **Specs 123 to 132 come first.** The patch is made on main fb68b66, where they are merged.
3. 言い直した is only in `src/Practice.tsx`; 3秒で言える？ and the single screens of 続きを言う and 場面で言う never had it (spec 103), so they do not change (found with a search of `src/`).
4. Every step that had 言い直した goes on at once, also 続きを言う and 場面で言う in the ladder, with no examples after a miss (assistant's choice, to match #549 on every step; listed for the owner).
5. In ひと言目 mode, 言えなかった shows the whole answer for 1.5 s with 聞く, then goes on, as 言えた does and as before #389 (assistant's choice: in this mode the whole answer is not shown before the mark; listed for the owner).
6. `docs/requirements*.md` is not changed; R-32 is reworded in a requirements pull request the owner merges, and the spec proposes the wording (owner's instruction).
7. Tests that checked the say-again screen are removed (10) or changed so that they no longer press 次へ / 言い直した; 7 tests are added; every removed or changed test is listed by name in the spec (#174).
8. `e2e/attempts.yaml` and `docs/store-listing.ja.md` also mention the say-again flow; they are outside the patch and listed for the owner (assistant's choice: the E2E flows are off the gate, and the store text goes with the R-32 wording).
9. The owner said the spec may be written as approved.
10. The change is kept as `work-items/133-missed-goes-on.patch` (assistant's choice).

Refs #549.
