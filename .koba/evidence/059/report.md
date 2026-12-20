# Evidence: spec 059 home opens with today's first words

- Verification: passed (exit code 0)
- Verifier's verdict: pass
- Human approval: not required (`risk.human_review` is false, no reasons)
- koba version: v0.11.0
- Date and time: 2026-12-20T01:26:54Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | `firstOf` gives the five examples and `"I'm waiting for ~"` → `"I'm waiting for..."` | `src/todayPattern.test.ts` "the first words of a pattern" | met | All six cases checked with `toBe` against literal strings; passed on re-run |
| AC-2 | One pattern a day, in the order of the set; same chunk all day | "one pattern a day, in the order of the set" | met | Days d, d+1, d+2 (d mod 3 = 0) give the first three chunk ids (`toEqual`); 00:00 and 23:59 of d+1 give the same chunk, the next 00:00 the next one |
| AC-3 | Patterns not yet said come first | "the patterns not yet said come first" | met | Chunk 1 turned: days d, d+1 give `[ids[1], ids[2]]`, chunk 1 on none of four days; all turned: the three ids in order; an extra case with one phrase not turned |
| AC-4 | No entries → `undefined`; `example`; `phrases` | "nothing without the chunk set, and what a pattern carries" | met | Empty entries give `undefined`; full `toEqual` includes `example: second.phrases[0].native`; `phrases` holds only the chosen chunk's entries in entry order |
| AC-5 | Home shows the card above `dash-leaves` with its contents | `src/App.test.tsx` "home opens with today's first words" | met | Title, literal date `7月1日`, `today-first` equal to `firstOf`, gloss, example and first-time cheer inside the card; card index lower than `dash-leaves` |
| AC-6 | Cheer after one attempt | "the leaf cheers once something was said" | met | After one attempt row, the cheer is 「出だしが言えたら、もう半分できてる！」 and the first-time line is absent |
| AC-7 | One button; practises that pattern; closing returns | "the card practises today's pattern" | met | `getByRole('button', {name})` finds the card itself; no other button inside, hidden included; pattern card then 残り 2, result lists that chunk's targets then 今日、言えた; home shows the card again |
| AC-8 | No card without the chunk set | "no card without the chunk set" | met | No card with only the default set, nor with `chunks-1` off; `dash-leaves` and `dash-today` texts still present |
| AC-9 | Card moves at midnight | "the card moves to the next day at midnight" | met | Clock at 23:59 on 7/1; after `advanceTimersByTime(61s)`, `today-date` shows 7/2 and `today-first` changed |
| AC-10 | The looks | "the look of today's card" | met | Card `sticker1` with `line` border; `today-first` heavy, 32; six texts each with palette colour and typeface; leaf size 36 |
| AC-11 | Existing tests not changed | `git diff --numstat origin/main...HEAD -- src/App.test.tsx` | met | `174 0` |
| AC-12 | Nothing else changes | `git diff --name-only origin/main...HEAD` | met | Only `src/App.tsx`, `src/App.test.tsx`, `src/todayPattern.ts`, `src/todayPattern.test.ts` (evidence folder untracked at the time) |
| AC-13 | The checks pass | `verify.log`, `result.json` | met | Lint, type check, unit tests (30 suites, 436 tests) passed; `ok: true`, `exit_code: 0`, `head` 027a4a4 |

## Files touched

- `src/App.tsx`, `src/App.test.tsx`, `src/todayPattern.ts` (new), `src/todayPattern.test.ts` (new)
- Changes not in the spec: no (the play button is a styled `View`, not the `Button` component, so the card stays one touch target as change 3 requires)
- Changes to tests or verification settings: no (`.koba/`, `package.json`, `tsconfig.json`, oxlint config unchanged; no existing test edited)

## Screenshots

None (E2E is off the gate; the spec asks for none).

## Verifier's findings

- Weak tests: AC-5 and AC-9 work out the expected chunk with `chunkOfDay`/`dayNumberOf` in `src/App.test.tsx`, a copy of the implementation's day-number formula. The ordering is checked with literal values in the AC-2 and AC-3 unit tests, and AC-9 also asserts that the pattern changes, so this is minor.
- Weak tests: AC-8 checks "unchanged" only through `dash-leaves`, the `dash-today` texts and the absence of 型の練習, not the whole dashboard.
- `verify.log` records only totals, not test names; the verifier confirmed by re-running that each named test exists and passes.
- Conditional instructions in the spec: the only one is in `human_check` ("if PR #255 is not merged yet, on its branch"), for the human reviewer; nothing to check in the evidence.
- Conflicts with the project's testing rules: none.

## Things for a human to check

- `human_check`: on a build after the merge, compare home with the top card of `design/home-first-words.html` (PR #255; on its branch if not merged) — the leaf at 36 with the title left and the date right, the white bubble, the line-colour border, the 56-wide play button. No test checks the play button's 56 width or that it looks like the primary button.
- `origin/main` gained spec 060 (PR #259) after this branch was cut. `git merge-tree` shows no textual conflict, but the combined code has not been tested; CI after the merge covers it.
- Noted by the run, not by the verifier: the new spec 059 tests in `src/App.test.tsx` use a `stubAppState` helper, because after the spec 057 tests `AppState.addEventListener` returns `undefined` and any `App` rendered later fails on `.remove`. The cause in the 057 tests was not looked into, since existing tests may not change here.

## Follow-ups

- AC-5 and AC-9 in `src/App.test.tsx` work out the expected chunk with a copy of the day-number formula (`dayNumberOf`/`chunkOfDay`); they could use fixed dates whose chunk is written out instead.
- `src/App.test.tsx`, spec 059 tests: there are formatting slips (`const some =((await ...`, `const first =firstOf(...)`), which lint does not catch.
