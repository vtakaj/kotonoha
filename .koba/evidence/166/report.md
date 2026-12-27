# Evidence: spec 166 the scene shown is the scene of its own question

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (risk in result.json: `human_review: false`, no reasons)
- koba version: v0.11.0-21-ge9d8deb
- Date and time: 2026-12-27T02:44:24Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/166-say-scene-of-its-question.patch`, and the patch-id of the branch diff compared with the patch file's | met | The reverse check succeeds. `git diff origin/main...HEAD -- src \| git patch-id --stable` and `git patch-id --stable < work-items/166-say-scene-of-its-question.patch` both print `c508432b3e3ba78c33eadeb27cf237a1bedd0d52`, the id the spec gives. `ac4.txt` records the same id at step 4. |
| AC-2 | The test of spec 164 passes with the new check | The `-t` run of the spec 164 test and the `grep -c` line | met | `ac2.txt` reads `Tests: 360 skipped, 1 passed, 361 total` and has no `●` line; the verifier's own run gives the same. `grep -c ...` prints `1` when run (not saved in the evidence). `./sceneQuestions` is not mocked in `src/App.test.tsx`, so the lookup uses the real data. |
| AC-3 | Only the test file changes outside the files of the spec | Changed file names and numstat against `origin/main` | met | `git diff --name-only origin/main...HEAD` prints only `src/App.test.tsx` (the spec and work-item files reached `origin/main` through PR #699). `--numstat -- src` prints `4	0	src/App.test.tsx`. |
| AC-4 | The new check catches a question shown under another scene | The steps of "Breaking the screen", recorded in `ac4.txt` | met | Step 2: `1 1 src/SceneSay.tsx`, then `1 failed` at the new check with `Expected: "考えを伝える"` and `Received: "雑談で"`. Step 3: `0 4 src/App.test.tsx`, then `1 passed`. Step 4: the AC-1 patch id. Step 4's `git status` is not saved, but prints nothing now, and there is no `.bak/`. |
| AC-5 | The checks pass, and the tests are as many as before | `verify.log` compared with `baseline.txt` | met | `verify.log`: `Tests: 960 passed, 960 total`. `baseline.txt` (koba-run, main 62bfd28, exit 0): `Tests: 960 passed, 960 total`. `result.json`: `ok: true`, `exit_code: 0`. |

## Files touched

- `src/App.test.tsx` (changed, 4 lines added)
- Changes not in the spec: no
- Changes to tests or verification settings: yes — `src/App.test.tsx` gains the 4 lines of the patch, which is the change the spec asks for; no existing check removed. No change to `.koba/verify.sh`, `.koba/config.json`, `package.json` or lint settings.

## Screenshots

None (the spec asks for unit tests only).

## Verifier's findings

- Weak tests: none blocking. The new assertion compares the name on the screen with a value looked up from the real data (`SCENE_QUESTIONS` → `SCENES`). If a question is missing from `SCENE_QUESTIONS`, the `!` makes the test throw a TypeError, so it still fails, just less clearly.
- Points that could not be checked from the evidence: the output of the AC-2 `grep -c` and of step 4's `git status --short` are not saved; the verifier re-ran both (`1`, and nothing printed).
- Conditional instructions in the spec: "Before this spec" — `grep -c "practise-button" e2e/practice.yaml` printed `2` (spec 165 merged) and `git apply --check` succeeded, so the stop-and-record branch was not taken. `.koba/log/` does not exist, consistent with that.

## Things for a human to check

- Nothing is required by the spec (`human_check` is empty; the change is a unit test only).
- In the break of AC-4 (step 2), the failing test reported `Expected: "考えを伝える"` / `Received: "雑談で"`, while the spec's "Seen when this spec was written" has `進み具合を伝える` / `考えを伝える`. The criterion only asks for two different scene names, so it is met; the difference probably comes from which question is shown first in that run (not confirmed).

## Follow-ups

- AC-2 and AC-4 of spec 166 (`.koba/evidence/166/`): the evidence does not save the output of the AC-2 `grep -c` or of step 4's `git status --short`. Consider adding both to `ac2.txt` / `ac4.txt` in future runs so they can be checked without re-running.
