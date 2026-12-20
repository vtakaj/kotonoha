# Evidence: spec 060 home shows the phrase said last

- Verification: passed (exit code 0)
- Verifier's verdict: pass
- Human approval: not required (`risk.human_review` is false in result.json, no reasons)
- koba version: v0.11.0
- Date and time: 2026-12-20T01:44:23.185Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | No attempts, or only `ng` attempts → `undefined` | `src/lastSaid.test.ts` "nothing until something was said" | met | The test asserts `toBeUndefined()` for no attempts, for `ng`-only attempts, and for an `ok` of a phrase not in `phrases`. Re-run by the verifier: passed. |
| AC-2 | A (day 1 `ok`), B (day 2 `ok`), A (day 2 `ng`) → B; a later `ok` of a phrase not in `phrases` → still B; equal `at` → later in `attempts` wins | "the phrase said last" | met | The test uses the exact data in the criterion, expects B and also checks `at`. A later `ok` of C (not in `phrases`) still gives B. With equal `at` it tries both orders and the later one in `attempts` wins (B, then A). Passed. |
| AC-3 | Same day → 「今日言えた」; next day (incl. 00:00) → 「昨日言えた」; three days later → 「3日前に言えた」 | "the label by the day" | met | Same day gives 今日言えた (also at 23:59). The next day at 00:00 and at 23:59 gives 昨日言えた. Three days later gives 3日前に言えた. It also checks 2日前 and a month end. Passed. |
| AC-4 | After an `ok` in practice and closing practice, home shows `last-said` with 「今日言えた」 and the target | `src/App.test.tsx` "home shows the phrase said last" | met | The test first checks there is no row, then runs practice (練習する, reveal, 言えた, ホームに戻る) and asserts label `今日言えた` and target `t-p1`. Passed. |
| AC-5 | No `ok` → no `last-said`; only phrase said is in a set turned off → no `last-said` | "no row before anything was said", "a phrase of a set that is off is not shown" | met | With only an `ng`, `last-said` is null. In the set test, the row is shown first with the chunk phrase; the set is switched off through `set-switch-chunks-1`, and after going home the row is null. Passed. |
| AC-6 | Set on: `today-card` → `last-said` → `dash-leaves`; set off: `last-said` before `dash-leaves` | "the row sits under today's card" | met | With the set on, tree order and the dashboard's direct children: `last-said` is `today-card`+1 and `dash-leaves` is `last-said`+1. With the set off (a `set_off` row is inserted), `today-card` is absent and `last-said` is child index 0, before `dash-leaves`. Passed. |
| AC-7 | At local midnight, without a reload, 「今日言えた」 → 「昨日言えた」 | "the row moves to yesterday at midnight" | met | Fake timers: the clock is set to 23:59 and moved forward 61 s, with no reload. The label goes from 今日言えた to 昨日言えた. Passed. |
| AC-8 | The looks of the row | "the look of the row" | met | Background `palette.card`, border `palette.line`. Label `fonts.body`/`textSoft` at 13. Target `fonts.heavy`/`text` at 20, `numberOfLines` 1, `ellipsizeMode` `tail`. Exactly one leaf, width 30, filled with `leafTurned`. Every text uses a palette colour and the typeface. Nothing has the button role or `onPress`/`onClick`/`onResponderRelease`. Passed. |
| AC-9 | Existing tests are not changed | `git diff --numstat origin/main...HEAD -- src/App.test.tsx` | met | `165 0`: no lines deleted. |
| AC-10 | Nothing else changes | `git diff --name-only origin/main...HEAD` | met | Only `src/App.test.tsx`, `src/App.tsx`, `src/lastSaid.test.ts` and `src/lastSaid.ts`. The spec and work item are already on main. |
| AC-11 | The checks pass | `.koba/evidence/060/verify.log`, `result.json`; verifier's own re-run | met | Lint, type check, and unit tests (30 suites, 438 tests passed), `ok: true`, exit code 0, head `64e86cd`. The verifier re-ran lint and typecheck (rc=0) and the 9 tests of this spec (9 passed). |

## Files touched

- Added: `src/lastSaid.ts`, `src/lastSaid.test.ts`
- Changed: `src/App.tsx`, `src/App.test.tsx`
- Changes not in the spec: no
- Changes to tests or verification settings: no (nothing under `.koba/`, lint settings, `package.json` or `tsconfig` changed; no existing test was edited or deleted)

## Screenshots

None required by the spec; none taken (E2E is off the gate).

## Verifier's findings

- Weak test, AC-8: the spec says the leaf is "decorative", but the test does not assert it. It only finds the leaf with `includeHiddenElements: true`, which works whether the leaf is hidden or not. Minor: the criterion's own wording ("one `Leaf` of state `turned` at 30") is checked.
- Conditional instruction "run only after spec 059 is merged": met. Spec 059 is on the base (`146d372 Merge pull request #261 ... 059-today-first-words`), `today-card` exists in `src/App.tsx` at the base, and the branch starts from `origin/main` (`690d0ad`).
- No conflicts with the project's testing rules: no E2E or screenshot asked for; the midnight behaviour uses Jest fake timers.

## Things for a human to check

- `human_check` in the spec: after the merge, the owner looks at the 「昨日言えた」 row on a build and compares it with `design/home-first-words.html` (PR #255). This covers the border width, radius, padding and spacing that the tests do not pin.

## Follow-ups

- In `src/App.test.tsx`, "the look of the row" (spec 060, AC-8) should assert that the leaf in `last-said` is decorative (hidden from accessibility). Today it only finds it with `includeHiddenElements: true`.
