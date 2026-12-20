---
id: 067
title: The release workflow tests check the error branch of each Play call, the ref of git show, and each command of a line for an echoed secret
status: approved             # draft / approved / done (only a human can set approved)
work_item: work-items/067-release-test-followups.md
irreversible: []
issues: [241, 236]
human_check: []
---

## Purpose

The test follow-ups of specs 055 (#241) and 054 (#236) are closed: three checks of `src/releaseWorkflow.test.ts` that pass too easily are made strict. The workflow itself does not change. The first point of #236 (write such greps with `grep -cF`) is a rule for writing specs, not a code change, and is closed in the issue.

## Scope

- In scope: `src/releaseWorkflow.test.ts` only
- Out of scope: `.github/workflows/release.yml` and any other file

## The changes

1. **The error branch of each Play call** ("each Play call prints the error body and fails"). Instead of looking for `echo` and `cat` anywhere before the first `exit 1`, the test takes the body of the branch `if [[ ! "$<status>" == 2?? ]]; then` … `fi` (with `<status>` the variable assigned from `curl`) and asserts that this body is found, and that it contains the `echo` of `$<status>`, `cat "<out>"` and `exit 1`. The other asserts of the test stay.
2. **The ref of `git show`** ("the changes job reads the commit before the push through env"). `expect(run).toMatch(/git show "?\$\{?[A-Za-z_]+\}?:app\.json/)` becomes a match of `git show "?` followed by the existing `ref` (the env key that holds `github.event.before`) and `:app\.json`.
3. **Each command of a line** (`echoFindings`). A line is split into its commands at `;`, `&&` and `||` (a pipeline `|` stays one command, because its output goes where its last command sends it). A command is a finding when it has `echo` or `printf`, uses a secret variable, and has no safe redirect of its own (`RUNNER_TEMP`, `GITHUB_OUTPUT`, `GITHUB_ENV`); the line is reported once. "the echo check catches a secret printed through env" gains five cases:
   - `echo "$K"; echo done > "$RUNNER_TEMP/k"` → one finding
   - `printf '%s' "$K" > "$RUNNER_TEMP/k" && echo "$K"` → one finding
   - `printf "%s" "$K" | base64 --decode > "$RUNNER_TEMP/k"` → no finding (the form the workflow uses for the keystore)
   - `false || echo "$K"` → one finding
   - `echo "$K"; echo "$K"` → one finding (the line once)

   "no secret is echoed" calls `echoFindings` on the real workflow and is affected by this change; its code stays as it is and it still passes.

(All three changes were tried on main before writing this spec: the 10 tests pass. Splitting at a single `|` as well makes "no secret is echoed" fail on the keystore line, which is why pipelines stay whole.)

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | The Play test reads the error branch | "each Play call prints the error body and fails" builds the branch body from `if [[ ! "$…" == 2?? ]]; then` up to `fi`, asserts it is defined, and asserts the `echo`, the `cat` and `exit 1` on that body; `run.indexOf('exit 1')` is gone |
| AC-2 | git show is tied to the env key | "the changes job reads the commit before the push through env" matches `git show` with the `ref` built from the env key; the pattern `[A-Za-z_]+\}?:app` is gone |
| AC-3 | echoFindings checks each command | `echoFindings` splits each line at `;`, `&&` and `||` and not at a single `|`; the test "the echo check catches a secret printed through env" contains the five cases of change 3 with the results given there |
| AC-4 | Only the test file changes | `git diff --name-only origin/main...HEAD` prints only `src/releaseWorkflow.test.ts`, `specs/067-release-test-followups.md`, `work-items/067-release-test-followups.md`, and files under `.koba/evidence/067/` |
| AC-5 | The checks pass | `.koba/verify.sh` passes |

## Decisions for a human

- None
