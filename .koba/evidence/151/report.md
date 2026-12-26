# Evidence: spec 151 test follow-ups of specs 144, 145, 146 and 150

- Verification: passed (koba-verify exit code 0)
- Verifier's verdict: pass
- Human approval: required (`src/storage/phraseSetRepository.test.ts`, rule `src/storage/**`; the change there is one added assertion, `tags` equals `['日常']`)
- koba version: v0.11.0
- Date and time: 2026-12-26T03:57:53Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | The verifier ran both commands: `git apply --check -R work-items/151-test-hardening-4.patch` succeeded; the `src` diff against `origin/main` and the patch file give the same patch-id | met | Both ids are `18d0be48ce4fd59385e3cbf1634a8ee8e6f69ee3`, the value in the spec |
| AC-2 | The changed tests pass | `ac2.txt` reads `Tests: 394 passed, 394 total`; the verifier re-ran the same `npx jest` command: exit 0, 394 passed | met | `.koba/evidence/151/ac2.txt` and the verifier's re-run |
| AC-3 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` lists only `src/App.test.tsx`, `src/storage/phraseSetRepository.test.ts`, `src/useEncouragement.test.tsx`; the spec and work-item files were already in main through PR #622 | met | git output |
| AC-4 | The changed tests catch a broken app | With the new tests and the app broken: `5 failed, 389 skipped` (the four changed tests plus the added test). With the old tests: `389 skipped, 4 passed`, no failure. After the restore the patch-id is the AC-1 id again; `.bak` is gone and `git status --short` shows only `.koba/evidence/151/` | met | `.koba/evidence/151/ac4.txt`, git status |
| AC-5 | The added test runs and passes in the whole run | `ac5.txt` reads `Tests: 891 skipped, 1 passed, 892 total`; no `failed` and no `● ` line | met | `.koba/evidence/151/ac5.txt` |
| AC-6 | The checks pass, and one test is added and none removed | `verify.log` shows lint, type check and unit tests passing: `Tests: 892 passed, 892 total`; `result.json` has `ok: true`. The diff adds exactly one `test(` and removes none, so `origin/main` has 891 | met | `.koba/evidence/151/verify.log`, `.koba/evidence/151/result.json`, the diff |

## Files touched

- Changed: `src/App.test.tsx`, `src/storage/phraseSetRepository.test.ts`, `src/useEncouragement.test.tsx`
- Changes not in the spec: no (the three files are identical to the patch)
- Changes to tests or verification settings: tests yes, as the spec asks (every changed check adds an expectation and removes none; one test added). Verification settings no (`.koba/verify.sh`, `.koba/config.json`, lint settings and `package.json` unchanged)

## Screenshots

None (E2E is off the gate; the spec asks for no screenshot).

## Verifier's findings

- Weak tests: none found. The contrast loop and the stroke-count check use the `[id, bool]` pattern, so a failure names the scene or tile. Each new expected value is fixed (`['日常']`, `lineHeight: 34`, `ENCOURAGEMENTS[0]`), not read back from the implementation. The added test presses もう一度 only once, so the `fireEvent` double-press trap does not apply.
- Points that could not be checked from the evidence: none.
- Conditional instructions in the spec: "If the patch does not apply, stop and write a record": the patch applied (the reverse check succeeds and the patch-id matches), so no record was written; `.koba/log/` does not exist. AC-4 step 5 (restore, then check the patch-id and a clean `git status`) was done and recorded in `ac4.txt`, and still holds.
- Conflicts with the project's testing rules: none. No E2E flow or screenshot is asked for; the new test uses `await render`; issues #171 and #174 do not apply, and the spec names every existing test it changes.

## Things for a human to check

- None from the spec (`human_check` is empty; nothing the user sees changes).
- `result.json` flags `src/storage/phraseSetRepository.test.ts` for human review under `src/storage/**`. The change there is one added assertion, `tags` equals `['日常']`.

## Follow-ups

- None
