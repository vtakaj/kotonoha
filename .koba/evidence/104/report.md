# Evidence: spec 104 no leaf states, no leaf colours and no 復習する

- Verification: passed (koba-verify exit code 0)
- Verifier's verdict: pass
- Human approval: not required (`risk.human_review` is false in result.json, with no reasons)
- koba version: v0.11.0
- Date and time: 2026-12-22T00:16:49.709Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/104-no-leaf-states.patch` | met | Run on HEAD c303b8b; it succeeded |
| AC-2 | No state names are left in the app | `git grep` for もうちょい / 葉の色の決まり / 今日、言えた / 復習する in non-test `src` | met | Re-run; printed nothing |
| AC-3 | The sheet and the 復習する selection are gone | `git ls-files src/LeafRules.tsx` and the grep for selectAlmost / LEAF_LABEL / LEAF_ORDER / gainThisWeek | met | Both re-run; both printed nothing |
| AC-4 | The order of practice does not change | `git diff origin/main...HEAD -- src/practiceSelection.ts`; `npx jest src/practiceSelection.test.ts` | met | The diff removes `selectAlmost` with its comment, `Ranked.state` and the `LeafState` import; the group expression is the spec's, word for word. Suite re-run: 19 passed |
| AC-5 | Home, the end of practice and the leaf show no state | The 5 named tests, read and re-run | met | All 5 pass ("5 passed"). Each checks the removed elements are gone (by text, testID and role) and also that something is present (`dashboard`, `practise-button`, the heading `2フレーズ、口に出した！`, `end-practised`), so the absence checks do not pass on an empty screen |
| AC-6 | The test of the end screen catches 今日、言えた | `ac6-mutation-jest.txt`; `git diff --quiet` | met | The output shows "the end screen has no 今日、言えた and no leaf" failing at `Practice.test.tsx:438` `expect(screen.queryByText('今日、言えた')).toBeNull()`, with `Received: <Text ...>今日、言えた</Text>`. The tree is clean and `Practice.tsx:183` reads `練習したフレーズ` again |
| AC-7 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` | met | 21 files, all in Scope. `origin/main` (f023644) already holds the spec, the work item and the patch |
| AC-8 | The checks pass, with 13 fewer tests | `verify.log` / `result.json`; re-run of lint, typecheck and jest; jest on the merge-base tree | met | `verify.log`: lint, typecheck and unit tests pass, "Tests: 655 passed, 655 total"; result.json ok=true. Re-run: 655/655. Jest on a `git archive` of merge-base f023644: 668. 668 − 13 = 655 |

## Files touched

- Changed: `e2e/attempts.yaml`, `e2e/look.yaml`, `e2e/practice.yaml`, `e2e/register.yaml`, `src/App.test.tsx`, `src/App.tsx`, `src/Challenge.tsx`, `src/ContinueIt.tsx`, `src/Leaf.test.tsx`, `src/Leaf.tsx`, `src/PhraseSets.tsx`, `src/Practice.test.tsx`, `src/Practice.tsx`, `src/SceneSay.tsx`, `src/SetContents.tsx`, `src/dashboard.test.ts`, `src/dashboard.ts`, `src/leafState.ts`, `src/practiceSelection.test.ts`, `src/practiceSelection.ts`
- Deleted: `src/LeafRules.tsx`
- Changes not in the spec: no. `REVIEW_SLOP`, `reviewText`, `decorative`, `leaf-off`, `` leaf-${state} `` and `LeafRules` are gone from non-test `src`; `SetContents` dropped the leaf and its `off`/`leafOf` props; the four e2e flows change only the parts the spec names
- Changes to tests or verification settings: tests change as the spec lists (issue #174: 44 that go or are renamed, 31 new or renamed, 61 that change). `.koba/`, `package.json`, `tsconfig.json` and the oxlint settings are unchanged; no `.skip`, `.only`, `xit` or `xtest` was added

## Screenshots

None (E2E is off the gate; no criterion asks for a screenshot).

## Verifier's findings

- Weak tests:
  - `src/Leaf.test.tsx` › "one shape, two colours" still has the comment "The outline keeps a pale leaf visible", but the pale face is gone. The comment is out of date; the test itself is fine.
  - The AC-5 tests can only check that things are absent. Only the end-screen test was mutation-checked (AC-6). They are anchored to elements that must be present, which makes a vacuous pass unlikely.
- Points that could not be checked from the evidence: the four changed Maestro flows were not run (off the gate). In `e2e/look.yaml`, `assertVisible: id: said-count` needs at least one phrase with a count shown; this could not be verified.
- Conditional instructions in the spec: none. AC-6 has its own sequence (change the line, run, record, revert), and the evidence shows each step was done.
- Conflicts with the project's testing rules: none.

## Things for a human to check

- `human_check`: the owner looks at home, the calendar, フレーズ集 and the end of practice on a phone and finds no 言えた／もうちょい／まだ, no leaf colour per phrase, no 復習する and no ？ sheet.
- The four changed Maestro flows (`e2e/attempts.yaml`, `e2e/look.yaml`, `e2e/practice.yaml`, `e2e/register.yaml`) were not run. In `e2e/look.yaml`, `assertVisible: id: said-count` needs at least one phrase with a count shown.

## Follow-ups

- `src/Leaf.test.tsx` › "one shape, two colours": the comment "The outline keeps a pale leaf visible on the light ground (spec 030)" still refers to the pale face, which this spec removed.
