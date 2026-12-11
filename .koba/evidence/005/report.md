# Evidence: spec 005 the practice screen shows whether the result was saved

- Verification: passed (koba-verify exit code 0)
- Verifier's verdict: pass
- Human approval: not required (`risk.human_review: false` in result.json; `src/storage/` and the verification settings are untouched)
- koba version: v0.7.0 (rev v0.7.0-1-g3eaa2cc)
- Date and time: 2026-12-11T01:15:04Z
- Commit verified: fc783226b9dde296e028dd2a852527a40b6a3b41

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | 「記録しました」 only after the save succeeds | `src/Practice.test.tsx` "shows 記録しました only after the save succeeds" | met | The test settles the save by hand. It checks the text is absent before the save resolves and present after, and that `onMark` was called with `('a','ok')`. verify.log shows 27/27 unit tests passed, and the verifier's `jest --json` re-run shows this test passed |
| AC-2 | Mark buttons hidden while saving; one save for two presses | "asks for one save per mark" | met | Both presses land inside one `act`, before React re-renders. The save is never settled. The test checks that 言えた and 言えなかった are absent and that `onMark` was called exactly once. Passed |
| AC-3 | Failure shows 「記録できませんでした」 and 「もう一度」 | "shows the failure and offers to try again" | met | After a rejected save, the test checks that 記録できませんでした and もう一度 are shown and 記録しました is not. Passed |
| AC-4 | 「もう一度」 retries the same phrase and result | "tries the same result again" | met | The test checks a 2nd call with `('a','ng')` and exactly 2 calls. Once the retry succeeds, 記録しました is shown and the failure text is gone. Passed |
| AC-5 | 「次へ」/「終わる」 move on in all three states | "moving on never waits for the save" | met | Loops over 3 states × both buttons. Each case checks that the next screen appears (ありがとう / おつかれさまでした). In the "not finished" case the save stays pending. Passed |
| AC-6 | The next phrase starts clean | "the next phrase starts clean" | met | After a failed save, 次へ, and reveal, the test checks that neither text is shown, the mark buttons are back, and the screen shows the second phrase (Thank you). Passed |
| AC-7 | The list counts a save that finished after practice ended | `src/App.test.tsx` "the list counts a result whose save finished after practice ended" | met | The real repository's `add` is held until the test releases it. The list first shows no count; after release, `練習 1 回・言えた 1 回` appears without a remount. Passed |
| AC-8 | A failed save is not counted | "a failed save is not counted" | met | The save rejects before the real `add`. The test checks that the list is shown with no count. Passed (weak; see findings) |
| AC-9 | On the app, 「記録しました」 and the count, which survives a restart | `e2e/attempts.yaml`, screenshot `005-recorded.png` | met | The flow asserts 記録しました, the count, and the count again after `stopApp`/`launchApp`. verify.log: `[Passed] attempts`. The screenshot shows 記録しました under Hello-en, with the mark buttons gone |
| AC-10 | The other flows are unchanged | `git diff 9f8bcf9 HEAD -- e2e` | met | Only `attempts.yaml` changed (one added `takeScreenshot` line). verify.log: register, practice and smoke passed (4/4) |

## Files touched

- `src/Practice.tsx`, `src/Practice.test.tsx`, `src/App.tsx`, `src/App.test.tsx`, `e2e/attempts.yaml` (changed)
- Changes not in the spec: none outside the scope. `src/App.tsx` adds a `reloadId` guard (only the latest list read is applied) and calls `reload()` after a successful save; AC-7 needs both. One extra test, "a save that finishes after moving on does not show on the next phrase", covers a gap left by AC-6
- Changes to tests or verification settings: no change to verification settings. `e2e/attempts.yaml` gains one `takeScreenshot: 005-recorded` line (AC-9 asks for it). Commit fc78322 made the AC-2 test stricter after the first cross-check rejected it

## Screenshots

![After 言えた: 記録しました is shown and the mark buttons are gone](005-recorded.png)

![List with the count 練習 1 回・言えた 1 回](004-count.png)

![Practice with the answer revealed](004-revealed.png)

![List after registering](004-list.png)

![Top screen](smoke-top.png)

## Verifier's findings

- First cross-check (HEAD 1db4adf): **reject**. In the AC-2 test, the second `fireEvent.press` hit a button that had already been unmounted, and RNTL ignored it (`fire-event.js` lines 54-56). So the test could not catch a missing double-press guard. Fixed in fc78322: the test now presses twice inside one `act`. With the guard removed, it fails (`Expected number of calls: 1, Received: 2`)
- AC-8 (minor): the mock rejects before the real `repo.add`, so storage can never hold the failed result. The test only catches a wrong count kept in the screen's own state, and it waits for only one empty `act` before asserting absence
- AC-2 (fragile): the test gets the `onPress` handler by walking React internals (`unstable_fiber`, `memoizedProps`), the same way RNTL's `fireEvent` does. It is not a false pass, but a testing-library or React upgrade could break it
- AC-7 (minor): it uses `findByText`, which polls until the text appears. This is a standard wait, not a fixed delay
- Conditional instructions: the spec has none. Its Notes are followed: no switch in the app to cause a failure, no E2E check of the failure path, and the E2E asserts only that 記録しました appears

## Things for a human to check

- The wording 「記録できませんでした」 and 「もう一度」 (left to a human by the spec)
- A failed result is dropped when the user moves on without trying again
- Whether the AC-2 test's reliance on React internals (`unstable_fiber`) is acceptable
- The failure path is covered by unit tests only; there is no screenshot of it, as the spec intends
