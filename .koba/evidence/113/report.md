# Evidence: spec 113 Home and the calendar lose their lines of explanation

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (`risk.human_review` is false in result.json)
- koba version: v0.11.0
- Date and time: 2026-12-22T03:35:29Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | Ran both commands from "How to verify" | met | `git apply --check -R work-items/113-fewer-words.patch` succeeds. `git diff origin/main...HEAD -- src \| git patch-id --stable` and `git patch-id --stable < work-items/113-fewer-words.patch` give the same id, `c6daad9d5ba022fc01f80ca9e83f23928eed463d`. |
| AC-2 | Home and the calendar behave as above | Read the test diff in `src/App.test.tsx` against the spec's lists, then re-ran the tests | met | One test is removed ("the leaf cheers once something was said"). The changed tests compare exact values: `textsIn(...)` equal to full arrays, `queryBy...` is null for each removed text and testID, child indexes 1→0, card text count 6→4, button labels such as `9問 練習する` and `10問 もう少し練習する`. The seven renamed tests carry the new names the spec gives. Re-run of `npx jest`: 747 passed, 747 total. In `src/App.tsx`, none of the removed texts, testIDs, props, constants or styles remain. |
| AC-3 | The tests catch a removed text that comes back | Read `ac3-a-jest.txt` and `ac3-b-jest.txt` | met | (a) "the look of the dashboard" fails with Received `<Text …>いちばん長く 6日</Text>`, `Tests: 1 failed, 276 skipped, 1 passed`. (b) "home opens with today's first words" fails with Received `<Text … testID="today-cheer">出だしが言えたら、もう半分できてる！</Text>`, `Tests: 1 failed, 277 skipped`. Both changes were undone: `git diff` is empty and `git status` shows only `.koba/evidence/113/`. |
| AC-4 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` | met | It prints only `src/App.test.tsx` and `src/App.tsx`. The spec, work item and patch were already on main (45dd00a), so they do not appear in the diff. |
| AC-5 | The checks pass, with one test less | `verify.log`, `result.json`, plus re-runs | met | `verify.log` shows lint, type check and unit tests passing, with `Tests: 747 passed, 747 total`. `result.json` has `ok: true`, `exit_code: 0`, head 3ef43b1. At the merge base 905ce46 (from a `git archive` copy): 748 passed. At HEAD: 747 passed, which is 748 − 1. `npx tsc --noEmit` and `npx oxlint --deny-warnings src` also pass. |

## Files touched

- `src/App.tsx` (changed)
- `src/App.test.tsx` (changed)
- Changes not in the spec: no. The branch diff is exactly the patch (same patch id) and touches only the two files in Scope.
- Changes to tests or verification settings: tests yes, as the spec lists (1 removed, 27 changed, each now checking that its text is absent); verification settings no (`.koba/verify.sh`, `.koba/config.json` and the lint settings are unchanged).

## Screenshots

None (E2E is off the gate; the spec asks for no screenshot).

## Verifier's findings

- Weak test: "the card practises today's pattern": after practice it only checks that the text 「出だしが言えたら、もう半分できてる！」 is absent. It does not check the `today-cheer` testID or the other cheer, 「はじめまして。出だしだけで十分だよ」. This is a minor gap, because "home opens with today's first words" does check both.
- Conditional instruction: "if the patch does not apply, stop and write a record". The patch did apply (the reverse check succeeds and the patch ids match), so the record branch did not apply; `.koba/log/` does not exist.
- Testing rules: everything is checked in unit tests; no press-twice pattern was added; the spec names every existing test it changes (#174). The Maestro flows in `e2e/` contain none of the removed texts or testIDs. 「今日の分は終わり」 remains only in `src/Practice.tsx` (`end-today`), which the spec keeps on purpose.

## Things for a human to check

- On a phone with the new build, home and the calendar show none of the texts listed in #462.

## Follow-ups

- In `src/App.test.tsx`, "the card practises today's pattern" checks only that one cheer text is absent after practice; also assert `queryByTestId('today-cheer')` is null.
