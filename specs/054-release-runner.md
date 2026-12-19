---
id: 054
title: The release workflow builds iOS with Xcode 27.2 and compares app.json with the commit before the push
status: done                 # draft / approved / done (only a human can set approved)
work_item: work-items/054-release-runner.md
irreversible: []
issues: [233]
human_check: [none before the merge; the first run is the release of build 6, and the assistant reports it on that pull request]
---

## Purpose

The release workflow of spec 053 has not run yet. Its iOS job uses `macos-15`, whose image has no Xcode 27; the builds the owner uploaded (3 to 5) were made with Xcode 27.2. This spec moves the iOS job to an image with Xcode 27.2 before the first run, and closes the three follow-ups of #233.

## Scope

- In scope: `.github/workflows/release.yml`; `src/releaseWorkflow.test.ts`
- Out of scope: the Android job's steps; the docs and decision 006 (they do not name a runner); `app.json`; `.github/workflows/koba.yml`; `.koba/`; a new npm dependency

## The changes

1. **iOS runner and Xcode.** The iOS job runs on `xcode-27` (the GitHub-hosted image with Xcode 27, listed in `actions/runner-images`). Before `npm ci`, a step selects `/Applications/Xcode_27.2.app` with `sudo xcode-select -s` and prints `xcodebuild -version`; the job fails if that path does not exist. 27.2 is pinned, not "the newest": the image's default is 27.1, and it also carries 27.3 as a release candidate, which App Store Connect does not accept for uploads
2. **Compare with the commit before the push** (#233, point 1). The `changes` job reads `app.json` at `github.event.before`, given to the script through `env`, not at `HEAD^`. If that value is all zeros or the commit cannot be fetched, it falls back to `HEAD^`. The job fetches that commit (`git fetch --depth=1 origin "$BEFORE"`) before reading it, as the checkout has only the last commits. A push of several commits then starts a release when any of them raised a number
3. **Echo through env** (#233, point 2). The test "no secret is echoed" also fails when a step's `run` has `echo` or `printf` of a variable that its `env` sets from `secrets.*` or `steps.*.outputs.access_token`, unless that output is redirected in the same line (`>` or `>>`) to a path that starts with `$RUNNER_TEMP`, `$GITHUB_OUTPUT` or `$GITHUB_ENV`
4. **Each job reads its own output** (#233, point 3). The test "each build job runs only when its number changed" asserts that the iOS job's `if:` holds `outputs.ios` and the Android job's holds `outputs.android`
5. **A test of change 1.** A new test "the iOS job uses Xcode 27.2" asserts `runs-on` is `xcode-27`, and that a step before the one with `npm ci` has `xcode-select -s /Applications/Xcode_27.2.app` and neither `|| true` nor `continue-on-error`

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | The iOS job runs on `xcode-27` and selects Xcode 27.2 before `npm ci` | `src/releaseWorkflow.test.ts`: "the iOS job uses Xcode 27.2"; `grep -c "macos-15" .github/workflows/release.yml` prints 0; `grep -c "xcodebuild -version" .github/workflows/release.yml` prints 1 or more |
| AC-2 | The `changes` job compares with `github.event.before`, with `HEAD^` as the fallback | `grep -c "github.event.before" .github/workflows/release.yml` prints 1 or more; `grep -c "0000000000000000000000000000000000000000" .github/workflows/release.yml` prints 1 or more; `grep -c 'HEAD^' .github/workflows/release.yml` prints 1 or more; a new test "the changes job reads the commit before the push through env" asserts that no step's `run` in the `changes` job contains `github.event.before`, that one step's `env` does, and that this step's `run` has `git fetch` of that variable, a `git show` of `app.json` at a ref that is that variable unless the fallback replaced it with `HEAD^` (reassigning the variable or using a second one is allowed), and the string `HEAD^` |
| AC-3 | The echo test catches a secret printed through `env` | "no secret is echoed" passes on the workflow; a new test "the echo check catches a secret printed through env" runs the same check on small workflow texts (written in block style or with quoted values, so they parse) with `env: { K: ${{ secrets.K }} }` and `run: echo "$K"` and expects a finding; on `env: { T: ${{ steps.auth.outputs.access_token }} }` with `run: echo "$T"` and expects a finding; on `run: echo "$K" > /dev/stderr` and expects a finding; and on `run: printf '%s' "$K" > "$RUNNER_TEMP/k"` and expects none |
| AC-4 | Each build job reads its own output | "each build job runs only when its number changed" asserts `iosJob.if` contains `outputs.ios` and `androidJob.if` contains `outputs.android` |
| AC-5 | Nothing else changes | `git diff --name-only origin/main...HEAD` prints only `.github/workflows/release.yml`, `src/releaseWorkflow.test.ts`, `specs/054-release-runner.md`, and files under `.koba/evidence/054/` |
| AC-6 | The checks pass | `.koba/verify.sh` passes |

## After the merge

- The first run is the merge of the pull request that raises the build numbers to 6. The assistant watches it and reports on that pull request. Whether the `xcode-27` image is available to this repository, and whether App Store Connect accepts the build, is known only then. If the iOS job waits in the queue with no runner for 30 minutes, the assistant cancels the run and fixes the label in a follow-up spec

## Decisions for a human

- None (2026-12-19: the owner merged spec 053 and asked for releases from GitHub Actions)
