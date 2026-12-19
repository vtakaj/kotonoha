# Evidence: spec 057 home moves to the new day at midnight and when the app comes back

- Verification: passed (exit code 0)
- Verifier's verdict: pass
- Human approval: not required (`risk.human_review` is false in result.json)
- koba version: v0.11.0
- Date and time: 2026-12-19T10:58:09.833Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | At midnight, home shows the new day | "home moves to the new day at midnight": with fake timers from 2026-07-01 23:59 and one attempt saved that day, `dash-today` is `['今日','1','回練習','言えた 1回']` and the highlighted cell `7月1日 1回`; after advancing 61 s with no press, `['今日','0','回練習','言えた 0回']`, highlighted cell `7月2日 0回`, and `reads.n` unchanged | met | Verifier re-ran the test; `verify.log`: 426/426 passed |
| AC-2 | Back from the background on a later day, home shows that day | "home moves to the new day when the app comes back": attempt at 7/1 10:00, render at 12:00, `setSystemTime` to 7/3 10:00 without running timers, `active` sent; 今日 0, 続けて (`dash-streak`) 0, highlighted cell `7月3日 0回`, no new `list` call; after advancing 15 h, highlighted cell `7月4日 0回` | met | Verifier re-ran it and it passes (weakness under "Verifier's findings") |
| AC-3 | Back from the background on the same day, nothing is redone | Same test, before the jump: `active` on the same day leaves 今日 `1` and `reads.n` unchanged | met | Verifier re-ran it and it passes |
| AC-4 | The timer and the listener are removed | "the midnight timer and the AppState listener are removed on unmount": timer count rises after `render`, returns to the baseline after `unmount`, `remove` called exactly once | met | Passes. The baseline is taken after an earlier render and unmount, not before the first `render`; the test explains why, and the check is still exact (`toBe`) |
| AC-5 | Existing tests are not changed | `git diff --numstat origin/main...HEAD -- src/App.test.tsx` | met | `124 0`: 0 lines deleted |
| AC-6 | Nothing else changes | `git diff --name-only origin/main...HEAD` | met | Only `src/App.tsx` and `src/App.test.tsx`; the spec and work item were already on main |
| AC-7 | The checks pass | `verify.log`, `result.json`, and the verifier's own run of lint, typecheck and jest | met | Lint, type check and unit tests (29 suites, 426 tests) pass; `result.json` `ok: true`, head `2d247d9` |

## Files touched

- Changed: `src/App.tsx`, `src/App.test.tsx`
- Changes not in the spec: no. `src/App.tsx` adds a midnight `setTimeout` keyed on `now`, an `AppState` listener that compares local dates through a `nowRef`, and cleanup for both; neither path reads storage again
- Changes to tests or verification settings: no. No existing test lost lines; `.koba/verify.sh`, `.koba/config.json` and lint settings are unchanged

## Screenshots

None (E2E is off the gate; the spec asks for no screenshot).

## Verifier's findings

- Weak test, AC-2 "the timer was set again from the new now": the final 15 h advance would also pass if the `AppState` change did not re-arm the timer. The old timer would fire 12 h in, at 7/3 22:00, and re-arm for the next midnight, which still reaches 7/4 by the 15 h mark. So the assertion does not tell the two behaviours apart.
- Weak test, AC-1, AC-2 and AC-3, the read count: the tests assert that `reads.n` is unchanged but never that `reads.n > 0` before the event. If the `phraseRepository` spy stopped catching the gateway's construction, the check would pass without checking anything. Today it does catch it: `openGateway` calls the mocked module's `phraseRepository` at call time, after the spy is installed.
- Conditional instructions in the spec: none.
- Conflicts with the project's testing rules: none. Time-dependent behaviour is checked in unit tests with Jest fake timers; `render` is awaited.

## Things for a human to check

- None. `human_check` is empty, and the change adds no new screen, colour or wording.

## Follow-ups

- `src/App.test.tsx`, "home moves to the new day when the app comes back": the final check (AC-2) cannot tell whether the `AppState` change re-armed the midnight timer. Fix: send `active` at, say, 7/3 23:00, then advance only past 7/4 00:00 and assert the highlighted cell.
- `src/App.test.tsx`, the tests for spec 057 (AC-1, AC-2, AC-3): add `expect(before).toBeGreaterThan(0)` so the "no new `phrases.list` call" checks cannot pass trivially if the spy stops catching the gateway.
