# Evidence: spec 155 follow-ups of specs 153 and 154 — tests only

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (risk.human_review is false in result.json, no reasons)
- koba version: v0.11.0-19-gb14cf64
- Date and time: 2026-12-26T15:02:42Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | The verifier ran both commands again. `git apply --check -R work-items/155-follow-ups-153-154.patch` succeeds. `git diff origin/main...HEAD -- src \| git patch-id --stable` and the patch's own patch-id are both `5514077ad36bea312302bc3d096b6e0f571ccc49`, the id the spec gives | met | The verifier's own runs; the step 5 line in `ac4.txt` shows the same id |
| AC-2 | The four changed tests pass | `ac2.txt` reads `Tests: 356 skipped, 4 passed, 360 total`, with no `failed` and no `●` lines. The `-t` pattern matches exactly the two new tests and the two changed ones. The verifier also ran `src/Hint.test.tsx` and `src/theme.test.ts` again: 9 passed | met | `.koba/evidence/155/ac2.txt`, `ac2-full.txt` |
| AC-3 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` lists only `src/App.test.tsx`, `src/Hint.test.tsx` and `src/theme.test.ts`. The spec, work-item and patch files are already on main through PR #651, so they are not in the diff. `git status` shows nothing but `.koba/evidence/155/` | met | git output |
| AC-4 | The changed tests catch what the old ones let pass, and the gold check names the sample that broke | Step 2: each of the five breaks gives `1 failed, 1 passed`; breaks 1 to 4 fail the "閉じる is a pill…" test and break 5 fails the "flat lines have no border" test. With all five breaks and main's `src/App.test.tsx`, the spec 153 tests show `505 skipped, 6 passed, 511 total` and no failure. Step 3: the new test fails 1, the old test passes 1. Step 4: both runs fail 1; the new run prints `"Color: palette.gold",` and no `Expected: true`; the old run prints `Expected: true` and no sample line. Step 5: the patch-id matches, and `git status` printed nothing before `status-end` | met | `.koba/evidence/155/ac4.txt` |
| AC-5 | The checks pass, and the number of tests grows by the two new tests | `verify.log` shows lint, the type check and the unit tests passing with `Tests: 923 passed, 923 total`. The evidence has no baseline run on the merge base `6265992`, but `git diff --stat 9d176f5 6265992 -- src` is empty, so the 921 the spec measured on 9d176f5 still applies: 923 − 921 = 2 | met | `.koba/evidence/155/verify.log`, `result.json` (ok: true), git diff |

## Files touched

- `src/App.test.tsx` (changed), `src/Hint.test.tsx` (added), `src/theme.test.ts` (changed)
- Changes not in the spec: no (the diff is exactly the patch; the patch-ids match)
- Changes to tests or verification settings: yes, as the spec asks: two tests added in `src/Hint.test.tsx`; the tile test in `src/App.test.tsx` now finds 閉じる by role and name instead of by testID, and the gold check in `src/theme.test.ts` uses `toEqual` on pairs of sample and count instead of a boolean. Both are stricter. `.koba/verify.sh`, `.koba/config.json` and the lint settings are unchanged

## Screenshots

None (the spec asks for none; E2E is off the gate).

## Verifier's findings

- Weak tests: none that block. Each new test in `src/Hint.test.tsx` compares concrete expected values from `theme` (`PILL`, `palette.card`, `palette.flat`, `palette.sticker1`, `fonts.body`, `fontSize: 14`), and `expectTappable` checks the 2-point border. AC-4 shows that each test fails when the look it guards is broken.
- Points that could not be checked from the evidence: the evidence has no test count on the merge base for AC-5; it was confirmed through `src` being unchanged between 9d176f5 and the merge base.
- Conditional instructions in the spec: "If the patch does not apply, stop and write a record instead of changing it." The patch applied (AC-1's reverse-apply check and the matching patch-id), so no record was needed and none exists. "Do not run `npm install`": the evidence shows no sign that it ran.
- Conflicts with the project's testing rules: none. `render` is awaited, no E2E flow or screenshot is asked for, and the `fireEvent` pitfall does not apply (each render presses 閉じる once).

## Things for a human to check

- None. The spec's `human_check` is empty, and the spec changes only tests, nothing a user sees.

## Follow-ups

- AC-5 in `specs/155-follow-ups-153-154.md` asks for a comparison with the test count on the merge base, but the evidence folder has no run on the merge base. Here the count could be confirmed only because `src` did not change between 9d176f5 and the merge base. A future spec of this kind could save the baseline `Tests:` line in the evidence.
