# Evidence: spec 095 tests of specs 092 and 093 check what they meant to; e2e matchers follow the label of 練習する

- Verification: passed (koba-verify exit code 0)
- Verifier's verdict: pass
- Human approval: not required (`risk.human_review` is false in result.json)
- koba version: v0.11.0
- Date and time: 2026-12-21T13:55:54.834Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | Change 1 is in the test, and the test fails when the button has no ▶ | The new assertion `expect(order.indexOf('#icon-play', from)).toBeGreaterThanOrEqual(0)` sits before the order comparison in "home is simpler" › "there are no lines above 練習する…" | met | `ac1-no-play.txt` shows the test failing at line 6942 (that assertion), with Expected >= 0 and Received -1. The verifier re-ran `src/App.test.tsx` and all 231 tests pass |
| AC-2 | Change 2 is in the test, and the test fails when the button is disabled | `toBeEnabled()` is at line 6960, inside the test. The two `accessibilityState?.disabled` hits (lines 3219 and 5308) belong to other tests | met | `ac2-disabled.txt` shows the failure at `expect(button).toBeEnabled()` (line 6960), with `disabled: true`. The test passes |
| AC-3 | The renamed test exists once and the old name remains once | The old name appears once, at line 6494, inside "the leaf criteria and the rules sheet" (describe starts at 6239). The new name appears once, at line 6577, inside "what 練習する practises" (6572) | met | The grep output matches. The test passes |
| AC-4 | The e2e matchers are changed | `'練習する'` no longer appears in `e2e`. The new matcher count is 1 in each of attempts, default-set, hint, listen, paste, practice and register, and 3 in look. The `e2e` diff touches only those 10 lines | met | `git grep` and `git diff origin/main...HEAD -- e2e`. The flows were not run (E2E is off the gate); covered by `human_check` |
| AC-5 | The listed tests assert `palette.text` where `TAPPABLE` applies | All 13 listed places assert `palette.text`: buttons/外す, choices, `expectChip` (2447), `expectChoice` (3244), `new-tag-add` (3310), today's card, entry, scenes, `expectTabShown` (5405), 型の練習 chip (5661), ？ (6351), challenge-entry-mark (6686) | met | `ac5-line-red.txt`: 1 failed, 230 passed. The one failure is "one flat look on every screen", on `View#set-switch-track-default` only, as the Decisions section expects |
| AC-6 | `expectButton` checks equality | `toBeGreaterThanOrEqual(spec.minHeight)` is gone; `src/lookHelpers.testutil.ts:36` uses `toBe(spec.minHeight)` | met | `ac6-minheight.txt` shows the failure at line 36, with Expected 56 and Received 57 |
| AC-7 | The whitespace and the two style lines | `STICKERS =[` no longer appears. `borderWidth: 2, borderColor: palette.line` remains on one line only, `challengeIcon` (App.tsx:1448). `challengeMark` and `pillOn` spread `...TAPPABLE` | met | The diff of `src/App.tsx` and `src/theme.ts` changes exactly 3 lines |
| AC-8 | Existing tests change only as listed | Every hunk in `src/App.test.tsx` and `src/lookHelpers.testutil.ts` falls inside a listed test or helper | met | `git diff -U0` and the surrounding context of each hunk |
| AC-9 | Nothing else changes | The changed files are the 12 expected ones. The spec and work item reached main through PR #412, so this is a subset of the allowed list | met | `git diff --name-only origin/main...HEAD` |
| AC-10 | The checks pass | Lint, type check and unit tests ran | met | `verify.log`: 36 suites, 604 tests passed. `result.json` has `ok: true` for HEAD 6006755, nothing uncommitted |

## Files touched

- Changed: `e2e/attempts.yaml`, `e2e/default-set.yaml`, `e2e/hint.yaml`, `e2e/listen.yaml`, `e2e/look.yaml`, `e2e/paste.yaml`, `e2e/practice.yaml`, `e2e/register.yaml`, `src/App.test.tsx`, `src/App.tsx`, `src/lookHelpers.testutil.ts`, `src/theme.ts`
- Changes not in the spec: no
- Changes to tests or verification settings: yes, only those the spec lists (one assertion added, an enabled check, a rename, border colour `line` → `text`, `minHeight` equality). All make checks stricter. `.koba/verify.sh`, `.koba/config.json`, lint settings, Jest setup and `package.json` are unchanged

## Screenshots

None (E2E is off the gate; no criterion asks for a screenshot).

## Verifier's findings

- Weak tests: none that block the merge. `e2e/register.yaml`, `assertNotVisible: '[0-9]+問.*練習する'`, is a negative check and would still pass if the matcher never matched the real label. The positive flows in `human_check` cover that risk
- Points that could not be checked from the evidence: the e2e flows were not run, so the new matcher is not checked against the real label on a simulator
- Conditional instructions in the spec: none
- Conflicts with the project's testing rules: none

## Things for a human to check

- The owner runs `npm run e2e:ios` and checks that every flow that taps or asserts 練習する passes on the simulator: attempts, hint, listen, look, practice, and the checks in default-set, paste and register. If one fails, look at the regex matcher `'[0-9]+問.*練習する'` first

## Follow-ups

- `e2e/register.yaml`: the line `assertNotVisible: '[0-9]+問.*練習する'` passes no matter whether the regex matches the real label. Consider also asserting that the button is absent by an id or a text that is sure to exist, so the check cannot pass with no match.
