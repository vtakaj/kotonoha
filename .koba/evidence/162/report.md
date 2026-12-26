# Evidence: spec 162 the first notes hold the timer until they are closed

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (`risk.human_review` is false in result.json, no reasons)
- koba version: v0.11.0-21-ge9d8deb
- Date and time: 2026-12-26T23:51:38Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is exactly the patch | I re-ran `git apply --check -R work-items/162-first-note-holds-timer.patch` and it succeeds. I compared `git diff origin/main...HEAD -- src \| git patch-id --stable` with the patch's own id. | met | Both ids are `7b87654b6f057dd6728342974579a912112adc15`, the value the spec names. `ac1-ac3.txt` records the same. |
| AC-2 | The 7 new and 3 changed tests pass | `ac2.txt` and `ac2-full.txt`. I re-ran the spec's jest command. I counted the names the `-t` filter matches: 7 tests end in `(spec 162)'` (3 in `src/App.test.tsx` counting the describe line, 7 in `src/firstRunWait.test.tsx`), and the other three patterns match exactly one test each. | met | `Tests: 514 skipped, 10 passed, 524 total`, with no `failed` and no `●` lines. My re-run gives the same result. |
| AC-3 | Only files in Scope change | `git diff --name-only origin/main...HEAD` and `git status` | met | Only the 6 Scope files changed under `src/`. The spec and work-item files are already in main (merge #681), so they are not in the diff. The only untracked file is `.koba/evidence/162/`. |
| AC-4 | The new tests catch the app put back or broken | `ac4.txt` and the current tree | met | Step 2: 5 failed (the 5 non-guard new tests, each named), 10 passed. Step 3: 3 failed, the three expected; a `--stat` line shows the sed changed `Practice.tsx`. Step 4: 1 failed, the App 3秒チャレンジ test. Step 5: 3 failed, the 3 changed tests, 514 passed. Step 6: patch id equals the AC-1 id. `.bak/` is gone and `git status` shows nothing left changed in `src`. |
| AC-5 | The checks pass, and there are 7 more tests | `verify.log`, `baseline.txt`, `result.json` | met | Lint, type check and unit tests pass, `exit_code 0`. `Tests: 949 passed` against `942 passed` in the baseline (run at main 50b25e5), so +7. |

## Files touched

- Changed: `src/App.tsx`, `src/Practice.tsx`, `src/Challenge.tsx`, `src/App.test.tsx`, `src/Practice.test.tsx`
- Added: `src/firstRunWait.test.tsx`
- Changes not in the spec: no (the diff has the same patch id as `work-items/162-first-note-holds-timer.patch`)
- Changes to tests or verification settings: tests yes, as the spec names them (7 added, 3 changed so that they press 答えを見る instead of waiting for the answer to flow in; what each asserts is the same). Verification settings: no

## Screenshots

None. The spec asks for none (E2E is off the gate).

## Verifier's findings

- Weak tests:
  - `src/App.test.tsx`, "the first sentence of 練習する keeps its answer back…": checks the held state with `answer-word-hidden` `length > 0` and no `fresh` words. It does not check the bar or `Animated.timing`. The unit test in `src/firstRunWait.test.tsx` covers those (100% width, `timing` not called, then 7000 ms).
  - `src/App.test.tsx`, "the first tap on 3秒で言える？…": while held, it checks only that `challenge-first` is absent. It does not check that the bar is full or that 言えた is disabled. The unit test "held, the three seconds do not pass…" covers both.
  - The two guard tests ("without the lines…", "not held…") pass without the change, as the spec says. They guard against regressions and do not detect the feature.
  - None of these block the merge: each gap is covered by a sharper unit test.
- Points that could not be checked from the evidence: what the screen looks like on a simulator or device (the human check); the Maestro flows were not run.
- Conditional instructions in the spec:
  - "If `git apply --check` fails, stop and write a record instead of changing the patch." The check succeeded, so the record branch was not taken. What shows it: the committed diff has exactly the patch's id, and `git apply --check -R` succeeds on HEAD.
  - AC-4 step 6 says to remove `.bak/` and leave `git status` clean. Both hold now.
- Conflicts with the project's testing rules: none. The timing checks use Jest fake timers, no criterion asks for E2E or a screenshot, the changed existing tests are named in the spec (#174), and no test presses a button twice where the first press removes it.

## Things for a human to check

- From the spec's `human_check`, on the iOS simulator or an iPhone with a development or Release build:
  1. Delete the app, install this build, and press 練習する. After the pattern card, the two lines 「日本語を見て、英語を声に出そう」 「間違えても大丈夫」 show over the first sentence. The time bar is full and still, and no word of the answer comes however long you wait.
  2. Press 閉じる. The bar drains and the answer comes about 7 seconds later.
  3. On another new install, press 答えを見る under the two lines instead. The whole answer shows at once, and the two lines stay until 言えた or 言えなかった.
  4. The second sentence and every later practice run as before.
  5. Tap 3秒で言える？ for the first time. Its line 「日本語を見て、3秒で出だしを言います」 shows with the bar full and still. Press 閉じる and the three seconds start. On the second tap they start at once.
  6. Say whether the choices the spec's "Decisions for a human" leaves to the owner are acceptable. In particular: 3秒チャレンジ starts only at 閉じる, so a user who never closes the line waits with a full, still bar. Also, by reading them (not run), the Maestro flows `e2e/practice.yaml`, `e2e/attempts.yaml`, `e2e/hint.yaml` and `e2e/look.yaml` will now wait in vain on the first sentence.
- Test counts: the spec says 948 against 941. This run has 949 against 942, because spec 161 was merged first. The criterion is "7 more", and the run has exactly 7 more.

## Follow-ups

- `e2e/practice.yaml`, `e2e/attempts.yaml`, `e2e/hint.yaml`, `e2e/look.yaml`: add `- tapOn: '案内を閉じる'` before the first wait for the answer. With spec 162 the first sentence's answer is held under the two lines, so these flows will hang. This is unverified: no flow was run.
- `docs/requirements.md` and `docs/requirements.ja.md`, and `docs/decisions/011-redesign-practice-first.md` and its `.ja.md`: record spec 162's exception to "Nothing waits for a note" of spec 153, for the two lines and the 3秒チャレンジ tile.
