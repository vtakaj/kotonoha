# Evidence: spec 075 the back arrow at the top of フレーズを足す, まとめて足す and フレーズを直す

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (`risk.human_review` is false in result.json)
- koba version: v0.11.0
- Date and time: 2026-12-20T07:24:38Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | On フレーズを足す the arrow (button, 「戻る」, 44×44) comes before the header, the row ends with an empty 44×44 view, the header is 20 and centred, every text is themed; pressing it shows the contents | "フレーズを足す: the arrow shows the contents": through `expectTop`, role, label and 44×44 size; arrow is child 0 and header child 1 of a row of 3 children; header fontSize 20, `flex: 1`, `textAlign: 'center'`; last child 44×44 with no children; `expectEveryTextThemed()`; after the press `set-contents` shows and `native-input` does not | met | `verify.log`: 475 tests passed; the verifier re-ran the describe alone: 3 passed |
| AC-2 | まとめて足す, both steps: same top; the arrow shows フレーズを足す, nothing saved | "まとめて足す: the arrow on both steps shows フレーズを足す, and saves nothing": `expectTop('まとめて足す')` on the text step and on the preview step (3 `pair-card`s after `readText(THREE)`); after each press the header フレーズを足す shows, no `paste-input` / `pair-card`; `mockAddManyCalls` is 0 | met | Same as AC-1 |
| AC-3 | フレーズを直す: same top; the arrow closes the removal question first, then the screen; nothing removed or updated | "フレーズを直す: the arrow closes the question first, then the screen, saving nothing": edits `edit-native-input`, opens the question, presses the arrow: the question goes and the header フレーズを直す and its top stay; a second press shows `set-contents`; `mockRemoveCalls` and `mockUpdateCalls` are `[]`. The handler `asking ? setAsking(false) : setEditing(null)` matches the Android back handler (App.tsx lines 486–487) | met | Same as AC-1 |
| AC-4 | No existing test changes | `git diff --numstat origin/main...HEAD -- src/App.test.tsx` gives `72 0` | met | Command run by the verifier |
| AC-5 | Nothing else changes | `git diff --name-only origin/main...HEAD` lists only `src/App.test.tsx` and `src/App.tsx` (the spec and work item are already on main) | met | Command run by the verifier |
| AC-6 | The checks pass | lint, type check and unit tests (32 suites, 475 tests) pass; `ok: true`, `exit_code: 0`, head matches 90a2d4d; lint and typecheck re-run: exit 0 | met | `verify.log`, `result.json`, the verifier's re-run |

The verifier also checked the styles: `top`, `side` and `topTitle` in `src/App.tsx` match `top`, `side` and `title` in `src/Settings.tsx` exactly; the `title` style was removed and nothing refers to it. Each arrow does what the screen's 閉じる does (`setRegistering(false)`, `setPasting(false)`); `openPaste` clears `pairs` (line 335), so reopening まとめて足す starts at the text step.

## Files touched

- `src/App.tsx` (changed)
- `src/App.test.tsx` (changed: 72 lines added, 0 deleted)
- Changes not in the spec: no
- Changes to tests or verification settings: no (`.koba/verify.sh`, lint settings, `package.json` and `tsconfig.json` unchanged; no existing test changed or deleted)

## Screenshots

None: E2E is off the gate, and the spec checks the screen in unit tests.

## Verifier's findings

- Weak tests:
  - AC-1 to AC-3 never check the arrow's `Icon` (`back`, size 24, `palette.text`), which change 1 of the spec describes. No criterion asks for it, so this does not block.
  - AC-2: after the first close, the test reopens まとめて足す and calls `readText` straight away; it does not check that the reopened screen starts at the text step (`paste-input` present, no `pair-card`). Confirmed in the code, but no test covers it.
- Points that could not be checked from the evidence: the Maestro flows (`e2e/`) were not run.
- Conditional instructions in the spec: "run after specs 073 and 074 are merged". Both are merged into origin/main (PR #310, PR #312) and both specs have `status: done`. No other conditional instructions; no record required.
- Conflicts with the project's testing rules: none (`render` awaited; no second press on an unmounted button: the arrow on フレーズを直す is still mounted for the second press, and the test checks that first).
- Commit message: the implementation commit is "spec 075: …"; wording only.

## Things for a human to check

- The spec's `human_check`: on a build after the merge, look at フレーズを足す, まとめて足す (both steps) and フレーズを直す, and check that the back arrow at the top reads as the way back and that the smaller centred title looks right.
- The Maestro flows were not run. The header change from heavy 32 to heavy 20 could affect a flow that finds a screen by its header text; it shows only when someone runs `npm run e2e:ios` by hand.

## Follow-ups

- In `src/App.test.tsx`, "the back arrow on the screens under another" does not check the arrow's Icon (name `back`, size 24, color `palette.text`). Spec 075 change 1 describes it. Add a check in `expectTop`.
- In `src/App.test.tsx`, the まとめて足す test ("the arrow on both steps…") does not check that reopening まとめて足す after the arrow shows the text step (`paste-input`, no `pair-card`). Add that check before `readText`.
