# Evidence: spec 125 今日 N / M in practice and もう少し練習する

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (risk.human_review is false in result.json)
- koba version: v0.11.0
- Date and time: 2026-12-24T07:41:21Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R` and patch-ids, run again on HEAD 46d2455 | met | The reverse check succeeds; both patch-ids are `bd0c6f918dcf180a76578cb600befbaf05d5b27b` |
| AC-2 | Today's pattern's sentences come first, inside the 25 | `src/practiceSelection.test.ts` "spec 125" test, `ac2.txt` | met | Exact ordered list of 25 ids (`n05`, `n06`, 5 new, 18 missed); a lead already in the amount appears once; an unknown lead changes nothing. `ac2.txt`: 1 passed |
| AC-3 | 練習する shows 今日 N / M; N moves; read at each render, capped | App "練習する shows 今日 N / M at the top", Practice "todayCount", `ac3.txt` | met | Practice: `今日 0 / 25` → `今日 1 / 25`, `done 30` shows `今日 25 / 25`, total 0 shows `残り 2`. App: N 0 → 1 after one 言えた, `remaining-pill` gone. Both 1 passed |
| AC-4 | End of a ladder: もう少し練習する (primary) above ホームに戻る (outline); climbs another pattern | App "もう少し練習する climbs the next pattern", Practice "onMore: the end screen", `ac4.txt` | met | Button kinds checked; the second card has a different chunk id and its first sentence follows; `onMore` called once, `onClose` not. Both 1 passed |
| AC-5 | Other practices keep 残り and end with ホームに戻る only | App "keeps 残り and ends with ホームに戻る only", Practice "without onMore", `verify.log` | met | `残り 2`, no `today-count`, no もう少し練習する, ホームに戻る primary; rerun of `npx jest -t "spec 125"`: 7 passed |
| AC-6 | The new tests fail without the change | `ac6.txt`, tree state afterwards | met | `5 failed, 769 skipped, 2 passed, 776 total`; the 2 passing are the AC-5 tests; tree clean afterwards, patch-id matches AC-1 |
| AC-7 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` | met | Only the six Scope files |
| AC-8 | Checks pass, no test removed | `verify.log`, `ac6.txt`, test diff | met | Lint, type check, unit tests pass; `Tests: 776 passed` = 769 + 7; no `test(`/`describe(` removed |

## Files touched

- Changed: `src/App.tsx`, `src/App.test.tsx`, `src/Practice.tsx`, `src/Practice.test.tsx`, `src/practiceSelection.ts`, `src/practiceSelection.test.ts`
- Changes not in the spec: no (the diff is exactly the patch)
- Changes to tests or verification settings: tests changed as the spec lists (7 added, 4 changed in place); `.koba/`, `package.json` and lint settings unchanged

## Screenshots

None (E2E is off the gate; the spec asks for none).

## Verifier's findings

- Weak test, AC-3, App "練習する shows 今日 N / M at the top… (spec 125)": checks only that M is between 2 and 25, not an exact M. N going to 1 after the first pattern sentence shows indirectly that the lead is in the amount.
- Weak test, AC-4, App "もう少し練習する climbs the next pattern… (spec 125)": checks the second pattern's card and first sentence, not "then today's share goes on" or the 10 sentences in all.
- Changed spec-124 test "練習する shows the card of today's pattern…": checks that `today-count` is there but not that 残り is gone, though the spec said it would check "and no 残り". The notification test does check it.
- Conditional instruction "If the patch does not apply, stop and write a record": the patch applied (AC-1), so that branch was not taken; no `.koba/log/` exists.
- Prerequisite: specs 123 and 124 are done and merged into origin/main (PR #527, PR #530).
- No conflicts with the project's testing rules.

## Things for a human to check

- The spec's `human_check`: on the simulator with the chunk set on, press 練習する and check that the top shows 「今日 0 / M」 in place of 残り and that N grows by one after each 言えた / 言えなかった on a new sentence of today's amount; at the end, 「もう少し練習する」 (filled) stands above 「ホームに戻る」 (outlined), and pressing it shows another pattern's card, then its sentences; the ▶ of 今日のひとこと目 still shows 残り and ends with 「ホームに戻る」 only. Screenshots of the top, the end screen and the second ladder go in a comment on the pull request.
- The spec's "Decisions for a human": 残り removed in a ladder, the limit of 25, which pattern comes next, today's pattern changing during the day.

## Follow-ups

- `src/App.test.tsx`, "練習する shows 今日 N / M at the top… (spec 125)": check an exact M in a fixture with known counts (pattern sentences + new + due ≤ 25), instead of a range from 2 to 25.
- `src/App.test.tsx`, "もう少し練習する climbs the next pattern, then today's share goes on (spec 125)": also check that today's not-yet-tried phrases follow the second pattern's sentences, and that the round is 10 sentences in all.
- `src/App.test.tsx`, "練習する shows the card of today's pattern… (spec 124)": add `expect(screen.queryByTestId('remaining-pill')).toBeNull()`, as spec 125 said this test would check "no 残り".
