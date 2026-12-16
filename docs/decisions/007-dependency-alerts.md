English | [日本語](007-dependency-alerts.ja.md)

# Decision 007: Dependency alerts are cleared by overriding versions; dismissing an alert is the owner's call

Status: the decisions were approved by the owner through the merge of the pull request of spec 022. The assistant wrote this record from that spec on 2026-12-16; the merge of the pull request that adds this file approves it as a record.

## Decision

1. A dependency alert is cleared with `overrides` in `package.json`, which makes every copy use a version without the weakness. Today these are `glob`, `minimatch` and `css-what`
2. Dismissing an alert as not reachable is another way; the assistant does not use it. Whether to dismiss one is the owner's call

## Accepted

- The overriding versions are newer major versions than the parent packages ask for. The checks passed, but a path that no check runs could behave differently
- When a parent package releases a version that fixes it on its own, the override should be removed. Nothing reminds anyone of this; it is checked when the dependencies are reviewed

## Not decided here

- Dependabot's automatic pull requests and automatic merges (the owner decides)
