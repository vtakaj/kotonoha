# Evidence: spec 038 icons on もう一度, 聞く and やめる, no leaf above the card

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (`risk.human_review` is false in result.json)
- koba version: v0.11.0
- Date and time: 2026-12-16T14:24:36Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The `refresh`, `speaker` and `door` icons render correctly | The test "the refresh, speaker and door icons" in `src/Icon.test.tsx`. For each icon it checks testID, width and height 20, view box `0 0 24 24`, `accessibilityElementsHidden` and `importantForAccessibility`, the stroke colour equal to the colour given, `fill="none"`, no other fill, and strokeWidth 2. The paths in `src/Icon.tsx` match `design/kit.js` lines 36–38 exactly. | met | Verifier's re-run: 3 suites, 169 tests passed. verify.log: 283 of 283 passed. |
| AC-2 | `src/ui.tsx` is not changed | `git diff --stat origin/main...HEAD -- src/ui.tsx` | met | Prints nothing. |
| AC-3 | 「もう一度」 has the refresh icon, and 「もう一度流す」 is gone | The test "もう一度 has the refresh icon" finds the button inside `answer-card` at 0 ms. It checks the label, the text, and `icon-refresh` at 20×20 in `palette.textSoft`. It also checks that nothing has the text or label 「もう一度流す」. | met | `grep -c もう一度流す src/Practice.tsx` prints 0. The test passed. |
| AC-4 | The tests of spec 029 still pass with 「もう一度」, and the two もう一度 buttons are told apart | Three tests renamed: "もう一度 starts the showing again", "もう一度 is not a showing", "no もう一度 while saving or after a failed save". The last one now uses `replayButtons()`, which keeps only buttons that hold `icon-refresh`. The new test "after a failed save, もう一度 retries the save" checks: exactly one element has the text, no replay button is present, the retry button has no `icon-refresh`, and pressing it calls `onMark` again. | met | Tests passed. |
| AC-5 | 「聞く」 has the speaker icon and still speaks | "聞く has the speaker icon" checks the icon at 20×20 in `palette.textSoft`. Pressing the button calls `speak('Nice to meet you','en')`. | met | Test passed. |
| AC-6 | 「やめる」 has the door icon, sits beside `remaining-pill`, and still closes | "やめる has the door icon" checks the label and the icon at 20×20 in `palette.textSoft`. It checks `button.parent` against `remaining-pill.parent`. Pressing it calls `onClose` once. | met | Test passed. |
| AC-7 | No leaf above the card; the end screen keeps its leaves | "no leaf above the card" looks for any testID starting with `leaf-` at these points: a phrase at 0 ms, the same phrase answered, the pattern card, the first pattern phrase (waiting and answered), and a later phrase (waiting and answered). The end-screen tests were not changed and still pass ("the look of the end screen", "ten leaves on the end screen", and others). | met | Tests passed. |
| AC-8 | Earlier tests still pass, and tests are edited only for the allowed reasons | The test diff command prints only `src/Icon.test.tsx` and `src/Practice.test.tsx`. Every edit is a label change from 「もう一度流す」 to 「もう一度」 or a removed assertion on the leaf of a showing. Three tests are removed, and each one is about the leaf of a showing, which the spec allows: "the leaf follows the saved results", "the leaf of a phrase said earlier in this practice", "the leaf of a phrase said in this practice". There is no pull request yet, so its list of edited tests could not be checked. | met (the pull-request list cannot be checked yet) | verify.log 283/283. Verifier's re-run passed. |
| AC-9 | Only the practice screen and the icon file change | The `git diff --stat` command over the listed paths, and Check A of spec 013. | met | Both print nothing. |

## Files touched

- `src/Icon.tsx`, `src/Icon.test.tsx`, `src/Practice.tsx`, `src/Practice.test.tsx` (changed)
- Changes not in the spec: no. The only code removed beyond the leaf is the unused `mineNow` and `state` variables, which the spec's Notes expect
- Changes to tests or verification settings: tests yes, settings no. In `src/Practice.test.tsx`:
  - Renamed for the new label: "buttons of practice", "every text has a palette colour and the typeface", the three spec 029 replay tests; the constant `REPLAY` is now 「もう一度」
  - "no もう一度 while saving or after a failed save" now checks for no button holding `icon-refresh`, because the retry button has the same label
  - Removed (whole subject was the leaf of a showing): "the leaf follows the saved results", "the leaf of a phrase said earlier in this practice", "the leaf of a phrase said in this practice"
  - Leaf assertions dropped from: "the look before the answer", "the look after the answer", "the screen while the words appear", "each phrase of a pattern is saved"
  - Added: "もう一度 has the refresh icon", "after a failed save, もう一度 retries the save", "聞く has the speaker icon", "やめる has the door icon", "no leaf above the card"; in `src/Icon.test.tsx`, "the refresh, speaker and door icons"
  - `.koba/`, the lint settings, the Jest settings and `package.json` are unchanged. No test is skipped or marked `.only`

## Screenshots

None. E2E is off the gate; the operator attaches simulator screenshots to the pull request.

## Verifier's findings

- Weak test, AC-1 ("the refresh, speaker and door icons"): it only checks that at least one part has `stroke === color` and one has `fill === 'none'`. It does not check that the attributes sit on the `G` or the paths that hold the drawing. This is the same pattern the spec 037 icon tests use, and the code does set them on the `G`
- Weak test, AC-3, AC-5, AC-6 (`expectIcon` in `src/Practice.test.tsx`): the colour is read with `propsUnder('icon-<name>')` over the whole screen, not inside the button. Size is checked inside the button. Today each icon appears only once on the screen, so the result is right, but the colour check is looser than the criterion
- Could not be checked from the evidence: the pull request's list of edited and removed tests (AC-8)
- Conditional instruction "if `src/Icon.tsx` is not on the base branch or `Button` has no `icon`, stop": the condition did not hold (`origin/main:src/Icon.tsx` exists; `src/ui.tsx` has `icon?: IconName` and `iconSize = 20`), so the normal path was taken and no record was written
- Conditional instruction "E2E flows change only where they tap 「もう一度流す」 or look for the leaf of the practice card": no flow taps 「もう一度流す」, and the `leaf-*` assertions in `e2e/attempts.yaml`, `e2e/register.yaml` and `e2e/look.yaml` are on the home list, not the practice card. No flow was changed

## Things for a human to check

- On the simulator: the practice screen while the answer flows in and once answered — the three icons before their labels, and the card sitting higher now that the leaf is gone (`human_check`; the operator attaches screenshots to the pull request)
- The pull request lists each edited or removed test with its reason (AC-8); compare it with the test diff
- The four points under "Decisions for a human" in the spec: the icon before the label on all three buttons, the same 「もう一度」 label on the retry button, the leaf removed from every showing, and icons drawn by the app

## Follow-ups

- `src/Icon.test.tsx`, "the refresh, speaker and door icons": check that `stroke` and `fill="none"` are on the `G` that holds the paths, not only on some element under the icon.
- `src/Practice.test.tsx`, `expectIcon`: read the stroke colour from the icon inside the given button rather than from any element with that testID on the screen, so a second icon of the same name cannot make the check pass.
