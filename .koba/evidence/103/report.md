# Evidence: spec 103 after 言えなかった the answer stays until 言い直した or 次へ

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (`risk.human_review: false` in result.json)
- koba version: v0.11.0
- Date and time: 2026-12-21T23:59:06Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/103-say-again.patch` on the branch | met | It succeeded. The +/- lines of `git diff origin/main...HEAD` are byte-identical to the patch (224 lines, `cmp` equal) |
| AC-2 | The answer stays with 聞く, 次へ and 言い直した, and nothing goes on by itself | "the whole answer stays with 聞く, 言い直した and 次へ, and nothing goes on by itself" | met | Neither button shows while saving, both show after it; 言えた, 言えなかった and もう一度 are gone. After 60,000 ms of fake time the same phrase shows with every word `shown` and 聞く present; 残り 2 stays; `onMark` called once with `('n','ng')`. Passes in verify.log (668 passed) and in the verifier's re-run |
| AC-3 | 聞く reads only when pressed | "聞く speaks the answer only when pressed" | met | `speak` not called after 10 s; pressing 聞く calls it once with `('Nice to meet you','en')`, and practice does not go on. Passes |
| AC-4 | Both buttons go on, with nothing more saved | `test.each` over 言い直した and 次へ | met | Each pressed twice inside one `act` (`pressTwice`); `stopSpeaking` called exactly once; the next phrase comes with words hidden and a fresh 7 s wait; the missed phrase comes back after it; `onMark.mock.calls` equals `[['n','ng'],['b','ok']]`. Both pass |
| AC-5 | ひと言目 mode keeps the answer past 1.5 s (#337) | "in first-words mode the whole answer stays past 1500 ms, with 聞く" | met | After 10,000 ms the whole answer shows, 聞く present, `speak` not called; 次へ goes on. Passes |
| AC-6 | The tests catch practice going on at once after 言えなかった | `ac6-mutation-jest.txt` | met | Shows "● after 言えなかった › the whole answer stays with 聞く, 言い直した and 次へ, and nothing goes on by itself" failing (`Tests: 9 failed, 109 skipped, 1 passed`). Reverted: `src/Practice.tsx` matches the patch, `git status` clean apart from the evidence folder |
| AC-7 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` | met | Lists only `e2e/attempts.yaml`, `src/App.test.tsx`, `src/Practice.test.tsx`, `src/Practice.tsx` |
| AC-8 | The checks pass, with 10 more tests | verify.log, result.json, test counts on two trees | met | verify.log: lint, type check and unit tests pass (668 passed); result.json `ok: true`, `exit_code: 0`. Re-run on the branch: 668; on an export of merge-base 4c2bbf3: 658. +10, no tests removed |

## Files touched

- Changed: `e2e/attempts.yaml`, `src/App.test.tsx`, `src/Practice.test.tsx`, `src/Practice.tsx`
- Changes not in the spec: no
- Changes to tests or verification settings: tests only, as the spec names them (the helper `markAndSave`, 6 named bodies in `Practice.test.tsx`, 7 in `App.test.tsx`, 10 new tests). `.koba/`, `package.json`, lint and Jest config are unchanged. No test was skipped, removed or loosened; "first-words mode › a phrase missed comes back…" was made stricter

## Screenshots

None (E2E is off the gate; no criterion asks for a screenshot).

## Verifier's findings

- Weak test: `src/Practice.test.tsx` › "after 言えなかった" › "a failed save of 言えなかった: 次へ goes on at once; もう一度 saves, then the answer stays": named for 次へ going on at once after a failed save, but it never presses that 次へ; it only checks that 次へ is visible. The もう一度 branch is checked properly. The "goes on at once" part is covered by the existing, unchanged test "going on after a failed save"
- Points that could not be checked from the evidence: none
- Conditional instructions in the spec: AC-6 (mutate, record, revert) was followed; the output is in `.koba/evidence/103/ac6-mutation-jest.txt`, and the revert is shown by the patch matching byte for byte and a clean `git status`. The spec has no "if X cannot be done, do Y" fallbacks
- Conflicts with the project's testing rules: none. No E2E or screenshot is asked for; time-dependent behaviour uses fake timers; double presses use `pressTwice` inside one `act` (record 2026-12-11-01)

## Things for a human to check

- From the spec's `human_check`: on a phone, press 言えなかった in practice, read the answer, press 聞く, say it once more and press 言い直した; on another card, press 次へ without saying it
- `e2e/attempts.yaml` gained `tapOn: '次へ'`, but nothing has run it on this branch, because E2E is off the gate. It stays unverified until someone runs `npm run e2e:ios`

## Follow-ups

- In `src/Practice.test.tsx` › "after 言えなかった" › "a failed save of 言えなかった: 次へ goes on at once; もう一度 saves, then the answer stays", the 次へ shown after a failed save is never pressed. Add a press of it and assert the next phrase shows at once, with no 言い直した step.
