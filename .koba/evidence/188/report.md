# Evidence: spec 188 the colour tokens of the design system

- Verification: passed (exit code 0)
- Verifier's verdict: pass
- Human approval: not required (risk in result.json: human_review false, no reasons)
- koba version: v0.11.0-30-gd0edfb5
- Date and time: 2026-12-28T12:30:33Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/188-colour-tokens.patch` succeeds; the patch-id of `git diff origin/main...HEAD -- src` and of the patch are both `3e9f2eb736167df07c7f50f4da5eafe61d991efa`, the id the spec names (re-run by the verifier) | met | `ac1.txt`; `origin/main` is `10a15f3`, which is `ec62662` plus the spec merge |
| AC-2 | The new tests pass | The 4 tests in `src/design-system/tokens/colors.test.ts` compare literal expected values: the full `toEqual` of the 8 tokens, the role-to-token map plus the list of kept roles, exact contrast ratios with `toBe`, and the src scan, which must find only `colors.ts` | met | `ac2.txt`: `Tests: 4 passed, 4 total`, no failures |
| AC-3 | Only the files in Scope change, and the existing tests change only as listed | `git diff --name-only origin/main...HEAD` lists only the 6 files in Scope (the spec and work item were already merged to main in #771). Removed test names 3, added 8; removed lines per file 15, 18, 4 and 1 | met | `ac3.txt`; the diff matches the renamed and changed tests the spec lists, one for one |
| AC-4 | The tests catch the five breaks | `st` = `1 1` in each step; runs gave 2/1034, 4/1032, 3/1033, 1/1035 and 65/971 against 1036 tests; failing test names for steps 2–5 exactly as listed; final patch-id equals AC-1's | met | `ac4.txt`. Step 6's total of 65 matches; the split by file (54 App, 6 Practice, …) cannot be read from `ac4.txt`, which records test names but not files |
| AC-5 | The checks pass, and the tests are 4 more | `verify.log`: lint, type check, unit tests, 68 suites, `Tests: 1036 passed`; `baseline.txt` (koba-run, at `10a15f3`, exit 0): `Tests: 1032 passed` | met | `result.json`: ok, exit_code 0, no uncommitted files |

## Files touched

- `src/design-system/tokens/colors.ts` (added)
- `src/design-system/tokens/colors.test.ts` (added)
- `src/theme.ts`
- `src/theme.test.ts`
- `src/appConfig.test.ts`
- `src/App.test.tsx`
- Changes not in the spec: no
- Changes to tests or verification settings: yes — existing assertions loosened exactly as the spec lists, with its reasons: the gold's floor on the card 3:1 → 2:1, the gold's luminance limit 0.4 → 0.5, and `appConfig` checks "within 8 in each channel" instead of `toBe(palette.accent)`. `.koba/verify.sh`, `.koba/config.json` and the lint settings are unchanged.

## Screenshots

None (E2E is off the gate; the spec asks for no screenshot).

## Verifier's findings

- Weak test: "no file of src writes the colour of a token itself" only matches the hex inside `'...'` or `"..."`. A token colour written in a template literal or without the `#` would not be caught. It does catch the case AC-4 names (step 5).
- Weak test: "each role of the palette a token covers takes that token" writes its expected map as `colors.*` references, so on its own it copies the implementation. It is backed by the literal values in `theme.test.ts` "the all-season palette…" and by the token `toEqual`, so the pair together is sound.
- Could not be checked from the evidence: the split by file of step 6 of AC-4 (the total of 65 matches). The pre-checks (`test -e`, the `grep -c` lines) were not saved as evidence; their outcome is shown by AC-1.
- Conditional instruction "If `git apply --check` fails, stop and write a record": the patch applied cleanly (the branch's patch-id equals the patch's, and the reverse check succeeds), so the failure branch was not taken and no record was needed.
- Conflicts with the project's testing rules: none. New tests take 0–10 ms; changed tests in `theme.test.ts` and `appConfig.test.ts` 9 ms or less.

## Things for a human to check

- On an iPhone (375 x 812), look at home, the scene screen, practice and the calendar in the new colours: the ground a little greyer (#F8F7F2); the panels and tracks that are only shown a pale green (#E5EFE8) in place of the warm grey-beige; ink, text and the 2-point border of what is tapped a dark green-black (#26342D); 練習する and the other primary buttons in the primary green (#245B43); the sparkles and the bar under 「できた！」 a softer gold (#D9AD62). No screenshot exists (E2E is off the gate).
- The spec's "Decisions for a human" are still open: soft text kept as #5C574E (Secondary Text is under AA for small text), the 2-point border kept in the Text colour, the panels that are only shown turning pale green, the gold at 2.08:1 on white, and the launch screen and icons kept at #1F5A44.

## Follow-ups

- `src/design-system/tokens/colors.test.ts`, "no file of src writes the colour of a token itself": the scan only matches quoted hex strings. Widen it to catch a hex in any position, such as template literals.
- Spec 188 AC-4, step 6: `ac4.txt` records only the names of the failing tests. Add file names (for example jest's `FAIL <file>` lines) to `run`, so that the split by file (54 App / 6 Practice / …) can be checked.
