# Evidence: spec 005 The practice screen shows whether the result was saved

- Verification: passed (koba-verify exit code 0)
- Verifier's verdict: pass
- Human approval: not required (`risk.human_review` is false in result.json; `src/storage/` is unchanged)
- koba version: v0.7.0
- Date and time: 2026-12-11T01:40:00Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | 「記録しました」 appears only after the save succeeds | `src/Practice.test.tsx` "shows 記録しました only after the save succeeds" | met | The save is a deferred promise; `queryByText('記録しました')` is null before resolve and present after. verify.log: 26/26 unit tests passed |
| AC-2 | While saving, the mark buttons are hidden, and the save is requested once even if pressed twice | "asks for one save per mark" | met (weak test) | Both mark buttons are gone while pending; `onMark` called exactly once before and after resolve. See Verifier's findings |
| AC-3 | A failed save shows the failure and offers to try again | "shows the failure and offers to try again" | met | After reject, 「記録できませんでした」 and 「もう一度」 present, 「記録しました」 null |
| AC-4 | 「もう一度」 saves the same result again | "tries the same result again" | met | From 言えなかった: after reject and もう一度, `toHaveBeenCalledTimes(2)`, `toHaveBeenLastCalledWith('a','ng')`; after resolve 記録しました present, 記録できませんでした absent |
| AC-5 | 「次へ」 and 「終わる」 are shown and move on in all three states | "moving on never waits for the save" | met | 6 cases {次へ, 終わる} × {not finished, saved, failed}; each asserts the button is visible and pressing it reaches ありがとう / おつかれさまでした |
| AC-6 | The next phrase starts clean | "the next phrase starts clean" | met | After a failed save and 次へ, the next phrase is revealed without marking; both messages absent |
| AC-7 | The list counts a result whose save finished after practice ended | `src/App.test.tsx` "the list counts a result whose save finished after practice ended" | met | `attemptRepository().add` held by a gate; no count before release, `練習 1 回・言えた 1 回` after. `reload()` after `attempts.add` in `src/App.tsx` |
| AC-8 | A failed save is not counted | "a failed save is not counted" | met | With the list on screen, the gated add fails; the phrase is still listed with no count |
| AC-9 | E2E: 「記録しました」 shown, screenshot taken, count persists | `e2e/attempts.yaml`, verify.log, `005-recorded.png` | met | Flow asserts 記録しました, takes `005-recorded`, checks the count before and after stopApp/launchApp. verify.log `[Passed] attempts` |
| AC-10 | Other E2E flows pass unchanged | `git diff b239122 --stat`, verify.log | met | Only `e2e/attempts.yaml` changed; register, practice, smoke `[Passed]`, 4/4 flows |

## Files touched

- `e2e/attempts.yaml`
- `src/App.test.tsx`
- `src/App.tsx`
- `src/Practice.test.tsx`
- `src/Practice.tsx`
- Changes not in the spec: yes — `src/Practice.tsx` shows a fourth UI string, 「記録しています」, while the save is pending. The spec does not name it
- Changes to tests or verification settings: no — `.koba/`, `.claude/`, `package.json`, tsconfig and jest/lint configs unchanged; existing tests only strengthened/added

## Screenshots

![After marking: 「記録しました」 is shown and the mark buttons are gone](005-recorded.png)

![Count on the list (existing flow)](004-count.png)

![List (existing flow)](004-list.png)

![Revealed answer (existing flow)](004-revealed.png)

![Smoke: top screen](smoke-top.png)

## Verifier's findings

- **Weak test, AC-2**: the second `fireEvent.press` targets the 「言えた」 element captured before the first press. The first press hides that button, so the second press probably never reaches the `saving.current` guard; the test would pass without the guard. The verifier could not run the check (command denied) and marked it unconfirmed. The visible behavior (buttons hidden, one call) is asserted.
  - Added by the runner of this skill (not the verifier): I removed `if (saving.current) return;` temporarily and ran the test; it still passed. So the guard is not exercised by any test. The guard was restored before the commit that was verified.
- **Weak test, AC-8**: nothing re-reads the list after the failure, so the "no count" check would also pass for an app that never reloads. Acceptable together with AC-7.
- Earlier round: the first cross-check rejected (AC-2 never pressed twice, AC-5 did not cover all states, AC-8 did not confirm the list first). The tests were strengthened and this second cross-check passed.
- Conditional instructions in the spec: none. The fixed rule "Do not add a switch to the app to cause a failed save" was followed; the failure path is checked only in unit tests.

## Things for a human to check

- The UI wording 「記録できませんでした」 and 「もう一度」 (Decisions for a human in the spec), and the extra 「記録しています」 shown while saving, which the spec does not mention
- That a failed result is dropped when the user moves on (the spec puts keeping it out of scope)
- The `saving.current` guard in `src/Practice.tsx` has no test that fails without it (see above). Decide whether to keep it as untested defense or remove it
