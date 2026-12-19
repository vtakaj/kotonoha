---
id: 055
title: The Android release docs list the setup the workflow needs, and a failed Play call leaves its error in the log
status: done                 # draft / approved / done (only a human can set approved)
work_item: work-items/055-release-followups.md
irreversible: []
issues: [238]
human_check: [none before the merge; the next release run shows the change, and a failed Play call is checked only when one fails]
---

## Purpose

The first run of the release workflow (build 6, #237) failed four times on Android before it uploaded. Three of the fixes were settings outside the repository that no doc names, and one failure showed only `curl: (22) ... 403` because the response went into `jq`. This spec closes #238.

## Scope

- In scope: `docs/release-android.md` and `docs/release-android.ja.md` (the section on the workflow); `.github/workflows/release.yml` (the four Play steps); `src/releaseWorkflow.test.ts`
- Out of scope: the iOS job; `google-github-actions/auth` stays (change 3); decision 006; `app.json`; `.koba/`; a new npm dependency

## The changes

1. **Docs.** In the section "By the workflow" of `docs/release-android.md`, after the list of secrets, a list "Setup outside the repository, done once" with the four settings the first run needed:
   - the Google Cloud project of the service account has the IAM Service Account Credentials API and the Google Play Android Developer API enabled
   - the service account has the role "Service Account Token Creator" on itself (`google-github-actions/auth` with `token_format: access_token` makes the token through that API)
   - in Play Console, "Users and permissions", the service account has this app under "App permissions" with "Release apps to testing tracks"
   - the passwords in the secrets are the values in `~/.gradle/gradle.properties`, registered without spaces around `=` and without a line end
   No e-mail address, project ID or project number is written. `docs/release-android.ja.md` gets the same list, under 「リポジトリの外の設定（一度だけ）」. The role and the permission are named by their English labels in both files (the Japanese labels of the consoles are not checked here); the Japanese list says the passwords are registered 「`=`の前後に空白を入れず、改行も入れない」
2. **Errors from Play.** Each of the four Play steps writes the response body to a file in `$RUNNER_TEMP` (`curl -o`) and reads the HTTP status (`-w '%{http_code}'`), not `--fail-with-body` piped into `jq`. When the status is not 2xx, the step prints the status and the body, then exits with 1. The body of an error from Google does not hold the access token; the token is never printed. `jq` then reads the file
3. **The token stays as it is.** Getting the token from the key directly (a signed JWT) would remove the role in change 1, item 2, and the action. Not done here: the present way works since build 6, and the change could be checked only by a real release. #238's third point is closed with this reason

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | The English doc lists the four settings | In `docs/release-android.md`: `grep -c "Setup outside the repository"` prints 1; `grep -c "iamcredentials\|IAM Service Account Credentials API"` prints 1 or more; `grep -c "Google Play Android Developer API"` prints 1 or more; `grep -c "Service Account Token Creator"` prints 1 or more; `grep -c "Release apps to testing tracks"` prints 1 or more; `grep -c "without spaces around"` prints 1 or more |
| AC-2 | The Japanese doc lists the same four | In `docs/release-android.ja.md`: `grep -c "リポジトリの外の設定"` prints 1; `grep -c "IAM Service Account Credentials API"` prints 1 or more; `grep -c "Google Play Android Developer API"` prints 1 or more; `grep -c "Service Account Token Creator"` prints 1 or more; `grep -c "Release apps to testing tracks"` prints 1 or more; `grep -c "前後に空白を入れず"` prints 1 or more |
| AC-3 | No account detail is in the docs | `git diff -G "gserviceaccount|kotonoha-[0-9]|[0-9]{12}" --name-only origin/main...HEAD -- docs` prints nothing |
| AC-4 | Every Play call keeps its response and fails with it | A new test "each Play call prints the error body and fails" asserts that exactly four steps of the Android job have `$PLAY_API` or `$PLAY_UPLOAD_API` in their `run`, and for each: the `run` has `curl` with `-o "$RUNNER_TEMP/`, has `%{http_code}`, has no `--fail-with-body`, has a check of the status against `2` (for example `2??` or `^2`), has an `echo` of the variable that holds the status and a `cat` of the same `$RUNNER_TEMP/` file before its `exit 1`; and in the edit and bundle steps, `jq` reads that `$RUNNER_TEMP/` file |
| AC-5 | The order of the Play calls and the rest of the workflow do not change | "the Play upload goes edit, bundle, track, commit" and all other existing tests pass; `git diff origin/main...HEAD -- src/releaseWorkflow.test.ts \| grep -c '^-[^-]'` prints 0 (no line of the existing tests is removed or changed) |
| AC-6 | The token is not printed | "no secret is echoed" and "the echo check catches a secret printed through env" pass; `grep -c 'echo "\$PLAY_ACCESS_TOKEN\|cat .*token' .github/workflows/release.yml` prints 0 |
| AC-7 | Nothing else changes | `git diff --name-only origin/main...HEAD` prints only `.github/workflows/release.yml`, `src/releaseWorkflow.test.ts`, `docs/release-android.md`, `docs/release-android.ja.md`, `specs/055-release-followups.md`, and files under `.koba/evidence/055/` |
| AC-8 | The checks pass | `.koba/verify.sh` passes |

## After the merge

- The next release run uses the new Play steps. The assistant watches it and reports on that pull request

## Decisions for a human

- None (2026-12-19: the owner asked to clear #238)
