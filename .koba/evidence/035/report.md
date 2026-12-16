# Evidence: spec 035 pattern practice — the pattern card, then the two phrases of the pattern

- Verification: passed (exit code 0 of koba-verify; 269/269 unit tests, lint and type check clean; E2E skipped, off the gate)
- Verifier's verdict: pass
- Human approval: required (`src/storage/index.ts`, rule `src/storage/**`; the change only adds `chunkPhrases: () => chunkPhrases(db)` to the gateway, as the scope allows)
- koba version: v0.11.0
- Date and time: 2026-12-16T09:49:49Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The patterns of a practice | `src/practiceSelection.test.ts` "the patterns of a practice" | met | Fixed expected values: 40 entries give the first five of `CHUNK_SET` with pattern, gloss and phrases; 7 patterns give 5; `ng` comes before turned; the earlier last attempt wins; ties go by place in `CHUNK_SET`; a pattern with one phrase left; an unknown `chunkId` is dropped; shuffled input gives the same result. Passed on re-run |
| AC-2 | The pattern card comes first | "the pattern card comes first" | met | Text, sticker style, pattern colour and typeface, gloss `type.soft`, bar track and fill, exactly one `Animated.timing` with duration 3000, やめる, 残り 4; native sentence, answer card, leaf and 言えた absent. Presses at 1000 ms call no `onMark`. Card at 2999 ms; at 3000 ms the phrase waits with `hidden(9)` and the chip |
| AC-3 | A phrase of a pattern shows its answer like any phrase | "a phrase of a pattern shows its answer like any phrase" | met | Hidden at 3000+1999, fresh at +1, marks disabled at 240×9−1, enabled at +1 |
| AC-4 | The pattern words stand out in the answer | "the pattern words stand out in the answer" | met | Fixed colour list `[p,p,p,t,t,p,t,t,t]`; `Hello there` gives `[t,t]` |
| AC-5 | Each phrase of a pattern is saved | "each phrase of a pattern is saved", "a failed save in pattern practice" | met | `onMark('k1','ok')` once; phrase 2 shows no card, `leaf-pale`, the chip and もう一度流す, and 聞く once answered; next card is be-out. A failed save shows 記録できませんでした, もう一度 and 次へ, and 次へ goes on |
| AC-6 | A phrase of a pattern that comes back | "a phrase of a pattern that comes back" | met | The missed phrase comes back after be-out, with the chip and no card; shown 3 times in all (`onMark` for `k1` gives 3), then the end screen |
| AC-7 | The count in pattern practice | "the count in pattern practice" | met | Counts 4, 4, 3, 2, and 2 stays 2 through the card |
| AC-8 | Leaving pattern practice | "leaving pattern practice" | met | `onClose` fires from the card and from a phrase; unmounting on the card at 1000 ms leaves a timer count of 0 |
| AC-9 | Every text has a palette colour and the typeface | "every text of pattern practice has a palette colour and the typeface" | met | `expectEveryTextThemed` (spec 013 helper) on the card, while waiting, and once answered |
| AC-10 | Ordinary practice has no group | "ordinary practice has no group" | met | With `headOut`: no card, no steps, no chip, no 替えて, no SAY; native sentence at 0 ms, all 5 words `palette.text`, next phrase after a mark |
| AC-11 | Pattern practice starts from the home screen | "pattern practice starts from the home screen", "no pattern practice without the chunk set" | met | `expectButton('型の練習','secondary')`, `treeOrder()` puts it before フレーズを足す and 練習する. With `ok` seeded on every phrase except once-we-know's, the once-we-know card and 残り 10 show (16th in `CHUNK_SET`, so ordering is really tested). やめる returns to the list. With user phrases only, the button is absent and 練習する still works |
| AC-12 | Tests of spec 015's group removed or edited as listed | `git diff --name-only --diff-filter=MDR`; old vs new test names and bodies | met | The command prints exactly the three files. The 28 removed tests match the spec's list. Only "the time bars", "the time bar keeps its place" and "nothing is spoken by itself" changed, by the removals the spec names. "a phrase without a chunk is unchanged" is byte-identical. `SAY` and `wordColours` stay |
| AC-13 | Only files in scope change | `git diff --name-only origin/main...HEAD` | met | Only the 8 allowed files; `package.json` untouched; `e2e/chunk.yaml` deleted; no remaining flow mentions the dropped group |
| AC-14 | koba-verify passes | `.koba/evidence/035/verify.log`, `result.json` | met | 269/269 passed, exit 0, head 7dd998f. Verifier re-ran the three suites (165 passed), lint and typecheck: clean |
| AC-15 | Pattern practice ends with the end screen | "pattern practice ends with the end screen" | met | 5 cards × 2 phrases marked 言えた; 今日、色づいた葉 and 10 `leaf-turning` leaves with each target listed; 一覧に戻る shows `leaf-${leafState([ok])}` on each card, 10 in all |

## Files touched

- Changed: `src/App.tsx`, `src/App.test.tsx`, `src/Practice.tsx`, `src/Practice.test.tsx`, `src/practiceSelection.ts`, `src/practiceSelection.test.ts`, `src/storage/index.ts`
- Deleted: `e2e/chunk.yaml`
- Changes not in the spec: no (the `phrases` prop of `Practice` became optional, which follows from the spec)
- Changes to tests or verification settings: tests changed as AC-12 lists; `.koba/verify.sh`, `.koba/config.json`, lint settings and the shared mock in `src/App.test.tsx` unchanged

## Screenshots

None (E2E is off the gate; the spec asks for no screenshot).

## Verifier's findings

- Weak tests:
  - AC-1: "phrases in the order of the entries" is only tested with entries already in `CHUNK_SET` order. An implementation that sorts phrases by `CHUNK_SET` order would also pass.
  - AC-11 and AC-15: `bothSetsDatabase()` in `src/App.test.tsx` builds its own `node:sqlite` wrapper, a copy of `createTestDatabase`, and spies on the mocked `openDatabase`. The copy can drift from the real test database.
- Points that could not be checked from the evidence: the `human_check` items (simulator screens, the feel of 3 seconds).
- Conditional instructions in the spec: "implemented after spec 034 is merged" — satisfied: 033 (PR #134, 52e2e02) and 034 (PR #136, d9bfc3d) are on `origin/main`, and `CHUNK_SET`, `patternWords`, `chunkPhrases` exist. No fallback branch needing a record.
- Conflicts with the project's testing rules: none (no E2E or screenshot asked for; timing checked with fake timers; no press on an element the first press removes).

## Things for a human to check

- On the simulator (the operator attaches screenshots in a comment on the pull request):
  - the home screen with 型の練習
  - the pattern card
  - a phrase of a pattern while waiting, and answered with the pattern words in their colour
  - whether 3 seconds on the pattern card feels right
- The new UI words 「型の練習」 and 「この型を1回、声に出そう」
- `src/storage/index.ts` is flagged for review: it only adds `chunkPhrases: () => chunkPhrases(db)` to the gateway
- The Maestro flows were not run; a change that breaks one is not caught until someone runs them

## Follow-ups

- AC-1, `src/practiceSelection.test.ts` "the patterns of a practice": add a case where a pattern's entries come in reverse order, to pin down "phrases in the order of the entries".
- `src/App.test.tsx` `bothSetsDatabase()`: reuse `createTestDatabase` from `src/storage/testDatabase.ts`, for example with `jest.spyOn`, instead of copying the `node:sqlite` wrapper.
