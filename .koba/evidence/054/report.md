# Evidence: spec 054 build iOS with Xcode 27.2, compare app.json with the commit before the push

- Verification: passed (exit code 0)
- Verifier's verdict: pass
- Human approval: required (`.github/workflows/release.yml` matches the rule `.github/**`)
- koba version: v0.11.0
- Date and time: 2026-12-19T00:00:40.826Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The iOS job runs on `xcode-27` and selects Xcode 27.2 before `npm ci` | The test "the iOS job uses Xcode 27.2" checks that `runs-on` is `'xcode-27'`, that the `xcode-select -s /Applications/Xcode_27.2.app` step comes before the `npm ci` step, and that this step has no `\|\| true` and no `continue-on-error`. In `.github/workflows/release.yml`, `grep -c macos-15` prints 0 and `grep -c "xcodebuild -version"` prints 1. The step uses `shell: bash`, which runs with `-e`, so `test -d` fails the job when the path is missing. | met | Re-run of `src/releaseWorkflow.test.ts`: 9/9 passed. verify.log shows 421/421 passed. |
| AC-2 | The `changes` job compares with `github.event.before`, with `HEAD^` as the fallback | `BEFORE: ${{ github.event.before }}` is passed through the step's `env`. The step falls back to `HEAD^` when the value is all zeros or `git fetch --depth=1 origin "$BEFORE"` fails, then runs `git show "$BEFORE:app.json"`. With `/usr/bin/grep`, the counts are: `github.event.before` 1, all-zeros 1, `HEAD^` 2. The new test "the changes job reads the commit before the push through env" checks: no `run` contains `github.event.before`; one step's `env` does; that step runs `git fetch` of the env key; it runs `git show` of a variable `:app.json`; it contains `HEAD^`. | met | Re-run passed. verify.log passed. |
| AC-3 | The echo test catches a secret printed through `env` | `echoFindings` is called on the real workflow inside "no secret is echoed" and expects `[]`. The new test "the echo check catches a secret printed through env" covers the four cases in the spec: secret echo gives 1 finding, `access_token` echo gives 1, `> /dev/stderr` gives 1, and `printf … > "$RUNNER_TEMP/k"` gives 0. | met | Re-run passed. verify.log passed. |
| AC-4 | Each build job reads its own output | "each build job runs only when its number changed" now also asserts that `iosJob.if` contains `outputs.ios` and `androidJob.if` contains `outputs.android`. | met | Re-run passed. |
| AC-5 | Nothing else changes | `git diff --name-only origin/main...HEAD` prints only `.github/workflows/release.yml` and `src/releaseWorkflow.test.ts`. The spec is already on main. `.koba/evidence/054/` is untracked. | met | Both lists are within what the spec allows. |
| AC-6 | The checks pass | `.koba/evidence/054/verify.log` shows lint, type check and unit tests passing (28 suites, 421 tests), with E2E skipped because it is off the gate. `result.json` shows ok: true, exit_code 0, head 1e5f39b, and no uncommitted files. | met | verify.log, result.json |

## Files touched

- Changed: `.github/workflows/release.yml`, `src/releaseWorkflow.test.ts`
- Changes not in the spec: no
- Changes to tests or verification settings: yes. `src/releaseWorkflow.test.ts` gains the tests the spec asks for and the assertions it names for "no secret is echoed" and "each build job runs only when its number changed"; no existing assertion was removed. `.koba/verify.sh`, `.koba/config.json`, the lint settings and `package.json` are unchanged.

## Screenshots

None (E2E is off the gate, and the spec asks for no screenshot).

## Verifier's findings

- Weak test, AC-2, "the changes job reads the commit before the push through env": the `git show` regex `/git show "?\$\{?[A-Za-z_]+\}?:app\.json/` accepts any variable name. It does not check that the variable is the env key or comes from it. The spec allows a second variable, so this is within the criterion, but it is loose. The `HEAD^` and all-zeros checks look only for the strings, not for where they sit in the fallback.
- Weak test, AC-3, `echoFindings`: the check works one line at a time. A line with a safe redirect anywhere is skipped completely, so `echo "$K" > "$RUNNER_TEMP/x"; echo "$K"` would not be reported.
- Conditional instructions in the spec: the fallback to `HEAD^` (all-zeros value or failed fetch) is run-time behaviour of the workflow, implemented as the spec describes. "If the iOS job waits in the queue with no runner for 30 minutes, cancel and fix the label in a follow-up spec" applies only after the merge; it is not applicable yet.
- Conflicts with the project's testing rules: none. The spec names both existing tests it changes, as the issue #174 rule requires.

## Things for a human to check

- The spec's `human_check`: none before the merge; the first run is the release of build 6, and the assistant reports it on that pull request.
- This changes `.github/**`: `result.json` sets `risk.human_review: true`. Nothing in this branch shows that the `xcode-27` label is available to this repository, or that `/Applications/Xcode_27.2.app` exists on that image. The only source for both is the work item's reading of the `actions/runner-images` README. They will be known only on the first release run.

## Follow-ups

- AC-2 in `specs/054-release-runner.md` writes `grep -c 'HEAD^'` with a regex pattern. In this shell, `grep` is a ugrep wrapper and prints 0, while `/usr/bin/grep` prints 2. Future specs should write such checks with `grep -cF`.
- `src/releaseWorkflow.test.ts`, "the changes job reads the commit before the push through env": the `git show` ref regex accepts any variable. Tie it to the env key, or to a variable assigned from it.
- `src/releaseWorkflow.test.ts`, `echoFindings`: a line that also has a safe redirect is skipped completely, even when it echoes a secret to stdout elsewhere on the line. Check each redirect against its own command.
