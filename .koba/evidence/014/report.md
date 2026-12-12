# Evidence: spec 014 The answer appears a word at a time, from the left

- Verification: passed (koba-verify exit code 0)
- Verifier's verdict: pass
- Human approval: not required (`risk.human_review` is false in result.json)
- koba version: v0.9.0
- Date and time: 2026-12-12T15:02:04Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | While waiting, nothing of the answer is in the tree | "nothing of the answer while waiting" | met | At 0 ms and 4999 ms it asserts no `answer-card`, zero `answer-word-*`, `time-left` present and 「答えを見る」 present. |
| AC-2 | At 5000 ms the card shows the first word fresh, the rest hidden | "the first word appears as a hint" | met | Inside `answer-card` there are 4 word elements, the kinds are exactly `fresh, hidden, hidden, hidden` and the texts are exactly `['Nice','to','meet','you']`. |
| AC-3 | A step follows every 800 ms | "the words appear one by one" | met | Checks every step time (5000, 5800, 6600, 7400, 8200 ms) and also 1 ms before each one, against exact expected kinds. |
| AC-4 | The looks of shown, fresh and hidden words | "the looks of the three kinds of word" | met | At 5800 ms all three kinds are on screen. Each word's colour is checked against `accent`, `textSoft` or `card`, plus `fonts.heavy` and no `fontWeight`. The parent `Text` is checked for `accent`, `heavy` and no weight, and the card background for `palette.card`. |
| AC-5 | The words are parts of one `Text` | "the sentence is one text" | met | At 5000, 6600 and 8200 ms, `getByText('Nice to meet you')` must match exactly, and each of the 4 words' `.parent` must be that element. |
| AC-6 | The label holds only the visible words | "the label holds only the words that are visible" | met | Exact labels: `Nice`, then `Nice to meet`, then `Nice to meet you` at 8200 ms. |
| AC-7 | The screen while hinting | "the screen while the words appear" | met | At 5000 and 7400 ms: 「答えを見る」 shown, no marks, no `time-left`, native text in `textSoft`, `leaf-pale` shown. |
| AC-8 | The marks appear with the whole answer | "the marks appear with the whole answer" | met | At 8199 ms there are no marks and 「答えを見る」 is shown. At 8200 ms the marks are shown and 「答えを見る」 is gone. Pressing 「答えを見る」 is covered by AC-9 and AC-10. |
| AC-9 | 「答えを見る」 while waiting shows the whole answer at once | "the whole answer at once, before the hints" | met | All 4 words shown with the marks, and `JSON.stringify(screen.toJSON())` is the same before and after 20000 ms. |
| AC-10 | 「答えを見る」 while hinting shows the whole answer at once | "the whole answer at once, during the hints" | met | Same as AC-9, after first confirming the 5800 ms state. |
| AC-11 | One word; whitespace does not make words | "one word", "whitespace does not make words" | met | `Hello` is fresh at 5000 ms and 5799 ms, then shown with the marks at 5800 ms. Both whitespace variants (U+3000 written as a literal character) give exactly the four words. |
| AC-12 | Every showing starts with no hint | "every showing starts with no hint", "…after a mark and after 次へ", "the answer stays whole while saving and after a failed save" | met | A phrase that comes back is in waiting at 4999 ms and fresh at 5000 ms. The next phrase after a mark is fresh at 5000 ms. After 「次へ」 there is no answer card (the ng phrase comes back, so this is not the end screen). Words stay all shown while saving and after a failed save, including 20000 ms later. A small gap is under Weak tests. |
| AC-13 | No timer is left when the view is closed | "the hint timers are cleared when the view is closed" | met | Covers 1000 ms, 5800 ms and 8200 ms. Before reading `getTimerCount()` the test moves time 1 ms (see Weak tests). The code clears every step timer when the effect is cleaned up (`src/Practice.tsx` lines 52-59). |
| AC-14 | The tests of earlier specs still pass | The diff of `src/Practice.test.tsx`; `verify.log` | met (part to a human) | No test was removed. The spec 002 timer test was rewritten as allowed. "mark buttons appear with the answer", "one press saves and shows the next phrase" and "a phrase that could not be said comes back at the end" now let 6600 ms pass (5000 + 800 × 2 for `Good morning`) instead of pressing 「答えを見る」, and still check the same things. `verify.log` shows 131/131 passed. The pull request is not open yet, so the verifier could not check that it lists these edits with reasons. |
| AC-15 | On the app: the hint and the whole answer, with screenshots | `e2e/hint.yaml`, `verify.log`, both screenshots | met | The flow follows the scenario step by step: wait for `time-left` to go (10000), `014-hint`, `extendedWaitUntil` 言えた (30000), `assertVisible` of the whole sentence, `014-answer`. `[Passed] hint (40s)`. `014-hint.png` shows "I" in the accent colour, "can't" faint and nothing of the rest, with the card at full height. `014-answer.png` shows the whole sentence and both marks. |
| AC-16 | The flows of the earlier specs pass | `git diff main -- e2e/`, `verify.log` | met (part to a human) | The only edit to an earlier flow is in `e2e/practice.yaml`: two `assertVisible` (言えた, 言えなかった) after the wait for `Hello-en` became `extendedWaitUntil`. That is the allowed exception. All 7 flows passed. The pull request listing is for a human. |
| AC-17 | Only the practice screen changes | The spec's diff command; Check A | met | The `git diff --stat` command printed nothing. The only non-test `src` file changed is `src/Practice.tsx`, and it has no colour literal (the only grep hit is "red" inside `answered`, with no quotes, so Check A does not match it). |

## Files touched

- `e2e/hint.yaml` (added)
- `e2e/practice.yaml` (changed)
- `src/Practice.test.tsx` (changed)
- `src/Practice.tsx` (changed)
- Changes not in the spec: no
- Changes to tests or verification settings: tests yes, verification settings no. Earlier tests edited as AC-14 allows: "mark buttons appear with the answer", "one press saves and shows the next phrase" and "a phrase that could not be said comes back at the end" wait 6600 ms (plus 1600 ms before the last mark in the third) because `Good morning` has two words; the spec 002 timer test is rewritten in the AC-13 form. In `e2e/practice.yaml`, the two `assertVisible` lines for 言えた and 言えなかった became `extendedWaitUntil` with a 10000 ms timeout (AC-16 exception). `.koba/`, `.claude/`, lint, Jest, tsconfig and `package.json` are untouched.

## Screenshots

![The hint: "I" shown, "can't" faint, the rest not shown](014-hint.png)

![The whole answer with the marks](014-answer.png)

## Verifier's findings

- Weak tests
  - AC-13 ("the hint timers are cleared when the view is closed" and the rewritten spec 002 test): `expectNoTimerLeft` moves time 1 ms before reading `jest.getTimerCount()`, while the spec reads the count right after unmount. A leaked view timer would still be counted, because none is due within 1 ms at 1000, 5800 or 8200 ms. So the check still works, but it is not literally the check the spec wrote.
  - AC-12, after 「次へ」: the test only asserts that there is no answer card. It does not let 5000 ms pass and assert that the first word is fresh, as the other branches do.
  - `verify.log` records only suite totals (131 passed), not each test name. The verifier could not re-run Jest.
- Points that could not be checked from the evidence
  - The verifier's own re-run (Check A grep pipeline, `npx jest`, lint, typecheck) was blocked because the session has no approval prompt. The verdicts rest on `verify.log`, `result.json` and reading the code.
  - Whether the pull request lists the edited earlier tests and flow lines (AC-14, AC-16).
- Conditional instructions in the spec
  - AC-15 note (late `014-hint`): not taken. `014-hint.png` shows the second step, so no statement in the pull request is needed.
  - AC-16 exception (`assertVisible` may become `extendedWaitUntil`): taken for `e2e/practice.yaml` only, within what the exception allows.
  - AC-14 rewrite of spec 002's timer test: taken, in the form of AC-13.
  - "Implemented after spec 013 is merged": holds. Spec 013 was merged in `a0dcb88` before the merge-base.
  - No branch needs a record in `.koba/log/`.

## Things for a human to check

- The answer half in `014-hint.png`: the shown word, the faint word, and no trace of the words not shown yet
- The whole answer in `014-answer.png`
- On a device, that the pace of 0.8 seconds a word feels right
- The points under "Decisions for a human" in the spec: words, not sense groups; steps of colour, with words not reached invisible; 0.8 seconds a word after the same 5 seconds; the marks wait for the whole answer; no setting; the new constants and testIDs
- That the pull request lists each edited earlier test with its reason (AC-14) and the changed lines of `e2e/practice.yaml` (AC-16) — see "Files touched" above
- Android is not verified

## Follow-ups

- AC-13, `src/Practice.test.tsx` `expectNoTimerLeft`: read `jest.getTimerCount()` right after unmount as the spec says, or record why the 1 ms advance is needed for the test library's zero-delay timers.
- AC-12, `src/Practice.test.tsx` "every showing starts with no hint, after a mark and after 次へ": after 「次へ」, also let 4999 ms and then 5000 ms pass and assert that the first word becomes fresh, as the other branches do.
