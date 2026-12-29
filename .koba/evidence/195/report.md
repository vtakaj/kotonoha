# Evidence: spec 195 the Phrase Card of the design system, taken by the pattern card

- Verification: passed (koba-verify exit code 0)
- Verifier's verdict: pass
- Human approval: not required (risk in result.json: human_review false, no reasons)
- koba version: v0.11.0-30-gd0edfb5
- Date and time: 2026-12-29T16:34:21Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | Re-ran `git apply --check -R work-items/195-phrase-card.patch`, then compared the patch-id of `git diff origin/main...HEAD -- src` with the patch-id of the patch file | met | The reverse check succeeded. Both ids are `a7633c342ba1e62b70c36cff7927c277b2ed47ae`, the id the spec names. The same id is the last line of `ac4.txt`. origin/main is the local ref `c399e62` (no fetch was possible) and is also the merge base. |
| AC-2 | The new tests pass | `ac2.txt`, and a re-run of the 5 tests | met | `ac2.txt` holds `Tests: 5 passed, 5 total` and no `●` failure lines. The verifier's re-run also passed all 5 in the group "the Phrase Card of the design system (spec 195)", and each one compares expected token values. |
| AC-3 | Only the files in Scope change, and the existing tests change only as listed | Re-ran every command in the criterion | met | `--name-only` lists only `src/Practice.tsx`, `src/design-system/components/PhraseCard.tsx`, `PhraseCard.test.tsx` and `src/radiusAndLines.test.ts`. The spec and work item were already merged on main through #794. The test-name grep gives `-`=1 and `+`=7. Removed-line counts are Practice.tsx 5, radiusAndLines.test.ts 3, and 0 for both new files. |
| AC-4 | The tests catch the listed breaks | `ac4.txt` against the expected results under step 8 of "Breaking the app (AC-4)" | met | Every step's `st` printed `1 1`. Failed counts for steps 2 to 8 were 3, 2, 2, 2, 1, 3, 2, all out of 1066, and the named `FAIL` tests match the spec exactly. The patch-id after the breaks equals AC-1's. No `.bak/` is left, and `git status` shows only `.koba/evidence/195/`. |
| AC-5 | The checks pass, and the tests are 5 more | `verify.log` against `baseline.txt` | met | `baseline.txt` (the run on untouched main at `c399e62`, exit 0) has `Tests: 1061 passed, 1061 total`. `verify.log` has lint, type check and unit tests passing with `Tests: 1066 passed, 1066 total`, which is 5 more. `result.json` shows ok, exit_code 0, head `2d2e46a`. |

## Files touched

- Added: `src/design-system/components/PhraseCard.tsx`, `src/design-system/components/PhraseCard.test.tsx`
- Changed: `src/Practice.tsx`, `src/radiusAndLines.test.ts`
- Changes not in the spec: no (the code diff is exactly the patch, same patch-id)
- Changes to tests or verification settings: yes, the one listed in the spec: `src/radiusAndLines.test.ts` adds `radius.card` to the accepted corners (renamed as listed). No change to `.koba/`, `package.json`, or the lint, jest and tsconfig settings.

## Screenshots

None (the spec asks for no screenshot; E2E is off the gate).

## Verifier's findings

- Weak test: "the label in the caption size of Secondary Text, …" checks `phraseStyle` with `colors.primary` and size 32, not the pattern's real style (`palette.pattern`, Noto Sans JP). The pattern card's real look is still covered by the existing `src/Practice.test.tsx` tests, which fail under step 7. Minor.
- Weak test: "the pattern card of practice is the Phrase Card, …" matches the source text of `Practice.tsx` with a regex and does not render the card. The rendered pattern card is covered by the existing Practice tests ("the pattern card comes first" and the spec 139 caps test, which fail under steps 2, 7 and 8). Acceptable.
- Timing: all 5 new tests and the renamed test take 0 to 20 ms, well under 40% of jest's 5 s limit.
- Conditional instructions: "Before this spec" (stop and record if spec 194 is not merged or `git apply --check` fails). Spec 194 is merged (`ProgressBar.tsx` exists, PR #792 is in the history), `radius.card` is 16, and the patch applied cleanly (its reverse check succeeds and the patch-id matches). The success branch was taken; no record was required.
- Conflicts with the project's testing rules: none. No E2E flow or screenshot is asked for; `render` is awaited and no test relies on timing.
- `git fetch origin` could not run in the sandbox; comparisons use the local `origin/main` (`c399e62`).

## Things for a human to check

- The look of the pattern card on an iPhone (375 x 812), from 練習を始める on today's card (the first card of a ladder): under 「この型を1回、声に出そう」, the white card with corners of 16, the pattern in the teal at 32 in the middle and its gloss under it in Secondary Text, as before this spec (no visible change is meant). The app was not run on a device or simulator.
- VoiceOver on the pattern card: the pattern and then the gloss, each read on its own, as before.
- The open points under "Decisions for a human" in the spec: no label on the pattern card, the pattern keeping 32 / Noto Sans JP / teal through `phraseStyle`, the card being flat and centred with no shadow, and the card's phrase size of 30.

## Follow-ups

- None
