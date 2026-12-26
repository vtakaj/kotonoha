# Evidence: spec 158 follow-ups of spec 157 — tests only

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (`risk.human_review` is false in result.json, no reasons)
- koba version: v0.11.0-21-ge9d8deb
- Date and time: 2026-12-26T16:36:15Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/158-follow-ups-157.patch` succeeds; patch-id of `git diff origin/main...HEAD -- src` compared with the patch file | met | Both give `2d7327304cc6cd839d38b9b9788dd20010d8c15e`, the id the spec names |
| AC-2 | The two changed tests pass | `ac2.txt`, `ac2-full.txt`, and a re-run of the same jest command | met | `Tests: 361 skipped, 2 passed, 363 total`, no failures; the re-run gave the same line |
| AC-3 | Only files in Scope change | `git diff --name-only origin/main...HEAD` (origin/main is c30579b, the merge base) | met | Only `src/App.test.tsx` and `src/phraseSets/chunkSwaps.test.ts`; `git status` shows only the untracked `.koba/evidence/158/` |
| AC-4 | The changed tests catch what the old ones let pass | `ac4.txt` (6 runs) | met | Step 2: new test 1 failed (the 疑問形 card test), old test 1 passed. Step 3, breaks 1 and 2: new test 1 failed each time (the five-patterns test), old test 1 passed. Cleanup: `.bak/` gone, patch-id unchanged, `git status` clean apart from `.koba` |
| AC-5 | Checks pass and the number of tests does not change | `verify.log` against `baseline.txt` and `result.json` | met | `verify.log`: lint, type check, unit tests pass with `Tests: 937 passed, 937 total`; `baseline.txt` (c30579b, exit 0): `937 passed, 937 total`; `result.json`: `ok: true`, `exit_code: 0` |

Concrete values: the five `[id, {native, target}]` pairs in the new `toEqual` match table B of `specs/157-question-forms.md` (lines 73–77) exactly and in order. "Are you looking forward to the weekend?" matches the `question` swap at `src/phraseSets/chunkSwaps.ts:149` and the spec's table.

## Files touched

- Changed: `src/App.test.tsx`, `src/phraseSets/chunkSwaps.test.ts`
- Changes not in the spec: no (the diff is exactly the patch: 10 lines added, 1 removed)
- Changes to tests or verification settings: tests yes, as the spec asks (the one `toBeDefined` per pattern is replaced by a stricter `toEqual`; the 疑問形 card test also checks the English answer). Verification settings: no (`.koba/verify.sh`, `.koba/config.json` and lint settings unchanged)

## Screenshots

None (E2E is off the gate; the spec asks for no screenshot).

## Verifier's findings

- Weak tests: none that block the merge.
  - The new check in `src/App.test.tsx` is `getByText(...)` followed by `toBeTruthy()`. `getByText` throws when the text is missing, so the check does fail; the AC-4 run with the English changed confirms it.
  - The expected strings in `chunkSwaps.test.ts` are written out in the test, not read from `chunkExamples.ts`. They were checked against table B, the source the spec names.
- Points that could not be checked: "Do not run `npm install`" — nothing in the evidence records whether it was run. The diff does not touch `package.json` or `package-lock.json`, so there is no visible effect.
- Conditional instructions in the spec: "If the patch does not apply, stop and write a record instead of changing it." The patch applied (reverse-apply check succeeds, patch-ids match), so the no-record branch was taken; there is no `.koba/log/`.
- Conflicts with the project's testing rules: none. Both are unit tests, no E2E flow or screenshot is asked for, `render` is awaited, and the spec names the two existing tests it changes (#174).

## Things for a human to check

- `human_check` in spec 158 is empty, which fits: the app's behaviour does not change, only two tests do.
- Both changed test names still end in "(spec 157)", while the new comments in them say spec 158. This is one of the spec's "Decisions for a human".

## Follow-ups

None
