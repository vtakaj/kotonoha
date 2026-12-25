# Evidence: spec 136 home fits on one screen — no stairs, この7日間 whole, discs in one line

- Verification: passed (koba-verify exit code 0)
- Verifier's verdict: pass
- Human approval: not required (risk in result.json: no reasons)
- koba version: v0.11.0
- Date and time: 2026-12-25T00:20:14Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | Reverse-applied the patch to the branch and compared patch ids | met | `git apply --check -R work-items/136-home-fits.patch` succeeds. `git diff origin/main...HEAD -- src \| git patch-id --stable` and `git patch-id --stable < work-items/136-home-fits.patch` both print `40f1fc89d7adde681a23285a8d4a88418180143a`, the id in the spec. |
| AC-2 | The new tests pass | Re-ran `npx jest src/App.test.tsx -t "spec 136"` and read the three new tests | met | `Tests: 312 skipped, 3 passed, 315 total`, the same line as `ac2.txt`. Each test compares exact values: `today-stairs` gone; the head row has one child; `home-bottom` has `minHeight` 0 and no children when the card is shown; card `padding: 16, gap: 10`; tile `minHeight: 76`; `justifyContent` `'flex-start'`; the disc is the tile's first child. With no chunk on, the row is still 56 high. |
| AC-3 | The changed tests pass | Re-ran the three changed tests and read their diff | met | `3 passed`, the same line as `ac3.txt`. The diff changes only the values the spec lists (84 to 76, 20/12 to 16/10) and removes the line that read the width of the stairs. |
| AC-4 | The new tests fail without the change | Read `ac4.txt`, checked that `.bak/` is gone and `src` is clean | met | `ac4.txt` shows the 3 "(spec 136)" tests failing (`Tests: 3 failed, 312 skipped`); visible failure `justifyContent` `"center"` against `"flex-start"`. The restored patch id `40f1fc89…` is recorded. `.bak/` does not exist; `git status --short src` is empty. The swap was not re-run: the evidence and the base code are consistent (the base has the stairs, `minHeight` 84 and `center`). |
| AC-5 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` | met | Prints only `src/App.test.tsx` and `src/App.tsx`. The spec, work item and patch were already on main (commit e3f8805). |
| AC-6 | The checks pass, and only the listed test is removed | Re-ran `.koba/verify.sh` on HEAD, and `npx jest` on an export of `origin/main` | met | verify exits 0: lint, type check, `Tests: 826 passed, 826 total`, same as `verify.log`. On main (fdcce3c, which now includes spec 137) `824 passed`, so HEAD has 2 more. The diff adds 3 tests, removes only the stairs test (spec 130), renames none. |

## Files touched

- Changed: `src/App.tsx`, `src/App.test.tsx`
- Changes not in the spec: no. The `src/App.tsx` diff is exactly the described change: the stairs, `STAIR_COLOURS` and the `react-native-svg` import are gone; `bottomEmpty` added; card 16/10; tile `minHeight: 76` with `flex-start`.
- Changes to tests or verification settings: tests changed and one removed, exactly as the spec lists; no verification settings touched (`.koba/verify.sh`, `.koba/config.json`, `package.json`, `tsconfig.json`, `.oxlintrc.json` untouched).

## Screenshots

None (E2E is off the gate; the screenshots of `human_check` are attached to the pull request by the operator).

## Verifier's findings

- Weak tests: none that block. The #561 and #562 tests check style values, not real layout; the spec admits this ("jest lays nothing out") and leaves whether home fits to the human check.
- Points that could not be checked from the evidence: whether home actually fits on the screen (device only).
- Conditional instructions in the spec:
  - "If the patch does not apply, stop and write a record": the patch applied, as AC-1's matching patch id shows; no record was needed.
  - "Spec 135 must be done (merged into main) first": it was; main contains merge afad7b8 (PR #565, spec 135).
- Conflicts with the project's testing rules: none. No criterion asks for E2E or a screenshot; the spec names every existing test it changes or removes (issue #174); the new tests do not press a button twice.

## Things for a human to check

- `human_check` (1) to (4), on an iPhone 6.1" (390 x 844) simulator with the chunk set on:
  - (1) No stairs on the card, and home from the header to この7日間 fits above the tab bar, also with the 「今日言えた」 row shown (the spec says this case was not looked at on the simulator).
  - (2) The four discs sit in one line, each name on one line under its disc.
  - (3) At a larger text size the discs are still in one line; the owner says whether the way この7日間 is cut at the bottom is acceptable.
  - (4) With no chunk on, 練習する stays above the tab bar.
- Screenshots of home at both text sizes, attached in a comment on the pull request.

## Follow-ups

- None
