# Evidence: spec 210 the chunks data of the chunk set

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (`risk.human_review` is false in result.json)
- koba version: v0.11.0-30-gd0edfb5
- Date and time: 2026-12-30T13:29:28Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R` against the patch; the patch-id of `git diff origin/main...HEAD -- src` against the patch-id of the patch file | met | The verifier re-ran both. The reverse check succeeds, and both ids are `53f7b55cfb923465b1786c939fb1f4e30fddb36a`, the id the spec names. The same output is in `ac1-ac3.txt` |
| AC-2 | The tests of the changed file pass | `ac2.txt` and `ac2-spec210.txt` | met | `ac2.txt`: `Tests: 10 passed, 10 total`, no failures. `ac2-spec210.txt`: `7 skipped, 3 passed, 10 total`. The verifier re-ran the file: 10 passed |
| AC-3 | Only the files in Scope change, and the existing tests change only as listed | name-only diff, the counts of added and removed `it`/`describe`, the counts of removed lines | met | The diff against `origin/main` lists only `src/phraseSets/chunkSet.ts` and `src/phraseSets/chunkSet.test.ts` (the spec and work-item files are already on main). 0 tests removed, 4 added, 75 lines removed from chunkSet.ts, 2 from chunkSet.test.ts. Every line removed from chunkSet.ts is the type line or a phrase line |
| AC-4 | The tests catch the 5 kinds of bad data | `ac4.txt` against the expected results of steps 2 to 6 | met | Every step printed `st` `1 1`. Steps 2 and 6: 3 failed / 1091 passed; steps 3 and 5: 2 / 1092; step 4: 3 / 1091. All failures are under `FAIL src/phraseSets/chunkSet.test.ts`, each listed once, and are the tests the spec names. Step 7's patch-id is the AC-1 id; `.bak/` is gone and `git status` shows only the evidence folder |
| AC-5 | The checks pass, and the tests are 3 more | `verify.log` against `baseline.txt` | met | `verify.log`: lint, type check and unit tests pass, `Tests: 1094 passed, 1094 total`. `baseline.txt` (koba-run, at 783b411, exit 0): `Tests: 1091 passed`. +3. `result.json` has `ok: true` |

The verifier also parsed the 74 `chunks:` lines in `src/phraseSets/chunkSet.ts` and compared them with the "Chunks" column of the spec's table: identical. The counts (60 in two, 12 in three, 2 in four) and the 14 cores agree with the spec and the test.

## Files touched

- `src/phraseSets/chunkSet.ts` (changed)
- `src/phraseSets/chunkSet.test.ts` (changed)
- Changes not in the spec: no (the patch-ids are equal)
- Changes to tests or verification settings: yes, the one existing test the spec lists ("the chunk set is the 37 patterns of specs 034, 045 and 157": its literal now has `chunks`). It still compares the set key for key. No verification setting changed

## Screenshots

None (nothing visible changes).

## Verifier's findings

- Weak test: the first spec-210 test does not directly assert that the last chunk ends in the end mark; it only asserts that no other chunk does. The rule still holds, because `join(' ') === target` and every target ends in `.` or `?`. Minor.
- The `CHUNKS` table in the test is a copy of the data. Its source is the spec's proposal table, and it matches that table word for word, so it is a valid expected value.
- Conditional instruction "Before this spec": `git apply --check` succeeded, so the main branch was taken and no record was needed. The patch reverses cleanly now and its patch-id equals the one recorded on `proto/210`.
- `git fetch origin` could not run (the sandbox has no SSH access). The local `origin/main` (783b411) contains 9513b88, and the baseline was taken there. Not blocking, but no one confirmed there was nothing newer on the remote. The output of the `git grep` pre-checks is not in the evidence.
- No conflict with the project's testing rules: Jest unit tests only, no time dependence, the file runs in about 0.2 s.

## Things for a human to check

- The 74 chunk lists of "The chunks" in `specs/210-chunks-data.md` are a proposal: check that each first chunk is an opening you would say aloud on its own, and that each cut is where you would pause when saying the English. Look closest at the doubtful ones:
  - I'm figuring out / how to test it. and … / how to cut the cost.
  - I couldn't make it / to yesterday's meeting. and … / to the stand-up.
  - Nothing has changed / on that issue. and … / on the budget.
  - Do you have a recommendation / for lunch? and … / for a ski school?
  - I'll keep / an eye on it.
  - Could you say / that again?
  - I haven't / replied yet.
  - Recently, I've been running / a lot.
  - The bug turned out to be / a setting mistake.
  - Let's wrap up / this topic / and move on to / the next one.
  - Once we know the date, / I'll let you know.
- The relation with the core of spec 200: the core of each of the 14 sentences that have one is its first chunk or chunks, so the two blocks of today's display can later be read from the chunks. The extensions of spec 202 get no chunks in this spec (a later point).
- Nothing visible changes, so there is no screen to check.

## Follow-ups

- `src/phraseSets/chunkSet.test.ts`, spec-210 test "every one of the 74 sentences has chunks…": add a direct assertion that the last chunk ends in `.` or `?`, so the rule does not rest only on every target ending in an end mark.
