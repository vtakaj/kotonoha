# Evidence: spec 015 chunk practice — say the pattern, then compose with it four times

- Verification: passed (exit code 0)
- Verifier's verdict: reject
- Human approval: not required (`risk.human_review` is false in result.json)
- koba version: v0.9.1
- Date and time: 2026-12-12T15:44:16Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The ten chunks with glosses and examples | `src/chunks.test.ts` "the chunks of the spec" | met | The whole list is compared with `toEqual` against a literal; the verifier matched the literal to the spec table row by row; 156 tests pass in verify.log |
| AC-2 | The chunk of a sentence | "the chunk of a sentence", "every example has its own chunk" | met | All four sentences from rule 2, plus `Hello` and `''`; every example checked with `toBe(chunk)` |
| AC-3 | The longer fixed part wins | "the longer fixed part wins" | met | Both list orders, plus a case where only the short pattern fits |
| AC-4 | Practice starts with the saying | "a phrase with a chunk starts with the saying" | met | Every listed text, colour, typeface, `pattern-card` background, not `accessible`, absent elements, 「残り 1」 and 「やめる」 |
| AC-5 | The saying counts three repetitions | "the saying counts three repetitions" | met | Dots and 「N回目」 at 0, 2999, 3000, 5999, 6000 ms; bar track and fill colours |
| AC-6 | The first composition follows the saying | "the first composition follows the saying" | met | 8999 ms and 9000 ms; every element present and absent |
| AC-7 | The strip shows the step | "the strip shows the step" | met | Label order and colours in the saying and compositions 1 and 3 |
| AC-8 | The pattern stays in view | "the pattern stays in view" | met | Chip in waiting, hinting, answered for compositions 1 and 2; 「「〜」を替えて」; no leaf in composition 2 |
| AC-9 | A composition shows its answer like any phrase | "a composition shows its answer like any phrase", "the whole answer at once in composition 1" | met (weak) | Times checked exactly (4999/5000/8999/9000, 9799/9800); the 「答えを見る」 check meant for composition 2 actually runs in composition 3 |
| AC-10 | The pattern is told apart in the answer | "the pattern is told apart in the answer", "the pattern words are the first words", "fresh and hidden words are as in spec 014 in a composition" | met | Exact colour arrays; `i’m` kept as typed; outer `Text` style checked |
| AC-11 | The first composition is saved | "the first composition is saved", "a failed save in a group" | met | `onMark` once with `('h','ok')`; 「次へ」 and 「もう一度」 both lead to composition 2 |
| AC-12 | The changed sentences leave no record | "the changed sentences leave no record", "two presses do not skip a composition" | met | Runs A and B; double press with `pressTwice` inside one `act` |
| AC-13 | A phrase that comes back is practised alone | "a phrase that comes back is practised alone" | met | Order, no group elements, all words `accent`, limit of three ends after group + 2 showings |
| AC-14 | The count stays inside a group | "the count stays inside a group" | met | 「残り 2」 through all five steps, then 「残り 1」 |
| AC-15 | A phrase without a chunk is unchanged | "a phrase without a chunk is unchanged" | met | |
| AC-16 | Leaving a group | "leaving a group" | met | `onClose` from the saying and composition 3; `jest.getTimerCount()` is 0 after unmount |
| AC-17 | Every text has a palette colour and the typeface | "every text of a group has a palette colour and the typeface" | met | Shared helper `expectEveryTextThemed` in all five states |
| AC-18 | The end screen does not list the examples | "the end screen does not list the examples" | met | |
| AC-19 | The E2E flow `e2e/chunk.yaml` | `e2e/chunk.yaml`; verify.log `[Passed] chunk`; four screenshots | not met (conflicts with the testing rules) | The flow passed, but the criterion requires an `assertVisible` on 「まず、この型を3回、声に出そう」, which lasts a fixed 9 seconds — against the CLAUDE.md E2E timing rule (see findings) |
| AC-20 | Earlier tests and flows pass unedited | `git diff --stat faf39c0 -- e2e`; diff of `Practice.test.tsx` / `App.test.tsx` | met | Only `e2e/chunk.yaml` added; no `-` lines; earlier targets start with no fixed part (checked by reading) |
| AC-21 | Out-of-scope files and dependencies untouched | Diff stat over the listed files; Check A of spec 013 | met | Both printed nothing (merge base `faf39c0`) |
| AC-22 | An example equal to the phrase | "an example equal to the phrase" | met | |

## Files touched

- `e2e/chunk.yaml` (added), `src/chunks.ts` (added), `src/chunks.test.ts` (added), `src/Practice.tsx` (changed), `src/Practice.test.tsx` (changed, appended only)
- Changes not in the spec: no (`splitWords` moved from `Practice.tsx` to `chunks.ts`, which the spec allows)
- Changes to tests or verification settings: no

## Screenshots

![The saying screen](015-say.png)

![The first composition, waiting](015-ask.png)

![The first composition, answered](015-answer.png)

![A changed sentence](015-changed.png)

## Verifier's findings

- Weak tests
  - AC-9, `src/Practice.test.tsx` "a composition shows its answer like any phrase": the test comments that 「答えを見る」 is checked "in a composition 2", but it first presses 「言えた」, which moves to composition 3, then reveals. Same code path, so weak but not wrong.
  - AC-16: that the animation stopped is shown only indirectly, through `jest.getTimerCount() === 0`.
  - AC-20: no test runs `chunkFor` over the targets of earlier specs; this rests on reading them.
- Conflict with the project's testing rules (the reason for the reject)
  - CLAUDE.md: "Maestro cannot advance time. … in E2E, check only that it happens, and do not assert on the exact moment."
  - AC-19 requires `assertVisible: 'まず、この型を3回、声に出そう'` after 「練習する」. That text exists for exactly 9000 ms and then goes away by itself.
  - Same pattern as record 2026-12-09-04, where a 5-second state asserted in `e2e/practice.yaml` failed on the slower macOS after-merge runner.
  - `015-say.png`, taken in the step just before the assertion, already shows 「3回目」 with two dots filled: more than 6 of the 9 seconds had passed, so the assertion ran with under 3 seconds to spare.
  - The implementer cannot change the approved spec. The verifier proposes amending AC-19 to drop the assertion on the saying text and keep `takeScreenshot: 015-say` and the `I'm about to ~` assertion (it stays in `pattern-chip` during the compositions). The saying text stays covered by the unit tests for AC-4/AC-5.
- Conditional instructions in the spec
  - Notes ("if a step comes late, the screenshot shows a later screen; … the pull request says so"): not taken. `015-say.png` is still on the saying screen (at 「3回目」) and `015-ask.png` is composition 1 waiting. `015-changed.png` shows composition 2 already hinting, and both texts AC-19 asks for are visible.
  - No record in `.koba/log/` is required by this spec.

## Things for a human to check

- The spec's `human_check` items:
  - The saying screen in `015-say.png`
  - The first composition in `015-ask.png` and `015-answer.png` (pattern words yellow, the rest white)
  - A changed sentence in `015-changed.png`
  - The ten patterns with their glosses and thirty sentences in the table "The chunks"
  - The new words on the screens listed under Decisions for a human
  - On a device, that 3 seconds a repetition feels right
- In `015-say.png` the bar is nearly empty during repetition 3, so it runs three times, as in the mockup; judge on a device.
- Amend AC-19, as described under the verifier's findings, then re-run.

## Follow-ups

- AC-9, `src/Practice.test.tsx` "a composition shows its answer like any phrase": the 「答えを見る」 check meant for composition 2 runs in composition 3 because 「言えた」 is pressed first. Move the reveal before the press, or fix the comment.
- AC-20: add a unit test that runs `chunkFor` over every phrase target used in the earlier unit tests and e2e flows and expects `undefined`. Today this rests on reading them.
