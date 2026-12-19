# Evidence: spec 055 Android setup outside the repository in the docs, and Play errors in the log

- Verification: passed (exit code 0)
- Verifier's verdict: pass
- Human approval: required (`.github/workflows/release.yml`, rule `.github/**`: a change to a CI workflow)
- koba version: v0.11.0
- Date and time: 2026-12-19T05:12:51Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The English doc lists the four settings | The six `grep -c` commands on `docs/release-android.md` | met | Each one printed 1. The new list sits under "By the workflow", right after the secrets list |
| AC-2 | The Japanese doc lists the same four | The six `grep -c` commands on `docs/release-android.ja.md` | met | Each one printed 1. The list has the heading 「リポジトリの外の設定（一度だけ）」 and the wording 「`=`の前後に空白を入れず、改行も入れない」 |
| AC-3 | No account detail is in the docs | `git diff -G "gserviceaccount\|kotonoha-[0-9]\|[0-9]{12}" --name-only origin/main...HEAD -- docs` | met | It printed nothing |
| AC-4 | Every Play call keeps its response and fails with it | The new test "each Play call prints the error body and fails", and a re-run of `src/releaseWorkflow.test.ts` | met | The test requires exactly 4 Play steps and checks for each: `curl … -o "$RUNNER_TEMP/`, `%{http_code}`, no `--fail-with-body`, the `2??` check, an `echo` of the status variable and a `cat` of the same file before `exit 1`, and `jq` reading that file in the edit and bundle steps. 10 of 10 tests pass |
| AC-5 | The order of the Play calls and the rest of the workflow do not change | `git diff origin/main...HEAD -- src/releaseWorkflow.test.ts \| grep -c '^-[^-]'`, and "the Play upload goes edit, bundle, track, commit" | met | The grep printed 0 and the test passes. The diff to the test file only adds lines |
| AC-6 | The token is not printed | `grep -c 'echo "\$PLAY_ACCESS_TOKEN\|cat .*token' .github/workflows/release.yml`, plus the two existing echo tests | met | The grep printed 0 and both tests pass. The new steps only `cat` the response files |
| AC-7 | Nothing else changes | `git diff --name-only origin/main...HEAD` | met | Only `.github/workflows/release.yml`, `src/releaseWorkflow.test.ts` and the two docs. The spec file is already on origin/main (#239). Nothing uncommitted apart from the evidence folder |
| AC-8 | The checks pass | `.koba/evidence/055/verify.log`, `result.json`, and a re-run of lint and the type check | met | `ok: true`, exit 0, at head 3124984 with nothing uncommitted; 28 suites and 422 tests passed; lint and type check clean |

## Files touched

- `.github/workflows/release.yml`
- `docs/release-android.ja.md`
- `docs/release-android.md`
- `src/releaseWorkflow.test.ts`
- Changes not in the spec: no
- Changes to tests or verification settings: no (the test file only gains the new test; `.koba/`, `package.json` and the lint settings are unchanged)

## Screenshots

None (no criterion asks for one).

## Verifier's findings

- Weak test: the AC-4 test (`src/releaseWorkflow.test.ts`, line 130) finds the `2??`/`^2` check and the `echo`/`cat` anywhere before the first `exit 1`. It does not check that they are inside the branch that runs when the status is not 2xx. The workflow does it correctly (`if [[ ! "$STATUS" == 2?? ]]`), but the test would also pass if the structure were wrong. Minor.
- Weak test: the `jq` check takes `playSteps[0]` and `[1]` to be the edit and bundle steps by their position. The existing order test ("edit, bundle, track, commit") protects that order, so the risk is low.
- Conditional instructions in the spec: none. Change 3 ("the token stays as it is") is a decision, not a condition; the `google-github-actions/auth` step is unchanged.
- Conflicts with the project's testing rules: none.

## Things for a human to check

- From the spec's `human_check`: none before the merge; the next release run shows the change, and a failed Play call is checked only when one fails.
- `.github/workflows/release.yml` is flagged for human review (rule `.github/**`). The new Play steps can only be checked for real in the next release run, as the spec's "After the merge" section says.

## Follow-ups

- In `src/releaseWorkflow.test.ts`, "each Play call prints the error body and fails" (AC-4) should check that the `echo` and `cat` sit inside the branch that runs when the status is not 2xx, not only somewhere before the first `exit 1`.
