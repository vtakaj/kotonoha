# Evidence: spec 053 Releases are built and uploaded by GitHub Actions

- Verification: passed (exit code 0)
- Verifier's verdict: pass
- Human approval: required (`.github/workflows/release.yml` matches the rule `.github/**`: a new workflow that signs and uploads builds)
- koba version: v0.11.0
- Date and time: 2026-12-18T19:51:14.837Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | Runs on a push to `main` that changes `app.json` and by hand, never on a pull request | "the workflow runs on main when app.json changes, and by hand" asserts `branches` equals `['main']`, `paths` holds `app.json`, `workflow_dispatch` exists, and neither `pull_request` nor `pull_request_target` is present | met | `npx jest src/releaseWorkflow.test.ts`: 6/6 passed; `verify.log`: 28 suites and 418 tests passed at HEAD `d1286b4`, nothing uncommitted |
| AC-2 | Only the changed platform builds after a push; both by hand | "each build job runs only when its number changed" checks `needs`, `workflow_dispatch` and `needs.<first>.outputs.*` in each `if`; greps: `expo.ios.buildNumber` 3, `expo.android.versionCode` 3 | met | Re-run passed; grep output |
| AC-3 | Environment `release`; read-only permissions; no overlapping runs | "the build jobs use the environment release and read-only permissions" checks `environment: release` on both build jobs, top-level permissions `{contents:'read'}`, no `write`/`write-all`, `cancel-in-progress` false | met | Re-run passed; `.github/workflows/release.yml` lines 13–18, 65, 126 |
| AC-4 | Every action pinned to a full SHA; only `actions/*` and `google-github-actions/auth` | "the actions are pinned and few" uses the spec's regex and checks `google-github-actions/auth` is used once; pinned-with-comment grep 8 equals `uses:` count 8 | met | Re-run passed; grep output |
| AC-5 | iOS job follows change 2 | Greps: `CODE_SIGNING_ALLOWED=NO` 1, `allowProvisioningUpdates` 1, `authenticationKeyIssuerID` 1, `EXPORT SUCCEEDED` 1, export plist 1, `LC_ALL=en_US.UTF-8` 1, `teamID` 1, `RUNNER_TEMP` 11 | met | grep output; workspace and scheme `Hitokotome` match `docs/release-ios.md`; the plist has `destination: upload` |
| AC-6 | Android job follows change 3, in the API's order | Greps: `bundleRelease` 1, `ORG_GRADLE_PROJECT_kotonohaUploadStoreFile` 1, package name 2, `tracks/internal` 1, Japanese release note 1; "the Play upload goes edit, bundle, track, commit" checks the order and `"completed"` | met | Re-run passed; property names match `docs/release-android.md` lines 35–47 |
| AC-7 | No secret value, team ID or home path; nothing echoes a secret | "no secret is echoed" exists; the four `git diff -G` commands printed nothing; `private_keys` 0; extra `grep -E "[A-Z0-9]{10}"` over the changed files finds nothing | met | Command output; re-run passed |
| AC-8 | Decision 006 updated in both languages | Counts 2, 2, 0, 1, 1, 1, 1 as required | met | grep output; the diff of both decision files matches change 5 |
| AC-9 | The four release docs updated | `release.yml` 1 in each; `fallback` 2 and 2; 「代わりの手順」 2 and 2; `ASC_API_KEY_P8` 1 and 1; `ANDROID_UPLOAD_KEYSTORE_BASE64` 1 and 1 | met | grep output; the doc diffs list secret names only |
| AC-10 | Nothing else changes | `git diff --name-only origin/main...HEAD` lists exactly the 8 allowed files; `origin/main` `d84d934` is the merge base | met | Command output |
| AC-11 | The checks pass | `.koba/verify.sh` ran lint, type check and unit tests; E2E skipped by design | met | `verify.log`, `result.json` (`ok: true`, `exit_code: 0`, head `d1286b4`) |

## Files touched

- Added: `.github/workflows/release.yml`, `src/releaseWorkflow.test.ts`
- Changed: `docs/release-ios.md`, `docs/release-ios.ja.md`, `docs/release-android.md`, `docs/release-android.ja.md`, `docs/decisions/006-release-and-signing.md`, `docs/decisions/006-release-and-signing.ja.md`
- Changes not in the spec: no (`app.json`, `package.json`, `.koba/` and `.github/workflows/koba.yml` are untouched)
- Changes to tests or verification settings: no (a new test is added; `.koba/verify.sh`, `.koba/config.json`, lint settings, Jest config and existing tests are unchanged)

## Screenshots

None (the spec asks for none; E2E is off the gate).

## Verifier's findings

- Weak test, "no secret is echoed" (AC-7): it only flags a line that has both `secrets.` and `echo`/`printf`. A secret first put into `env` and then printed with `echo "$VAR"` would not be caught, and that is how this workflow passes secrets in. The workflow does not do this today (the `printf` calls write to files), but the test does not guard against it.
- Weak test, "each build job runs only when its number changed" (AC-2): it accepts any output name and only checks that the two `if:` lines differ. It would not notice the iOS job reading the `android` output. The AC-2 greps do not cover this either.
- Weak test, "the build jobs use the environment release…" (AC-3): it finds the build jobs by whether they have an `environment`. If a build job lost its environment, the test would still fail, but only through the "length is 2" check. It works, but indirectly.
- Could not be checked from the evidence: what the workflow does at run time (signing, the Apple and Google API calls, the runner's Xcode). The spec says so.
- Conditional instructions in the spec:
  - Change 7 ("if Expo stops installing it [js-yaml], the test fails and a follow-up decides"): not taken. `npm ls js-yaml` shows 4.3.3 installed through `expo › @expo/cli › @expo/xcpretty`, and the test passed. No record was needed, and `.koba/log/` has none.
  - "After the merge" (the assistant watches the first real run and reports on that pull request): happens after the merge and cannot be checked now.

## Things for a human to check

- From the spec's `human_check`: none before the merge, which approves the workflow only; the first run after the merge is the real check, and the assistant reports it on the pull request that raises the build numbers.
- Review `.github/workflows/release.yml` before merging (`human_review: true`):
  - the pinned SHAs belong to the versions named in the comments (`actions/checkout` v7.0.1, `actions/setup-node` v7.2.0, `actions/setup-java` v6.3.0, `google-github-actions/auth` v3.0.0); the verifier could not check this offline
  - `runs-on: macos-15` has an Xcode version that App Store Connect accepts
- The first run cannot be undone: the next merge that raises a build number uploads to TestFlight and Google Play internal testing, and that number is used up.

## Follow-ups

- `.github/workflows/release.yml`, `changes` job: it compares `app.json` with `HEAD^` (`fetch-depth: 2`), not with `github.event.before`. A push that carries several commits (a rebase merge, or a direct push) misses a build-number change made in any commit other than the last.
- `src/releaseWorkflow.test.ts`, "no secret is echoed" (AC-7): it misses a secret printed through an `env` variable (`echo "$ASC_API_KEY_P8"`). Make it also flag `echo`/`printf` of the env variables that are set from `secrets.*`, unless the output is redirected to a file.
- `src/releaseWorkflow.test.ts`, "each build job runs only when its number changed" (AC-2): assert that the iOS job's `if:` reads the `ios` output and the Android job's reads the `android` output, not just that the two differ.
