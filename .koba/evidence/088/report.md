# Evidence: spec 088 two lines above 練習する say what it practises

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (risk.human_review is false in result.json)
- koba version: v0.11.0
- Date and time: 2026-12-20T21:55:18Z

This cycle re-runs spec 088 after origin/main (spec 087) was merged into the branch. No code changed in this cycle; the implementation and tests are those of commit `e63c471`, verified at head `5e07ce0`.

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | Two soft centred lines with the count, the questions and the order, after the dashboard and before `home-bottom` (gap 4, one child) | `src/App.test.tsx`, describe "what 練習する practises": "above 練習する, two soft centred lines say how many phrases are on, how many questions, and the order" | met | The test checks the exact text pieces in order; `fontFamily`, `color`, `fontSize`, `lineHeight` and `textAlign` on both lines, `numberOfLines` undefined, and the heavy `text` 13 style on both numbers; that the block comes after `#dashboard` and before `#home-bottom`, that the parent has gap 4 with children exactly `['practice-target','home-bottom']`, that the row has one child; and it calls `expectEveryTextThemed()`. The verifier re-ran the describe (4 passed); `verify.log` shows 555 tests passed. `src/App.tsx` matches: `PracticeTarget`, `bottomArea: { gap: 4 }`, `targetLine`, `targetNumber`. |
| AC-2 | N is the phrases on, M is `PRACTICE_SIZE` at most; both sets off gives 2 and 2 | "the count is the phrases on, and the questions are PRACTICE_SIZE at most" | met | N is computed as `DEFAULT_SET.phrases.length + CHUNK_SET.chunks.length * 2 + 2` and M checked to equal `PRACTICE_SIZE` (10). The test also asserts N > `PRACTICE_SIZE`, so min() is really tested. With both sets off the line reads 2 and 2. Re-run passed; `verify.log`. |
| AC-3 | The order line, and 練習する gives the groups in that order | "the order line follows the selection of 練習する" | met | The order line text is checked exactly. Six phrases are practised and the order shown is compared with the expected list. Re-run passed. One weakness, listed under Weak tests. |
| AC-4 | The lines only appear with 練習する | "the lines are only with 練習する: not with no phrase on, on the calendar, in practice or in the 3-second challenge" | met | With no phrase on there is no 練習する and no `practice-target`, and `home-bottom` has 0 children. The lines are absent on the calendar, back on home, absent in practice, back after やめる, absent in the 3-second challenge (`残り 5`), and back after やめる. Re-run passed. "Back after practice" is tested by quitting with やめる, not by finishing a round, which fits the wording of the criterion. |
| AC-5 | No existing test changes | `git diff -U0 origin/main...HEAD -- src/App.test.tsx` | met | 0 removed lines; the only addition is the new describe at the end of the file. `origin/main` is the local ref at 05a33ab, because `git fetch` failed (ssh broken pipe). |
| AC-6 | Nothing else changes | `git diff --name-only origin/main...HEAD` | met | Lists `src/App.tsx`, `src/App.test.tsx` and files under `.koba/evidence/088/` only. The spec and work item files are unchanged against `origin/main`. |
| AC-7 | The checks pass | `.koba/evidence/088/verify.log`, `result.json` | met | Lint, type check and unit tests ran; 35 suites with 555 tests passed. E2E skipped, as the project rules allow. `result.json`: ok, exit code 0, head `5e07ce0` (the current HEAD). The verifier re-ran `npm run lint` and `npm run typecheck`; both printed no errors. |

## Files touched

- Changed: `src/App.tsx`, `src/App.test.tsx` (`changed_files` in result.json)
- Changes not in the spec: no. The only uncommitted change at the cross-check was `.koba/evidence/088/result.json`, rewritten by the verify re-run
- Changes to tests or verification settings: no (`.koba/verify.sh`, `.koba/config.json`, the lint settings and the existing tests are untouched)

## Screenshots

None. The spec asks for none; E2E is off the gate.

## Verifier's findings

- Weak tests:
  - AC-3 ("the order line follows the selection of 練習する"): the expected order `a-new, b-…, c-…, d-…, e-…, f-…` is the same as the alphabetical order of the ids. A selection that sorted only by id would also pass. The test comment says the ids are not in the order they come in, but they are. Also, `e-due`'s last attempt (6/21) is older than `f-notdue`'s (6/29–6/30), so this test cannot tell "due before not due" apart from plain time order. The point weighs little here because `selectPractice` is out of scope and unchanged.
- Points that could not be checked from the evidence: how the lines look on a device (see below).
- Conditional instructions in the spec: none. The note that this spec applies after spec 085 is met: the base contains the 085 footer (`TabBar`, `home-bottom`).
- Conflicts with the project's testing rules: none. All checks are unit tests, with no E2E and no screenshot; the test presses buttons only while they are mounted.

## Things for a human to check

- The spec's `human_check`: on a 375-point-wide iPhone, the owner checks that
  - each of the two lines fits on one line, with no wrap and no cut;
  - the two numbers stand out;
  - the lines sit close above 練習する and read well;
  - the lines are gone when no phrase is on.

  No unit test can check this, and there is no screenshot.

## Follow-ups

- In `src/App.test.tsx`, the AC-3 test "the order line follows the selection of 練習する" uses ids whose alphabetical order equals the expected order, and the due phrase is also older than the not-due one. Rename the ids or reorder the timestamps so the test fails if selection sorts only by id or only by time.
- In `src/App.tsx`, the comment "// The footer (spec 085): three tabs…" now sits above `PracticeTarget` instead of `TabBar`. Move it back above `TabBar`.
