# Evidence: spec 067 release workflow tests check the error branch, the git show ref and each command

- Verification: passed (exit code 0)
- Verifier's verdict: pass
- Human approval: not required (`risk.human_review` is false, no reasons)
- koba version: v0.11.0
- Date and time: 2026-12-20T04:13:11.608Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The Play test reads the error branch | In "each Play call prints the error body and fails", `run.indexOf('exit 1')` and the `before` slice are gone. A regex captures the body between `if [[ ! "$<status>" == 2?? ]]; then` and `fi`, using the `status` variable taken from `curl`. The test asserts `toBeDefined()` on that body, then checks the `echo` of `$<status>`, `cat "<out>"` and `exit 1` on it. The other asserts are still there. | met | Commit `6c65c01` diff. Workflow lines 192–196, 210–214, 230–234 and 243–247 have exactly this shape, so the regex matches all 4 steps. Re-run of the file: 10/10 pass. |
| AC-2 | git show is tied to the env key | The pattern `[A-Za-z_]+\}?:app` is gone. The test uses ``new RegExp(`git show "?${ref}:app\\.json`)``, where `ref` is built from the env key that holds `github.event.before`. | met | Diff. The env key is `BEFORE` (release.yml line 39), and line 47 reads `git show "$BEFORE:app.json"`. |
| AC-3 | echoFindings checks each command | `echoFindings` splits each line with `/;\|&&\|\|\|/`, so a single `\|` is not split. A command counts only if it has echo/printf, uses a secret, and has no safe redirect of its own. Each line is pushed once. All five cases are there with the results the spec gives: 1, 1, `[]`, 1, 1. | met | Diff. Each case traced by hand against the new logic. "no secret is echoed" is unchanged and passes. |
| AC-4 | Only the test file changes | `git diff --name-only origin/main...HEAD` prints only `src/releaseWorkflow.test.ts`. The spec and work item were already merged to main in #279. The only untracked item is `.koba/evidence/067/`. | met | `git diff` and `git status`. |
| AC-5 | The checks pass | `verify.log` shows lint, type check and unit tests in order; `verify.sh` uses `set -euo pipefail`. 32 suites and 456 tests passed. `result.json` has `ok: true`, `exit_code: 0`, head `6c65c01`, nothing uncommitted. | met | `.koba/evidence/067/verify.log`, `.koba/evidence/067/result.json` |

## Files touched

- Changed: `src/releaseWorkflow.test.ts`
- Changes not in the spec: no
- Changes to tests or verification settings: yes — `src/releaseWorkflow.test.ts` is the subject of the spec; every changed assert is stricter than before. `.koba/verify.sh`, `.koba/config.json`, lint settings, `package.json` and the Jest config are unchanged.

## Screenshots

None (the spec asks for none; E2E is off the gate).

## Verifier's findings

- Weak tests: none found. Each new assert compares to an explicit expected value (a count of findings, `[]`, a `toContain` on the captured branch body, or the `ref` tied to the env key). The branch body is checked with `toBeDefined()` before use, so a regex that stops matching fails the test.
- Points that could not be checked from the evidence: none.
- Conditional instructions in the spec: none.
- Conflicts with the project's testing rules: none. The spec names the three changed tests and "no secret is echoed", which the change affects.

## Things for a human to check

- None (`human_check` is empty; nothing a user sees changes).

## Follow-ups

- None
