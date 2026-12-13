# Evidence: spec 023 the app icon and the launch screen in the new look

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: required (`app.json`, `package.json`, `package-lock.json`: the new dependency `expo-splash-screen`, which adds native code, and the launch screen and icon settings)
- koba version: v0.10.2
- Date and time: 2026-12-13T14:54:45Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The app icon is the prepared image | Ran `cmp specs/assets/023/icon.png assets/icon.png`; looked at the image | met | No output. The image is a green leaf on indigo |
| AC-2 | The three Android icon images are the prepared images | Ran `cmp` on foreground, background and monochrome | met | No output for any of the three |
| AC-3 | The image of the launch screen is the prepared image | Ran `cmp specs/assets/023/splash-icon.png assets/splash-icon.png` | met | No output |
| AC-4 | The `expo-splash-screen` plugin entry is as in the spec, and `expo-font` is unchanged | Diff of `app.json`, the first test in `src/appConfig.test.ts`, `src/theme.ts`; re-ran `npx jest src/appConfig.test.ts` | met | The expected value is the spec's object, compared with `toEqual`; it also checks that `palette.ground` is `#1E1B4B` and that there are two plugin entries. The diff does not touch the `expo-font` entry; it only adds the new one. Both tests pass |
| AC-5 | The adaptive icon background is `#1E1B4B`; the image paths and `expo.icon` are unchanged | The diff (one line, `#E6F4FE` to `#1E1B4B`) and the second test | met | The four paths and the colour are compared exactly, and the five files are checked to exist. The test passes |
| AC-6 | `expo-splash-screen` is in dependencies at `~58.0.15` and installed | Diff of `package.json` and `package-lock.json`; ran `npm ls expo-splash-screen` and `npm ci --dry-run` | met | Prints `expo-splash-screen@58.0.15`. `npm ci --dry-run` exits with code 0 (cache in the scratchpad, registry.npmjs.org allowed) |
| AC-7 | No change outside the allowed set | Ran `git diff --name-only origin/main...HEAD` (origin/main = main = a9c899f) | met | Outside the allowed files only `.koba/log/2026-12-13-04.md` changed, which is under the excluded `.koba/**` |
| AC-8 | The checks pass, and no base test is removed or renamed | `.koba/evidence/023/verify.log` and `result.json`; ran `git diff --name-only origin/main...HEAD -- src ":!src/appConfig.test.ts"`; compared the number of test files with main | met | Lint, type check and unit tests pass (14 suites, 207 tests), `exit_code: 0`. The src command prints nothing. Test files: 13 on main, 14 at HEAD |

## Files touched

- Added: `src/appConfig.test.ts`, `.koba/log/2026-12-13-04.md`
- Changed: `app.json`, `package.json`, `package-lock.json`, `assets/icon.png`, `assets/android-icon-foreground.png`, `assets/android-icon-background.png`, `assets/android-icon-monochrome.png`, `assets/splash-icon.png`
- Changes not in the spec: no (`.koba/log/2026-12-13-04.md` is the record the spec's conditional instruction asks for)
- Changes to tests or verification settings: no (no diff in `.koba/verify.sh`, `.koba/config.json`, `.claude/`, lint, jest or tsconfig settings)

## Screenshots

None. The spec asks for no screenshot in this run (see `CLAUDE.md`); the two `human_check` points are to be shown by screenshots attached to the pull request.

## Verifier's findings

- Weak test, AC-4: for `expo-font` the test compares only the `fonts` array. A key added to its options would not be caught, which is slightly looser than "the entry is unchanged". The verifier checked directly that this diff does not touch the entry.
- `verify.log` does not list test names. The verifier re-ran the file and saw that the two new tests ran and passed.
- Conditional instruction in the spec: if `npx expo install` cannot reach the network from the sandbox, use `npm install expo-splash-screen@~58.0.15 --cache ...` and write a `kind: note` record. The fallback (npm install) was taken. Basis: `.koba/log/2026-12-13-04.md` (`kind: note`, spec 023) says expo install failed because the proxy denied api.expo.dev and reactnative.directory, and names the npm command used. Weak point: only this record shows that expo install failed; its output is not kept in the evidence folder. It agrees with the earlier record 2026-12-13-02, and the `resolved` fields in the lockfile point at registry.npmjs.org, so the install result is consistent.
- No conflict with the project's test rules: no E2E or screenshot is asked for, in line with the decision of 2026-12-13 in `CLAUDE.md`. The new tests read only `app.json` and whether the files exist.

## Things for a human to check

- `human_check`: the icon on the home screen of the iOS simulator is the green leaf on indigo
- `human_check`: at launch the screen is indigo with the leaf in the middle, not white. The spec says the session that started `koba-run` builds the app and attaches screenshots of both to the pull request; this run's evidence has none
- `irreversible: [dependencies]`: the new package `expo-splash-screen`, with native code, is added
- For reference: `assets/splash-icon.png` has a transparent background (the verifier looked at it on white). On the launch screen it sits on the `backgroundColor` `#1E1B4B`

## Follow-ups

- AC-4: "the launch screen is the leaf on the ground colour" in `src/appConfig.test.ts` compares only `font[1].fonts` for `expo-font`. Comparing the whole entry with `toEqual` would also catch an added option.
