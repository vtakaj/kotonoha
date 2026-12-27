# Evidence: spec 171 a leaf character greets the end of a practice

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (risk in result.json: `human_review: false`, no reasons)
- koba version: v0.11.0-23-gdf5c8a6
- Date and time: 2026-12-27T10:39:09Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R` of the patch; patch ids of `git diff origin/main...HEAD -- src` and of the patch | met | Reverse check succeeded; both ids are `a1bb2ea1bb7b096bce458b95662db2c303e3d2ae`, the id of the spec after amendment a3923c1; step 11 of the fresh `ac4.txt` records the same id; origin/main is 9f1d427 |
| AC-2 | The three new tests and the changed ones pass | `ac2.txt` and `ac2-names.txt` (fresh, from HEAD b3b924d); `src/LeafBuddy.test.tsx` read and re-run | met | `ac2.txt`: `Tests: 522 skipped, 14 passed, 536 total`, no `failed`; all 14 listed names `passed` in `ac2-names.txt`; re-run of `src/LeafBuddy.test.tsx`: 3 passed; the changed tests match the spec's table (sizes 72/72/104/148, width 104, icon 148, `praise-buddy`, 780/1300/1750 ms) |
| AC-3 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` | met (see the note below) | Under `src/` only the eight files in Scope; nothing under `assets/`, no `package.json` or `package-lock.json`. One literal exception: `.koba/evidence/170/ac2.txt` and `.koba/evidence/170/ac4.txt` are deleted by commit c0f8987 "Prune the evidence of merged specs" |
| AC-4 | The tests catch the listed breaks | The fresh `ac4.txt`, step by step against the spec | met | Every `st` 1/1, step 9 2/2; step 2 fails tests 1 and 5; steps 3–6 each test 2; step 7 tests 2, 8 and 14; step 8 tests 2 and 8; step 9 tests 3 and 9; step 10 tests 8 and 13; each step runs 14 tests; step 11's patch id matches AC-1; `.bak/` gone and `git status` shows only evidence files |
| AC-5 | The checks pass, and the tests are 3 more | `verify.log` (this run), `baseline.txt`, `result.json` | met | Lint, type check and unit tests ran (E2E skipped, as the gate allows); `Tests: 970 passed, 970 total`; `result.json` `ok: true`, exit code 0; `baseline.txt` 967 at 115fe82, and from 115fe82 to 9f1d427 only the spec and the patch changed, so 970 − 967 = 3 |

## Files touched

- Added: `src/LeafBuddy.tsx`, `src/LeafBuddy.test.tsx`
- Changed: `src/Celebration.tsx`, `src/celebrationSizes.ts`, `src/celebrationSizes.test.ts`, `src/Practice.test.tsx`, `src/App.test.tsx`, `src/PraiseMark.test.tsx`
- Changes not in the spec: yes — commit c0f8987 deletes `.koba/evidence/170/ac2.txt` and `.koba/evidence/170/ac4.txt`, which still exist on origin/main (the tooling's routine prune of merged specs' evidence, as done for specs 167 to 169); no other change
- Changes to tests or verification settings: tests yes, as the spec lists (3 new, 6 changed, none removed); test 2's 30 s time limit is in the patch (a3923c1, refs #721) and loosens no assertion; verification settings no (`.koba/verify.sh`, `.koba/config.json` and lint settings unchanged across the branch)

## Screenshots

None: E2E is off the gate and the spec asks for no screenshot.

## Verifier's findings

- Weak tests: `src/LeafBuddy.test.tsx` test 2 checks the squash and stretch on the minimum and maximum over all frames of each size (`scaleY` under 0.9 and over 1.05, `scaleX` over 1.1), not every hop; a milestone where only one of its three hops squashes would still pass.
- Weak tests: the same test checks `scaleX` over 1.1 when squashed, but never that `scaleX` drops to about 0.92 in the stretch.
- Conditional instructions in the spec: "Before this spec" — both `grep -c` print `1`, the patch id matches and the reverse apply check succeeds, so the patch was applied as is and the stop-and-record branch was not taken. `git fetch origin` could not reach the remote from the sandbox, so `origin/main` is the local ref (9f1d427).
- Conflicts with the project's testing rules: none (timing checked with Jest fake timers; no E2E or screenshot asked for; the AC commands name the test files explicitly).

## Things for a human to check

- AC-3, taken literally, also lists `.koba/evidence/170/ac2.txt` and `ac4.txt`, deleted by the tooling's prune of merged specs' evidence (commit c0f8987). Confirm that this prune may go into this merge; if not, AC-3 is not met.
- On an iPhone (the iOS simulator is enough for 1–6) with a development or Release build and the chunk set on:
  1. End a practice of もう少し練習する: above 「Nフレーズ、口に出した！」 a small leaf character (72 pt) pops in, hops once (squash before and after, stretch in the air) and blinks once, nothing flying, over in under a second.
  2. End a practice that finishes today's amount (a day after the first): a larger character (104 pt) hops twice and waves its right hand twice while one burst of small leaves and gold sparkles flies out and floats down, about 1.3 s; pressing ホームに戻る while it plays goes home at once.
  3. On a new install, finish today's amount in the first practice: the largest character (148 pt) hops three times, higher, and waves three times, with two bursts of larger pieces across the width of the screen, above 「今日の分は終わり」 and the gold bar and line of spec 149, under two seconds, the buttons never covered.
  4. With Reduce Motion on, in 1–3 the character stands still in its size from the start and nothing flies.
  5. With VoiceOver on, nothing is read for the character or the pieces; on home the mark is still read as 「今日の分は終わり」 (the 34-point mark of spec 169, unchanged and still).
  6. Whether the end screen, now taller above its words (up to 200 pt at a milestone), still reads well when scrolled.
  7. On Android (if at hand), the same, with Remove animations on and off.
  8. Whether the character (pale green body with a deep green line, open eyes, gold cheeks in place of pink, leaf hands), the sizes, and what "Decisions for a human" leaves to the owner are acceptable.
- Nothing was looked at on a simulator or a device.

## Follow-ups

- In `src/LeafBuddy.test.tsx`, test 2 ("a plain end hops once and blinks; …"), check the squash before and after and the stretch for each hop, not only the minimum and maximum over the whole run.
- In `src/LeafBuddy.test.tsx`, test 2, also check the stretch width (`scaleX` under 1, about 0.92), not only the squash width.
