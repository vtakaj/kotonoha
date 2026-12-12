# Evidence: spec 015 chunk practice — say the pattern, then compose with it four times

- Verification: passed (exit code 0)
- Verifier's verdict: pass
- Human approval: not required (`risk.human_review` is false in result.json). The spec's `human_check` is not empty, so a human merges
- koba version: v0.9.2
- Date and time: 2026-12-12T23:20:05Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | `chunks` is exactly the table | `src/chunks.test.ts` "the chunks of the spec" | met | `toEqual` against a literal of all 10 entries and 30 sentences. The literal was checked against the spec table. `toEqual` fails on missing fields, but would not fail on an extra field whose value is `undefined`. The source has only `pattern`, `gloss` and `examples` |
| AC-2 | `chunkFor` follows rule 2 | "the chunk of a sentence", "every example has its own chunk" | met | All four rule-2 sentences, `Hello` and `''` are tested. Every example is checked with `toBe(chunk)` |
| AC-3 | The longer fixed part wins | "the longer fixed part wins" | met | Both list orders are tested, plus a short-only case |
| AC-4 | The saying screen | "a phrase with a chunk starts with the saying" | met | It checks the colours, the typeface, `card` as the background, `accessible` being falsy, the absent elements, 「残り 1」 and 「やめる」 |
| AC-5 | The dots and 「N回目」 by time | "the saying counts three repetitions" | met | Exact states at 0, 2999, 3000, 5999 and 6000 ms. Exactly one 「回目」 text. The colours of `say-time` and its fill are checked at each point |
| AC-6 | Composition 1 at 9000 ms | "the first composition follows the saying" | met | Still the saying at 8999 ms. At 9000 ms the native sentence, `leaf-pale`, `time-left` and 「答えを見る」 are shown and the saying is gone |
| AC-7 | The strip | "the strip shows the step" | met | Checked in the saying and in compositions 1 and 3: the order of the labels and the colours of the current and other steps |
| AC-8 | Pattern chip; 「〜」を替えて; no leaf | "the pattern stays in view" | met (weak) | The chip is checked in all three phases of compositions 1 and 2. Compositions 3 and 4 are not checked |
| AC-9 | A composition's timing | "a composition shows its answer like any phrase" and "the whole answer at once in composition 1" | met (weak) | Composition 1 at 4999/5000/8999/9000 ms. Composition 2 at 4999/5000/9799/9800 ms. The 「答えを見る」 check said to be for composition 2 actually runs in composition 3 |
| AC-10 | Pattern words yellow, the rest white | "the pattern is told apart in the answer", "the pattern words are the first words" | met | Exact colour arrays for compositions 1 and 2 and for the odd sentence. Words are kept as registered (`i’m`). The style of the parent `Text` is checked |
| AC-11 | Composition 1 is saved; a failed save | "the first composition is saved", "a failed save in a group" | met | `onMark('h','ok')` is called once. Both 次へ and もう一度 lead to composition 2. After もう一度, `onMark` was called twice with the same arguments |
| AC-12 | Changed sentences leave no record | "the changed sentences leave no record", "two presses do not skip a composition" | met | Runs A and B as the spec describes, with `onMark` called once. `pressTwice` presses twice inside one `act` |
| AC-13 | A phrase that comes back is alone | "a phrase that comes back is practised alone" | met | No saying, strip or chip; every word `accent`. The group counts as the first of three showings: the end comes after 3 saves |
| AC-14 | The count stays inside a group | "the count stays inside a group" | met | 「残り 2」 from the saying through composition 4, then 「残り 1」 |
| AC-15 | A phrase without a chunk is unchanged | "a phrase without a chunk is unchanged" | met | Nothing of spec 015 on screen; every word `accent` |
| AC-16 | 「やめる」 and leaving a group | "leaving a group" | met | `onClose` is called from the saying and from composition 3. After unmounting at 4000 ms, `jest.getTimerCount()` is 0 |
| AC-17 | Every text has a palette colour and typeface | "every text of a group has a palette colour and the typeface" | met | Uses `expectEveryTextThemed` (in `src/lookHelpers.ts`, which also checks `fontWeight`) in the saying and in compositions 1 and 2, waiting and answered |
| AC-18 | The end screen does not list the examples | "the end screen does not list the examples" | met | Exactly one `leaf-turning`; no example text in English or Japanese |
| AC-19 | E2E `e2e/chunk.yaml` | The flow file, `verify.log`, the 4 screenshots | met | The flow follows the amended AC-19 step by step: no assertion on the saying text, `I'm about to ~` asserted, `notVisible` with timeout 20000, no tap on 答えを見る, `extendedWaitUntil` 30000. `verify.log` shows `[Passed] chunk`. The screenshots show the right screens |
| AC-20 | Earlier tests and flows untouched | Jest re-run; `git diff` of `e2e` and of the two test files; grep of earlier targets | met | 156/156 tests pass (re-run by the verifier). All 7 earlier flows passed in `verify.log`. Only `e2e/chunk.yaml` changed under `e2e`. No line was removed from `src/Practice.test.tsx` or `src/App.test.tsx`. Every target that matches a pattern is in the new spec-015 block |
| AC-21 | Nothing stored, no new dependency | `git diff --stat` of the listed paths; Check A | met | Both print nothing |
| AC-22 | An example equal to the phrase | "an example equal to the phrase" | met | Composition 4: 作文4 is the current step, waiting, no answer words. The first word is fresh at 5000 ms |

## Files touched

- `.koba/log/2026-12-13-01.md`, `e2e/chunk.yaml`, `src/Practice.test.tsx`, `src/Practice.tsx`, `src/chunks.test.ts`, `src/chunks.ts`
- Changes not in the spec: no
- Changes to tests or verification settings: no. `.koba/verify.sh`, `.koba/config.json`, `.claude/` and the lint settings are unchanged. Commit `de5bcd2` removes one line from `e2e/chunk.yaml`, the assertion on the saying text; that follows the amended AC-19, approved by a human through PR #68 (merged into the branch at `fdf2c39`)

## Screenshots

![The saying screen](015-say.png)

![The first composition, waiting](015-ask.png)

![The first composition, answered](015-answer.png)

![A changed sentence](015-changed.png)

## Verifier's findings

- Weak tests:
  - AC-9: "a composition shows its answer like any phrase" says it checks 「答えを見る」 in composition 2. It actually presses 言えた first and then reveals in composition 3. Composition 3 is the same kind of showing, so the gap is small
  - AC-8: "the pattern stays in view" checks only compositions 1 and 2. Compositions 3 and 4 are not checked for `pattern-chip`, 「「〜」を替えて」 or the missing leaf. The code takes the same path for compositions 2 to 4
- Points that could not be checked from the evidence: none
- Conditional instructions in the spec:
  - Late screenshot: neither `015-say` nor `015-ask` came late, so the pull request needs no note. `015-say.png` shows the saying at 「3回目」 with two dots filled (inside the 9 seconds, with little margin). `015-ask.png` shows composition 1 waiting, with the time bar almost full and 「答えを見る」 shown
  - Record of the stop: the earlier stop (AC-19 asserted a state that lasts a fixed time) is recorded in `.koba/log/2026-12-13-01.md`; a human then amended the spec in PR #68. The record still says `status: open`
- Conflicts with the project's testing rules: none. The flow asserts only `I'm about to ~`, which stays on screen; later states use `extendedWaitUntil`; timing is tested with fake timers; the double press uses a helper that presses twice inside one `act`

## Things for a human to check

- `015-say.png`: the pattern card, the dots and the strip. The bar looks like it runs once per repetition: it is near empty at 「3回目」
- `015-ask.png` and `015-answer.png`: in the answer, `I'm about to` is yellow and `head out.` is white
- `015-changed.png`: composition 2 with 「「〜」を替えて」. It was taken in the hint phase, with the first word fresh
- The table "The chunks": the ten glosses and thirty sentences
- The new words on the screens listed under "Decisions for a human"
- On a device: whether 3 seconds per repetition feels right

## Follow-ups

- AC-8, `src/Practice.test.tsx` "the pattern stays in view": also check `pattern-chip`, 「「〜」を替えて」 and the missing leaf in compositions 3 and 4, not only in 1 and 2.
- AC-9, `src/Practice.test.tsx` "a composition shows its answer like any phrase": the 「答えを見る」 check meant for composition 2 runs in composition 3. Reveal before pressing 言えた, or fix the comment.
- AC-19, `e2e/chunk.yaml` and `015-say.png`: the screenshot right after 「練習する」 already showed 「3回目」 (more than 6 of the 9 seconds gone). On a slower runner `015-say` may show composition 1. The flow would still pass, but the evidence would be weaker.
- `.koba/log/2026-12-13-01.md`: still `status: open` although PR #68 fixed AC-19. Update its status and add what the human did.
