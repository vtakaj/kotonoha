# Evidence: spec 189 spacing and radius tokens

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required
- koba version: v0.11.0-30-gd0edfb5
- Date and time: 2026-12-28T13:06:42Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | Whether `git apply --check -R` passes, and whether the patch-id of the branch diff matches the patch-id of the patch file | met | `ac1.txt` shows `ok` and the same id twice, `e0f8ae3c15ebb1e2d94d62f092c788c0a4716e27`, the id the spec gives. The verifier re-ran both commands at HEAD 8c847d4 with the same result. |
| AC-2 | The new tests pass | Whether the 4 new tests exist, what they assert, and the `ac2.txt` summary | met | `ac2.txt` reads `Tests: 4 passed, 4 total` with no `●` failure line. All 4 tests compare exact values (`toEqual` on the whole `spacing` and `radius` objects, `toBe` on `RADIUS` and `PILL`, an exact list of found corner numbers `[{file:'App.tsx', value:'3'}]`). Re-run: 4 passed. |
| AC-3 | Only the files in Scope change, and no existing test changes | The changed files, the counts of added and removed tests, and the line counts per file | met | `ac3.txt` lists only the 5 `src` files in Scope; tests 0 removed, 5 added; `src/theme.ts` 3 removed / 4 added, `src/App.tsx` 1 / 2. The spec, work-item and patch files are not in the diff because they were already merged to main in #774 (`origin/main` = merge base = 6fa5e00), so the list is a subset of what the criterion allows. |
| AC-4 | The tests catch the six breaks | The 6 breaking steps in `ac4.txt` | met | `st` printed `1 1` in every step; every run has 1040 tests; failures 1/1039, 2/1038, 33/1007, 2/1038, 1/1039, 2/1038, with the test names the spec names. The final patch-id equals AC-1's, `.bak/` is gone, and `git status` shows only the untracked evidence folder. |
| AC-5 | The checks pass, and the tests are 4 more | `verify.log` against `baseline.txt` | met | Baseline at main 6fa5e00: exit 0, `Tests: 1036 passed`. `verify.log`: `Tests: 1040 passed, 1040 total`, 69 suites against 68; `result.json` `ok: true`, exit 0. |

## Files touched

- Added: `src/design-system/tokens/spacing.ts`, `src/design-system/tokens/radius.ts`, `src/design-system/tokens/spacingAndRadius.test.ts`
- Changed: `src/theme.ts`, `src/App.tsx`
- Changes not in the spec: no
- Changes to tests or verification settings: no (4 new tests added; no existing test, `.koba/`, `package.json` or lint config changed)

## Screenshots

None (E2E is off the gate; the spec asks for no screenshot).

## Verifier's findings

- Weak tests:
  - "RADIUS, PILL and the side of a screen draw from the tokens (spec 189)" checks `SCREEN_SIDE` by matching the text of `App.tsx` against `^const SCREEN_SIDE = spacing\.xl;$`, not by checking the value. This is within the criterion (it asks that the constant draws from the token, and step 6 proves the check catches a break), so it is not counted against the criterion.
  - The corner scan reads only `.ts` and `.tsx` files. That matches the spec ("source files"), so it is not a gap against the criterion.
- Points that could not be checked from the evidence: the outputs of the "Before this spec" pre-checks are not kept in the evidence; the results above show they would have passed, so this is not a finding.
- Conditional instructions in the spec: "Before this spec" branches on spec 188 being merged and `git apply --check` succeeding. The success branch was taken: the patch applies (reverse check `ok`), the patch-id matches, `src/design-system/tokens/colors.ts` exists (spec 188 merged in #772). The success branch asks for no record, and none was written.
- Conflicts with the project's testing rules: none (unit tests only, no E2E; "Changed existing tests: None" and none changed, per #174; the AC-3 pathspec uses `':(glob)src/**/*.test.ts*'`, per #171; tests take 0–2 ms each).

## Things for a human to check

- `human_check` in the spec is empty. Nothing on screen should move: every value is unchanged (`RADIUS` 16, `PILL` 999, `SCREEN_SIDE` 24), and the concrete values agree everywhere (4/8/12/16/24/32, 16/999/999, 1036 → 1040 tests, the AC-4 counts).
- The spec's "Decisions for a human" are for the owner to settle: the six-step spacing scale (4 to 32; the screens also write 2, 6, 10, 14, 18 and 20), buttons being fully round (`radius.button` = the pill), and the token names (`xs` … `xxl`; `card`, `pill`, `button`).

## Follow-ups

- None
