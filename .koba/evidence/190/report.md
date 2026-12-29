# Evidence: spec 190 the typography tokens of the design system

- Verification: passed (koba-verify exit code 0)
- Verifier's verdict: pass
- Human approval: required (`package.json`, `package-lock.json`: two new dependencies, `@expo-google-fonts/noto-sans-jp` 0.4.4 and `@expo-google-fonts/inter` 0.4.3, about 12.1 MB of fonts; listed as irreversible in the spec)
- koba version: v0.11.0-30-gd0edfb5
- Date and time: 2026-12-29T12:07:52Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/190-typography-tokens.patch`, and the patch-id of the branch diff against the patch file | met | The reverse apply succeeded. Both patch-ids are `f6528f5ac54299b8066736b0297eaadbbb12e90d`, the id the spec names; `ac4.txt` ends with the same id after the break steps |
| AC-2 | The new tests pass | `ac2.txt`, both new test files, re-run | met | `ac2.txt`: `Tests: 8 passed, 8 total`, no failed. The tests compare exact values (`toEqual`, `toEqual([])`, null `queryByTestId`, hide call counts); every name matches the spec |
| AC-3 | Only the files in Scope change, and the existing tests change only as listed | Every AC-3 command re-run on HEAD against origin/main (9f194e1) | met | 31 files, exactly the spec's list (the spec, work-item and patch are already on main in c962a3c). Test names: 3 removed, 13 added. Removed lines: App, Challenge, ContinueIt, SceneSay 2; HomeHero 1; Practice, lookHelpers 6; appConfig 4; theme.test 3; package.json, package-lock.json 0 |
| AC-4 | The tests catch the six breaks | `ac4.txt` (steps 2 to 8) | met | `st` is `1 1` in every step. Step 2 `3 failed, 1045 passed`; step 3 `7 failed, 1041`; step 4 `2 failed, 1046`; steps 5, 6, 7 `1 failed, 1047`; 1048 tests each run; FAIL files and names as the spec lists. Final patch-id equals AC-1's; `.bak/` gone, `git status` clean apart from `.koba/evidence/190/` |
| AC-5 | The checks pass, and the tests are 8 more | `verify.log`, `baseline.txt`, `result.json` | met | `baseline.txt` (koba-run on 9f194e1): `Tests: 1040 passed`. `verify.log`: lint, type check, `Tests: 1048 passed, 1048 total`, `Test Suites: 71 passed` (+8 tests, +2 suites). `result.json`: `ok: true`, `exit_code: 0`, no uncommitted files |

## Files touched

- Added: `src/design-system/tokens/typography.ts`, `src/design-system/tokens/typography.test.ts`, `src/fonts.ts`, `src/Root.tsx`, `src/Root.test.tsx`
- Changed: `index.ts`, `package.json`, `package-lock.json`, `scripts/licenses.mjs`, `src/licenses.json`, `src/theme.ts`, `src/textStyles.ts`, `src/About.tsx`, `src/App.tsx`, `src/Challenge.tsx`, `src/ContinueIt.tsx`, `src/HomeScenes.tsx`, `src/PhraseSets.tsx`, `src/Practice.tsx`, `src/SceneSay.tsx`, `src/SceneSteps.tsx`, `src/Settings.tsx`, `src/lookHelpers.testutil.ts`, `src/theme.test.ts`, `src/appConfig.test.ts`, `src/App.test.tsx`, `src/Challenge.test.tsx`, `src/ContinueIt.test.tsx`, `src/HomeHero.test.tsx`, `src/Practice.test.tsx`, `src/SceneSay.test.tsx`
- Deleted: none
- Changes not in the spec: no (the diff is exactly the 31 files of the patch)
- Changes to tests or verification settings: tests yes, as the spec lists (3 renamed, 9 changed, the helper `lookHelpers.testutil.ts` now checks `fontFamily` and weight together; HomeHero's weight `'700'` to `'600'` follows the spec). `.koba/verify.sh`, `.koba/config.json`, lint, jest and `tsconfig` settings: no

## Screenshots

None (the spec asks for no screenshot; E2E is off the gate).

## Verifier's findings

- Weak tests:
  - `typography.test.ts`, "no file of src names a font or writes a weight itself": it only catches a string literal right after `fontFamily:` or `fontWeight:`, or a quoted `NotoSansJP_`/`Inter_` name. A face set through a constant defined in another file would pass. Enough for the AC-4 break (step 5 fails as expected), but the scan is narrow.
  - `typography.test.ts`, the fonts and licence test: `expect(file).toBeTruthy()` only checks that each font module resolves to something.
  - Neither blocks this merge.
- Points that could not be checked from the evidence:
  - Whether `npm ci` itself ran after `git apply`: the installed state is right (`npm ls` shows `@expo-google-fonts/inter@0.4.3` and `@expo-google-fonts/noto-sans-jp@0.4.4`), and lint, type check and tests pass with them.
  - `git fetch origin` could not run (no network in the sandbox); AC-1 and AC-3 were checked against the local `origin/main` (9f194e1).
- Conditional instructions in the spec:
  - "If specs 188 and 189 are not merged, do not apply" and "if `git apply --check` fails, stop and write a record": the pre-checks were re-run against origin/main (9f194e1): `radius.ts` present, `typography.ts` absent, `heavy: { fontWeight: '700' }` 1, `fontSize: 16 },` 2, `@expo-google-fonts/` 0, `git grep 'spec 190'` 0 files. The branch's patch-id equals the patch's, so it was applied as is; the fallback branch was not taken and no record was needed.
- Project testing rules: no conflict. No E2E or screenshot asked for; `Root.test.tsx` uses mocks and no timing; no double `fireEvent` press. The longest added or changed test takes 175 ms; the slowest tests using the changed helper are unchanged ones at about 1.3 s, under 40% of jest's 5 s limit.

## Things for a human to check

- On an iPhone (375 x 812), the look of home, practice, 場面で言う, 出だしチャレンジ, 続きを言う, the phrase sets, the settings and the licence screen: every text in Noto Sans JP, the English phrases of practice in Inter, the headings and other heavy text semibold (was bold), the body 15 (was 16); home still fits on one screen (spec 136) with the taller lines of Noto Sans JP.
- The launch screen stays until the fonts are loaded, and the app opens with no frame drawn in the system typeface first.
- Android (not verified yet): the semibold faces draw with no fake bold over them.
- Two new dependencies, `@expo-google-fonts/noto-sans-jp` 0.4.4 and `@expo-google-fonts/inter` 0.4.3 (MIT code, SIL OFL 1.1 fonts), add about 12.1 MB to the app; `package.json` and `package-lock.json` changed.
- AC-1 and AC-3 were checked against the local `origin/main` (9f194e1) because `git fetch` could not run in the sandbox. If the remote main has moved since, check again before merging.
- The spec's "Decisions for a human" (page titles at 20 and 22, section headings at 15 and 16, English phrases at 36, Inter only in practice, every heavy text semibold, the outline button label at 16, the 12.1 MB, the docs naming the system typeface, #773 not covered).

## Follow-ups

- src/design-system/tokens/typography.test.ts, "no file of src names a font or writes a weight itself": the scan only matches string literals after `fontFamily:`/`fontWeight:`. Consider also flagging a `fontFamily`/`fontWeight` value that does not come from `typography` or `fonts`.
