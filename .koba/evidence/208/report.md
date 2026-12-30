# Evidence: spec 208 the answer right under the Japanese on the practice card

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (risk in result.json: human_review false, no reasons)
- koba version: v0.11.0-30-gd0edfb5
- Date and time: 2026-12-30T12:55:06Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | The patch reverses cleanly; the patch-id of the branch diff under `src` is compared with the patch-id of the work item's patch | met | `ac1.txt`: `apply -R --check: ok` and the same id twice. Re-run by the verifier: both patch-ids are `46741b5cd72ed55109145c6b7eb0c885b32cc9a7`, the value the spec gives |
| AC-2 | The tests of the changed files pass | `ac2.txt` and `ac2-spec208.txt` | met | `Tests: 183 passed, 183 total`, no `failed`, no `●` lines; `Tests: 179 skipped, 4 passed, 183 total` for `-t "spec 208"`. Re-run by the verifier: 183 passed |
| AC-3 | Only Scope files change; existing tests change only as listed | `ac3.txt`, re-run of every command | met | The diff touches only `src/Practice.tsx` and `src/Practice.test.tsx` (the spec and work-item files are already in the base `9513b88`). Removed test lines `0`, added `5`; removed lines `20` in `src/Practice.tsx` and `1` in `src/Practice.test.tsx`. The one changed test is the listed one ("…on one card": `['answer-pair', 'time-left']`) |
| AC-4 | The tests catch the 5 breaks | `ac4.txt` | met | Every step prints `1 1`; each run has 1095 tests and the failed tests match the spec exactly (step 2: 2, step 3: the same 2, step 4: 2, step 5: 3, step 6: 2). The final patch-id equals AC-1; `.bak/` is gone and `git status` shows only `.koba/evidence/208/` |
| AC-5 | The checks pass, with 4 tests more | `verify.log`, `baseline.txt`, `result.json` | met | Baseline at `9513b88`, exit 0: `Tests: 1091 passed`. After: lint, type check and unit tests passed, `Tests: 1095 passed, 1095 total`, 77 suites; `result.json` has `ok: true`, `exit_code: 0`. 1095 − 1091 = 4 |

## Files touched

- `src/Practice.tsx` (changed)
- `src/Practice.test.tsx` (changed)
- Changes not in the spec: no (the diff is exactly the patch, same patch-id)
- Changes to tests or verification settings: no change to verification settings (`.koba/`, `package.json`, lint, `tsconfig.json`); in tests, 4 tests added and 1 existing test changed as the spec lists, none removed or renamed

## Screenshots

None (E2E is off the gate; the spec asks for no screenshot).

## Verifier's findings

- Weak test: "from the wait to the whole answer…" stands for "the card does not shrink when the answer shows" and checks it through structure (the bar and the note stay as children with opacity 0, the Japanese stays at the same place in the tree), not by measuring height. It fits the unit-test-only gate, and break 6 shows it catches the note being removed, but it cannot catch a shrink caused by a style change.
- Weak test (harmless): in "the answer is in the same container…", `expect(Object.values(spacing)).toContain(...gap)` adds nothing after `toEqual({ gap: spacing.sm })`.
- No test is skipped or conditional; expected values are tokens and fixed orders of test ids. New tests take 2–28 ms each, the changed test 2 ms.
- Conditional instruction ("Before this spec": if `git apply --check` fails, stop and write a record): the success branch was taken. The evidence folder has no output of the pre-checks; the verifier checked them on the base itself (`src/extensionCard.ts` exists on `9513b88`, `git grep -l 'spec 208' -- src` finds 0 files, and the applied result has the patch's own id). No record was due.
- No conflict with the project's testing rules (no E2E asked for, fake timers for time, `render` awaited, the double press presses different buttons on different cards).

## Things for a human to check

Nothing was run on a device or simulator. On a device, check the spec's `human_check` items:

- 練習を始める on home, a normal sentence (e.g. 出張はどうでしたか / How was your business trip?): the English answer sits right under the Japanese and reads as one question; the time bar drains under the place of the answer while it waits. Is the gap of `spacing.sm` (8 pt) right, or should it be `spacing.md` (12 pt)?
- Before and after 答えを見る, and when the answer flows in by itself: the Japanese does not move, the card keeps its height, and the bar (and 「N秒に短縮」 on a sentence said often) fade where they are, leaving the space under the answer.
- A sentence of the chunk set (spec 200), e.g. I'll be out all day on Friday.: the core, then the chunk 500 ms later, come in their place under the Japanese with no jump between the two blocks.
- A sentence whose English takes two lines, and the extension card of a pattern (spec 204, e.g. Once we know the cause, I'll fix it right away.): the answer wraps under the Japanese and nothing overlaps.
- With the largest text size (iOS and Android): the Japanese and the English are not cut or overlapped, the card grows, the middle scrolls, and やめる and the marks stay on the screen (spec 140).
- First-words mode (設定): only the first words come under the Japanese, then the whole answer for 1500 ms after the mark, as before.

## Follow-ups

- `src/Practice.test.tsx`, "from the wait to the whole answer… (spec 208)": the "card keeps its height" check is only structural, so a style change that shrinks the card after the reveal (for example a height or padding that depends on `waiting`) would not be caught. Consider also asserting that the styles of the card and the pair are the same before and after the reveal.
