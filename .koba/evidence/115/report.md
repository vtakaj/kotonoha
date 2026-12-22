# Evidence: spec 115 the message of a failed share stays until 4 seconds

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (risk in result.json: no reasons)
- koba version: v0.11.0
- Date and time: 2026-12-22T08:48:01Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/115-share-message-timing.patch`, and the patch ids of the branch diff and of the patch | met | The reverse check succeeded. `git diff origin/main...HEAD -- src \| git patch-id --stable` and `git patch-id --stable < work-items/115-share-message-timing.patch` both print `c2828218514ced054ee6ab8681fd67d894c1fa52`. The diff and the patch are byte-identical. |
| AC-2 | The test catches a message that goes too soon | `.koba/evidence/115/ac2.txt`, and a re-run by the verifier | met | The evidence shows "a phrase from the share menu (R-34, #390) › when the save fails, home says so and nothing opens" failing at `src/App.test.tsx:8305` (`Unable to find an element with testID: share-message`), with `Tests: 1 failed, 278 skipped, 279 total`. The verifier set `SHARE_MESSAGE_MS = 3000` and got the same failure at line 8305, then undid the change: `src/App.tsx:32` reads `4000` again. Without the change, the same test passes (`1 passed`). |
| AC-3 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` | met | It prints only `src/App.test.tsx`. The spec, the work item and the patch file came onto main through PR #472, which is the merge-base `e9e3b63`. The evidence folder is untracked. |
| AC-4 | The checks pass, with the same number of tests | `.koba/evidence/115/verify.log` and `result.json` | met | Lint, type check and unit tests ran: `Tests: 748 passed, 748 total`; `result.json` has `ok: true`, `exit_code: 0`, `head: c671335`. Jest was not run on the merge-base, because that would mean changing the working tree beyond what the spec allows. The total is still the same: the diff only adds lines inside an existing test and adds no `it`/`test`, and the spec's prototype on main also gives 748. |

## Files touched

- Changed: `src/App.test.tsx`
- Changes not in the spec: no
- Changes to tests or verification settings: yes, the test the spec names (`src/App.test.tsx` › "when the save fails, home says so and nothing opens") now checks the message at 3999 ms and at 4000 ms. `.koba/verify.sh`, `.koba/config.json`, `package.json` and the lint settings are not in the diff.

## Screenshots

None (E2E is off the gate; the spec asks for no screenshot).

## Verifier's findings

- Weak tests: none. The test compares an expected value on both sides of the boundary: at 3999 ms `share-message` must still read 「追加できませんでした」, and at 4000 ms it must be gone. A message that goes too soon fails at line 8305 (confirmed with the 3000 ms change); one that goes too late fails at the final `queryByTestId(...)` null check.
- Points that could not be checked from the evidence: the test total on the merge-base was not measured directly (see AC-4); it is inferred from the diff adding no test and from the spec's prototype figure.
- Conditional instructions in the spec: "If it does not apply, stop and write a record instead of changing it": the patch applied. The reverse check passes and the patch ids are identical, so the branch without a record was taken. `.koba/log/` does not exist.
- Conflicts with the project's testing rules: none. Time-dependent behaviour is checked in a unit test with Jest's fake timers.

## Things for a human to check

- None. `human_check` is empty, and the change is to a test only, with no effect on what a user sees.

## Follow-ups

- None
