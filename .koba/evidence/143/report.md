# Evidence: spec 143 home menu — scenes become a filter on 型をえらぶ, 場面で言う is named 質問に答える

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (`risk.human_review: false` in result.json)
- koba version: v0.11.0
- Date and time: 2026-12-25T06:58:34Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/143-home-menu.patch`, and the patch-ids compared | met | The reverse check passes. `git diff origin/main...HEAD -- src \| git patch-id --stable` and the patch itself both give `16acec2bc4f88c3ec4cd5723bf3d9f69cbd6bc57`, the id the spec names. `origin/main` is 4ad748b, which is also the merge base. |
| AC-2 | The 7 new tests pass | `ac2.txt`, `ac2-full.txt`, and the 7 tests (`src/App.test.tsx` lines 9700–9870, `src/Practice.test.tsx` line 2586) | met | `Tests: 845 skipped, 7 passed, 852 total`. Each test compares exact values: tile ids and texts, chip order, `accessibilityState`, background colours, the patterns listed against the first five of `CHUNK_SET` for the scene, the patterns actually practised, the font cap 1.4 or no cap, and the system back going home. |
| AC-3 | The tests fail without the change, and the evidence names them | `ac3.txt`, `ac3-full.txt`; `.bak/` is gone and the tree is clean apart from `.koba/evidence/143/` | met | `Tests: 7 failed, 845 skipped, 852 total`. All 7 tests are named on lines of their own (each appears twice: once in the summary, once in the detail). The patch-id line `16acec2b…` is appended. `git status` shows only the untracked evidence folder. |
| AC-4 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` | met | The branch changes only `src/App.test.tsx`, `src/App.tsx`, `src/Practice.test.tsx`, `src/Practice.tsx` and `src/scenes.ts`, all in Scope. |
| AC-5 | The checks pass, with 7 tests more than main | `verify.log`, `result.json`, a re-run of `npx jest`, and the test declarations added and removed in the diff | met | The log shows lint, the type check and the unit tests passing, with `Tests: 852 passed, 852 total`; `result.json` has `ok: true`. The re-run also gave 852 passed. The diff adds 7 tests, renames 6 and removes none. Main differs from a66a13a only in the spec and work-item files, so main has 845. |

## Files touched

- Changed: `src/App.test.tsx`, `src/App.tsx`, `src/Practice.test.tsx`, `src/Practice.tsx`, `src/scenes.ts`
- Changes not in the spec: no. The implementation commit touches only the 5 files in Scope, and its source diff is exactly the patch.
- Changes to tests or verification settings: tests yes, verification settings no. Seven tests are added and six renamed; none removed, skipped or marked `.only`. The two spec 142 tests are made stricter for #593 (`paddingVertical: 4` on each pill, 時刻 and the failure messages checked as uncapped). `.koba/verify.sh`, `.koba/config.json`, the lint settings, `package.json` and the jest configuration are unchanged.

## Screenshots

None (E2E is off the gate; the spec asks for no screenshot).

## Verifier's findings

- Weak test: in "a scene on 型をえらぶ narrows the patterns…" (`src/App.test.tsx`, around lines 9809–9816), the note `pattern-note` is checked only for 雑談で (4 patterns). It is not checked after 会議で (7 patterns, 5 listed) or after すべて is chosen again. The list itself is checked in all three cases. Minor.
- The helper `patternsOf` (first five in `CHUNK_SET` order) models `selectPatterns` only for an empty record. A comment in the test says so, and the actual practice is checked separately, so this is acceptable.
- Conditional instruction "If the patch does not apply, stop and write a record instead of changing it": the patch applied (AC-1), so the normal branch was taken. No record was needed, and none exists.
- "Do not run `npm ci` or `npm install`": cannot be confirmed directly. `package.json` and `package-lock.json` are not changed.
- Conflicts with the project's testing rules: none. No criterion asks for an E2E flow or a screenshot; the one time-dependent test uses fake timers; no test presses a button removed by an earlier press; the spec names every existing test it changes.

## Things for a human to check

- The spec's `human_check`, on an iPhone 14 simulator at the standard text size with the chunk set on:
  1. Home shows 今日のひとこと目 with 練習する, the four tiles 型をえらぶ, 質問に答える, 続きを言う, 3秒で言える？, and この7日間, with no 場面からえらぶ row and no scene chips, all above the tab bar.
  2. 型をえらぶ opens a screen with a back arrow, 場面でしぼる, the chips すべて (chosen), 会議で, 進み具合を伝える, 考えを伝える, 雑談で, 旅行で with counts, 次の5つの型を練習します, five patterns with meanings, and 練習する at the bottom.
  3. 雑談で takes its colour, すべて turns white, the list shows the four patterns of 雑談で; 練習する starts the first of them; やめる brings home back.
  4. 質問に答える shows the questions of the scenes as before (残り 10, a scene and an English question).
  5. 練習する on home climbs to the step after 続きを言う, labelled 質問に答える (not looked at on the simulator in the prototype run).
  6. Whether the owner accepts what Decisions for a human leaves open: the new screen and its words (場面でしぼる, すべて, 「次のNつの型を練習します」), the one extra press to start pattern practice, the list of five, and the docs left to fix (store listing, decision 011).

## Follow-ups

- `src/App.test.tsx`, test "a scene on 型をえらぶ narrows the patterns to its own… (spec 143)": the comment "Another scene, then すべて again." appears twice. The first copy (around line 9809) sits above the note check and is out of place; remove it.
- `src/App.test.tsx`, same test: check `pattern-note` reads 「次の5つの型を練習します」 after 会議で is chosen, which covers a scene with more patterns than practice takes.
- `src/App.test.tsx`, test "型をえらぶ opens its screen: … every pattern in the order of practice …": the title says "every pattern", but the test checks the five patterns practice takes. Reword the title to say "the five patterns practice takes next".
