---
id: 071
title: Test set-up follow-ups — reveal() needs fake timers, one database wrapper, a spy restored in finally, no addMany on back, and no time bar during the words
status: approved             # draft / approved / done (only a human can set approved)
work_item: work-items/071-test-setup-followups.md
issues: [109, 135, 148]   # #119 stays open for its E2E points
irreversible: []
human_check: []
---

## Purpose

The points of the follow-ups of specs 025 (#109), 029 (#119), 033 (#135) and 035 (#148) that still apply are closed. The app does not change. Points that no longer apply, or that are about E2E flows (outside the gate), are commented on in the issues.

## Scope

- In scope: `src/App.test.tsx`, `src/Practice.test.tsx`
- Out of scope: any file that is not a test; other tests; `e2e/`

## The changes

1. **reveal() needs fake timers** (#119; `src/App.test.tsx`, helper `reveal`). The line `if (!fakeTimers) jest.useFakeTimers();` and the `fakeTimers = true;` after it are replaced by `if (!fakeTimers) throw new Error('reveal() needs fake timers from before the practice starts');`, with a comment that turning them on here would leave the practice's timers real. Every test that calls `reveal()` already starts on fake timers and keeps passing.
2. **One database wrapper** (#148; `src/App.test.tsx`, helper `bothSetsDatabase` and the test "a new install shows the default set"). Each copy of the `node:sqlite` wrapper object (`execAsync`, `runAsync`, `getAllAsync` over `raw`) is replaced by `wrapDatabase(new DatabaseSync(':memory:'))` from `src/storage/testDatabase.ts` (required like the other modules there). The database is still not migrated before `prepareDatabase`, as on a first launch.
3. **The spy is restored in finally** (#135; "a new install shows the default set"). The steps from `render(<App />)` to the last assert are put in `try { … } finally { spy.mockRestore(); }`.
4. **Nothing is added on back** (#109; "back on まとめて足す, the text step, shows the list" and "back on まとめて足す, the preview step, shows the list"). After `expectList()`, add `expect(mockAddManyCalls).toBe(0);`.
5. **No time bar during the words** (#119; `src/Practice.test.tsx`, "the screen while the words appear"). In the loop, after the colour check, add `expect(styleOf(screen.getByTestId('time-left')).opacity).toBe(0);`.

(All five were tried on main before writing this spec: `src/App.test.tsx` and `src/Practice.test.tsx` pass, 240 tests, and `npm run typecheck` and `npm run lint` are clean.)

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | reveal() throws without fake timers | `reveal` in `src/App.test.tsx` contains `if (!fakeTimers) throw new Error(`, has a comment on why, and no longer calls `jest.useFakeTimers()` or sets `fakeTimers` |
| AC-2 | One wrapper | `grep -n "raw.prepare(sql)" src/App.test.tsx` prints nothing; `bothSetsDatabase` and "a new install shows the default set" use `wrapDatabase(` and call neither `migrate` nor `createTestDatabase` |
| AC-3 | The spy is restored in finally | "a new install shows the default set" has `finally {` with `spy.mockRestore()` |
| AC-4 | No addMany on back | Both named back tests assert `expect(mockAddManyCalls).toBe(0)` |
| AC-5 | No time bar during the words | "the screen while the words appear" asserts `time-left` opacity 0 inside its loop |
| AC-6 | Only the named code changes | `git diff --name-only origin/main...HEAD` prints only `src/App.test.tsx`, `src/Practice.test.tsx`, `specs/071-test-setup-followups.md`, `work-items/071-test-setup-followups.md`, and files under `.koba/evidence/071/`; every hunk falls inside `reveal`, `bothSetsDatabase`, or the four named tests |
| AC-7 | The checks pass | `.koba/verify.sh` passes |

## Decisions for a human

- None. Commented in the issues by the spec author before the run: #148 point 1 and #135 point 2 are already done; #119 point 1 was replaced by spec 058; #119 points 3–5 are E2E flows, outside the gate.
