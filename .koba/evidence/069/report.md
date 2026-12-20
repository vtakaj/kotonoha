# Evidence: spec 069 older test follow-ups

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: required (`src/storage/database.test.ts` matches the rule `src/storage/**`; only test code changed, the app's storage code is untouched)
- koba version: v0.11.0
- Date and time: 2026-12-20T04:30:10.486Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | No migrate-then-drop fixture | `grep "DROP TABLE set_off"` finds nothing in `src/storage/database.test.ts`. `SCHEMA_V5_ONLY` is `SCHEMA_V4_ONLY` plus the four lines that match `src/storage/database.ts` lines 51–54 exactly: `CREATE TABLE set_tags`, the two `INSERT INTO set_tags` lines and `PRAGMA user_version = 5`. `oldDatabase` now picks V3, V4 or V5 and has no call to `migrate` (the remaining `migrate` calls are in other tests). | met | diff a0c33f3..HEAD; grep |
| AC-2 | The pattern attempt is kept | When `chunksIn`, `oldDatabase` adds `a2` (`ng`, `2026-01-04T00:00:00.000Z`) on the first `chunks-1` phrase by `rowid`. `expectNewPatternsAdded` checks the whole attempt list with `toEqual` against `[a1, a2]`, with `phraseId: before[1].id`. It is used by the version 5, 4 and 3 tests (lines 499, 504, 508). | met | diff; the verifier re-ran the tests and they pass |
| AC-3 | Rows are compared as a list | Both the `all` and the `v1Rows` lines in "an existing database keeps its phrases and gets the chunk set" now use `chunkIdIsNull` and `Array(64).fill(`. The two `.slice(2).every(` lines are gone. | met | diff |
| AC-4 | Every icon path is checked | The `d` lists for chevron and trash are compared exactly and in order with `toEqual`. There is `toHaveLength(1)` on the group without a `d`, and `toMatchObject` checks stroke, width (2.4 and 2) and `fill: 'none'`. No `toBeGreaterThan(0)` is left, and the check that no part has another fill stays. | met | diff |
| AC-5 | Transparent, exactly | The test now uses `expect(style.backgroundColor).toBe('transparent')`, and `[undefined, 'transparent']` is removed. | met | diff, `src/App.test.tsx`:2192 |
| AC-6 | The old name in any case | The test now uses `queryByText(/kotonoha/i)`. | met | diff, `src/App.test.tsx`:3652 |
| AC-7 | Only the named tests change | `git diff --name-only origin/main...HEAD` lists only the three test files. The spec and work item were already merged in #285, and the evidence folder is untracked. Every hunk is inside the tests or helpers named in changes 1–6. | met | `git diff --stat`; local `origin/main` = a0c33f3 (`git fetch` failed on the proxy, so the comparison uses the local ref) |
| AC-8 | The checks pass | `.koba/evidence/069/verify.log` shows lint, type check and unit tests: 32 suites and 456 tests pass. `.koba/evidence/069/result.json` records `ok: true`, `exit_code: 0`, head 4322d57 and no uncommitted changes. The verifier re-ran `npm run lint` and `npm run typecheck` (both clean) and the affected tests (23 passed). | met | verify.log, result.json, verifier's re-run |

## Files touched

- `src/App.test.tsx`, `src/Icon.test.tsx`, `src/storage/database.test.ts` (changed)
- Changes not in the spec: no
- Changes to tests or verification settings: tests only, as the spec asks; `.koba/`, `package.json` and the lint and Jest settings are unchanged

## Screenshots

None (E2E is off the gate; the spec asks for no screenshot).

## Verifier's findings

- Weak tests: none found. Every changed assertion compares an exact expected value, taken from the spec or from `database.ts`.
- Points that could not be checked from the evidence: none. `git fetch` failed on the proxy, so AC-7 was compared against the local `origin/main` (a0c33f3).
- Conditional instructions in the spec: none.

## Things for a human to check

- The spec's `human_check` is empty.
- `result.json` asks for a human review because `src/storage/database.test.ts` matches `src/storage/**`. Only test code changed.

## Follow-ups

- None
