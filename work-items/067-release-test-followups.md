# Work item 067: The follow-ups of specs 054 and 055

## Request

The verifiers of specs 054 (#236) and 055 (#241) left points about the release workflow tests. The owner asked to work through the issues without stopping for questions.

## What we know

- Each Play call in `.github/workflows/release.yml` has the form `if [[ ! "$STATUS" == 2?? ]]; then echo …; cat …; exit 1; fi`.
- The changes job reads `github.event.before` through the env key `BEFORE` and runs `git show "$BEFORE:app.json"`.
- The keystore step pipes a secret into `base64 --decode > "$RUNNER_TEMP/…"`. A split at a single `|` reports it, so pipelines must stay whole.
- With the three changes, the 10 tests pass on main (tried locally before writing the spec).

## Decisions

1. Keep the workflow as it is; only the tests change.
2. The first point of #236 (`grep -cF` in specs) is a rule for writing specs; close it in the issue.
