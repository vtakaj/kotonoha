# Evidence: spec 083 a phrase said comes again after 3, 7, 14, then 30 days, and goes back to もうちょい when missed

- Verification: passed (koba-verify exit code 0)
- Verifier's verdict: pass
- Human approval: not required (`risk.human_review` is false in result.json)
- koba version: v0.11.0
- Date and time: 2026-12-20T14:25:10.759Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | Turned then missed is `turning`; missed again still `turning`; said on 1 day `turning`; on a 2nd day `turned`. Said on 1 then missed on 2 is `pale` | `src/leaf.test.ts` "a turned phrase that is missed goes back to turning, not to pale" checks all four steps against exact values; "a miss at the end is pale" now checks said on 1, missed on 2 → `pale` | met | The verifier re-ran the test file and it passed; verify.log shows 518/518 passing |
| AC-2 | `runDays` gives 0, 0, 1, 3 for the listed cases | "runDays counts the days of the latest run of 言えた" checks no results → 0, a miss at the end → 0, two 言えた on one day → 1, days 3, 4, 6 after a miss → 3 | met | Re-run, passed |
| AC-3 | `intervalDays` 3, 3, 7, 14, 30, 30; due boundaries on day 4/5 and day 11/12; without `now` due | The test compares `intervalDays` of [1,2,3,4,5,9] with [3,3,7,14,30,30]; run ending day 2 at 23:00 not due day 4 at 23:59, due day 5 at 0:01; run of 3 days ending day 5 not due day 11, due day 12; no `now` → due | met | Re-run, passed. `dayNumber` uses local calendar parts, so a DST change cannot shift the count |
| AC-4 | Ordering with `now` on day 10, day 12, without `now`, and nine new phrases plus the not-due one | Day-10 order, day-12 order, order without `now`, and nine new + not-due all checked with exact `toEqual` arrays; `notdue` practised earlier than `due` | met | Re-run, passed. One weak point listed below |
| AC-5 | `selectAlmost` includes the turned-then-missed phrase; `selectPractice` puts it with the missed ones | `selectAlmost` gives `['turning','back']`; `selectPractice` gives `['back','missed','turning']` | met | Re-run, passed |
| AC-6 | On home the turned-then-missed phrase counts in もうちょい, the turning-then-missed one in まだ | `src/dashboard.test.ts` expects `{said:0, almost:1, notYet:1}`; `dashboard.ts` gets its counts from `leafState` | met | Re-run, passed |
| AC-7 | `App.tsx` calls `selectPractice(onPhrases, attempts, new Date())` and nothing else changes | `git diff origin/main...HEAD -- src/App.tsx` | met | One changed line: `selectPractice(onPhrases, attempts, new Date())` |
| AC-8 | Only "a miss at the end is pale" and the imports change among existing tests | Diff of the three test files | met | Only the second assertion of "a miss at the end is pale" changed, plus imports in `leaf.test.ts` and `practiceSelection.test.ts`; everything else is additions; all 518 tests pass |
| AC-9 | Nothing else changes | `git diff --name-only origin/main...HEAD` | met | Lists only the 6 files in Scope; `origin/main` is e663c47, the same as `main` |
| AC-10 | The checks pass | `.koba/evidence/083/result.json`, `verify.log` | met | ok=true, exit_code 0, head 78a739b, nothing uncommitted; lint, type check and unit tests (34 suites, 518 tests) pass; E2E skipped per project rules |

## Files touched

- `src/App.tsx`
- `src/dashboard.test.ts`
- `src/leaf.test.ts`
- `src/leafState.ts`
- `src/practiceSelection.test.ts`
- `src/practiceSelection.ts`
- Changes not in the spec: yes. In `src/practiceSelection.ts`, `selectChallenge`: `group.get(...) === 3` became `>= 3`. The file is in Scope, but no item under "The changes" covers this edit. It has no effect on behaviour: `selectChallenge` calls `rank` without `now`, and without `now` group 4 never occurs.
- Changes to tests or verification settings: no. No file under `.koba/`, `package.json` or the lint/TS settings changed, and no existing assertion was relaxed beyond what AC-8 allows.

## Screenshots

None (the spec asks for none; E2E is off the gate).

## Verifier's findings

- Weak test, AC-4: the "nine new phrases then the not-due one" assertion would also pass without the change, since new phrases are always group 0. It does show that a not-due phrase is still selected rather than dropped. The day-10 assertion is the one that actually tests the not-due ordering.
- Weak test, AC-7: no unit test checks that 練習する passes the current time. Only the diff shows it.
- Conditional instructions in the spec: none. `.koba/log/` does not exist.
- Conflicts with the project's testing rules: none. The time-dependent logic takes `now` as a parameter and the tests pass fixed dates, so the fake-timers rule does not apply; no E2E or screenshot is asked for; each changed existing test is named in AC-8 (issue #174).

## Things for a human to check

- From the spec's `human_check`: on a build after the merge, practise for a few days. Check that phrases said on two days stop coming every day, and that a phrase said and then missed shows as もうちょい on home and in 復習する.
- The two decisions the spec leaves to a human: the 30-day interval for a run of 5 days or more, and updating the wording of the home proposal (#342/#344).

## Follow-ups

- `src/practiceSelection.test.ts`, "a turned phrase not due yet comes last…": the nine-new-phrases case would pass without the change. Use nine phrases that are due or turning, so it checks that a not-due turned phrase goes last behind phrases that were already practised.
- `src/App.tsx` `startPractice`: no test checks that `selectPractice` gets the current time. Add a component test with Jest fake timers that checks a not-due turned phrase is placed last when 練習する is pressed.
