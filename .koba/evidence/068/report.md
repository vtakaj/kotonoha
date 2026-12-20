# Evidence: spec 068 phrase-set tests made strict, own phrases off case added

- Verification: passed (exit code 0)
- Verifier's verdict: pass
- Human approval: not required (`risk.human_review` is false in result.json)
- koba version: v0.11.0
- Date and time: 2026-12-20T04:18:54Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The unchecked chip is transparent | Inside `expectChoice`, the old `[undefined, 'transparent']` check is replaced by `toBe('transparent')`. | met | The diff of `src/App.test.tsx`. The "tags" and "making a set" tests that use this helper pass when re-run. |
| AC-2 | The edit button is 44 × 44 | "editing a set" now asserts `toMatchObject({ width: 44, height: 44 })` on `set-edit`. The `>= 44` checks are gone. | met | The diff, and a re-run with `-t`, which passed. |
| AC-3 | Every chevron is textSoft | "the sets in the app" now collects the chevron strokes that are defined, asserts there are at least 3, and checks that each one equals `textSoft`. `toContainEqual` is gone. | met | The diff, and a re-run, which passed. |
| AC-4 | One button in the top row | "the contents of 自分のフレーズ" walks up from `back-button` to the nearest ancestor that holds the header 自分のフレーズ. It asserts that ancestor exists and that `getAllByRole('button')` in it equals `[back]`. | met | The diff, and a re-run, which passed. |
| AC-5 | Own phrases stay out while app phrases are practised | The new test sits right after "自分のフレーズ off". `own-1` has `createdAt` `2000-01-01T00:00:00.000Z`. Only `mine` is turned off (checked in `set_off`). The test reveals and marks 10 cards, asserts that `native-sentence` is not おはよう on each one, and then asserts the end screen 今日、言えた is shown. | met | `Practice.tsx:260` renders `{phrase.native}` as a plain string, so `not.toBe('おはよう')` really checks something. `selectPractice` puts never-practised, oldest-first phrases at the front, so `own-1` would be in the session if the switch were ignored. The test fails if the session has more or fewer than 10 cards (the end screen must appear after the 10th). |
| AC-6 | The on card's leaf is turning | `leaf-body` fill is checked against `palette.leafTurning` inside the loop over `SETS` and for `set-mine`. | met | The diff, and a re-run, which passed. |
| AC-7 | Only the named tests change | `git diff --name-only origin/main...HEAD` prints only `src/App.test.tsx`. Every hunk is inside "the sets in the app", "the contents of 自分のフレーズ", the new test, `expectChoice`, or "editing a set". | met | git output, and the line numbers of the test declarations. |
| AC-8 | The checks pass | `verify.log` shows lint, the type check and the unit tests passing: 32 suites, 457 tests. `result.json` has `ok: true`, `exit_code: 0`, and head `668c68a`, the current HEAD. | met | The evidence files. A re-run of `src/App.test.tsx` gives 158 tests: the 157 the spec counted plus the new one. |

## Files touched

- Changed: `src/App.test.tsx`
- Changes not in the spec: no
- Changes to tests or verification settings: tests only, as the spec asks (`src/App.test.tsx`). `.koba/`, `package.json`, the lint config and `tsconfig.json` are unchanged

## Screenshots

None (E2E is off the gate; the spec asks for no screenshot).

## Verifier's findings

- Weak tests: AC-5 ("自分のフレーズ off, the app's phrases on"): `shown` is counted by the same loop that runs exactly 10 times, so `expect(shown).toBe(10)` can never fail. The real check of "exactly 10" is the end screen appearing after the 10th card. The test also writes the literal `10` where it could use `PRACTICE_SIZE`. It also deletes the `chunks-1` phrases, which the spec does not mention. This does not weaken the check.
- Points that could not be checked from the evidence: none
- Conditional instructions in the spec: none. The spec has no fallback branches
- Conflicts with the project's testing rules: none (no E2E flow or screenshot asked for; timing uses Jest fake timers; no press goes to an unmounted element)

## Things for a human to check

- None. `human_check` is empty, and nothing the user sees changes

## Follow-ups

- `src/App.test.tsx`, "自分のフレーズ off, the app's phrases on" (spec 068, AC-5): remove the `shown` counter, which can never fail, and use `PRACTICE_SIZE` instead of the literal `10` in the loop bound.
