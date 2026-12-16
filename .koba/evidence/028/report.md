# Evidence: spec 028 Android release signing for Google Play

- Verification: passed (koba-verify exit code 0)
- Verifier's verdict: pass
- Human approval: required (`app.json`, rule `app.json`)
- koba version: v0.11.0
- Date and time: 2026-12-16T06:23:48Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | `versionCode` 1, package and version unchanged | `app.json` adds `android.versionCode: 1`. `package` and `version` are unchanged. | met | `src/appConfig.test.ts`, "the Android release settings are set for Google Play", asserts the three exact values with `toBe`. It passes in `verify.log` and in the verifier's re-run (229/229). |
| AC-2 | Plugin appended at the end of `expo.plugins` | The `app.json` diff only adds `"./plugins/with-release-signing"` at the end of `plugins`. | met | "the release signing plugin is the last plugin and the others are unchanged" checks the last entry, and checks `slice(0, -1)` with `toEqual` against the two existing entries. It has no fixed count. It passes. |
| AC-3 | Release signing from the four Gradle properties, debug fallback, failure on a missing property | `plugins/with-release-signing.js` exports `patchBuildGradle`. Run on the fixture, it adds `signingConfigs.release`, which reads the four properties and throws `GradleException` naming the missing property. The release build type uses the `findProperty('kotonohaUploadStoreFile') ? release : debug` ternary. The debug build type is unchanged. | met | `src/releaseSigning.test.ts` covers: the release config reads the four properties; the ternary; debug blocks equal to the fixture's; running twice gives the same text (`toBe`). All pass. The missing-property message is only checked as text, not run in Gradle; the spec's verification method allows that. |
| AC-4 | Prebuild fails clearly if the expected blocks are missing | The plugin throws `with-release-signing: ...` when the blocks are missing. | met | Three tests, all passing: no blocks at all; no release build type; the release build type not signing with debug. Each expects `toThrow(/with-release-signing/)`. |
| AC-5 | Real prebuild output holds the expected strings | `.koba/evidence/028/prebuild-grep.txt` | met (rests on the implementer's report, as the spec says) | It has `versionName "0.9.0"` (line 96), `kotonohaUploadStoreFile` (108, 111, 114, 128) and `signingConfigs.release` (128). The line numbers match the plugin's output on the committed fixture. The prebuild was not re-run, and the spec does not ask for it. |
| AC-6 | Release steps in English and Japanese | Both docs read. Numbered steps in order: `keytool -genkeypair` (1), `versionCode` (3), `expo prebuild -p android --clean` (4), `app:bundleRelease` (5), `keytool -printcert -jarfile` (6). | met | Both files have `-keyalg RSA -keysize 2048`, `gradle.properties`, `ORG_GRADLE_PROJECT_` and `Play App Signing`, and neither has `eas build` or `eas submit`. The backup sentence, the reset sentence and step 7 (Play App Signing, Google generates the key) are in both. The Japanese file has the same commands in the same order and matches the English. |
| AC-7 | No secrets, home paths or key files; `.gitignore` covers key files | Each `git diff -G` command in the spec run. | met | The `/Users/`, `/home/`, `Password=[^$<"']`, email and fingerprint checks all print nothing. `check-ignore` succeeds for `a.keystore`, `a.jks` and `a.p12`. The diff adds no key files. All four `Password=` lines are `<password>`. The fixture holds no absolute path; the docs use `$HOME` and `/path/to/`. |
| AC-8 | No test removed or renamed except the one replaced | The `it`/`test`/`describe` checks run. | met | They list only `src/appConfig.test.ts` and the new `src/releaseSigning.test.ts`. In the `appConfig` diff, only `the Android block has no versionCode` is removed. The splash test keeps its name and only loses `toHaveLength(2)`, and the AC-2 test is added. |
| AC-9 | The checks pass | `.koba/verify.sh` | met | `verify.log` shows lint, type check, and 15 suites with 229 tests passing; `result.json` shows `ok: true` at head `e252a73`. The verifier's re-run gave the same result. |

## Files touched

- `.gitignore`
- `app.json`
- `docs/release-android.ja.md`
- `docs/release-android.md`
- `plugins/with-release-signing.js`
- `src/__fixtures__/build.gradle`
- `src/appConfig.test.ts`
- `src/releaseSigning.test.ts`
- Changes not in the spec: no (the 8 changed files are exactly the files listed under "Scope")
- Changes to tests or verification settings: yes, as the spec asks: `the Android block has no versionCode` is replaced by the AC-1 test, and the `toHaveLength(2)` assertion is removed from the splash test. `.koba/`, `package.json`, the lint, tsconfig and jest configs, and CI are unchanged.

## Screenshots

None (E2E is off the gate; the spec asks for no screenshot).

## Verifier's findings

- Weak test: `src/releaseSigning.test.ts`, "fails the Gradle build naming the property that is missing when the store file is set", only checks that the text has `GradleException` plus a loose interpolation pattern, `/\$\{?(it|name|prop)\}?/`. Nothing runs the Groovy, so nothing proves that the build really fails and names the property. The spec's verification method only asks for text checks, so this does not block the merge.
- The AC-2 test writes the expected earlier plugin entries as literals instead of reading `origin/main`. Acceptable here, because the `app.json` diff shows those entries unchanged.
- Points that could not be checked from the evidence: AC-5 rests on the implementer's prebuild output; nothing has run a real `./gradlew app:bundleRelease` with or without the properties.
- Conditional instructions in the spec: none.
- Conflicts with the project's testing rules: none.

## Things for a human to check

- The owner uploads the AAB to the internal testing track and installs the app from Google Play on an Android device or emulator, and states the result in a comment on the pull request (spec `human_check`).
- Uploading to Google Play cannot be undone: each `versionCode` value can be used only once, and the first upload registers the upload key for this app.
- AC-5 rests on evidence the implementer produced. Nothing has yet run a real `./gradlew app:bundleRelease` with or without the properties.
- `app.json` changed, so the change needs human approval.

## Follow-ups

- `src/releaseSigning.test.ts`, "fails the Gradle build naming the property that is missing...": add a check that actually runs the build with `kotonohaUploadStoreFile` set and one property missing, and asserts that the failure message names that property. Today only the generated text is pattern-matched.
