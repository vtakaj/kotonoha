# Evidence: spec 169 draw the praise mark from the leaf of the icon

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (risk in result.json: `human_review: false`, no reasons)
- koba version: v0.11.0-23-gdf5c8a6
- Date and time: 2026-12-27T04:49:34Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | The verifier re-ran `git apply --check -R` (ok) and both `git patch-id --stable` commands | met | Both ids are `471db173786490cfd6f30411ecf66e686b89d528`, the value the spec gives; `ac1.txt` holds the same result |
| AC-2 | The two new tests and the 8 changed ones pass | `ac2.txt`, `ac2-names.txt`, the new test file and the diffs of the changed tests | met | `ac2.txt`: `Tests: 522 skipped, 11 passed, 533 total`, no failures; all 11 names in the spec are `passed` in `ac2-names.txt`. The new tests compare exact values: sizes 34 and 72, view box `0 0 48 48`, `LEAF_BODY`, the palette colours, 3 sparkles, 32 pieces, 16/8/8, 8 turned each way past 10°, sparkles at 0° |
| AC-3 | Only the files in Scope change | Re-ran `git diff --name-only origin/main...HEAD`; read `ac3.txt` | met | Only the 8 Scope files under `src/`; nothing in `assets/`, `package.json` or `package-lock.json`. The spec and work-item files are not listed because they were merged before the base (7970ba6) |
| AC-4 | The tests catch each of the 9 breaks | `ac4.txt`, steps 2 to 11 | met | Every step failed exactly the tests the spec names, with matching passed counts (2/9, 1/10, 1/10, 1/10, 2/9, 1/10, 2/9, 1/10, 1/10); each `st` line matches (1/1, 2/2 for step 9); step 11's patch id equals AC-1's; `.bak/` is gone and `git status` shows only `.koba/evidence/169/` |
| AC-5 | The checks pass, and there are 2 more tests | `Tests:` lines of `verify.log` and `baseline.txt`; `result.json` | met | `verify.log`: lint, type check and unit tests ran, `Tests: 967 passed`; `baseline.txt` (koba-run, at 7970ba6, exit 0): `965 passed`; +2 as the spec expects. `result.json`: `ok: true`, nothing uncommitted |

## Files touched

- `src/PraiseMark.tsx` (added), `src/PraiseMark.test.tsx` (added), `src/App.tsx`, `src/App.test.tsx`, `src/Celebration.tsx`, `src/Leaf.tsx`, `src/Practice.test.tsx`, `src/celebrationSizes.ts` (comments only)
- Changes not in the spec: no (the diff's patch id equals the patch's)
- Changes to tests or verification settings: tests yes, as the spec lists (2 added, 8 changed, 7 renamed, none removed; each emoji assertion replaced by an equally strict check on the drawn mark). Verification settings (`.koba/verify.sh`, `.koba/config.json`, `package.json`, lint, tsconfig): no

## Screenshots

None. The spec asks for no screenshot (E2E is off the gate since 2026-12-13); what the screens show is checked in unit tests and by the human check.

## Verifier's findings

- Weak tests (none blocking):
  - `src/PraiseMark.test.tsx`, the mark test, does not check the stem (off-white), the vein (`palette.leafTurning`), the disc radius (17) or where the sparkles sit; only the four-colour check covers them, so a vein in deep green would still pass.
  - `src/App.test.tsx`, the test ending "stop at MAX_FONT_SCALE", relies on jest's window having a font scale of 2 without asserting it (as the spec describes).
- Points that could not be checked from the evidence: the output of the "Before this spec" pre-checks (`grep -c`, `git apply --check`) is not kept in the evidence; the verifier re-ran the `grep -c` commands (both `1`), and AC-1's reverse check shows the patch applied.
- Conditional instructions in the spec: "Before this spec" took the normal branch (both counts `1`, the patch applied), so no record was written. `git fetch origin` could not run in the sandbox; the local `origin/main` (7970ba6) was used.
- No conflict with the project's testing rules: no E2E or screenshot asked for, time checked with fake timers, no second press after a removed button.

## Things for a human to check

- Every item of the spec's `human_check`, on an iPhone with a development or Release build and the chunk set on (the iOS simulator is enough for 1 to 6; 7 is on Android):
  1. Finish today's amount: on home, at the top right of the card beside 今日のひとこと目 and the date, the leaf of the app icon (off-white, happy face) on a small deep green disc with gold sparkles, still, where the 🎉 was. Does it read at 34 points, and does it not look like a second logo under the header?
  2. End a practice of もう少し練習する: the mark pops in above 「Nフレーズ、口に出した！」 and settles, nothing flying.
  3. End a practice that finishes today's amount (a day after the first): a larger mark with one burst of small leaves (deep green and pale green) and gold sparkles, leaves turning as they fly, over in about 1.3 seconds; pressing ホームに戻る while it plays goes home at once.
  4. On a new install, finish today's amount in the first practice: the largest mark with two bursts, above 「今日の分は終わり」 and the gold bar and line of spec 149, over in under two seconds.
  5. With Reduce Motion on, in 2 to 4 the mark is in its size from the start and nothing flies.
  6. With VoiceOver on, the mark of home is read as 「今日の分は終わり」 (an image), and nothing is read for the mark or pieces of the end screen; at the largest accessibility text size the mark of home stays 34 points beside the larger title.
  7. On Android (if at hand), the same mark as on the iPhone, with Remove animations on and off.
  8. Whether the design (the icon's leaf on a disc with sparkles, the confetti of leaves and sparkles) and the spec's "Decisions for a human" are acceptable.
- Nothing was looked at on a simulator or a device.
- AC-1 and AC-3 were checked against the local `origin/main` (7970ba6), not a freshly fetched one. If more work has been merged to `main` since then, re-run them before merging.

## Follow-ups

- `src/PraiseMark.test.tsx`, test "the mark is the leaf of the app icon, …": assert the vein colour (`palette.leafTurning`), the stem colour (`palette.ground`) and the disc radius 17, so that a change among the allowed colours is caught.
- `src/PraiseMark.test.tsx`, test "the fireworks are small leaves …": wrap `jest.useFakeTimers()` / `jest.useRealTimers()` in try/finally, so that if it fails the fake timers do not leak into later tests in the file.
