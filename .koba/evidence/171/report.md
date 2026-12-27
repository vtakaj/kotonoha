# Evidence: spec 171 a leaf character greets the end of a practice

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (risk in result.json: `human_review: false`, no reasons)
- koba version: v0.11.0-23-gdf5c8a6
- Date and time: 2026-12-27T09:58:58Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R` of the patch; patch ids of `git diff origin/main...HEAD -- src` and of the patch | met | Reverse check succeeded; both ids are `c4de3bea82e2714acb9538bc03eab767c8908611`, the id in the spec; the last line of `ac4.txt` records the same id |
| AC-2 | The three new tests and the changed ones pass | The AC-2 commands; the fourteen listed tests | met | `ac2.txt`: `Tests: 522 skipped, 14 passed, 536 total`, no `●` lines; `ac2-names.txt`: all fourteen `passed`; the verifier re-ran `src/LeafBuddy.test.tsx` (3 passed) and found the new tests compare real expected values (hops `[1,2,3]`, waves `[0,2,3]`, widths `[72,104,148]`, squash/stretch limits, one blink, no timer left after `celebrationMs`, stage `alignSelf: 'stretch'` and `icon*1.35`) |
| AC-3 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` | met | Only the 8 `src/` files in Scope; from edfc6e5 the extra files are the spec and the work-item `.md` and `.patch`; nothing under `assets/`, no `package.json` or lock file |
| AC-4 | The tests catch the listed breaks | Steps 2 to 10 of "Breaking the app" | met | `ac4.txt`: step 2 failed tests 1 and 5; steps 3–6 each test 2; step 7 tests 2, 8 and 14; step 8 tests 2 and 8; step 9 tests 3 and 9; step 10 tests 8 and 13; every `st` 1/1 except step 9 at 2/2; final patch id matches AC-1; `.bak/` gone and `git status` clean apart from `.koba/evidence/171/` |
| AC-5 | The checks pass, and the tests are 3 more | `verify.log` against `baseline.txt` | met | `verify.log`: lint, type check and `Tests: 970 passed, 970 total`; `baseline.txt` (main 115fe82): `967 passed`, so +3; the verifier re-ran `npm run lint` and `npm run typecheck`, both clean |

## Files touched

- Added: `src/LeafBuddy.tsx`, `src/LeafBuddy.test.tsx`
- Changed: `src/Celebration.tsx`, `src/celebrationSizes.ts`, `src/celebrationSizes.test.ts`, `src/Practice.test.tsx`, `src/App.test.tsx`, `src/PraiseMark.test.tsx`
- Changes not in the spec: no (the diff against `origin/main` is exactly the patch)
- Changes to tests or verification settings: tests yes, as the spec lists (3 new tests, 6 existing tests changed in their test ids and sizes, none removed or skipped); verification settings no (`.koba/verify.sh`, `.koba/config.json`, lint and Jest settings unchanged)

## Screenshots

None: E2E is off the gate and the spec asks for no screenshot.

## Verifier's findings

- Weak tests: the Reduce Motion test in `src/LeafBuddy.test.tsx` checks for no `end-celebration-spark` only after the whole run (about 2.75 s), not at the start; the start is covered by the spec 167 test in `src/Practice.test.tsx` (`sparks()` is 0 at once), so this is a small gap, not a hole.
- Not checked by any test (none is an acceptance criterion): the milestone pieces starting 1.5 times larger, the pieces floating 36 points down as they fade, and the wave returning to +24° (only the crossing of −20° is checked).
- Conditional instructions in the spec: "Before this spec" — both `grep -c` checks print `1` against `origin/main` and the patch applied unchanged (AC-1), so the success branch was taken and no record of failed hunks was needed. `git fetch origin` could not reach the network in the sandbox, so `origin/main` is the local ref (115fe82, the merge base).
- Conflicts with the project's testing rules: none (timing checked with Jest fake timers; no E2E or screenshot asked for; every changed existing test is named in the spec).

## Things for a human to check

- On an iPhone (the iOS simulator is enough for 1–6) with a development or Release build and the chunk set on:
  1. End a practice of もう少し練習する: above 「Nフレーズ、口に出した！」 a small leaf character (72 pt) pops in, hops once (squash before and after, stretch in the air) and blinks once, nothing flying, over in under a second.
  2. End a practice that finishes today's amount (a day after the first): a larger character (104 pt) hops twice and waves its right hand twice while one burst of small leaves and gold sparkles flies out and floats down, about 1.3 s; pressing ホームに戻る while it plays goes home at once.
  3. On a new install, finish today's amount in the first practice: the largest character (148 pt) hops three times, higher, and waves three times, with two bursts of larger pieces across the width of the screen, above 「今日の分は終わり」 and the gold bar and line of spec 149, under two seconds, the buttons never covered.
  4. With Reduce Motion on, in 1–3 the character stands still in its size from the start and nothing flies.
  5. With VoiceOver on, nothing is read for the character or the pieces; on home the mark is still read as 「今日の分は終わり」 (the 34-point mark of spec 169, unchanged and still).
  6. Whether the end screen, now taller above its words (up to 200 pt at a milestone), still reads well when scrolled.
  7. On Android (if at hand), the same, with Remove animations on and off.
  8. Whether the character (pale green body with a deep green line, open eyes, gold cheeks in place of pink, leaf hands), the sizes, and what "Decisions for a human" leaves to the owner are acceptable.
- The spec says the stage is 97, 140 and 200 points high; the code and test use `icon * 1.35`, which gives 97.2, 140.4 and 199.8. Rounded figures, not an acceptance-criterion value.
- Nothing was looked at on a simulator or a device.

## Follow-ups

- `src/LeafBuddy.test.tsx` (spec 171): add a check that at a milestone the pieces start 1.5 times larger and float 36 points down as they fade; no test covers this now.
- `src/LeafBuddy.test.tsx` (spec 171), Reduce Motion test: also check that no `end-celebration-spark` is shown at the first frame, not only after the run.
