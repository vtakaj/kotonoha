# Evidence: spec 159 today's amount taken when practice begins; first-run notes capped and named

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (`risk.human_review` is false in result.json, no reasons)
- koba version: v0.11.0-21-ge9d8deb
- Date and time: 2026-12-26T17:41:06Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | Whether the branch change is exactly the patch | met | `git apply --check -R work-items/159-today-amount-at-start.patch` succeeds; `git diff origin/main...HEAD -- src \| git patch-id --stable` and `git patch-id --stable < work-items/159-today-amount-at-start.patch` both print `5ea40b123959e9b93675ac60903c921056bc80a8`, the spec's id; step 4 in `ac3.txt` prints the same id |
| AC-2 | The new tests pass | Whether the 3 new tests exist, check the right things, and pass | met | `ac2.txt`: `Tests: 515 skipped, 3 passed, 518 total`, no failures; the verifier re-ran the command (exit 0, 3 passed). The tests compare exact values: 「今日の分は終わり」, the `end-milestone-line` text, `doneTap` `toHaveBeenCalledTimes(1)`, `maxFontSizeMultiplier === MAX_FONT_SCALE`, the exact button names; the App test starts from a fresh in-memory database on WEDNESDAY |
| AC-3 | The new and changed tests fail without the change | The steps of "Without the change (AC-3)" | met | `ac3.txt`: step 2 `1 failed` naming the App test; step 3 first run `3 failed`, none passed, each named; second run `4 failed … 1 passed`, the four expected tests named, "the flat lines have no border" passing; step 4 patch id equals AC-1; `.bak/` gone and `git status` clean apart from the evidence folder |
| AC-4 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` | met | Only the 7 `src/` files in Scope; the spec and work-item files were already on main through #671; same `changed_files` in `result.json` |
| AC-5 | The checks pass, and the tests are 3 more | `verify.log` against `baseline.txt` | met | `verify.log`: lint, type check, unit tests pass, `Tests: 940 passed, 940 total`; `baseline.txt` (main 68869aa): `Tests: 937 passed, 937 total`; 940 − 937 = 3 |

## Files touched

- Changed: `src/App.tsx`, `src/App.test.tsx`, `src/Practice.tsx`, `src/Practice.test.tsx`, `src/Hint.tsx`, `src/Hint.test.tsx`, `src/onboarding.ts`
- Changes not in the spec: no (the diff is the patch and nothing more)
- Changes to tests or verification settings: tests yes, as the spec lists (3 added, 5 changed: each swaps the button name it looks for, or adds the now-required `closeLabel`); verification settings no (`.koba/verify.sh`, `.koba/config.json`, lint settings unchanged)

## Screenshots

None (E2E is off the gate; the spec asks for no screenshot).

## Verifier's findings

- Weak tests (not blocking):
  - The App test of spec 159 waits for each saved mark to be read back with a fixed `for (let j = 0; j < 3; j++) await act(async () => {})`. If the reload ever needs more ticks, the test could pass without reproducing #668. It fails without the fix today (AC-3 step 2).
  - The `startPatternPractice` path (型をえらぶ) now also sets `practiceLeft`, but no test covers it.
- Points that could not be checked from the evidence: none; haptics, VoiceOver and text size on a device are the human check.
- Conditional instructions in the spec:
  - "If the patch does not apply, stop and write a record": the patch applied (reverse-apply check passes, patch ids match), so no record was written; `.koba/log/` does not exist.
  - "Nothing is installed": the diff adds no dependency and no lock-file change.
- Conflicts with the project's testing rules: none (no E2E or screenshot asked for; `render` awaited; no second press on an unmounted button; fake timers for timing; every changed existing test named, issue #174).
- Note from running AC-3: in zsh, `git show "$B:src/$f"` in step 3 fails with "bad substitution" (`:s` is read as a zsh modifier). The step was run as written except `"${B}:src/$f"`; the results above come from that run.

## Things for a human to check

On an iPhone (the iOS simulator gives no haptics), with a development or Release build:

1. Delete the app, install this build, press 練習する and say 言えた to the end. Under 「今日の分は終わり」 the short yellow bar and 「はじめて、今日の分が終わった」 show, and one success tap is felt as the end screen comes.
2. With VoiceOver on, in the first practice once the answer shows, the button of the two lines is read 「案内を閉じる」 and the one of the bubble 「吹き出しを閉じる」; on the first tap of a tile, 「説明を閉じる」. On the screen each still reads 閉じる.
3. At the largest accessibility text size, the two lines, the bubble and a tile's line stop growing where the other capped texts of the app stop (where the bubble sits is not changed by this spec).
4. Whether the assistant's choices in the spec's "Decisions for a human" are acceptable: taking the list in the App (also for 型をえらぶ), the word 「説明を閉じる」, capping the note lines at `MAX_FONT_SCALE` (1.4), and making `closeLabel` required. #666 and #667 stay open for the bubble position and the timer.

## Follow-ups

- Add a unit test in `src/App.test.tsx` showing that a practice started from 型をえらぶ (`startPatternPractice`) that finishes today's amount also gets `doneTap` and the `first` milestone. Spec 159 changed that path, but no test covers it.
- In the spec 159 App test (`src/App.test.tsx`, "a new install that finishes today's amount in its first 練習する …"), replace the fixed three empty `act` calls after each 言えた with a wait on the saved and reloaded state, so the test cannot quietly stop reproducing #668.
