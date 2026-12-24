# Evidence: spec 128 替えて言う as a step of the ladder

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (risk in result.json: no reasons)
- koba version: v0.11.0
- Date and time: 2026-12-24T08:32:34Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/128-swap-step.patch` and the two patch-ids | met | The reverse check succeeds. Both patch-ids are `b49a8fe9dceb63df392617e47ecea5bb7b901276`. |
| AC-2 | `SWAP_CARDS` is 3. A chunk's swaps come as phrases that are never stored, and a pattern not in the chunk set gets none | `src/swapCards.test.ts`, `ac2.txt`, re-run | met | The test compares exact values: `SWAP_CARDS` is 3, the kinds are `['subject','tense','part']`, native and target equal `CHUNK_SWAPS`, every id starts with `swap:about-to:`, the ids are unique, count 2 and count 0 behave correctly, `not-a-chunk` gives `[]`, and the labels match. `ac2.txt` and the re-run both show `1 passed`. |
| AC-3 | `Practice` shows the swaps after a pattern's sentences, labels them, does not record them, brings a missed one back, shows 2 when given 2, skips a pattern with no swaps, and shows none without `swapCards` | The 4 tests in `src/Practice.test.tsx`, `ac3.txt`, re-run | met | The tests check the order of the sentences, the three exact label texts, `PILL` with no border, the answer text, `onMark` called with exactly `[know1, know2, 'a']`, the end count "3フレーズ", the missed swap coming back with its label, count 2, a pattern of one's own being skipped, and "残り 2" without the prop. `ac3.txt` and the re-run show `4 passed`. |
| AC-4 | 練習する and a tapped notification show the swaps after the two sentences, save nothing, leave 今日 N / M unchanged, and the press stays ten sentences. The ▶ of 今日のひとこと目 shows none | The 3 tests in `src/App.test.tsx`, `ac4.txt`, re-run | met | The tests check that `attemptCount` stays 2 through the swaps and ends at `PRACTICE_SIZE`, that `todayN` does not change, the exact native text of each swap, the chip and the label, and that 今日のひとこと目 alone ends at "2フレーズ" with no label. `ac4.txt` and the re-run show `3 passed`. |
| AC-5 | The new tests fail without the change | `ac5.txt`, patch-id after the restore | met | `ac5.txt` shows `Tests: 5 failed, 785 skipped, 3 passed`. The 5 failures are the 3 Practice tests and the 2 App tests the spec expects to fail; the 3 that pass are the guard tests. After the restore the working tree is clean and the patch-id matches AC-1. |
| AC-6 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` | met | It prints only the 6 files in Scope. The spec, work item and patch were already on `origin/main`. |
| AC-7 | The checks pass, and no test is removed | `verify.log`, `result.json`, the diff | met | lint, the type check and the unit tests ran: 793 passed out of 793, `ok: true`, exit code 0, at HEAD `f2ef70f`. The diff adds 8 tests and removes none. `origin/main` was not run separately; 793 − 8 = 785 matches the spec's figure. |

## Files touched

- Added: `src/swapCards.ts`, `src/swapCards.test.ts`
- Changed: `src/Practice.tsx`, `src/Practice.test.tsx`, `src/App.tsx`, `src/App.test.tsx`
- Changes not in the spec: no (byte-identical to the patch; the patch-ids match)
- Changes to tests or verification settings: no change to verification settings. In tests, the two existing tests the spec names (spec 124 and spec 125) only gain an `await passSwaps();` line; no assertion removed

## Screenshots

None: E2E is off the gate (CLAUDE.md). The screenshots are asked of the operator in `human_check`.

## Verifier's findings

- Weak tests
  - `passSwaps` in the spec 124 and 125 tests (`src/App.test.tsx`) also passes when no swap card appears at all, so the もう少し練習する ladder never has to show swaps in any test. Only 練習する and the notification are checked for them.
  - The notification test (AC-4) checks only the first swap. It does not check all three, nor that nothing is saved or that 今日 N / M stays the same; only the 練習する test checks those.
  - The missed-swap test (AC-3) checks that a missed swap comes back once. It does not check the upper limit of at most 3 showings for a swap card.
- Points that could not be checked from the evidence
  - "Do not run `npm ci` or `npm install`" cannot be confirmed directly. The package files are unchanged.
- Conditional instructions in the spec
  - "If the patch does not apply, stop and write a record": the patch applied (AC-1's reverse check passes and the patch-ids match), so no record. `.koba/log/` does not exist, consistent with that.
- Conflicts with the project's testing rules: none (unit tests only, pathspecs per #171, changed tests named per #174, no double press on a removed button).

## Things for a human to check

- On the simulator with the chunk set on, press 練習する and check that after the two sentences of today's pattern come three cards with the 型 chip and the labels 「替えて言う・主語」「替えて言う・時制」「替えて言う・〜の部分」, each shown like a sentence (Japanese, 答えを見る, 言えた / 言えなかった)
- 「今日 N / M」 does not move on them, and today's share follows
- A tapped daily notification shows the same three after its two sentences; the ▶ of 今日のひとこと目 shows none
- The owner says whether three cards are too long
- The operator attaches screenshots of a swap card before and after 答えを見る in a comment on the pull request

## Follow-ups

- `src/App.test.tsx`: add a test that the もう少し練習する ladder shows the swap cards. Today `passSwaps` in the spec 125 test also passes when no swap appears, so nothing fails if `onMore` stops showing them.
- `src/App.test.tsx`, "a tapped notification shows the swaps of its chunk…": also check all three swaps and that nothing is saved.
- `src/Practice.test.tsx`, "a card of 替えて言う is not recorded…": add a check that a swap missed each time is shown at most 3 times (spec 006).
