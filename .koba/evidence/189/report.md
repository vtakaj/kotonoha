# Evidence: spec 189 spacing and radius tokens

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (`risk.human_review` is false in `result.json`, no reasons)
- koba version: v0.11.0-30-gd0edfb5
- Date and time: 2026-12-29T10:10:00Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | The verifier re-ran `git apply --check -R work-items/189-spacing-and-radius-tokens.patch` and `git diff origin/main...HEAD -- src \| git patch-id --stable` | met | `ac1.txt` and the verifier's run both give `d12fa40c684d3a4629d5e442bb17f6630af54dcd` for the branch diff and for the patch. That is the id the spec names. |
| AC-2 | The new tests pass | `ac2.txt`, plus the verifier's own run of the test file | met | `ac2.txt` is `Tests: 4 passed, 4 total` and has no `●` lines. The verifier's run also had 4 passed. |
| AC-3 | Only the files in Scope change, and no existing test changes | `git diff --stat origin/main...HEAD` (merge base c74800e), compared with `ac3.txt` | met | Only `src/App.tsx`, `src/design-system/tokens/{spacing,radius}.ts`, `spacingAndRadius.test.ts`, `src/theme.ts` and files under `.koba/evidence/189/` change. Removed tests 0, added tests 5. `theme.ts` has 3 removed and 4 added lines; `App.tsx` has 1 removed and 2 added. All of these match the spec. |
| AC-4 | The tests catch the six breaks | `ac4.txt`, read against the counts and test names the spec expects for steps 2 to 7 | met | `st` printed `1 1` for every step. Step 2: 1 failed. Step 3: 2 failed (the spec 189 radius test and spec 127). Step 4: 33 failed, 1007 passed, with the same tests the spec lists. Step 5: 2 failed (spec 189 and spec 127). Step 6: 1 failed. Step 7: 2 failed (the spacing scale test and the spec 144 chips test). The patch id at the end matches AC-1. `.bak/` is gone and `git status` shows only evidence files. |
| AC-5 | The checks pass, and the tests are 4 more | `verify.log`, `baseline.txt`, `result.json`; also that no test or source file changed between the baseline commit and the merge base | met | `verify.log`: lint, type check and unit tests all pass, with `Tests: 1040 passed`. `baseline.txt`: `Tests: 1036 passed`, at main 6fa5e00. Between 6fa5e00 and c74800e only docs, the spec, the work item and the patch changed, so 1036 is still the right count before the change. The difference is +4. |

## Files touched

- Added: `src/design-system/tokens/spacing.ts`, `src/design-system/tokens/radius.ts`, `src/design-system/tokens/spacingAndRadius.test.ts`
- Changed: `src/theme.ts`, `src/App.tsx`
- Changes not in the spec: no (the diff of `src` is exactly the patch)
- Changes to tests or verification settings: no (4 new tests added; `.koba/verify.sh`, `.koba/config.json`, the lint settings, `package.json` and the existing tests are unchanged against origin/main)

## Screenshots

None (E2E is off the gate; the spec asks for no screenshot).

## Verifier's findings

- Weak tests:
  - None that block the merge.
  - "RADIUS, PILL and the side of a screen draw from the tokens" checks `SCREEN_SIDE` by matching the source text of `App.tsx` with a regex, not by checking the value. For this criterion ("written as `spacing.xl`") that is the right kind of check.
  - "no file of src writes the number of a corner itself" only catches a number set directly on a name that contains `radius`, or `999` anywhere. A corner set through a constant with another name (for example `const R = 16; borderRadius: R`) would get past it. Spec 127's test partly covers this, and the spec does not ask for more.
  - Run time: the four new tests take 0 to 1 ms each (`--json` durations), far under 40% of jest's 5 s limit.
- Points that could not be checked from the evidence: the outputs of the "Before this spec" pre-checks are not saved in the evidence; the verifier re-checked them against origin/main.
- Conditional instructions in the spec: "Before this spec" says to stop and write a record if spec 188 is not merged or `git apply --check` fails. The branch where the patch applies was taken, and the conditions held on origin/main: `src/design-system/tokens/colors.ts` exists (spec 188 merged), there is no `radius.ts`, `RADIUS = 16` and `SCREEN_SIDE = 24` are each found once, and the patch-id match shows the patch applied cleanly. No record was needed, and none was written.
- Conflicts with the project's testing rules: none. These are unit tests that read source files, the same approach as spec 127's existing test; no E2E flow or screenshot is asked for.

## Things for a human to check

- `human_check` in the spec is empty, which is consistent with "nothing on a screen moves": all values stay 16, 999 and 24.
- The open decisions in the spec's "Decisions for a human" are still for the owner to settle: whether the spacing scale stays at six steps from 4 to 32; whether `radius.button` = 16 is final (no style uses it yet); the token names (`xs` … `xxl`; `card`, `pill`, `button`).
- `git fetch origin` could not run in the sandbox, so `origin/main` in this run is the local ref c74800e. If the remote main has moved since, AC-1 and AC-3 should be re-checked against it.

## Follow-ups

- `src/design-system/tokens/spacingAndRadius.test.ts`, "no file of src writes the number of a corner itself": it only checks names containing `radius` and the number `999`, so a corner value passed through a constant with another name would not be caught. Consider widening it when the components spec moves component styles onto the tokens.
