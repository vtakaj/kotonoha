# Evidence: spec 141 test hardening for specs 139 and 140

- Verification: passed (koba-verify exit code 0)
- Verifier's verdict: pass
- Human approval: not required (risk in result.json: `human_review: false`, no reasons)
- koba version: v0.11.0
- Date and time: 2026-12-25T03:49:05Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/141-test-hardening-3.patch` on HEAD, and the patch-ids compared | met | The reverse-apply check succeeds. `git diff origin/main...HEAD -- src \| git patch-id --stable` and the patch file both give `74ca470774c8eced05a4c24adcbfef943a4e16ca`, the id in the spec |
| AC-2 | The changed tests pass | `ac2.txt`, and a full suite re-run on a clean copy of HEAD | met | `ac2.txt`: `Tests: 499 passed, 499 total`, 5 suites passed. The verifier's full re-run passed too (842/842) |
| AC-3 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` | met | Prints only the six files in Scope. The spec and work-item files were already on main through PR #583. Nothing under `.koba/` is tracked on the branch |
| AC-4 | The changed tests catch a broken app | `ac4.txt`, plus the verifier's own run of the steps with the spec's exact `sed` lines in a scratch copy of HEAD | met | New tests, broken app: `4 failed, 469 skipped, 473 total`, the four tests the spec names. Old tests from merge-base `a552aef`, same broken app: `469 skipped, 3 passed, 472 total`. Each `sed` hit its intended line (PhraseSets.tsx:217 and :233, App.tsx:44, :1328 and :1335-1336, Practice.tsx:392) |
| AC-5 | The checks pass, one test added and none removed | `verify.log`, a re-run of `.koba/verify.sh` on HEAD, and the full `npx jest` on `origin/main` | met | HEAD: exit 0, `Tests: 842 passed, 842 total`. origin/main: `841 passed, 841 total` |
| AC-6 | `placeIn` is written once | `grep -rnE "(const\|function) placeIn" src` | met | One line: `src/lookHelpers.testutil.ts:164` |

## Files touched

- Changed: `src/App.test.tsx`, `src/Challenge.test.tsx`, `src/ContinueIt.test.tsx`, `src/Practice.test.tsx`, `src/SceneSay.test.tsx`, `src/lookHelpers.testutil.ts`
- Changes not in the spec: no (commit `28d782e` matches the patch by patch-id)
- Changes to tests or verification settings: tests only, as the spec asks (one added, three given new checks, five moved to the shared `placeIn`). No change to `.koba/verify.sh`, `.koba/config.json`, `package.json`, `tsconfig.json` or `.oxlintrc.json`

## Screenshots

None (E2E is off the gate; the spec asks for no screenshot).

## Verifier's findings

- Weak test: in `src/App.test.tsx`, the spec 139 フレーズ集 test checks the new-set sheet with `expect(choices.length).toBeGreaterThan(0)`, looser than an exact count of tag choices; a tag that failed to render would go unnoticed. 新しいタグ is checked by its exact words. The pre-existing `expect(tagRows.length).toBeGreaterThan(0)` in the same test has the same looseness (not added by this spec).
- Conditional instruction "If the patch does not apply, stop and write a record": the patch applied (patch-ids match, reverse-apply check succeeds), so no record was written.
- In AC-4, the implementer applied the breaks with the Edit tool rather than the spec's `sed` lines, and `ac4.txt` records `git status --short -- . ':!.koba'` as printing the six patched files (it was run before the commit). The verifier re-ran the spec's own `sed` steps in a scratch copy and got the same 4 failed / 3 passed; the working tree is now clean apart from `.koba/evidence/141/`.
- No conflict with the project's testing rules: unit tests only, no time assertions, every changed existing test is named in the spec.

## Things for a human to check

- None. `human_check` is empty, and only test files change.

## Follow-ups

- `src/App.test.tsx`, the spec 139 フレーズ集 test: `expect(choices.length).toBeGreaterThan(0)` for the new-set sheet's `tag-choice-*` chips should assert the exact number of tags in the seeded data. As written, a missing tag choice would go unnoticed.
