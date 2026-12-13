# Evidence: spec 016 chunk practice — tests for two decisions and two weak tests

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (`risk.human_review` is false in result.json; no reasons)
- koba version: v0.10.2
- Date and time: 2026-12-13T00:36:45Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | Two phrases with the same pattern in one practice each get the group | "two phrases with one pattern each get the group" | met | Renders `[headOut, leave]` and checks in order: the saying (`SAY`), the example phrase after `toFirst()` (9000 ms), the three examples in the spec's order, the saying again (`inSaying()`, `pattern-card`, 「残り 1」). Then `advance(8999)` still shows the saying and `advance(1)` shows 「ちょうど帰るところです」, the same three examples follow, and 一覧に戻る appears. `onMark` is checked with `toHaveBeenCalledTimes(2)`, call 1 `('h','ok')`, call 2 `('l','ok')`. Passed: 70/70 on a re-run of `npx jest src/Practice.test.tsx`; verify.log shows 159/159 |
| AC-2 | A phrase whose leaf is 色づいた still gets the group | "a turned phrase still gets the group" | met | Builds two `ok` attempts on different days and asserts `leafState(attempts)` is `'turned'` before rendering (checked against `src/leafState.ts`). Checks that practice starts with the saying, `leaf-turned` shows after `toFirst()`, and the three examples follow in order. Passed |
| AC-3 | Spec 015 AC-8 holds in every composition and phase | "the pattern stays in view" (rewritten) | met | `phasesOf(n)` checks at the start, after `advance(5000)` (words shown, hinting), and after `reveal()` (marks shown), for compositions 1 to 4. In every phase the chip holds 型 and `I'm about to ~`. Composition 1: 「〜」を替えて absent, `leaf-pale` present. Compositions 2 to 4: 「〜」を替えて present, nothing matches `/^leaf-/`. Passed |
| AC-4 | Spec 015 AC-9, 「答えを見る」 in composition 2 | "the whole answer at once in composition 2"; trimmed "a composition shows its answer like any phrase" | met | Just before the press the new test asserts 「ちょうど電話するところです」 is on screen, `wordElements()` has length 0, and 答えを見る is there. After the press: six `shown` words, the marks, 答えを見る gone. In the old test the diff removes exactly what follows `marksShown()` at 9800 ms (the comment, the 言えた press, the composition 3 checks); the base version (lines 931-936) confirms this. Both passed |
| AC-5 | No test is lost, at least three added | Test names on the base (8f5554a) and on HEAD | met | Base has 67 names, HEAD has 70. All 67 base names remain; the 3 new ones are the tests of AC-1, AC-2 and AC-4. `npm run test` passes (verify.log and re-run). Names were compared from two `grep` listings instead of the spec's `comm` pipeline, because the sandbox refused commands with variables or more than one step |
| AC-6 | Nothing else changes | `git diff --name-only 8f5554a` | met | Prints only `src/Practice.test.tsx`. `git status` clean apart from the untracked evidence folder |
| AC-7 | `src/Practice.tsx` changes only with a record | Whether `src/Practice.tsx` changed | met | Not in the diff from the base, so no record is needed. No new file in `.koba/log/` |

## Files touched

- Changed: `src/Practice.test.tsx`
- Changes not in the spec: no (the import of `leafState` in the test file is required by AC-2)
- Changes to tests or verification settings: no change to verification settings. `.koba/verify.sh`, `.koba/config.json`, lint settings and `.claude/settings.json` are unchanged. No existing assertion was loosened: the lines removed from "a composition shows its answer like any phrase" are the ones AC-4 says to remove, and their checks are now in the composition 2 test

## Screenshots

The spec takes no new screenshot. The images below come from the E2E flows of earlier specs, re-run by this verification.

![Practice: answer revealed (004)](004-revealed.png)
![Practice: answer revealed (006)](006-revealed.png)
![End of practice (008)](008-end.png)
![List (008)](008-list.png)
![Home, empty (009)](009-home-empty.png)
![Register (009)](009-register.png)
![Home (011)](011-home.png)
![Home (012)](012-home.png)
![Preview (012)](012-preview.png)
![Register (012)](012-register.png)
![Typed (012)](012-typed.png)
![Answer (013)](013-answer.png)
![Ask (013)](013-ask.png)
![End (013)](013-end.png)
![Home (013)](013-home.png)
![Preview (013)](013-preview.png)
![Register (013)](013-register.png)
![Answer (014)](014-answer.png)
![Hint (014)](014-hint.png)
![Answer (015)](015-answer.png)
![Ask (015)](015-ask.png)
![Changed (015)](015-changed.png)
![Saying (015)](015-say.png)
![Smoke: top](smoke-top.png)

## Verifier's findings

- Weak tests
  - AC-3: the hinting phase is only confirmed by `wordElements().length > 0`. Nothing checks that the marks are still hidden at that point. With the current timing (answered at 9000/9800 ms) it is still hinting, so this does not block the merge.
  - AC-2: "composition 1" after 9000 ms is shown only by `inSaying() === false` and `leaf-turned`. The test does not assert 「ちょうど出かけるところです」 itself. The leaf only appears in composition 1 (as AC-3 checks), so this is enough, but it is indirect.
- Points that could not be checked from the evidence: the spec's AC-5 and AC-6 commands were not run as written (sandbox refused variables and pipelines); equivalent checks against base 8f5554a were used.
- Conditional instructions in the spec: "If a new test fails against `src/Practice.tsx`, fix it and write the AC-7 record." The tests pass against an unchanged `src/Practice.tsx`, so the no-fix branch applies. `changed_files` in result.json lists only the test file, and there is no new record in `.koba/log/`.
- Conflicts with the project's testing rules: none. Timing checks use Jest fake timers; E2E flows are unchanged; no test presses a button twice where the first press removes it.

## Things for a human to check

- None. `human_check` is empty, and `src/Practice.tsx` was not changed.

## Follow-ups

- In "the pattern stays in view" (`src/Practice.test.tsx`), the hinting-phase check could also assert `marksShown()` is `false`, to prove the screen is still hinting and not answered.
- In "a turned phrase still gets the group" (`src/Practice.test.tsx`), the test could assert 「ちょうど出かけるところです」 after `toFirst()`, so composition 1 is checked directly and not only through `leaf-turned`.
