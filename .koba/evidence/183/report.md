# Evidence: spec 183 この7日間の成長, a circle a day

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (risk in result.json: human_review false, no reasons)
- koba version: v0.11.0-30-gd0edfb5
- Date and time: 2026-12-28T09:55:00Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | Ran `git apply --check -R work-items/183-week-circles.patch` and compared the patch ids | met | The reverse apply exits 0. `git diff origin/main...HEAD -- src \| git patch-id --stable` and `git patch-id --stable < work-items/183-week-circles.patch` both print `ad103036dd5385c4cdbdfc3518d0b406fbc6cc13`, the id in the spec. The last line of `ac4.txt` (step 9) has the same id. |
| AC-2 | The new tests pass | `ac2.txt`, a re-run, and a read of the 6 tests | met | `ac2.txt` holds `Tests: 385 skipped, 6 passed, 391 total` and no `●` failure lines. Each test compares exact expected values: weekday arrays, practised arrays, fill and ring colour arrays, the full VoiceOver sentences, and the style sizes 20 / 2 / PILL / 11. None is skipped or conditional. |
| AC-3 | Only the files in Scope change, and the existing tests change only as listed | `ac3.txt`, and the same commands run again | met | Only `src/weekCircles.ts`, `src/weekCircles.test.ts`, `src/App.tsx`, `src/App.test.tsx` and files under `.koba/evidence/183/` change. The spec and the work-item files came in through main and are not in the branch diff, which the criterion allows. Test lines: 3 removed and 8 added, matching the spec's list name for name. Removed lines: 39 in `src/App.test.tsx` and 24 in `src/App.tsx`. Each of the 8 changed tests only swaps the title, adds the weekdays, or (in the 今週○日 test) checks a circle instead of a bar. |
| AC-4 | The tests catch each of the 7 breaks | `ac4.txt`, written in this run on HEAD 6a95fe4 | met | `st` printed `1 1` in every step. Failed/passed (of 391): 11/380, 4/387, 2/389, 2/389, 1/390, 2/389, 8/383. The failing test names match the spec's list in every step. The step 9 patch id matches AC-1. `.bak/` is gone, and `git status` shows no changes outside `.koba`. |
| AC-5 | The checks pass, and the tests are 4 more | `verify.log` against `baseline.txt` | met | `verify.log`: lint, the type check and the unit tests pass, with `Tests: 1032 passed, 1032 total`. `baseline.txt` (exit 0, at main fc15da1): `Tests: 1028 passed`, so +4. Between fc15da1 and the current `origin/main` (f4ca694) only docs and the spec changed, no tests, so the baseline still holds. |

## Files touched

- Added: `src/weekCircles.ts`, `src/weekCircles.test.ts`. Changed: `src/App.tsx`, `src/App.test.tsx`
- Changes not in the spec: no. Every code change is the patch (the patch id matches).
- Changes to tests or verification settings: no. `.koba/verify.sh`, `.koba/config.json`, `package.json`, and the lint and jest settings are unchanged. The existing tests change only as the spec lists.

## Screenshots

None: E2E is off the gate, and the spec asks for no screenshot.

## Verifier's findings

- Weak test: in `src/weekCircles.test.ts`, "a day with a try is practised, whatever its result or time; …" varies the time (with and without `durationMs`) but never the result: the attempts have no `result` field, so the "whatever its result" half is not exercised. This is minor, because `eachOfLastSevenDays` counts tries without looking at the result.
- Conditional instructions in the spec: "Before this spec" says to stop and write a record if `git apply --check` fails. The `src` diff has the patch's exact id, so the patch went on unchanged and the stop branch was not taken. There is no record. The outputs of the pre-checks (`test -e`, `grep -c`) are not kept, but the clean apply and the matching patch id show their outcome.
- Conflicts with the project's testing rules: none. No E2E is asked for, each `render` is awaited, and no test presses a button that has already left the screen.
- Test times: the new tests take 0 to 72 ms and the changed tests 11 to 89 ms, far under the 2 s threshold.
- `git fetch origin` could not reach the remote from the sandbox, so the local `origin/main` (f4ca694, Merge pull request #765) was used.
- This is the second run of this spec. The first run was rejected only because AC-3 gave 23 removed lines for `src/App.tsx`. The spec was corrected to 24 in #765, which this branch merged from main. The code (ef8e1cf) is unchanged since the first run.

## Things for a human to check

- The look of この7日間の成長 on an iPhone (375 x 812): the seven circles under their weekdays between the title and the figures, a day not practised an open ring, today ringed in the accent (home may scroll). Unit tests check the styles and the labels, not the rendered look.
- The words 「この7日間の成長」 and what VoiceOver reads: 「この7日間は木曜、土曜、今日の3日練習しました」 / 「この7日間の練習はこれからです」.
- The decisions listed in the spec's "Decisions for a human" (the change to R-31, the choice of the last 7 days rather than Monday to Sunday, 今週○日 shown twice, the line of spec 182 staying in the panel).

## Follow-ups

- `src/weekCircles.test.ts`, "a day with a try is practised, whatever its result or time": add tries with different results (for example a hint and a miss) so the "whatever its result" part is actually tested.
- `.koba/evidence/183/report.md`, `verdict.json` and `merge.json` are committed from an earlier run of spec 183 and are stale: replace them or remove them.
