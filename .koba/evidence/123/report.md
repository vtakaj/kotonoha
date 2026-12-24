# Evidence: spec 123 first words come first, 答えを見る at the bottom, no もう一度 on the card, answer left-aligned

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (`risk.human_review` is false in result.json, no reasons)
- koba version: v0.11.0
- Date and time: 2026-12-24T07:11:37Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/123-first-word-reveal.patch`; patch-id of `git diff origin/main...HEAD -- src` against the patch file | met | The reverse check succeeds. Both patch-ids are `026adef953aa7d1e58d238d4d9c43c302b50b8ba`. origin/main is the merge-base (1e444db) |
| AC-2 | The rest comes 500 ms after the first words; no pause when nothing follows | Both filters run again; tests at `src/Practice.test.tsx:643-678` read | met | 1 passed and 2 passed, exit 0, matching `ac2.txt`. The tests compare exact word states at 7720 ms, +499 ms and +1 ms, and check the marks are absent then present |
| AC-3 | 答えを見る is the one button until the answer is whole, then goes; no marks before | `-t "答えを見る"` run again; tests at 680, 1195, 1266, 1280, 1650-1710, 1866 read | met | 11 passed (at least 8 asked), exit 0, matching `ac3.txt`. Exactly 1 button, testID `reveal-now`, primary look, after `listen-space`, no 言えた or 言えなかった, whole answer after a press, gone once whole, first-words mode shows the first words only |
| AC-4 | The card has no もう一度 and cannot be pressed | Test at line 707 run again | met | 1 passed, matching `ac4.txt`. No もう一度 inside the card, no `onPress`, no handler above it in the fiber tree; checked while waiting, while flowing in, and once whole |
| AC-5 | Answer left-aligned; native sentence and delay note centred | Test at line 733 run again; delay-note assertion in the full suite | met | 1 passed. `textAlign` `'left'` for the answer, `'center'` for はじめまして. The full suite passes, so the delay-note test passes too |
| AC-6 | The new tests fail without the change | `ac6.txt`; the verifier also ran the swap | met | `ac6.txt` shows `Tests: 7 failed, 128 skipped`, none passed; the verifier's own run gave the same. After restoring, `git diff HEAD` is empty and the patch-id is `026adef…` again |
| AC-7 | Hidden answer unreadable (#507); the card is not one element | Both filters run again (lines 633 and 1691) | met | 1 and 1 passed. `accessible` false before the wait, true with label `'Nice'` after; the card has `accessible` false and no button inside |
| AC-8 | Only files in Scope change | `git diff --name-only origin/main...HEAD` | met | Only `src/App.test.tsx`, `src/Practice.test.tsx`, `src/Practice.tsx` (the spec and work-item files are already on main) |
| AC-9 | Checks pass, +4 tests, only `src/Practice.test.tsx` has added or removed test declarations | `.koba/verify.sh` run again; unit tests on an export of origin/main; the `-G` diff | met | HEAD 763 passed (as in `verify.log`), lint and type check pass; origin/main 759, so +4. The `-G` diff prints only `src/Practice.test.tsx`. Names added and removed match the spec's lists: 6 new, 2 removed, 7 renamed |

## Files touched

- Changed: `src/App.test.tsx`, `src/Practice.test.tsx`, `src/Practice.tsx`
- Changes not in the spec: no (the diff is byte-for-byte the approved patch, AC-1)
- Changes to tests or verification settings: tests changed as the spec lists (6 added, 2 removed, 7 renamed, others changed in place). The two `expectOnePair()` calls before the answer in `src/App.test.tsx` were removed, as the spec says (the pair is not on screen before the answer); both checks after the answer remain. `.koba/`, `package.json`, lint settings and `tsconfig.json` are unchanged; no `.skip`, `.only` or `todo` added

## Screenshots

None (E2E is off the gate; no criterion asks for a screenshot).

## Verifier's findings

- Weak tests: none that block the merge. The two "no pause" tests pass with or without the change, as the spec intends (they guard behaviour that must not change)
- Points that could not be checked from the evidence: the Maestro flows were not run (E2E is off the gate). From reading `e2e/attempts.yaml` and `e2e/look.yaml`, they wait for 聞く, which still comes only with the whole answer, so they probably still pass; not run
- Conditional instructions in the spec: "If the patch does not apply, stop and write a record." The patch applied (the reverse check succeeds and the patch-ids match), so the fallback was not taken and there is no record
- Conflicts with the project's testing rules: none. No E2E or screenshot asked; timing checked with fake timers; the unit-test pathspec uses `':(glob)…'` (#171); every changed existing test is named (#174); no new test presses a button again after the first press removed it

## Things for a human to check

- The spec's `human_check`, on the simulator: a phrase of more than three words flows in and the first words stand alone for a moment (about 0.5 s) before the rest; the answer is left-aligned; while the answer is not whole the bottom shows only 答えを見る (no 言えた or 言えなかった), and pressing it shows the whole answer and then 言えなかった and 言えた; the card has no もう一度 and a tap on it does nothing; with VoiceOver on, 「答えを見る、ボタン」 is read at the bottom and the native sentence can still be reached (screenshots and the accessibility tree in a comment on the pull request)
- The spec's open decisions: whether 500 ms is right on the phone; the first-words rule for a phrase with no pattern (「Nice to meet you」 pauses before "you"); removing もう一度; centring only the native sentence
- The Maestro flows, run by hand against a Release build

## Follow-ups

- AC-6's steps in `specs/123-first-word-reveal.md` (and the same pattern in later specs) rely on `cp -f`. In this user's zsh, `cp` is an alias for `cp -i`, and here `cp -f` still asked before overwriting and answered "not overwritten". So neither the backup nor the restore happened: a stale `$TMPDIR/Practice.tsx` was kept and `src/Practice.tsx` stayed swapped until I put it back with git. Write the step as `command cp -f`, or restore with `git restore --source=HEAD`.
