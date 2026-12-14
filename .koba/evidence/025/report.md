# Evidence: spec 025 the system back on Android returns to the list

- Verification: passed (exit code 0)
- Verifier's verdict: pass
- Human approval: not required (risk in result.json: `human_review: false`, no reasons)
- koba version: v0.11.0
- Date and time: 2026-12-14T03:45:19Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | Back on フレーズを足す shows the list | Test `back on フレーズを足す shows the list` in `src/App.test.tsx` | met | It catches the registered `hardwareBackPress` handler and checks the press returns `true`. It then checks the list header and the フレーズを足す button are shown and `native-input` is gone. Re-run and passed. The implementation calls `setRegistering(false)`, the same as 閉じる. |
| AC-2 | Back on まとめて足す (text step and preview step) shows the list | Tests `back on まとめて足す, the text step…` and `…the preview step…` | met | Each checks that the press returns `true`, the list is shown, there is no `phrase-card` and the empty-list text `最初の1枚から。` is shown. The preview test also checks there is no `pair-card`. Both passed. The handler calls `setPasting(false)`, the same as 閉じる. |
| AC-3 | Back on フレーズを直す shows the list with the phrase as before | Test `back on フレーズを直す shows the list with the phrase as before` | met | The test changes both sides of the form, sends the press and checks it returns `true`. It then checks the list shows `おはよう` and `Good morning`, `書きかけ` is gone and `mockUpdateCalls` has length 0. Passed. |
| AC-4 | Back on the question about removal closes the question | Test `back on the question about removal closes the question` | met | Checks the press returns `true` and the question is gone; the フレーズを直す header, the 保存 button and `edit-native-input` = `おはよう` are still shown, and `mockRemoveCalls` has length 0. A second press returns to the list. Passed. |
| AC-5 | Back during practice shows the list and keeps the marked result | Test `back during practice shows the list and keeps the marked result` | met | Marks 言えた, waits for the next phrase, sends the press and checks it returns `true`. The list shows `leaf-turning` once and `leaf-pale` once, loaded again from the real attempt repository (`closePractice` calls `reload()`). Passed. |
| AC-6 | Back at the end of practice shows the list | Test `back at the end of practice shows the list` | met | Reaches 今日、色づいた葉, checks the press returns `true`, the end screen is gone and the list is shown. Passed. |
| AC-7 | Back on the list is not handled | Test `back on the list is not handled` | met | Checks `handlers.length > 0` (a handler was reached) and that the press returns `false`. Passed. |
| AC-8 | No existing test removed | Removed lines in `git diff origin/main...HEAD -- src` | met | The only removed lines are the two `react-native` import lines, which were extended. No `test(`, `it(` or `describe(` line was removed. |
| AC-9 | Existing verification passes | `verify.log`, `result.json` | met | Lint, type check and unit tests ran: 14 suites, 215 tests passed. `ok: true`, `exit_code: 0`, head `6da95f0` matches HEAD. E2E skipped, as the project's rules allow. |

## Files touched

- `src/App.tsx` (changed)
- `src/App.test.tsx` (changed)
- Changes not in the spec: no. The `stopSpeaking()` call in the back handler copies what Practice's own close does (`src/Practice.tsx:72`).
- Changes to tests or verification settings: no. `.koba/`, `package.json` and lint settings are untouched; existing tests are unchanged.

## Screenshots

None. The spec asks for no screenshots; E2E is off the gate.

## Verifier's findings

- Weak test, AC-2: "no pair was added" is checked only on screen (no `phrase-card`). Closing まとめて足す does not reload the list from storage, so if an `addMany` call slipped through, the screen would still show nothing. The test does not assert `mockAddManyCalls === 0`.
- The `react-hooks/exhaustive-deps` disable on the effect relies on the comment "closePractice only reads reload, which is stable". No test covers the case where `reload` changes. A small risk, not a failed criterion.
- Conditional instructions in the spec: none.
- Conflicts with the project's testing rules: none. Swapping out `BackHandler` matches what the spec prescribes.

## Things for a human to check

- From `human_check`: on the Android emulator, the system back from フレーズを足す and from practice shows the list (screenshots in a comment on the pull request). Nothing in the evidence covers this.

## Follow-ups

- AC-2 (`src/App.test.tsx`, both まとめて足す back tests): add `expect(mockAddManyCalls).toBe(0)`, so the check for "no pair was added" does not depend only on what the screen shows.
