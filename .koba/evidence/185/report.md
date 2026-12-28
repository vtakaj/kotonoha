# Evidence: spec 185 tests for the follow-ups of specs 178 to 180

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (risk in result.json: `human_review: false`, no reasons)
- koba version: v0.11.0-30-gd0edfb5
- Date and time: 2026-12-28T07:43:06Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | The verifier ran `git apply --check -R work-items/185-follow-ups-178-180.patch` itself and it succeeded. The branch diff and the patch file both give the patch id `0315f16f…` | met | The id matches the one in the spec. `ac1.txt` shows the same result |
| AC-2 | The 6 new tests pass | `ac2.txt` | met | `Tests: 381 skipped, 6 passed, 387 total`, with no `●` lines and no `failed`: five test names, one a `test.each` with 2 cases. The verifier's own run of the new tests plus the changed one: 7 passed |
| AC-3 | Only the files in Scope change, and existing tests change only as listed | The verifier ran the AC-3 commands itself and read `ac3.txt` | met | `git diff --name-only origin/main...HEAD` lists only `src/App.test.tsx` (the spec and work item came in with merge 2816b1a). No line starting with `test(`, `it(` or `describe(` was removed. Exactly 2 lines were removed: the two expectations of the spec 179 "fewer phrases on than ten" test, now the literal `'今日の4問'` and `'約1分で練習できます'` |
| AC-4 | Each break of the app is caught by the named test | `ac4.txt`, steps 2 to 15 | met | Every step shows `st` = `1 1` and `Tests: 1 failed, 386 passed, 387 total`, and the failing test is the one the spec names; step 3 lists it twice, which the spec allows. Step 15's patch id equals AC-1's, and `git status` shows only `.koba/evidence/185/` untracked |
| AC-5 | The checks pass, with 6 more tests | `verify.log`, `baseline.txt`, `result.json` | met | Baseline (main 2816b1a, exit 0): `Tests: 1017 passed`. `verify.log`: lint, type check and unit tests pass with `Tests: 1023 passed`, 6 more. `result.json`: `ok: true`, `exit_code: 0` |

## Files touched

- `src/App.test.tsx` (+131 / −2), exactly the patch
- Changes not in the spec: no
- Changes to tests or verification settings: tests only, as the spec lists (6 added, 1 changed). `.koba/verify.sh`, `.koba/config.json`, `package.json` and the lint settings are unchanged; no production code changed

## Screenshots

None. The spec asks for no screen evidence, and nothing the learner sees changes.

## Verifier's findings

- Weak tests (none block the merge):
  - "a step that cannot be saved shows nothing…": it only checks that no text matching `/できません|失敗/` appears. An error message worded any other way would still pass.
  - "the daily notifications follow the scene saved…, as the card does": it checks the first notification's content and that every notification's chunk belongs to the 日常生活 scene. It never compares against what the card shows, so the "as the card does" part of the name is not checked.
- Test times (jest's limit is 5 s, so the 40% mark is 2 s): the slowest is "練習する followed by もう少し練習する…" at 746 ms; the others take 9 to 110 ms. Nothing is over 2 s.
- Project testing rules (`CLAUDE.md`): no conflicts. Unit tests only, no E2E or screenshot, and `render` is awaited.
- Conditional instruction ("Before this spec"): the success branch was taken. On origin/main 2816b1a the checks print `HomeScenes`=2, `SceneSteps`=2 and `spec 185`=0; the patch applied cleanly (the patch ids match; nothing was applied by hand, with `--3way` or with `--reject`); no failure record was needed. The one step not done is `git fetch origin`, which could not run offline.

## Things for a human to check

- `git fetch origin` could not run in the run's sandbox (offline), so origin/main was taken to be the local commit 2816b1a. If origin/main has moved since, check AC-1 (patch id `0315f16fe0b564b6406fb3855971b828234529ba`) and AC-3 (only `src/App.test.tsx` changed under `src`) again against the new origin/main.

## Follow-ups

- In `src/App.test.tsx`, "a step that cannot be saved shows nothing… (spec 185)" only rules out text matching `/できません|失敗/`. It should check that no error or alert element at all appears.
- In `src/App.test.tsx`, "the daily notifications follow the scene saved, here 日常生活, as the card does (spec 185)" does not compare the notification's chunk with the card's chunk. Either add that comparison or drop "as the card does" from the name.
