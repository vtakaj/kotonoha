# Evidence: spec 205 the follow-ups of spec 204

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (risk.human_review is false in result.json)
- koba version: v0.11.0-30-gd0edfb5
- Date and time: 2026-12-30T05:19:30Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/205-follow-ups-204.patch`, and the patch ids compared | met | The reverse check succeeds. `git diff origin/main...HEAD -- src \| git patch-id --stable` and `git patch-id --stable < work-items/205-follow-ups-204.patch` both print `406f52206e65f09775f64057256317b0de372641`, the id the spec gives |
| AC-2 | The tests of the changed test files pass | `ac2.txt` read, and the two test files run again | met | `ac2.txt` holds `Tests: 4 passed, 4 total` and no `failed`; the re-run also gave 4 passed |
| AC-3 | Only the files in Scope change, the existing tests change only as listed, and the source file changes only in its comment | Each command of AC-3 run by the verifier | met | `--name-only` lists only the three Scope files (the spec and work-item files were already on main at 31473ce). The test/it/describe line count is `0`, the removed-line count is `1`, and the non-comment changed lines in `chunkExtensions.ts` are `0` |
| AC-4 | The written-out cases catch a change of the data that the tests of spec 204 pass | `ac4.txt` read against steps 2 to 4 | met | `st` prints `1 1` all four times. Step 2: 2 failed, 1085 passed (both changed tests). Step 3: 1 failed, 1086 passed (the `extensionCard` test). Both runs with the tests before this spec: 1087 passed. The final patch id is the AC-1 id; `git status` shows nothing outside `.koba/`, and no `.bak/` is left |
| AC-5 | The checks pass, and the number of tests is the same | `verify.log` and `result.json` compared with `baseline.txt` | met | `verify.log`: lint, type check and unit tests pass, `Tests: 1087 passed, 1087 total`; `result.json` has `exit_code: 0`. `baseline.txt` (on 31473ce) also has `Tests: 1087 passed, 1087 total` |

The values in the new assertions agree with `src/phraseSets/chunkExtensions.ts`: the core "I'll walk you through the steps" has 6 words and the target "I'll walk you through the steps after lunch." has 8, giving `[6, 8]`; the Japanese `昼食のあとで手順を順に説明します` and the id `extension:walk-you-through` also match. The new comment names `extensionCard.ts` and `answerBlocks.ts`, and both import `chunkExtensions`.

## Files touched

- `src/answerBlocks.test.ts` (changed)
- `src/extensionCard.test.ts` (changed)
- `src/phraseSets/chunkExtensions.ts` (changed, comment only)
- Changes not in the spec: no
- Changes to tests or verification settings: tests yes (one assertion added to each of the two tests the spec lists); verification settings no (`.koba/`, the lint settings and `package.json` are unchanged)

## Screenshots

None (nothing visible changes; E2E is off the gate).

## Verifier's findings

- Weak tests: none. Both added assertions compare values written out in full, not values built from `CHUNK_EXTENSIONS` or `splitWords`; AC-4 shows they fail when the data changes, while the old tests pass.
- Points that could not be checked from the evidence: none. `git fetch origin` was blocked by the sandbox; the local `origin/main` at 31473ce is the merge-base of HEAD.
- Conditional instructions in the spec: "If `git apply --check` fails, stop and write a record" — the failure branch was not taken. The patch ids match and the reverse apply check succeeds, so no record is needed and none exists for 205.
- Conflicts with the project's testing rules: none. Test times are 1 to 4 ms, far under jest's 5 s limit.

## Things for a human to check

- None. The spec's `human_check` is empty, and nothing the learner sees or does changes: the change adds one written-out assertion to each of two tests and corrects a code comment.

## Follow-ups

- None
