# Evidence: spec 110 a text shared from another app becomes a phrase, and 意味を足す opens on it

- Verification: passed (exit code 0)
- Verifier's verdict: pass
- Human approval: required (`app.json`, `package.json`, `package-lock.json`: a new native dependency, `expo-share-intent`, and the app config that adds an iOS Share Extension, an App Group, a URL scheme and an Android intent filter)
- koba version: v0.11.0
- Date and time: 2026-12-22T03:06:04Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | I ran `git apply --check -R work-items/110-share-phrase.patch` and compared the +/- lines of `git diff origin/main...HEAD` with the patch. | met | The reverse check succeeds. The 434 changed lines are identical to the patch's. |
| AC-2 | The only new direct dependency is `expo-share-intent` | `git diff origin/main...HEAD -- package.json` | met | The only added line is `"expo-share-intent": "^9.0.0"`. |
| AC-3 | The App Group and URL scheme are present, and there is no push | Parsed `.koba/evidence/110/introspect.json` | met | `ios.entitlements["com.apple.security.application-groups"]` is `["group.com.vtakaj.kotonoha"]`. There is no `aps-environment` key. `CFBundleURLTypes[0].CFBundleURLSchemes` is `["kotonoha","com.vtakaj.kotonoha"]`. I did not regenerate the file myself. |
| AC-4 | Share, 意味を足す, duplicate check, the wait and practice behave as specified | I read all 12 listed tests in `src/App.test.tsx` and `src/appConfig.test.ts`, and re-ran `npx jest` on HEAD. | met | All 12 exist under the exact names. None is skipped or conditional. Each compares expected values, such as DB rows, `mockAddedIds` length, `resets` count, input values, the header text and message text. 748 passed in `verify.log` and in my re-run. |
| AC-5 | The tests catch a re-added duplicate and a share that cuts into practice | `.koba/evidence/110/ac5a-jest.txt`, `.koba/evidence/110/ac5b-jest.txt`, and the current `src/App.tsx` | met | (a) fails on `getByTestId('share-message')` (line 8195), with 意味を足す opened instead. (b) fails on `getByLabelText('やめる')` (line 8263). Each run shows `1 failed, 278 skipped`. Both mutations are undone: lines 597 and 613 are the originals, and the working tree is clean apart from the evidence folder. |
| AC-6 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` | met | It lists `app.json`, `package-lock.json`, `package.json`, `src/App.test.tsx`, `src/App.tsx`, `src/appConfig.test.ts` and `src/shareIntake.ts`. All are in Scope. The spec and work item were already on main (6e06af2). |
| AC-7 | Checks pass, with 12 more tests | `verify.log` and `result.json` (ok, exit 0, head 6f051be), and my re-run of lint, typecheck and jest on HEAD. I also ran jest on an archive of the merge-base 5f87077 in the scratchpad. | met | Base: 736 tests. HEAD: 748 tests (736 + 12). Lint and typecheck were clean. |

## Files touched

- Changed: `app.json`, `package.json`, `package-lock.json`, `src/App.tsx`, `src/App.test.tsx`, `src/appConfig.test.ts`
- Added: `src/shareIntake.ts`
- Evidence: `.koba/evidence/110/` (`ac5a-jest.txt`, `ac5b-jest.txt`, `introspect.json`, `result.json`, `verify.log`, `report.md`, `verdict.json`)
- Changes not in the spec: no. The branch diff is exactly the patch.
- Changes to tests or verification settings: tests yes, as the spec lists them (12 new tests; the release-signing plugin test in `src/appConfig.test.ts` now also expects the expo-share-intent entry; `src/App.test.tsx` gains the `expo-share-intent` mock with its `afterEach`, and `mockBeforePhraseAdd` reset in the existing `afterEach`). Verification settings: no (`.koba/verify.sh`, `.koba/config.json`, lint and Jest config, and the `package.json` scripts are unchanged).

## Screenshots

None (E2E is off the gate, and the spec asks for none).

## Verifier's findings

- Weak tests:
  - "when the save fails, home says so and nothing opens": it checks the message and that the edit screen is absent. It does not check that the dashboard is showing, that no row was written, or that the message goes away after `SHARE_MESSAGE_MS`.
  - "the same text shared again says 「もうあります」…": the "above the practice button" placement is checked only negatively (the message is not inside `home-bottom`). Nothing checks the order relative to the button.
  - Change 4, "Once the Japanese is saved, the screen is 「フレーズを直す」 again": no test reopens a phrase after its meaning is saved to check the title.
  - Change 5, "left out of practice": this is tested only where the empty-Japanese phrase is the only phrase (no `practise-button`). No test has it alongside phrases that can be practised, so nothing checks that it never appears as a question. "Not counted in today's amount" (under Decisions) is not tested either.
  - "a share from the settings…": only the 設定 path is covered. Closing フレーズ集 has no test of its own. Closing the contents of a set is covered only through the typing test.
- Points that could not be checked from the evidence: `introspect.json` was not regenerated by the verifier; the human checks below.
- Note from whoever ran this skill (not the verifier): after the cross-check, the three absolute paths of the worktree in `_internal` of `introspect.json` (`projectRoot`, `staticConfigPath`, `packageJsonPath`) were replaced with `.`, `./app.json` and `./package.json`, because `koba-merge` refuses a branch that names the local home path. No value that AC-3 checks was touched.
- Conditional instructions in the spec: "If the patch does not apply, stop and write a record instead of changing it." The branch taken was "applied": the reverse apply check succeeds and the branch diff is identical to the patch. No record was needed.
- Conflicts with the project's testing rules: none. No criterion asks for E2E or a screenshot; the 4-second message is tested with fake timers; the changed existing test is named in the spec (issue #174); AC-7 states the count as the merge-base total plus 12.

## Things for a human to check

- Before a release, create the App ID `com.vtakaj.kotonoha.share-extension` and the App Group `group.com.vtakaj.kotonoha` in the Apple Developer portal, and turn on App Groups for both App IDs.
- On a TestFlight build, share a sentence from Safari to Hitokotome, see 意味を足す open with the shared text as the English, add the meaning, and practise it.
- Release signing of the extension is unchecked, and nothing was built or checked on Android (both are in the spec's own Decisions).
- The new native dependency `expo-share-intent` and the changes to `app.json` (human approval required by `risk`).

## Follow-ups

- `src/App.test.tsx` "when the save fails, home says so and nothing opens": also assert the dashboard is shown, no row is saved, and 「追加できませんでした」 goes after `SHARE_MESSAGE_MS`.
- `src/App.test.tsx` share-menu tests: add a check that after the Japanese is saved on 意味を足す, reopening the phrase shows 「フレーズを直す」 (spec 110, change 4).
- `src/App.test.tsx` share-menu tests: add a test where a phrase with no Japanese sits among phrases that can be practised, and check that it is never shown as a question and not counted in today's amount (spec 110, change 5 and Decisions).
- `src/App.test.tsx` "the same text shared again…": check that `share-message` is rendered before the practice button, not only that it is outside `home-bottom`.
