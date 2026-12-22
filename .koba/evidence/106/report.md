# Evidence: spec 106 test follow-ups of specs 102, 103 and 104

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (risk.human_review is false in result.json)
- koba version: v0.11.0
- Date and time: 2026-12-22T00:43:23Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/106-test-followups.patch` on the branch; diff of HEAD against HEAD~1 compared with the patch | met | The reverse check succeeds. The commit diff and the patch file are byte-identical once `index` lines are ignored |
| AC-2 | Only tests change | `git diff --name-only origin/main...HEAD` | met | Prints only `src/Leaf.test.tsx`, `src/Practice.test.tsx` and `src/appConfig.test.ts`. The spec and work-item files were already merged in #444 (83d45a5, origin/main and the merge-base) |
| AC-3 | The new tests pass | Both new tests read; `verify.log`; the three changed test files re-run | met | `verify.log`: "Tests: 657 passed, 657 total", nothing skipped. Re-run passed 138 of 138; a run filtered to the two names passed (3 matched, 0 failed). Both tests compare against concrete expected values |
| AC-4 | `expectEveryTextThemed` catches a typeface on its own | `ac4-mutation.txt` | met | "the look of the choices" fails at `expect(s.fontFamily).toBeUndefined()` with Received "System", at `src/lookHelpers.testutil.ts:123`, inside `expectEveryTextThemed` (defined at line 112), called from `src/App.test.tsx:2282`. `src/Settings.tsx:100` is back to the original and the tree is clean |
| AC-5 | The font test catches a font file | `ac5-mutation.txt` | met | The "no font file" test fails at `appConfig.test.ts:35`; the received app.json contains `"extra": { "font": "assets/fonts/x.ttf" }`. HEAD's app.json has no `extra`, so it was created as the spec says. The tree is clean afterwards |
| AC-6 | The checks pass, with 2 more tests | `verify.log`, `result.json` (ok, exit 0, head 8da7c03); diff checked for removed, skipped or `.only` tests | met | lint, type check and unit tests pass with 657 tests. The diff against the merge-base (83d45a5 = HEAD~1) adds exactly 2 tests and removes or skips none, so 657 = 655 + 2. The base count was worked out from the diff, not re-run on the merge-base |

## Files touched

- `src/Leaf.test.tsx`, `src/Practice.test.tsx`, `src/appConfig.test.ts` (changed)
- Changes not in the spec: no
- Changes to tests or verification settings: tests only, as the spec asks (2 new tests, 1 comment). No change to `.koba/verify.sh`, `.koba/config.json`, `package.json`, lint settings or tsconfig; no assertion removed

## Screenshots

None (E2E is off the gate; the spec asks for no screenshot).

## Verifier's findings

- Weak tests: none that block the merge. The new Practice test checks "at once" by asserting straight after the press, without advancing timers. The font test uses an explicit list (`toEqual([])`) and a regex on the raw app.json text
- Points that could not be checked from the evidence: the base test count (655) was derived from the diff, not re-run on the merge-base
- Conditional instructions in the spec: AC-5 says to create `extra` if it is missing. It was missing at HEAD, and `ac5-mutation.txt` shows it was created

## Things for a human to check

- None. `human_check` is empty, and nothing a user sees changes

## Follow-ups

- None
