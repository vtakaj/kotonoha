# Evidence: spec 154 follow-ups of specs 147-149 — the milestone mark in gold, and seven tests made stricter

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (`risk.human_review` is false in result.json)
- koba version: v0.11.0-17-gd542921
- Date and time: 2026-12-26T14:12:05Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | Both commands from "The patch (AC-1)" | met | The verifier re-ran both. `git apply --check -R work-items/154-follow-ups-147-149.patch` succeeds. `git diff origin/main...HEAD -- src \| git patch-id --stable` and `git patch-id --stable < work-items/...patch` both print `142ee55b6fbb77ed162982bbabc3673e04b34fc4`, the id the spec names. |
| AC-2 | The seven changed tests pass | The AC-2 jest run and `ac2.txt` | met | `ac2.txt` has `Tests: 505 skipped, 7 passed, 512 total`, with no failures; the verifier's re-run gave the same line and exit 0. The `-t` pattern matches exactly the seven tests in the spec's table. |
| AC-3 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` | met | It prints only `src/App.test.tsx`, `src/Practice.test.tsx`, `src/Practice.tsx` and `src/theme.test.ts`. The spec, work item and patch are already on main through #644, which is also the merge-base. |
| AC-4 | The changed tests catch what the old ones let pass, and the milestone mark is gold | `ac4.txt` against each expected result | met (from evidence; not re-run) | Step 2: new tests 5 failed (the five of `$T5`), old tests 5 passed. Break 6: 1 failed / 1 passed. Step 3: 1 failed (milestone) / 1 passed. Step 4: 1 passed / 1 failed (old literal 1.4). Step 5: patch id equals AC-1's, status empty, no `.bak/` left. The verifier did not re-run the breaks because they change the working tree; the diff supports every result. |
| AC-5 | The checks pass, and the number of tests stays | `verify.log`, re-run, count of tests | met | `verify.log`: lint, type check and unit tests pass, `Tests: 913 passed, 913 total`. No `it(`/`test(`/`describe(` line is added or removed, so the count equals the merge-base (837e3e3). |

## Files touched

- Changed: `src/Practice.tsx`, `src/App.test.tsx`, `src/theme.test.ts`, `src/Practice.test.tsx`
- Changes not in the spec: no (the four files match the patch byte for byte, same patch id)
- Changes to tests or verification settings: tests yes, as the spec asks (seven existing tests get new or stronger checks; none added, renamed or removed). `.koba/verify.sh`, `.koba/config.json` and the lint settings are unchanged. The gold-colour regex in `theme.test.ts` is wider than before (more spacing, quotes, any case) and still leaves out `backgroundColor`/`borderColor`: it finds more cases, not fewer.

## Screenshots

None (E2E is off the gate; the spec asks for no screenshot).

## Verifier's findings

- Weak tests: in `src/theme.test.ts`, the checks of the regex on sample strings fold into `expect([...].every(...)).toBe(true)` and `expect([...].some(...)).toBe(false)`. They compare expected values, but a failure does not say which sample broke. Minor; does not block.
- Points that could not be checked from the evidence: AC-4 rests on the recorded results in `ac4.txt`; the verifier did not re-run the breaks.
- Conditional instructions in the spec: "If the patch does not apply, stop and write a record": the patch applied (AC-1's reverse check and matching patch id), so the fallback was not taken and no record was written.
- Conflicts with the project's testing rules: none. No E2E or screenshot is asked for; the new Practice case presses two different buttons (言えた, then 次へ), so the `fireEvent` rule does not apply; no time-dependent behaviour is asserted.

## Things for a human to check

- The short milestone mark at the end of 練習する (under 「今日の分は終わり」) changes on screen from yellow (`sticker1`) to gold (`palette.gold`), with no human check in the spec. The spec chooses this on purpose ("Decisions for a human"). It also notes that the gold on the end screen's ground (`palette.ground`) is 2.95:1, under the 3:1 that spec 148 asks of the mark on a card. Merging accepts both.
- #638 point 2 (removing the block "AC-6 (main)" from the evidence of spec 149) is deliberately not taken. The owner closes it on #638 with the reason in the spec's "Not taken".

## Follow-ups

- In `src/theme.test.ts` ("the gold is never a colour of text"), split the sample-string checks into one `expect` per sample, or use `toEqual` on arrays of match counts, so a failure names the sample that broke.
