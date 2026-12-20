# Evidence: spec 063 the 059/060 tests state their expected values and check the leaf is decorative

- Verification: passed (koba-verify exit code 0)
- Verifier's verdict: pass
- Human approval: not required (risk.human_review is false, no reasons)
- koba version: v0.11.0
- Date and time: 2026-12-20T03:19:45Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The formula copies are gone | `grep -n "dayNumberOf\|chunkOfDay" src/App.test.tsx` | met | Prints nothing (exit 1); the diff removes both helpers |
| AC-2 | The 059 tests assert the written-out values | Diff of the three 059 tests; grep for `86400000\|Date.UTC` | met | "home opens with today's first words" has `toBe('I feel like...')` and `expect(chunk.pattern).toBe('I feel like ~')`; "the card practises today's pattern" has `toBe('I feel like...')`; "the card moves to the next day at midnight" has `toBe("I'm still working on...")` and `toBe("I'm figuring out how to...")`; the day-formula grep prints nothing |
| AC-3 | The formatting slips are gone | The AC-3 grep pipeline | met | Prints nothing; the diff shows `const some = ((await` and `const first = 'I feel like...'` |
| AC-4 | The row's leaf is decorative | Diff of "the look of the row"; leaf source; global RNTL config | met | Adds `expect(within(lastSaidRow()).queryByTestId('leaf-mark')).toBeNull()`, followed by the existing `getAllByTestId('leaf-mark', { includeHiddenElements: true })` with `toHaveLength(1)`; no `configure({ defaultIncludeHiddenElements })` in `src`; `src/Leaf.tsx:102-103` sets `accessibilityElementsHidden` and `importantForAccessibility="no-hide-descendants"` |
| AC-5 | Only `src/App.test.tsx` changes, only in the named tests and helpers | `git diff --name-only origin/main...HEAD` and every hunk | met | Only `src/App.test.tsx`; hunks are the helper block (lines 4127ff) and the five named tests. The `firstOf` require went with the helpers; it had no other use |
| AC-6 | The checks pass | `verify.log`, `result.json`, re-run of the five tests, lint and type check | met | Lint, type check and unit tests pass: 31 suites, 450 tests; `ok: true`, `exit_code: 0` at head `b4c0ba6`; E2E skipped as the project's rules allow |

## Files touched

- Changed: `src/App.test.tsx`
- Changes not in the spec: no (the removal of the `firstOf` require sits inside the helper block and became unused when the helpers were removed)
- Changes to tests or verification settings: tests only, as the spec asks; no assertion removed or loosened. `.koba/`, `package.json` and lint settings unchanged

## Screenshots

None (unit tests only; no screen changes).

## Verifier's findings

- Weak tests: none that block. In "the card practises today's pattern", `const first = 'I feel like...'` repeats the literal on the line before it, where `todayFirst()` is asserted against it; acceptable
- Points that could not be checked from the evidence: none
- Conditional instructions in the spec: "Order" (spec 060 merged, `CHUNK_SET` has 32 chunks in the assumed order). Both held: `last-said` exists on the base branch and "the look of the row" passes; the literal `I feel like...` at `WEDNESDAY` with all chunks on passes, which only holds with the assumed order. No record was needed

## Things for a human to check

- None (`human_check` is empty, and no screen changes)

## Follow-ups

- None
