# Evidence: spec 042 the app is called Hitokotome

- Verification: passed (exit code 0)
- Verifier's verdict: pass
- Human approval: required (`app.json`, rule `app.json`: the display name of the app changes)
- koba version: v0.11.0
- Date and time: 2026-12-17T13:00:58Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | `expo.name` is 「Hitokotome」; slug, bundle identifier and package unchanged | `app.json`; `src/appConfig.test.ts` "the app is called Hitokotome" | met | The diff changes only `name`. The new test checks all four values against exact strings. `verify.log`: 25 suites, 320 tests passed at HEAD 17f3354; the verifier's re-run of the two test files: 109 passed |
| AC-2 | The header is 「Hitokotome」, role `header`, heavy 24 in `palette.text`; no screen shows 「kotonoha」 | `src/App.tsx` header text; existing header tests and the new test "no screen shows kotonoha" in `src/App.test.tsx` | met | `App.tsx` changes only the text inside the same `accessibilityRole="header"` Text. Existing tests use 'Hitokotome' for the role, fontSize 24 and `expectText(..., 'text', 'heavy')`. The new test walks the list, phrase sets (through settings), registering, pasting (input and preview), editing and practice after reveal, and passed |
| AC-3 | `e2e/smoke.yaml` asserts 「Hitokotome」 | The spec's greps | met | They print 1 and 0 |
| AC-4 | The release steps name the new workspace | The spec's greps, on each doc separately | met | Both `docs/release-ios.md` and `docs/release-ios.ja.md` print 0 / 1 / 1 / 2 |
| AC-5 | Earlier tests still pass; existing tests change only as change 3 says | `'kotonoha'` left in `src/App.test.tsx`; changed test files; test run | met | Only line 2534 still has it, inside the new test. Changed test files are exactly `src/App.test.tsx` and `src/appConfig.test.ts`. Every hidden-header check (`queryByText`) was renamed one for one. `npm run test` passed (`verify.log` and re-run) |
| AC-6 | Nothing else changes | The spec's `git diff --stat` on the protected paths; diff of `e2e` | met | No diff on the protected paths. Under `e2e/`, only `e2e/smoke.yaml` changed. `kotonoha.db` and `kotonohaE2eNoDefaultSet` are unchanged |

## Files touched

- Changed: `app.json`, `docs/release-ios.ja.md`, `docs/release-ios.md`, `e2e/smoke.yaml`, `src/App.test.tsx`, `src/App.tsx`, `src/appConfig.test.ts`
- Changes not in the spec: no (the 7 files match the scope exactly; `uncommitted` in `result.json` is empty)
- Changes to tests or verification settings: tests yes (as change 3 says, plus the new tests of AC-1 and AC-2); verification settings no (`.koba/`, lint, Jest, TS settings and `package.json` unchanged; no assertion removed or loosened)

## Screenshots

None. E2E is off the gate; the spec's `human_check` assigns the simulator screenshots to the operator on the pull request.

## Verifier's findings

- Weak tests: the test "no screen shows kotonoha" uses `queryByText('kotonoha')`, an exact full-text match, so it would not catch "kotonoha" inside a longer string. It is also never run on the settings screen itself: it checks only after `openSets()` has gone through settings to phrase sets. The existing test "the settings screen" checks only that 'Hitokotome' is absent there. Neither affects this change, because no source text outside storage contains "kotonoha".
- Points that could not be checked from the evidence: the name under the app icon and the header on a real build (no E2E run, no screenshots). An existing local `ios/` folder still holds `kotonoha.xcworkspace` until `npx expo prebuild --clean`; the smoke flow has not been run by hand against the new build.
- Conditional instructions in the spec:
  - Precondition "if `src/Settings.tsx` does not exist, record it and stop": the file exists, so the "continue" branch was taken; no record was needed.
  - AC-2 "phrase sets when spec 041 is merged": `src/PhraseSets.tsx` exists and the new test covers phrase sets (`openSets()`).
- Conflicts with the project's testing rules: none. The smoke flow is checked only with grep; the practice step uses Jest fake timers.

## Things for a human to check

- On the simulator: the home screen with 「Hitokotome」 in the header, and the name under the app icon on the iPhone home screen (the operator attaches screenshots in a comment on the pull request)
- Decisions for a human:
  - Only the shown name changes; the bundle identifier, the package and the slug stay `kotonoha`
  - The header reads 「Hitokotome」 with a capital H
  - The names in App Store Connect and Play Console are set by the owner outside the repository
- Run `npx expo prebuild --clean` before the first local build, so the E2E script does not pick up the old `kotonoha.xcworkspace`

## Follow-ups

- In the `src/App.test.tsx` test "no screen shows kotonoha", add a check on the settings screen itself, before it goes on to phrase sets. Also consider a substring match (`queryByText(/kotonoha/i)`) so the name cannot reappear inside a longer string.
