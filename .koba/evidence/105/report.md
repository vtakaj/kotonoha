# Evidence: spec 105 a daily notification with the English chunk of 今日のひとこと目

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: required (`app.json`, `package.json`, `package-lock.json`: new native dependency `expo-notifications` and its config plugin; `src/storage/index.ts`, `src/storage/settingsRepository.ts`, `src/storage/settingsRepository.test.ts`: the storage gateway gains the notice settings)
- koba version: v0.11.0
- Date and time: 2026-12-22T00:38:01Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/105-daily-notice.patch` on HEAD 3940304; every +/- line of `git diff main HEAD` compared with the patch | met | The reverse check succeeds. The diff and the patch have the same 938 changed lines, so nothing was added beyond the patch. |
| AC-2 | The only new direct dependency is `expo-notifications` | `git diff origin/main...HEAD -- package.json` | met | The only added line is `"expo-notifications": "~58.1.12"`. origin/main = main = merge-base = dcc7b98. |
| AC-3 | Notifications are local only | The test in `src/appConfig.test.ts`, `introspect.json`, and `npx expo config --type introspect --json` re-run to stdout | met | The test passes. It checks the plugin entry exactly, `{ enableRemoteNotifications: false }`, and that `aps-environment` is absent. In `introspect.json`, `ios.entitlements` is `{}` and `UIBackgroundModes` is absent. The regenerated output is identical to the saved file. |
| AC-4 | Settings, permission, schedule and tap behave as in the spec | Full suite with `npx jest --json`; all 30 listed test names matched by file and full title; every new test read | met | All 30 are present and passed, none skipped (685/685, 0 pending). They assert concrete values: exact trigger times from `at(d, 8)`, notification content `{ title, body: 'I feel like ~', data: { chunkId } }`, stored values '1', '0', '510', '1410', the exact Japanese messages, and the permission ask count. |
| AC-5 | The tests catch the two mutations | `ac5a.txt`, `ac5b.txt`; working tree clean (`git diff --quiet HEAD`) | met | (a) "no notification on a day already practised" fails, with an extra `1782860400000` (today at 8:00) in the received array. (b) "a tap during the 3-second challenge" fails: a practice starts after やめる. Both show `1 failed, 250 skipped`. Both changes are undone. |
| AC-6 | Only files in Scope change | `git diff --name-only origin/main...HEAD` | met | 14 files, all in Scope. `.koba/verify.sh`, `.koba/config.json`, lint and Jest settings are untouched. |
| AC-7 | Checks pass, with 30 more tests | `verify.log`, `result.json`; lint, type check and Jest re-run; tests added and removed counted in the diff of `':(glob)src/**/*.test.ts*'` | met | `Tests: 685 passed`, `ok: true` at HEAD 3940304. The diff adds exactly 30 `test(`/`it(` lines and removes none, so the base is 655 and 655 + 30 = 685 (base inferred from the diff, not from a Jest run on the merge-base). |

## Files touched

- Changed: `app.json`, `package-lock.json`, `package.json`, `src/App.test.tsx`, `src/App.tsx`, `src/Settings.tsx`, `src/appConfig.test.ts`, `src/storage/index.ts`, `src/storage/settingsRepository.test.ts`, `src/storage/settingsRepository.ts`
- Added: `src/dailyNotice.ts`, `src/dailyNotice.test.ts`, `src/noticePlan.ts`, `src/noticePlan.test.ts`
- Changes not in the spec: no
- Changes to tests or verification settings: no weakening. One existing test changed, as the spec names it: `appConfig.test.ts` › "the release signing plugin is the last plugin…" gains the expected `expo-notifications` entry. `App.test.tsx` gains a module mock for `expo-notifications` and an `afterEach` reset, as the spec says. No existing test line was removed.
- Evidence note: in `introspect.json`, the worktree's absolute path in `_internal` (`projectRoot`, `staticConfigPath`, `packageJsonPath`) was replaced with `.` after the cross-check, so that the committed page does not name a local home path. Nothing else in the file was changed.

## Screenshots

None. E2E is off the gate (owner's decision of 2026-12-13); what the screen shows is checked in unit tests.

## Verifier's findings

- Weak tests (none block the merge):
  - Rescheduling triggers (section 5): launch, a saved attempt and the time are tested. "A new day" (midnight) and "a set turned on or off" are not.
  - Tap closing screens (section 6): only closing the settings is tested. Closing the contents of a set and closing フレーズ集 are not.
  - One replacement at a time: the queue in `src/dailyNotice.ts` is only partly covered. "a failure is swallowed and the next replacement still runs" runs two calls one after the other, never two overlapping ones.
  - Mutation logs: the AC-5 outputs contain the Jest failure but not the mutated line. The failure content is consistent with the specified mutations.
- Conditional instructions in the spec: "If the patch does not apply, stop and write a record instead of changing it." The patch applied: spec 104 is in main (7bba3fe, merge of #441), the branch diff matches the patch line for line, and the reverse check succeeds. No record was needed, and `.koba/log/` does not exist.
- Conflicts with the project's testing rules: none. No E2E flow or screenshot is asked for; time-dependent behaviour uses Jest fake timers; no test presses a button twice where the first press unmounts it; the spec names the one existing test that changes (issue #174) and writes the pathspec with `:(glob)` (issue #171).

## Things for a human to check

- The spec's `human_check`: install a new build on a phone (expo-notifications is a native module), turn on 毎日の通知 in the settings, allow it, get one notification the next morning with the English chunk, and tap it to start practice of that chunk.
- Android has not been checked on a device (exact alarms, the 「daily」 channel). The spec already lists this as a decision.
- The look of the new 「毎日の通知」 section. Unit tests check the styles, but no screenshot exists, by project rule.

## Follow-ups

- Spec 105, `src/App.test.tsx`: add tests that the daily schedule is replaced at midnight and when a phrase set is turned on or off. Neither trigger is tested now.
- Spec 105, `src/App.test.tsx`: add tests that a notification tap closes the contents of a set and フレーズ集. Only closing the settings is tested now.
- Spec 105, `src/dailyNotice.test.ts`: add a test where two `scheduleNotices` calls overlap and only the second plan stays scheduled, to cover the "one replacement at a time" queue.
