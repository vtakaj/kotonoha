# Evidence: spec 152 license joining shown on real data

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (risk.human_review is false in result.json)
- koba version: v0.11.0
- Date and time: 2026-12-26T05:30:14Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | Both commands of "The patch (AC-1)", run again | met | `git apply --check -R work-items/152-license-joining-on-real-data.patch` succeeds; the patch-id of `git diff origin/main...HEAD -- src` and of the patch file are both `a44ef2d64a9853b9ccd100f4bac4c760458658a5`, the id in the spec |
| AC-2 | The tests of the file pass | `ac2.txt`, plus a run of `npx jest src/licenseText.test.ts` | met | Both say `Tests: 5 passed, 5 total`; `origin/main:src/licenseText.test.ts` has 4 tests |
| AC-3 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` | met | Prints only `src/licenseText.test.ts`; the evidence folder is allowed |
| AC-4 | The added test catches a `reflow` that joins nothing | `ac4.txt`, and the state of the tree after the run | met | New test file with broken `reflow`: 3 failed, 2 passed, the spec 152 test among the failed. Old test file: 2 failed, 2 passed, test 3 not among the failed. After restore, the patch-id is the AC-1 id again and `git status` (excluding `.koba`) prints nothing; `.bak/` is gone |
| AC-5 | The added test runs and passes in the whole run | `ac5.txt`, `ac5-full.txt` | met | `Tests: 892 skipped, 1 passed, 893 total` and `exit 0`; neither file contains `failed` |
| AC-6 | The checks pass, one test added and none removed | `verify.log`, `result.json` | met | Lint, type check and unit tests ran; `Tests: 893 passed, 893 total`; `ok: true`, `exit_code: 0`. 893 is one more than the 892 the spec gives for `origin/main`; the diff adds exactly one `test(` and removes none. The verifier did not run the suite on `origin/main` itself |

## Files touched

- Changed: `src/licenseText.test.ts`
- Changes not in the spec: no (the change is exactly the patch: 7 added lines, one new test)
- Changes to tests or verification settings: one test added to `src/licenseText.test.ts`, as the spec says; `.koba/verify.sh`, `.koba/config.json`, `package.json` and the lint settings are unchanged; no existing test is changed or removed

## Screenshots

None (E2E is off the gate; nothing a user sees changes).

## Verifier's findings

- Weak tests: none. The new test checks `shortened.length` with `toBeGreaterThan(0)`, which matches "at least one text has fewer lines"; AC-4 shows it fails when `reflow` returns its input unchanged.
- Points that could not be checked from the evidence: the 892 tests on `origin/main` were not re-run by the verifier; the count comes from the spec and the diff (one `test(` added, none removed).
- Conditional instructions in the spec:
  - "If the patch does not apply, stop and write a record": the patch applied (AC-1 patch-id matches, `apply --check -R` succeeds), so no record was needed; there is no `.koba/log/`.
  - "Do not run `npm ci` or `npm install`": no sign that either was run; `package.json` and the lock file are unchanged.
- Conflicts with the project's testing rules: none.

## Things for a human to check

- None (`human_check` is empty, and nothing a user sees changes)

## Follow-ups

- None
