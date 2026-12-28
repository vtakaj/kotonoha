# Evidence: spec 183 この7日間の成長, a circle a day

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: reject
- Human approval: not required (risk in result.json: human_review false, no reasons)
- koba version: v0.11.0-30-gd0edfb5
- Date and time: 2026-12-28T09:42:00Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/183-week-circles.patch` and both patch ids | met | The reverse apply succeeds. `git diff origin/main...HEAD -- src \| git patch-id --stable` and `git patch-id --stable < work-items/183-week-circles.patch` both print `ad103036dd5385c4cdbdfc3518d0b406fbc6cc13`, the id in the spec. |
| AC-2 | The 6 new tests pass | `ac2.txt`, and the 6 tests themselves | met | `ac2.txt`: `Tests: 385 skipped, 6 passed, 391 total`, no `●` lines. All 6 tests compare exact expected values (weekday lists, practised arrays, exact VoiceOver sentences, exact fill and ring colours, style values). |
| AC-3 | Only the Scope files change; existing tests change only as listed | `git diff --name-only`, test-line counts, removed-line counts | not met (one literal count) | Only `src/App.test.tsx`, `src/App.tsx`, `src/weekCircles.test.ts`, `src/weekCircles.ts` change. Test lines: 3 removed, 8 added, as the spec says. `src/App.test.tsx` removes 39 lines, as the spec says. `src/App.tsx` removes 24 lines by the criterion's own rule ("start with `-` and not `---`"), not 23. The 24th is the blank line removed after `const WEEK_BAR_NONE = 2;`. The patch file also removes 24; `grep -c '^-[^-]'` gives 23. |
| AC-4 | The tests catch each of the 7 breaks | `ac4.txt` against the expected lists in "Breaking the app" | met | `st` printed `1 1` before every run. Failed/passed: step 2 11/380, step 3 4/387, step 4 2/389, step 5 2/389, step 6 1/390, step 7 2/389, step 8 8/383, each matching the spec, with the same failing test names. Step 9 patch id equals the AC-1 id; `.bak/` is gone; `git status` shows only the evidence folder. |
| AC-5 | The checks pass and there are 4 more tests | `verify.log`, `baseline.txt`, `result.json` | met | `baseline.txt` (fc15da1, exit 0): `Tests: 1028 passed`. `verify.log`: `Tests: 1032 passed`, 67 suites. `result.json`: `ok: true`, `exit_code: 0`. |

## Files touched

- Added: `src/weekCircles.ts`, `src/weekCircles.test.ts`. Changed: `src/App.tsx`, `src/App.test.tsx`
- Changes not in the spec: no
- Changes to tests or verification settings: no (`.koba/verify.sh`, `.koba/config.json`, lint and jest settings untouched; the 2 removed and 8 changed tests are those the spec lists)

## Screenshots

None: E2E is off the gate and the spec asks for no screenshot.

## Verifier's findings

- Weak tests: none found. Each new test asserts exact values, none is skipped or conditional, and the AC-4 breaks show each fails on the defect it targets.
- Points that could not be checked from the evidence: the outputs of the pre-checks in "Before this spec" (`test -e`, `grep -c`) were not kept, but the identical patch id shows the apply check passed. `git fetch origin` could not reach the remote; the local `origin/main` was used.
- Conditional instructions in the spec: "Before this spec" (if `git apply --check` fails, stop and write a record): the stop branch was not taken; the patch went on unchanged.
- Test times: the longest new test takes 75 ms, the longest changed test 95 ms, all far under 2 s.
- The reject rests only on AC-3's figure of 23 for `src/App.tsx` against the actual 24. The code cannot be changed to meet it without breaking AC-1 (the change must be exactly the patch), so the run stopped for the spec to be corrected.

## Things for a human to check

- AC-3 of spec 183 says `src/App.tsx` removes 23 lines ("start with `-` and not `---`"), but by that rule the patch removes 24: one removed line is blank, and the spec's 23 matches `grep -c '^-[^-]'` instead. The code is exactly the approved patch (AC-1 met) and needs no change. Correct the spec (write 24, or name the `^-[^-]` count), then re-run; every other criterion is met.
- The look of この7日間の成長 on an iPhone (375 x 812): the seven circles under their weekdays between the title and the figures, a day not practised an open ring, today ringed in the accent (home may scroll).
- The words 「この7日間の成長」 and what VoiceOver reads: 「この7日間は木曜、土曜、今日の3日練習しました」 / 「この7日間の練習はこれからです」.

## Follow-ups

- The removed-line counts in a spec's AC-3 should name the exact command, for example `grep -c '^-[^-]'`. Spec 183 said "start with `-` and not `---`" and gave 23, but `src/App.tsx` removes 24 lines by that rule because one removed line is blank.
