# Evidence: spec 180 scene cards on home (練習する場面)

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (risk in result.json: no reasons)
- koba version: v0.11.0-30-gd0edfb5
- Date and time: 2026-12-28T06:37:35Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/180-home-scene-cards.patch`; patch id of `git diff origin/main...HEAD -- src` and of the patch file | met | The reverse check passed. Both ids are `2ff287cf4c936c3c21d1d8c6a5295c3dd4472536`, the id the spec gives. `ac4.txt` ends with the same id after the break steps |
| AC-2 | The new tests pass | The 6 new tests in `src/App.test.tsx` and `src/HomeScenes.test.tsx`; `ac2.txt`; the AC-2 command run again | met | `ac2.txt`: `Tests: 371 skipped, 6 passed, 377 total`, no failure; the re-run gave the same. The tests compare real values (names and lines `['仕事','0 / 4 ステップ']`, `['日常生活','1 / 4 ステップ']`, the saved `pathScene` row, the chosen id, the colours, the order of children) |
| AC-3 | Only the files in Scope change, and the existing tests change only as listed | `git diff --name-only origin/main...HEAD`; removed `test(`/`it(`/`describe(` lines; lines removed from `src/App.test.tsx` | met | Only `src/App.tsx`, `src/App.test.tsx`, `src/HomeScenes.tsx`, `src/HomeScenes.test.tsx`, `src/paths.ts` changed. No test declaration removed. Exactly 4 lines removed from `App.test.tsx`, in the 3 listed tests |
| AC-4 | The tests catch the listed breaks | `ac4.txt` steps 2 to 12 against the counts of the spec | met | Every step: `st` = `1 1`, 377 tests, exactly the failing tests the spec names (2/375 for steps 2 and 5, 1/376 for the others). Patch id after step 13 matches; `git status` clean apart from the evidence folder; `.bak/` gone |
| AC-5 | The checks pass, and the tests are 6 more | `Tests:` line of `verify.log` against `baseline.txt` | met | `verify.log`: `Tests: 1011 passed, 1011 total`, lint and type check passed. `baseline.txt`: `1005 passed` (main b3fe42b, exit 0). +6 |

## Files touched

- `src/App.tsx`, `src/App.test.tsx`, `src/HomeScenes.tsx` (new), `src/HomeScenes.test.tsx` (new), `src/paths.ts`
- Changes not in the spec: no
- Changes to tests or verification settings: no (the 3 changed existing tests each had one order check replaced by two stricter ones, as the spec lists; nothing under `.koba/`, `package.json` or the lint settings changed)

## Screenshots

None: E2E is off the gate (project rule of 2026-12-13), and the spec asks for no screenshot.

## Verifier's findings

- Weak tests (none blocks the merge): no test checks that the heading is read as a header or uses heavy 15 / 20; none checks the chevron; none checks `numberOfLines={1}` or `maxFontSizeMultiplier` on the name and line. In the code all of these are implemented as the spec describes (`src/HomeScenes.tsx`, lines 21, 56-63, 71, 80-81).
- Conditional instruction "If `git apply --check` fails… stop, write a record": the success branch was taken. The patch is applied unchanged (the reverse check passes, the patch id matches), so no record was needed. The base moved from the spec's 33c1538 to b3fe42b (specs 178 and 179 merged), but the patch still applies.
- `git fetch origin` could not run in the sandbox (no SSH access); the local `origin/main` (b3fe42b) was used for the diff-based checks.
- No conflict with the project's testing rules. The slowest new test took 203 ms; the others 9–37 ms.

## Things for a human to check

- The look of 練習する場面 on an iPhone (375 x 812): the heading, the two cards side by side, the chosen one in pale green, the icon on its disc, the name, 「N / 4 ステップ」 and the chevron; and how far home now runs past one screen (spec 136). There is no screenshot, since E2E is off the gate.
- The words 練習する場面 and 「N / 4 ステップ」 (see the spec's Decisions for a human).

## Follow-ups

- Spec 180, `src/App.test.tsx`, group "練習する場面 on home (spec 180)": add assertions for the heading's header role and heavy 15 / 20, the chevron on each card, and `numberOfLines={1}` plus `maxFontSizeMultiplier` on the name and line. Today no test fails if any of these is removed.
