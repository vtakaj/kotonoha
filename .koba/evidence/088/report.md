# Evidence: spec 088 two lines above 練習する say what it practises

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (risk.human_review is false in result.json)
- koba version: v0.11.0
- Date and time: 2026-12-20T21:50:25Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | Two soft centred lines with the count, the questions and the order, placed after the dashboard and before `home-bottom` (gap 4, one child) | `src/App.test.tsx`, "above 練習する, two soft centred lines say how many phrases are on, how many questions, and the order" | met | It checks the exact text sequence (`['オンのフレーズ集の ', '3', ' フレーズから ', '3', ' 問', ORDER_LINE]`). It checks both lines for body font, `textSoft`, size 13, line height 17, centred, with `numberOfLines` undefined. It checks both numbers for heavy font, `text`, size 13, with the value 3. It checks that the block comes after `#dashboard` and before `#home-bottom`, that the parent's gap is exactly 4, that the parent's children are `['practice-target','home-bottom']`, and that the row has one child. It also calls `expectEveryTextThemed()`. Re-run by the verifier, passed. |
| AC-2 | N is the phrases on and M is `PRACTICE_SIZE` at most; both sets off gives 2 and 2 | "the count is the phrases on, and the questions are PRACTICE_SIZE at most" | met | N is computed as `DEFAULT_SET.phrases.length + CHUNK_SET.chunks.length * 2 + 2` and is asserted to be greater than `PRACTICE_SIZE`. M is `PRACTICE_SIZE`. With both sets off, the test expects exactly '2' and '2'. Re-run by the verifier, passed. |
| AC-3 | The order line, and 練習する gives the groups in that order | "the order line follows the selection of 練習する" | met | It checks the exact order line. It then goes through six questions and compares the order with a fixed list: new, missed まだ (6/20), missed after turning (6/25), said on one day, due, not due. Passed. One weakness, listed under the verifier's findings. |
| AC-4 | The lines only appear with 練習する | "the lines are only with 練習する: not with no phrase on, on the calendar, in practice or in the 3-second challenge" | met | With no phrase on, it expects no 練習する, no `practice-target`, and 0 children in `home-bottom`. It expects no lines on the calendar, in practice or in the challenge, and expects them back each time home is shown again, including after practice. Passed. |
| AC-5 | No existing test changes | `git diff origin/main...HEAD -- src/App.test.tsx` | met | The diff only adds the new describe at the end of the file and removes no lines. |
| AC-6 | Nothing else changes | `git diff --name-only origin/main...HEAD` | met | It prints only `src/App.test.tsx` and `src/App.tsx`, which are both in Scope. The spec file and the work item were already on main. |
| AC-7 | The checks pass | `.koba/evidence/088/verify.log`, `result.json` | met | Lint, type check and unit tests all ran: 35 suites, 548 tests, all passed. `ok: true`, exit code 0, head `e63c471`. E2E skipped, as the project rules allow. The verifier re-ran lint, typecheck and the new describe (4 passed). |

## Files touched

- Changed: `src/App.tsx`, `src/App.test.tsx`
- Changes not in the spec: no (`App.tsx` gains only the import of `PRACTICE_SIZE`, the `PracticeTarget` component and its render, the gap changed from 12 to 4, and two styles)
- Changes to tests or verification settings: no (`.koba/verify.sh`, `.koba/config.json` and the lint settings are unchanged; no existing test is changed or removed)

## Screenshots

None. The spec asks for none; E2E is off the gate.

## Verifier's findings

- Weak tests:
  - AC-3: the test does not show that a turned phrase that is due comes before one that is not due. `e-due` was last practised on 6/21 and `f-notdue` on 6/30. If both fell into the same group, the earlier-time rule would still give the same order. Whether `e-due` really counts as due on WEDNESDAY (2026-07-01) is not asserted either. The other groups are told apart: `d-one` (6/30) comes before `e-due` (6/21) only because of its group.
  - AC-2: M is compared against the imported `PRACTICE_SIZE`. The spec words the criterion that way, so this is acceptable. However, the cap is only checked when N is above it. The case of N below 10 is covered with 2 and 3 phrases.
- Points that could not be checked from the evidence: how the lines look on a device (see below).
- Conditional instructions in the spec: none.
- Conflicts with the project's testing rules: none.

## Things for a human to check

- The spec's `human_check`: on a 375-point-wide iPhone, the owner checks that
  - each of the two lines fits on one line, without wrapping or being cut;
  - the two numbers stand out;
  - the lines sit close above 練習する and read well;
  - the lines are gone when no phrase is on.

  No unit test can check this, and there is no screenshot.

## Follow-ups

- AC-3 (`src/App.test.tsx`, "the order line follows the selection of 練習する"): give `f-notdue` an earlier last attempt than `e-due`, or assert `isDue` for each, so the test shows that a due turned phrase comes before a not-due one regardless of time.
- `src/App.tsx`: `PracticeTarget` was inserted between the comment "// The footer (spec 085): three tabs…" and `TabBar`. That comment now sits above the wrong function and should be moved back above `TabBar`.
