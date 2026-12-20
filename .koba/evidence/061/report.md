# Evidence: spec 061 The 3-second challenge

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (`risk.human_review` is false in result.json, no reasons)
- koba version: v0.11.0
- Date and time: 2026-12-20T02:28:29.511Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | `selectChallenge` order, one per chunk, patterns, edge cases | `src/practiceSelection.test.ts` "the phrases of the challenge" | met | Exact ids and patterns for all five cases (chunk 2 turned → chunks 1, 3, 4, 5, 6; chunk 1's first turned → its second; all turned → chunks 1 to 5; 2 chunks → 2; none → `[]`); patterns from `CHUNK_SET`. Passed on re-run; in the 450/450 of `verify.log` |
| AC-2 | Waiting at 0 ms and 2999 ms | `src/Challenge.test.tsx` "three seconds with the Japanese only" | met | 「残り 5」, prompt, native, bar, both marks disabled; no `challenge-first`, `challenge-target`, target text, first words, 「聞く」 at 0 and 2999 ms. Passed |
| AC-3 | One `Animated.timing` to 0 over 3000 ms; no seconds text; no text change | "the bar drains in three seconds" | met (weak, see findings) | Spy on `Animated.timing`: called once, `toValue: 0`, `duration: 3000`, start `[1]`; texts equal at 0, 1500, 2999 ms. The regex from the spec cannot match 秒. Passed |
| AC-4 | Time up at 3000 ms | "the first words when time is up" | met | `challenge-first` = `firstOf(pattern)`, `challenge-target` = target, cheer and one leaf, marks enabled, 「聞く」 calls `speak(target, 'en')` once. Passed |
| AC-5 | Marks go on; nothing saved | "the marks go on"; `src/App.test.tsx` "the challenge saves nothing" | met | 「残り 4」/「残り 3」 with phrases 2 and 3 at waiting; `@ts-expect-error` on an `onMark` prop; attempts counted with SQL 0 before and 0 after five marks, figures unchanged, no `last-said`. Passed |
| AC-6 | End screen score and 「ホームへ」 | "the end of the challenge" | met | Score `'3 / 5 言えた'`; `onClose` not called before 「ホームへ」, once after. Passed |
| AC-7 | 「やめる」 closes in all stages, no timer, speech stopped | "やめる closes and leaves no timer" | met (minor weakness) | All three stages: closed once, `stopSpeaking` called, `getTimerCount()` 0. Helper advances 1 ms before counting. Passed |
| AC-8 | Entry on home, placement in both layouts, opens and closes | `src/App.test.tsx` "home has the 3-second challenge" | met | Role, label, 「3秒で言える？」; right after `today-card` with no `ok` attempt, right after `last-said` after one; `dash-leaves` right after the entry; opens with 「残り 5」; やめる brings the entry back. Passed |
| AC-9 | No entry without the chunk set | `src/App.test.tsx` "no challenge without the chunk set" | met | No `challenge-entry` with the shared set only, nor with `chunks-1` off. Passed |
| AC-10 | The looks | "the look of the challenge"; "the look of the entry" | met (one weak line) | `sticker4` on card and entry, `accent` on bar and icon fill, `challenge-first` heavy 36, `expectEveryTextThemed`, `expectButton` and minHeight. Entry's minHeight check defaults to 44; the code sets `minHeight: 44`. Passed |
| AC-11 | Existing tests unchanged except the named line | `git diff --numstat origin/main...HEAD` | met | `src/practiceSelection.test.ts` 34/0; `src/App.test.tsx` 117/1, the deleted line is the one named; the two replacement lines match the spec word for word |
| AC-12 | Nothing else changes | `git diff --name-only origin/main...HEAD` | met | The six `src/` files plus `.koba/evidence/061/run.json` and `run.md` |
| AC-13 | The checks pass | `verify.log`, `result.json`, re-run | met | Lint, type check, 31 suites / 450 tests passed; result.json ok, head `afe1860`, nothing uncommitted; verifier re-ran lint, typecheck and the three suites (168 passed) |

## Files touched

- `src/App.test.tsx`, `src/App.tsx`, `src/Challenge.test.tsx`, `src/Challenge.tsx`, `src/practiceSelection.test.ts`, `src/practiceSelection.ts` (changed_files in result.json)
- Changes not in the spec: no. The `testID`s `challenge-entry-bar`, `challenge-entry-bar-fill`, `challenge-card` and `remaining-pill` are additions used only by tests
- Changes to tests or verification settings: yes, as the spec allows: in `src/App.test.tsx` "the row sits under today's card", the one line named by the spec is replaced by the two lines it gives. `.koba/verify.sh`, `.koba/config.json`, lint, tsconfig, jest settings and `package.json` are unchanged; no `.skip`, `.only` or `todo` added

## Screenshots

None (E2E is off the gate; the spec asks for no screenshot).

## Verifier's findings

- Weak tests
  - AC-3: the regex `/\d+(\.\d+)?\s*(秒|s)\b/` (from the spec itself) never matches a seconds count in Japanese, because `\b` needs an ASCII word character after 秒 ("3秒", "残り 2秒", "2秒で" all give false in node). A static 「3秒」 label would pass; a changing countdown is still caught by the "texts equal at 0/1500/2999 ms" check
  - AC-7: `expectNoTimerLeft` in `src/Challenge.test.tsx` calls `jest.advanceTimersByTime(1)` before `getTimerCount()`, so a leftover timer of 0 or 1 ms would run and not be counted
  - AC-10: in `src/App.test.tsx` "the look of the entry", `Number(styleOf(challengeEntry()).minHeight ?? 44)` passes even if the entry has no `minHeight`
- Points that could not be checked from the evidence
  - Record 2026-12-20-01 (the stop of the first run) is not in the repository and `.koba/log/` is empty; whether `koba-run` filed it as an issue cannot be verified
- Conditional instructions in the spec
  - "Run only after 059 and 060 are merged": held. `firstOf` (`src/todayPattern.ts`), `today-card` and `last-said` are on `origin/main`, an ancestor of HEAD
  - "Read the order tests of 059/060 again; amend if one asserts adjacency": the amend branch was taken. The first run stopped (`.koba/evidence/061/run.md`), the spec was amended in 204ad57 / PR #269, and the run resumed (ef493a4, afe1860). The other order assertions on base only check "less than" and are not affected

## Things for a human to check

- From the spec's `human_check`: try the challenge on a build after the merge and compare it with the two challenge screens of `design/home-first-words.html` (PR #255; if not merged, on its branch)
- `.koba/evidence/061/run.md` is from the first run, which stopped: it says koba-verify was not run and nothing was committed, which the current `verify.log` and `result.json` contradict. It also says parts of `src/practiceSelection.ts`, `src/practiceSelection.test.ts` and `src/App.tsx` were written with heredocs or Python; the verifier reviewed those diffs and found nothing unexpected

## Follow-ups

- Spec 061 AC-3: the regex `/\d+(\.\d+)?\s*(秒|s)\b/` used in `src/Challenge.test.tsx` "the bar drains in three seconds" never matches "n秒". Drop the `\b` after 秒 (for example `/\d+(\.\d+)?\s*(秒|s\b)/`) so a seconds label in Japanese is caught.
- `src/Challenge.test.tsx` `expectNoTimerLeft` advances 1 ms before `jest.getTimerCount()`. Remove the advance so a timer of 0 or 1 ms left after やめる is counted (AC-7).
- `src/App.test.tsx` "the look of the entry": `minHeight ?? 44` passes when the entry has no `minHeight`. Assert `styleOf(challengeEntry()).minHeight` itself (AC-10).
- `.koba/evidence/061/run.md` (commit e4220d0) still describes the stopped first run of spec 061. Replace it with the report of the run that finished, or label it as the earlier run.
