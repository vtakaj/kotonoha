# Evidence: spec 131 a missed swap card comes back with the sentence it is built on

- Verification: passed (koba-verify exit code 0)
- Verifier's verdict: pass
- Human approval: not required (`risk.human_review` is false in result.json)
- koba version: v0.11.0
- Date and time: 2026-12-24T09:20:29Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/131-missed-step-return.patch`; patch-id of `git diff origin/main...HEAD -- src` against the patch's | met | Reverse check succeeded; both print `885b556286f9e743a257db4717bb2f65742693ac`, the id the spec gives |
| AC-2 | Each swap card carries the sentence it is built on. It is never the answer, and it starts like the answer only with words the 型 chip shows, except `turned-out-to-be:part` | `src/swapCards.test.ts`: "each swap card carries the sentence it is built on; it is not the answer, and starts like it only with words the 型 chip shows (spec 131)" | met | Compares `base` with `chunk.phrases[s.base].target` from the data, checks it is not the answer, requires `shared > 0`, expects exceptions to be exactly `['turned-out-to-be:part']`. `ac2.txt`: `Tests: 1 skipped, 1 passed, 2 total` |
| AC-3 | No hint on the first showing; the box (「もとの文」 + the sentence) when a missed card comes back, with the answer still waiting; it stays on the 2nd and 3rd showings, then the card stops; nothing recorded for the swap; a missed sentence comes back as it was | `src/Practice.test.tsx`: the two tests of the group "a missed card of 替えて言う comes back with one hint (spec 131)" | met | Checks no hint first; on return the chip, label, 「もとの文」, the sentence from `CHUNK_SET`, no answer word, 答えを見る present, `borderRadius === RADIUS`, no `borderWidth`; hint still there on the 3rd showing; then the end screen; exact `onMark` calls. Second test: sentence and phrase come back with no hint and no label. `ac3.txt`: `Tests: 148 skipped, 2 passed, 150 total` |
| AC-4 | In 練習する, a missed swap comes back after today's share with the sentence it is built on; not saved; the press is still ten sentences | `src/App.test.tsx`: "練習する: a missed swap of today's pattern comes back after today's share with the sentence it is built on; it is not saved and the press is still ten sentences (spec 131)" | met | Checks no hint on first showing or during the share; on return the Japanese, label and `first.base` inside `swap-hint`; end text `10フレーズ、口に出した！`; `attemptCount(db) === PRACTICE_SIZE`. `ac4.txt`: `Tests: 302 skipped, 1 passed, 303 total` |
| AC-5 | The new tests fail without the change | `ac5.txt`, then the patch-id after restoring | met | `Tests: 3 failed, 809 skipped, 1 passed, 813 total`; the failures are the AC-2, AC-3 (first) and AC-4 tests; the passing one is "comes back as it was". After restoring, the patch-id is the AC-1 id again |
| AC-6 | Only files in Scope change | `git diff --name-only origin/main...HEAD` | met | Only the five Scope files. The spec, work item and patch were already on main (commits 821d53c, 963743f, 10aae93). Evidence files are untracked |
| AC-7 | Checks pass and no test is removed | `verify.log`, `result.json`, the diff | met | Lint, type check and unit tests pass: `Tests: 813 passed, 813 total`; `ok: true` at head 0138024. No test removed; 813 − 4 = 809, the figure for main. Re-run of `npx jest -t "spec 131"`: `809 skipped, 4 passed, 813 total` |

## Files touched

- `src/App.test.tsx`, `src/Practice.test.tsx`, `src/Practice.tsx`, `src/swapCards.test.ts`, `src/swapCards.ts` (changed)
- Changes not in the spec: no (the diff matches the patch exactly, same patch-id)
- Changes to tests or verification settings: no (`.koba/verify.sh`, `.koba/config.json`, the lint settings and the existing tests are untouched; the only removed lines in test files are two widened import lines)

## Screenshots

None. No criterion asks for one (E2E is off the gate); the human_check asks for screenshots to be attached to the pull request.

## Verifier's findings

- Weak test, AC-3 (`src/Practice.test.tsx`, "a missed card of 替えて言う comes back at the end..."): checks `RADIUS` and no line, but not that the box is flat (`backgroundColor === palette.flat`), nor the sizes of 「もとの文」 (soft 14) and the sentence (heavy 18). The code sets them (`styles.swapHint`, `swapHintLabel`, `swapHintText`), but no test pins them.
- Weak test, AC-4 (`src/App.test.tsx`): the expected hint text `first.base` comes from `swapCardsOf`, the function under test; the test only adds that the sentence is one of the chunk's phrases. The AC-2 test checks the exact sentence, so the gap is small.
- Conditional instruction "If the patch does not apply, stop and write a record instead of changing it": the patch applied (reverse check succeeds, patch-id matches), so the stop branch was not taken; no record.
- "Do not run `npm ci` or `npm install`": the evidence does not show this either way; no `package.json` or lockfile changed.
- Conflicts with the project's testing rules: none (no E2E or screenshot asked; `render` awaited; no double press after removal; no existing test changed).

## Things for a human to check

- From the spec's `human_check`: on the simulator with the chunk set on, run 練習する and miss the first 替えて言う card (after 答えを見る, then 次へ). Check that:
  - after the ten sentences it comes back with its label, the 型 chip and the flat 「もとの文」 box with the English sentence (no line), while the answer still waits for 答えを見る;
  - missed again, it comes back once more with the box, then no more;
  - a missed sentence of the pattern or of today's share comes back with no box;
  - 続きを言う and 場面で言う do not come back;
  - 「今日 N / M」 does not move on the swap.
- The owner decides whether the box gives too much away, and whether 場面で言う should come back too.
- The operator attaches screenshots of the swap card on its first showing and on its return, before and after 答えを見る, in a comment on the pull request.

## Follow-ups

- `src/Practice.test.tsx` (spec 131 group): assert `styleOf(swap-hint).backgroundColor === palette.flat`, and the size/weight of 「もとの文」 (soft 14) and the sentence (heavy 18). Change 2 of spec 131 asks for them, but no test pins them yet.
