# Evidence: spec 031 the app icon and the launch screen in look A

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: required (`app.json` changed: rule `app.json`)
- koba version: v0.11.0
- Date and time: 2026-12-16T07:47:53Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The app icon is the prepared image | `cmp specs/assets/031/icon.png assets/icon.png`, re-run | met | It printed nothing. The new test "the icon images are the prepared ones" makes the same comparison and passes. The image is 1024x1024 RGB and shows the outlined green leaf on yellow |
| AC-2 | The Android foreground and background images are the prepared images; the monochrome image is unchanged | Both `cmp` commands and `git diff --name-only origin/main...HEAD -- assets/android-icon-monochrome.png`, re-run | met | All three printed nothing |
| AC-3 | The image of the launch screen is the prepared image | `cmp specs/assets/031/splash-icon.png assets/splash-icon.png`, re-run | met | It printed nothing. The image is 1024x1024 RGBA, transparent around the leaf |
| AC-4 | The `expo-splash-screen` entry is exact and its colour equals `palette.ground`; `expo-font` unchanged | `src/appConfig.test.ts`: "the launch screen is the leaf on the ground colour" (name unchanged from main) | met | `toEqual` on `{ backgroundColor: '#F3F5F9', image: './assets/splash-icon.png', imageWidth: 160 }`, then `toBe(palette.ground)` (`src/theme.ts:6` is `#F3F5F9`). The `expo-font` assertion is unchanged. Passes in verify.log |
| AC-5 | `adaptiveIcon.backgroundColor` is `#FFD84D` and equals `palette.sticker1`; paths unchanged; five files exist | `src/appConfig.test.ts`: "the icons point at the images in assets" | met | `toBe('#FFD84D')` and `toBe(palette.sticker1)` (`src/theme.ts:18` is `#FFD84D`). Path and existence assertions unchanged. Passes |
| AC-6 | `#1E1B4B` no longer appears in `app.json` | `grep -c 1E1B4B app.json` | met | It printed 0 |
| AC-7 | Nothing else changes | The AC-7 `git diff --name-only` command | met | It printed nothing |
| AC-8 | The checks pass, no test is removed, assertions replaced as specified, new byte comparison test | verify.log, `git grep -c` test counts, the test diff | met | Lint and type check clean; 250 of 250 tests in 16 suites passed. 7 tests on origin/main, 8 on HEAD. Only the spec 030 indigo / not-equal-to-ground assertions were removed, replaced by the AC-4 and AC-5 equalities. In "the release signing plugin is the last plugin…" the only change is the expected splash colour, which AC-4 requires |

## Files touched

- Changed: `app.json`, `assets/android-icon-background.png`, `assets/android-icon-foreground.png`, `assets/icon.png`, `assets/splash-icon.png`, `src/appConfig.test.ts`
- Changes not in the spec: no
- Changes to tests or verification settings: tests yes (as the spec asks: the AC-4/AC-5 assertions replaced, the splash colour in the plugin-list test updated, one new test); verification settings no

## Screenshots

None (E2E is off the gate; the home screen and the launch screen are covered by `human_check`).

## Verifier's findings

- Weak tests: in "the icon images are the prepared ones", `expect(actual.equals(prepared)).toBe(true)` sits inside a loop, so a failure does not say which file differs. The comparison itself is strict; this is only about diagnostics
- Points that could not be checked from the evidence: none beyond `human_check`
- Conditional instructions: AC-4 "if spec 030 renamed it, it is renamed back" — the test name on main is already "the launch screen is the leaf on the ground colour", so no rename was needed

## Things for a human to check

- `human_check`: on the iOS simulator, the home screen icon is the outlined green leaf on yellow; at launch the light screen with the same leaf appears and then the light top screen, with no indigo flash. Remove and reinstall the app first, because the old launch screen can stay in the simulator's cache. Attach screenshots of both in a comment on the pull request
- Android is not looked at in this spec (decided in the spec)

## Follow-ups

- `src/appConfig.test.ts` "the icon images are the prepared ones": put the file name in the failure message (for example, compare `{ name, equal }` objects), so a failure shows which of the four images is different.
