# Evidence: spec 149 haptics and the larger end of a milestone

- Verification: passed (exit code 0 of koba-verify; 913 tests)
- Verifier's verdict: pass
- Human approval: required (risk in result.json: `package.json` and `package-lock.json` change — the new dependency `expo-haptics ~58.0.8`, which adds the Android permission `VIBRATE`)
- koba version: v0.11.0-17-gd542921
- Date and time: 2026-12-26T13:13:11Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R` succeeds on the branch. `git diff origin/main...HEAD -- package.json package-lock.json src \| git patch-id --stable` gives `c0c0e46ffd1c3b14306b286ab74ea836c3d77c20`; the patch gives the same id, matching the spec | met | Verifier's re-run; `ac-checks.txt` AC-1 |
| AC-2 | The new tests pass | `npx jest -t "spec 149"` exits 0 with `Tests: 904 skipped, 9 passed, 913 total` and no `●` lines; the 9 test names match the spec's list word for word | met | `ac2.txt`, `ac2-full.txt`, verifier's re-run |
| AC-3 | The new tests of the screen fail without the change of the screen | `ac3.txt` shows `3 failed, 904 skipped, 6 passed`; each of the 3 new tests of `src/Practice.test.tsx` is named on its own line (twice, from Jest's two report sections). Failures are for the right reason (`Expected number of calls: 1 / Received: 0`). Patch-id `c0c0e46…` appended after the restore; `.bak/` absent; `git status --short -- . ':!.koba'` empty | met | `ac3.txt`, `ac3-full.txt`, working tree |
| AC-4 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` lists the 9 in-scope files plus `.koba/evidence/149/` files, nothing else | met | Verifier's re-run; `ac-checks.txt` AC-4 |
| AC-5 | The dependency is the one named, and the license list follows it | `package.json` `~58.0.8`; lock `58.0.8`, MIT; `node_modules/expo-haptics` 58.0.8; `npm ls expo-haptics` exits 0; `src/licenses.json` has the entry; `npx jest src/licenses` 3 of 3 pass | met | Verifier's re-run; `ac-checks.txt` AC-5 |
| AC-6 | The checks pass | `.koba/verify.sh` exits 0 with `Tests: 913 passed`; `origin/main` (aebe9ea) has 904, so exactly 9 more. The spec's "908 against 899" was written on 3ba7c2f, before spec 148 merged and added 5 tests; 913 matches the spec's own forecast for 148 and 149 together | met | `verify.log`, `ac6-main.txt`, verifier's re-run of verify |

## Files touched

- Changed: `package.json`, `package-lock.json`, `src/licenses.json`, `src/Practice.tsx`, `src/Practice.test.tsx`
- Added: `src/haptics.ts`, `src/haptics.test.ts`, `src/milestones.ts`, `src/milestones.test.ts`
- Changes not in the spec: no (the source diff is exactly the patch, AC-1)
- Changes to tests or verification settings: no (`.koba/verify.sh`, `.koba/config.json`, lint settings and `tsconfig.json` unchanged; no existing test changed, skipped or made conditional)

## Screenshots

None (E2E is off the gate; the spec asks for no screenshot).

## Verifier's findings

- Weak tests: none that block the merge. The "one that leaves some of it" case in `src/Practice.test.tsx` uses `todayLeft: ['a', 'c']`, where `c` is not among the practice's phrases, so the amount can never be finished; valid, but not the plain case of a phrase of the amount that is in the practice and skipped.
- Conditional instructions in the spec:
  - "If the patch does not apply, stop and write a record": the patch applied (AC-1 reverse check); not taken.
  - "After applying, run `npm ci` once": the first run stopped instead (reinstalling inside the sandbox is forbidden, kotonoha#483; record 2026-12-26-01). Commit 6d9c2e3 says expo-haptics was "installed from the lock outside the run". Consistent with the result: `node_modules/expo-haptics` is 58.0.8 and the lock matches the patch exactly.
- Could not be checked from the evidence: the record 2026-12-26-01 itself (`.koba/log/` held no file; presumably already filed as an issue, unconfirmed).
- `ac-checks.txt` held, under "AC-6 (main)", rows pasted by mistake from spec 148's report. They were replaced, before the evidence commit, by a pointer to `ac6-main.txt`; no figure for spec 149 changed.
- Conflicts with the project's testing rules: none (no E2E or screenshot asked; fake timers for time; `pressTwice` for the double press, as record 2026-12-11-01 requires).

## Things for a human to check

- The spec's `human_check`, on an iPhone (the iOS simulator gives no haptics) with a development or Release build and the chunk set on:
  1. In 練習する, 言えた gives one light tap each time, on a sentence, a card of 替えて言う and a step of 質問に答える; nothing on 言えなかった or 答えを見る.
  2. Practising until today's amount is done gives one success tap as the end screen comes; a practice after that (もう少し練習する) ends with no tap.
  3. On the first day of use (a new install), finishing today's amount shows under 「今日の分は終わり」 a short yellow bar and 「はじめて、今日の分が終わった」.
  4. With System Haptics off in the iOS settings, nothing is felt in (1) and (2).
  5. With VoiceOver on, the line of (3) is read and the bar is not.
  6. Whether what "Decisions for a human" leaves to the owner is acceptable (no switch in the app, the three lines, the yellow bar until spec 148 lands, the first completion counted on the first day only, the milestones on the end screen only).
- The new dependency `expo-haptics ~58.0.8` (adds the Android permission `VIBRATE`): approval needed because `package.json` and `package-lock.json` change.
- Spec 148 is already on main (aebe9ea): the milestone bar is still `palette.sticker1` (now `#F7DC86`) as the spec intends until its follow-up, and the comment in `src/Practice.tsx` still says spec 148 is "not merged".
- The code commit 6d9c2e3 was made by a human outside the run (patch applied and `expo-haptics` installed from the lock); this run wrote no code.

## Follow-ups

- Spec 149: now that spec 148 is on main, switch `milestoneMark` in `src/Practice.tsx` to `palette.gold`. Update the colour assertion in the third "(spec 149)" test of `src/Practice.test.tsx` and the outdated comment. This is the one-line follow-up named in "Overlap with spec 148".
- `.koba/evidence/149/ac-checks.txt`: remove the "AC-6 (main)" block copied from spec 148's verifier report so the evidence describes only spec 149.
- `src/Practice.test.tsx`, test "a practice that finishes today's amount…": add a case where a phrase of `todayLeft` is in the practice but left unmarked. The current "leaves some" case uses `c`, which is not in the practice.
