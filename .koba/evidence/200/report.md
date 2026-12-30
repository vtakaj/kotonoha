# Evidence: spec 200 the delayed display in two blocks for the chunk set

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (risk in result.json: `human_review: false`, no reasons)
- koba version: v0.11.0-30-gd0edfb5
- Date and time: 2026-12-30T02:20:47Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | Whether the committed change is exactly the patch | met | `git apply --check -R work-items/200-two-blocks.patch` succeeded. `git diff origin/main...HEAD -- src \| git patch-id --stable` gives `91b97c39c1b57e7efd456d897211064f655b32e1`, the same as the patch file and the id in the spec. The step 8 line of `ac4.txt` shows the same id after the breaks |
| AC-2 | The tests of the changed files pass | `ac2.txt` and `ac2-spec200.txt` hold the output of the spec's commands | met | `ac2.txt`: `Tests: 570 passed, 570 total`, no `●` failure lines. `ac2-spec200.txt`: `173 skipped, 9 passed, 182 total`. The verifier's own `--verbose` run of the four files gave 570 passed, and the 9 new test names match "New tests (9)" |
| AC-3 | Only the files in Scope change, and the existing tests change only as listed | Changed files, test and `-` line counts per file | met | `git diff --name-only origin/main...HEAD` lists only the 7 `src` files of Scope. Removed test/it/describe lines `0`, added `11`. Removed lines: Practice.tsx 15, chunkSet.ts 16, Practice.test.tsx 3, App.test.tsx 2, chunkSet.test.ts 4, the two new files 0 |
| AC-4 | The tests catch the six breaks | `ac4.txt` for steps 2 to 7 | met | Each step shows `st` = `1 1`. Failure counts and test names match the spec: 3/1072, 2/1073, 1/1074, 5/1070, 3/1072, 40/1035 (1 + 3 + 33 + 3). The step 8 patch id matches AC-1. The `git status` of step 8 is not in `ac4.txt`; the verifier checked it: no `.bak/` left, only `.koba/evidence/200/` untracked |
| AC-5 | The checks pass, and the tests are 9 more | `verify.log` against `baseline.txt` | met | `verify.log`: lint, type check and unit tests pass, `Tests: 1075 passed, 1075 total`, 75 suites. `baseline.txt` (koba-run at `d8d3dbc`, exit 0): `Tests: 1066 passed`. 9 more. `result.json`: `ok: true`, `exit_code: 0` |

The verifier also checked the values against the spec: the 14 cores of `CORES` in the test are the 14 rows of "The splits" (rows 7, 21, 22, 23, 25, 26, 35, 36, 52, 56, 57, 58, 60, 68); `[3, 7]` and `[6]`; the marks at 7740 ms (I'll be out all day on Friday.) and 7240 ms (I'm about to make a call.), against 9.18 s and 8.94 s before; 5 fresh words for the core I'm planning to release it, 3 of them in the pattern colour.

## Files touched

- Added: `src/answerBlocks.ts`, `src/answerBlocks.test.ts`
- Changed: `src/Practice.tsx`, `src/Practice.test.tsx`, `src/App.test.tsx`, `src/phraseSets/chunkSet.ts`, `src/phraseSets/chunkSet.test.ts`
- Changes not in the spec: no. The only commit, `c6ff1b4`, touches only the 7 files of the patch. The merge base is `d8d3dbc`, not the `43e9464` named in the spec; the two differ only in `specs/200-two-blocks.md`, `work-items/200-two-blocks.md` and `work-items/200-two-blocks.patch`
- Changes to tests or verification settings: tests changed only as the spec lists (5 changed, 9 added, none removed or renamed). `.koba/`, `package.json` and the lint and jest config are unchanged

## Screenshots

None. E2E is off the gate, and the spec asks for no screenshot.

## Verifier's findings

- Weak test: `src/App.test.tsx`, the spec 162 test ("the first sentence of 練習する keeps its answer back…"). Two assertions went from `toHaveLength(1)` to `.length).toBeGreaterThan(0)`, as the patch asks. It would also pass with the old single word, so it does not check that a whole block appears. The test's subject, the 7-second wait, is still checked
- Weak test: `src/answerBlocks.test.ts`, "a sentence of the chunk set with a core is two blocks…" builds its expected value from `p.core`, the data `answerBlocks` reads. Backed up by the literal `[3, 7]` and `[6]` checks and the literal 14-entry `CORES` in `chunkSet.test.ts`
- Weak test: `src/phraseSets/chunkSet.test.ts`, "every sentence of the chunk set has a valid split…" uses `patternWords(...) ?? []`; if `patternWords` returned `undefined`, the pattern check would pass without checking. Break step 6 shows it catches Looks like
- No test is skipped or conditional; the 173 skipped in `ac2-spec200.txt` are the `-t "spec 200"` filter. The new and changed tests take 1–132 ms
- Conditional instruction "If `git apply --check` fails, stop and write a record": the failure branch was not taken; the reverse check succeeds and the committed diff has the patch's id
- "Before this spec": `git fetch origin` could not run (no network in the sandbox); the local `origin/main` (`d8d3dbc`) was used. The other three checks of that section have no output in the evidence. Whether the remote has moved was not checked
- Noted by whoever ran the cycle: the precondition `git grep -c 'The delayed display (#43) splits into two blocks' -- docs/requirements.md` prints `docs/requirements.md:2`, not the `:1` the spec expects. The phrase is on lines 22 and 125; the count is also 2 at `43e9464`, where the spec was written, so the expected value in the spec is wrong, not the docs. The rule of #806 is merged, which is what the check is for; the cycle went on
- No conflict with the project's testing rules: timing is checked with fake timers, and no criterion asks for E2E or a screenshot

## Things for a human to check

- **The 74 splits** (`human_check` 1): that the 14 cores and their chunks in "The splits" of `specs/200-two-blocks.md` are where you would cut, and that the 60 one-block sentences have no chunk to cut off. In particular: Once we know ~ (one block, or cut at the comma?), I'm wondering if he knows about this. (cut after he knows?), This is our first time here. (two blocks) against This is our first time skiing. (one), Why don't we talk again next week? (cut after again), Recently, I've been running a lot. (chunk a lot)
- **The timing on a device** (`human_check` 2), with 練習する or 練習を始める and the 7 s delay: on I'll be out all day on Friday. the core I'll be out alone at the end of the wait, all day on Friday. half a second later, the marks a quarter of a second after that; on I'm about to make a call. the whole sentence at once; one's own phrase still a word at a time with the half-second pause after its first words. Is half a second between the blocks right?
- **The look of the two blocks** (`human_check` 3): the core in the soft grey of a fresh word, then black when the chunk comes in grey after it; the pattern words of the core turn to the pattern colour as before; nothing else on the screen moves
- The app was not run on a device or simulator
- The remote `origin/main`: `git fetch` could not run here; confirm it has not moved past `d8d3dbc` before merging

## Follow-ups

- In the spec 162 test of `src/App.test.tsx` ("the first sentence of 練習する keeps its answer back under the two lines…"), assert the exact length of the first block of that sentence instead of `toBeGreaterThan(0)`, which also passes with one word.
- In "every sentence of the chunk set has a valid split" (`src/phraseSets/chunkSet.test.ts`), assert that `patternWords(c.pattern, p.target)` is defined for each sentence with a core, instead of falling back to `[]`.
