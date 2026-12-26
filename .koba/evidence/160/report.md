# Evidence: spec 160 follow-ups to spec 159 (tests for the 型をえらぶ end of today's amount)

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (risk in result.json: `human_review: false`, no reasons)
- koba version: v0.11.0-21-ge9d8deb
- Date and time: 2026-12-26T22:32:06Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/160-follow-ups-159.patch` on the branch. Patch-id of `git diff origin/main...HEAD -- src` compared with the patch file | met | The verifier re-ran both checks. The reverse apply succeeds, and both patch-ids are `3ab571b419dd2141ff928dd23d644c3bb3b803b8`, the value the spec names. The step 5 line in `ac4.txt` prints the same id |
| AC-2 | The new and the changed test pass | `ac2.txt` and `ac2-full.txt`. The test names and assertions in the diff | met | `ac2.txt` reads `Tests: 353 skipped, 2 passed, 355 total`: 2 passed, none failed. The new test checks 「今日の分は終わり」, `end-milestone-line` 「はじめて、今日の分が終わった」, `end-milestone-mark`, the mark count after each 言えた, and `doneTap` called exactly once |
| AC-3 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` | met | It prints only `src/App.test.tsx`. `result.json` agrees: `changed_files: ["src/App.test.tsx"]`, `uncommitted: []` |
| AC-4 | The new test catches what no test caught, the changed test still reproduces #668, and it has no empty `act` left | Each step against `ac4.txt` | met | Step 2: `1 deletion` in App.tsx; the new test file gives `1 failed … 1 passed` with the exact spec 160 test name failing; the old test file gives `940 passed, 940 total`. Step 3: `2 failed`, both expected names on separate lines, none passed. Step 4: counts print `0`, then `1`. Step 5: the patch-id matches AC-1, and `.bak/` is gone |
| AC-5 | The checks pass, and the tests are 1 more | `verify.log` against `baseline.txt` | met | `baseline.txt`: `Tests: 940 passed, 940 total`. `verify.log` runs lint, the type check and the unit tests, and ends `Tests: 941 passed, 941 total`. `result.json` reports ok, exit 0 |

## Files touched

- `src/App.test.tsx` (changed)
- Changes not in the spec: no
- Changes to tests or verification settings: yes, within the spec: one test added and the spec 159 test changed in `src/App.test.tsx`, as the spec lists. No change to `.koba/`, `package.json`, the jest settings or the lint settings; no existing assertion removed

## Screenshots

None (E2E is off the gate; the spec asks for no screenshot).

## Verifier's findings

- Weak test: in the changed spec 159 test, once `i + 1 > total`, the wait for `今日 ${Math.min(i + 1, total)} / ${total}` matches text already on screen and returns at once. The `attemptCount(db)` check right after it then relies on the save having finished; it is not a wait. It passed here, and the spec explains this ("up to M"), but those later iterations could flake.
- Weak test: the new spec 160 test hard-codes `const total = 6`. It is cross-checked straight away by `findByText('残り 6')`, so this is acceptable.
- Conditional instruction "Before this spec: stop and write a record if a precondition fails": the preconditions hold, so the proceed branch was taken. PR #672 is merged (main has `0c62301 Merge pull request #672`); `grep -c 'todayLeft={practiceLeft}' src/App.tsx` prints `1`; the patch applied (AC-1). The evidence holds no record of the `gh pr view` command itself being run (it failed in the sandbox on a TLS error, so the merge was taken from the git history).
- Conditional instruction "If the patch does not apply, stop and write a record": not taken; the patch applied unchanged (identical patch-id).

## Things for a human to check

- None. The spec's `human_check` is empty, and the change is limited to tests, so nothing a user sees changes.

## Follow-ups

- The spec 159 test in `src/App.test.tsx` ("a new install that finishes today's amount in its first 練習する …") does not wait for the save after 「今日 M / M」 is first shown. Every later iteration finds text that is already there, so `attemptCount(db)` could race the save. Wait on something that changes for each mark, such as the next sentence or a polled database count.
