# Evidence: spec 153 first-run onboarding by doing

- Verification: passed (koba-verify exit code 0)
- Verifier's verdict: pass
- Human approval: required. `src/storage/index.ts`, `src/storage/settingsRepository.ts` and `src/storage/settingsRepository.test.ts` match the rule `src/storage/**`. The change adds two kinds of rows to the settings table on the device, `onboarding` and `hintSeen.<name>`
- koba version: v0.11.0-17-gd542921
- Date and time: 2026-12-26T13:48:36.507Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/153-first-run-onboarding.patch` succeeds. The patch-id of `git diff origin/main...HEAD -- src` and the patch-id of the patch file are both `7e49962429f831d4da665cd80d753d1455ab23ad` | met | The verifier's own command output |
| AC-2 | The new tests pass | `Tests: 913 skipped, 8 passed, 921 total`, no `●` line. A re-run gave the same result, and the 8 names match the spec | met | `ac2.txt`, the verifier's re-run |
| AC-3 | The new tests fail without the change of the source | `7 failed, 913 skipped, 1 passed`. Each of the 7 tests other than the guard is named (twice, once from the summary and once from the detail). The patch-id line after the restore is `7e4996…`. `.bak/` is gone, and `git status` shows only `.koba/evidence/153/` | met | `ac3.txt`, `ls .bak`, `git status` |
| AC-4 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` lists only the 9 `src` files in Scope. The spec and work item are already on main through #641 | met | The verifier's own command output |
| AC-5 | The checks pass | lint, type check and unit tests pass, `Tests: 921 passed, 921 total`, against `913 passed` on `origin/main` fc42993 (a difference of 8). E2E is SKIPPED, as the project rule says | met | `verify.log`, `ac5-main.txt`, `result.json` |

## Files touched

- `src/App.test.tsx`, `src/App.tsx`, `src/Hint.tsx` (new), `src/Practice.test.tsx`, `src/Practice.tsx`, `src/onboarding.ts` (new), `src/storage/index.ts`, `src/storage/settingsRepository.test.ts`, `src/storage/settingsRepository.ts`
- Changes not in the spec: no. Commit `3f26753` touches exactly the 9 files in Scope and has the patch's patch-id
- Changes to tests or verification settings: no. `.koba/verify.sh`, `.koba/config.json` and the lint settings are unchanged. No test was skipped, made `.only`, or had its body changed. The `onboarding` stub in `src/App.test.tsx` is the one the spec describes (`false` unless `mockOnboarding` is set, reset in `afterEach`)

## Screenshots

None. The spec asks for none (E2E is off the gate).

## Verifier's findings

- Weak tests: none that block the merge. The new tests compare exact values: line texts and their order, the settings rows (for example `['hintSeen.practice-lines=1', 'onboarding=1']`), `onHint.mock.calls` with exactly one call, the background colours `palette.flat` and `palette.sticker1`, the position in the tree relative to the sentence, the back button and やめる, and `accessible: false` on the point of the bubble. One small looseness: in the tile test, each step checks the rows with `expect.arrayContaining`. The test ends with `toHaveLength(5)`, which closes the gap
- Points that could not be checked from the evidence: `git fetch` failed in the verifier's environment (no SSH access). The local `origin/main` is fc42993, the same commit the evidence used
- Conditional instructions in the spec:
  - "Spec 149 must be merged, or stop and write a record": the condition holds (`git merge-base --is-ancestor fa22a61 origin/main` succeeds), so the patch was applied and no record is due
  - "If the patch does not apply, stop and write a record": the patch applied (the patch-id matches, and the reverse check succeeds), so no record is due
- Project testing rules: no conflict. No E2E or screenshot is asked for. No test presses an element after it is removed (in the bubble test, 閉じる removes the bubble and the next press goes to 言えた, which is still mounted). Time-dependent steps use Jest fake timers

## Things for a human to check

On the iOS simulator or an iPhone, with a development or Release build (the spec's `human_check`; no simulator or device run was done, and there are no screenshots):

1. Delete the app, install this build, and open it. Home looks as before, with 「10問・約3分」 and 「10問で終わります」 on the hero, and no screen or tour comes first.
2. Press 練習する. After the pattern card, the two lines 「日本語を見て、英語を声に出そう」 and 「間違えても大丈夫」 with 閉じる sit over the first sentence. You can go on without reading them.
3. Once the answer shows, the yellow bubble 「噛んでも小さな声でも、言えたら「言えた」でOK」 sits over 言えなかった and 言えた with its point down. Press 言えた. Neither comes back in that practice, in the next one, or after you quit and reopen the app.
4. Tap each of the four tiles once. Each shows its one line over the screen it opened. The second tap shows nothing.
5. Install this build over a main build that has tries saved. No line, bubble or tile line shows.
6. With VoiceOver on, you hear the lines, the bubble and 閉じる, and nothing for the point of the bubble.
7. Say whether the wording, and what "Decisions for a human" leaves to the owner, are acceptable.

Also:

- The Maestro flows start with `clearState`, so a run by hand now shows the notes. Whether any flow breaks has not been checked.
- Three points have no test of their own (the spec says so): no note shows before the start-up read is done, a failed save of a note is ignored, and no lines show on a step of 続きを言う or 質問に答える.
- Human approval is required for the change to `src/storage/` (new settings rows on the device; a later change of their meaning has to read the rows already written).

## Follow-ups

- `src/Hint.tsx`: the style of the 閉じる button (`TAPPABLE`, `PILL`, `palette.card`, soft text 14) and the absence of a border on the flat lines are not asserted in any unit test. Only the background colours of the boxes are checked in `src/Practice.test.tsx` and `src/App.test.tsx`.
- The spec 153 tile note (`tile-hint`) in `src/App.test.tsx` has no check that it is accessible: it does not look up 閉じる by role and name there. Only the practice lines and the bubble are checked with `getByRole('button', { name: '閉じる' })` in `src/Practice.test.tsx`.
