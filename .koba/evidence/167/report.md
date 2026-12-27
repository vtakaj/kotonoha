# Evidence: spec 167 celebrate the end of a practice, quiet home

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (`risk.human_review` is false in result.json)
- koba version: v0.11.0-23-gdf5c8a6
- Date and time: 2026-12-27T03:03:11Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | Reverse-apply check, and the patch-id of the branch diff against the patch-id of the patch | met | `ac1.txt`: `git apply --check -R` exits 0, and both ids are `d3632ace66f2829ef2d54cae060d370ddcd76169`. The verifier re-ran both and got the same results. |
| AC-2 | The five new tests and the three renamed ones pass | The five new tests and the three renamed ones exist, check real expected values, and passed | met | `ac2.txt`: `Tests: 523 skipped, 8 passed, 531 total`, with no failures. `ac2-names.txt` lists all eight names from the spec as `passed`. The test bodies compare exact values: 🎉 sizes 44/44/56/72, dots 0/0/12/32 (16 × 2 for a milestone), `doneTap` 0/0/1/1, `pointerEvents` `none`, scale 1 and no dot at 1750 ms, `celebrationMs` equal to [500, 1300, 1750], and role, label and placement of the home 🎉. The verifier's re-run gives the same 8 passed. `ac2.json` was removed as the spec asks. |
| AC-3 | Only the files in Scope change | Changed files against Scope | met | `ac3.txt` and the verifier's own `git diff --name-only origin/main...HEAD` list only the 8 `src/` files in Scope. |
| AC-4 | The tests catch the six breaks | The six breaks, their sizes, and which tests failed | met | `ac4.txt` matches every expected result. Each step's size is 1 insertion and 1 deletion (2 and 2 for step 6). Failure counts: step 2 had 2 failed (tests 5 and 1), step 3 had 3 (5, 1 and 3), step 4 had 2 (4 and 2), step 5 had 1 (test 2), step 6 had 1 (test 3), step 7 had 1 (test 4). Every run had 8 tests. Step 8's patch-id equals the AC-1 id. `.bak/` is gone and `git status` shows only `.koba/evidence/167/`. |
| AC-5 | The checks pass, and the tests are 5 more | verify.sh result, and the test count against the baseline | met | `verify.log` shows lint, type check and unit tests passing with `Tests: 965 passed, 965 total`. `baseline.txt` shows `Tests: 960 passed, 960 total` at 350a43d (exit 0). That is 5 more. `result.json` reports `ok: true` and exit code 0. |

## Files touched

- Added: `src/Celebration.tsx`, `src/celebrationSizes.ts`, `src/celebrationSizes.test.ts`, `src/reduceMotion.ts`
- Changed: `src/App.tsx`, `src/App.test.tsx`, `src/Practice.tsx`, `src/Practice.test.tsx`
- Deleted: none
- Changes not in the spec: no (the branch diff is exactly the patch; the patch-ids match)
- Changes to tests or verification settings: no change to verification settings (`.koba/`, `package.json`, lint settings unchanged). Four existing tests changed as the spec lists (three renamed); none was weakened, each now asserts that 「できた！」 and the gold mark are gone and checks the new 🎉.

## Screenshots

None: E2E is off the gate, and the spec asks for no screenshot.

## Verifier's findings

- Weak tests:
  - `src/App.test.tsx`, the spec 167 test, only checks that there is at least one dot (`toBeGreaterThan(0)`) while the fireworks play. The exact count (32) is checked in `src/Practice.test.tsx`, so the criterion is still covered.
  - `src/Practice.test.tsx`, the Reduce Motion test, only checks that at least one listener was registered (`listeners.length` `toBeGreaterThan(0)`). The behaviour that follows (the dots go, scale 1) is asserted exactly.
  - `src/celebrationSizes.test.ts` compares the sizes with `toBeLessThan` rather than exact values. The exact values (44/56/72 and 0/12/32) are asserted in `src/Practice.test.tsx`.
- Points that could not be checked from the evidence: the pre-checks of "Before this spec" are not in the evidence folder; the verifier ran them on the local `origin/main` (350a43d): the `SCENE_QUESTIONS` grep prints `1` (spec 166 merged, fb2b2ee), the `today-done` grep prints `1`, and the patch applied as it is (the patch-ids match).
- Conditional instructions in the spec: "Before this spec" — the "apply succeeds" branch was taken, so no record was required, and there is none. `git fetch origin` could not reach the remote from the sandbox, so the checks used the local `origin/main`.
- Conflicts with the project's testing rules: none (no E2E asked for, fake timers for time, `render` awaited, button presses do not depend on a removed button).

## Things for a human to check

On an iPhone with a development or Release build and the chunk set on (the iOS simulator is enough for 1 to 7; 8 is on Android and 9 needs an iPhone). Nothing was looked at on a simulator or a device.

1. Finish today's amount: home shows no 「できた！」 and no gold bar, a still 🎉 at the top right of the card beside 今日のひとこと目 and the date, and 「もう少し練習する」; the card no longer reads as if 「できた」 were the meaning of the pattern.
2. End a practice of もう少し練習する: a 🎉 pops in above 「Nフレーズ、口に出した！」 and settles, with no fireworks.
3. End a practice that finishes today's amount (a day after the first): a larger 🎉 with one burst of coloured dots, over in about 1.3 seconds; pressing ホームに戻る while it plays goes home at once.
4. On a new install, finish today's amount in the first practice: the largest 🎉 with two bursts, above 「今日の分は終わり」 and the gold bar and line of spec 149, over in under two seconds; it reads as larger than (3) and not too much.
5. With Reduce Motion on (Settings > Accessibility > Motion), in 2 to 4 the 🎉 is in its size from the start, with no pop and no dot.
6. With VoiceOver on, the 🎉 of home is read as 「今日の分は終わり」 (an image), and nothing is read for the 🎉 or the dots of the end screen.
7. At the largest accessibility text size, the 🎉 of home and of the end stop growing where the other capped texts stop, and the dots are not cut in an ugly way at the top of the end screen.
8. On Android (if at hand), the same with Remove animations on and off.
9. The success tap of spec 149 is felt in 3 and 4 as before, and none in 2.
10. Whether the three sizes, the 🎉 drawn as an emoji, and what "Decisions for a human" in the spec leaves to the owner are acceptable.

## Follow-ups

- `src/App.test.tsx`, test "a 練習する that finishes today's amount ends with the 🎉 and its fireworks…" (spec 167): assert the exact dot count (32 for the first completion) instead of `toBeGreaterThan(0)`.
