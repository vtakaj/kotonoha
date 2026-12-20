# Evidence: spec 070 icon and colour test follow-ups

- Verification: passed (exit code 0)
- Verifier's verdict: pass
- Human approval: not required (`risk.human_review` is false, no reasons)
- koba version: v0.11.0
- Date and time: 2026-12-20T04:35:47Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | One group carries stroke and fill | "the pencil icon", "the plus icon", "the refresh, speaker and door icons": each asserts `toHaveLength(1)` on the parts without a `d`, `toMatchObject({ stroke: '#123456', strokeWidth: 2 / 2.4 / 2, fill: 'none' })` on it, at least one part with a `d`, and no own `stroke`/`fill` on each such part; no `.filter(…).length).toBeGreaterThan(0)` count on `stroke`, `fill` or `strokeWidth` remains; sizes and the pencil's second render unchanged | met | Diff of `src/Icon.test.tsx`; expected values from the spec; `verify.log` 456 tests passed; the verifier re-ran the five named tests, all pass |
| AC-2 | The pencil's colour is read in the button | "a card is corrected with the pencil" no longer calls `propsUnder('icon-pencil')`; walks from `pencil` (found `within(button)`), collects each defined `stroke`, asserts at least one and each `toEqual({ type: 0, payload: processColor(palette.text) })` | met | Diff at `src/App.test.tsx`:1312–1320; re-run passes |
| AC-3 | The count is absent before practice | "the count follows a practice" no longer calls `startPractice()`; steps written out match `startPractice` (unchanged); the `said-count` null check runs right after `findByText('Good morning')`, before `goHome()` and 練習する, with a comment | met | Diff at `src/App.test.tsx`:1405–1417; re-run passes |
| AC-4 | Only the named tests change | `git diff --name-only origin/main...HEAD` prints only `src/App.test.tsx` and `src/Icon.test.tsx` (spec and work item already merged in #286); every hunk falls inside one of the five named tests | met | `git diff` output and hunk headers |
| AC-5 | The checks pass | lint, type check, unit tests (32 suites, 456 tests) pass; E2E skipped (off the gate); `ok: true`, `exit_code: 0`, head `423fb3b` matches HEAD | met | `.koba/evidence/070/verify.log`, `.koba/evidence/070/result.json` |

## Files touched

- `src/App.test.tsx` (changed)
- `src/Icon.test.tsx` (changed)
- Changes not in the spec: no
- Changes to tests or verification settings: tests only, as the spec asks; each replaced assertion is stricter than before. `.koba/verify.sh`, `.koba/config.json` and the lint settings did not change

## Screenshots

None (E2E is off the gate; the spec asks for none).

## Verifier's findings

- Weak tests: none that block the merge. The "at least one path" check (`paths.length > 0`) and the "at least one stroke" check in AC-2 are `> 0` counts, but the spec asks for exactly that, and both sit next to exact checks on every element they count
- Points that could not be checked from the evidence: none
- Conditional instructions in the spec: none. The issue comments on #164 points 1 and 5 and #169 point 2 were made by the spec author before the run
- Conflicts with the project's testing rules: none. All unit tests, nothing presses a button twice, fake timers set up as in `startPractice`

## Things for a human to check

- None (`human_check` is empty; the app does not change)

## Follow-ups

- None
