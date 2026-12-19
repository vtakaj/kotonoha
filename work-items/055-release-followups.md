# Work item 055: Follow-ups from the first release run

## Request

On 2026-12-19 the owner asked to clear #238, the follow-ups from the first run of the release workflow (build 6).

## What we know

- Run 50416993452: iOS passed the first time. Android failed in attempts 1 to 4 and passed in attempt 5. The causes, in order: the key password secret; the IAM Service Account Credentials API not enabled; no "Service Account Token Creator" on the service account itself; the service account had no app in Play Console's "App permissions" (HTTP 403 on the edit).
- In attempt 4 the log had only `curl: (22) The requested URL returned error: 403`: `--fail-with-body` wrote the body to stdout, which went into `jq`.

## Decisions

1. Write the four settings in the Android release docs, with no account details.
2. Keep error bodies of Play calls in the log.
3. Keep `google-github-actions/auth` (it works now; a JWT change could be checked only by a real release).
