# Evidence: spec 006 practice goes on with one press and asks again for what could not be said

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (`risk.human_review` is false in result.json)
- koba version: v0.7.2
- Date and time: 2026-12-11T14:37:40Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | One press saves and shows the next phrase, answer hidden; no 「記録しました」 or 「次へ」 | `src/Practice.test.tsx` "one press saves and shows the next phrase" | met | Checks one save with `('a','ok')`, then 「ありがとう」 shown with "Thank you" hidden. Also checks a fresh 5 s (hidden at 4900 ms, shown at 5000 ms) and that 「記録しました」 and 「次へ」 are absent |
| AC-2 | While saving: no mark buttons, same phrase, one save on a double press | "asks for one save per mark" | met | Calls the press handler twice inside one `act`, as `CLAUDE.md` requires. Asserts both buttons gone, 「おはよう」 still shown, `onMark` called once |
| AC-3 | A failed save stays on the phrase and shows the message, 「もう一度」 and 「次へ」 | "a failed save stops on the phrase" | met | After the rejection: same phrase, next phrase absent, all three elements present |
| AC-4 | 「もう一度」 saves the same result once, then goes on | "trying again saves the same result and goes on" | met | Double press inside one `act` gives 2 calls in total; the 2nd is `('a','ng')`. Next phrase shown after it resolves |
| AC-5 | 「次へ」 after a failure goes on without saving; queue follows the chosen result | "going on after a failed save" | met | Call count does not grow. An `ng` phrase comes back; an `ok` phrase leaves and practice ends |
| AC-6 | 「言えた」 leaves the queue | "a phrase that was said does not come back" | met | Two phrases both said ends practice; 「おはよう」 is absent |
| AC-7 | 「言えなかった」 goes to the end, comes back hidden with a fresh 5 s; one save per mark | "...comes back at the end" | met | Comes back after 「ありがとう」, hidden. The 4900/5000 ms boundary is checked after time has passed. 3 calls; the 1st and 3rd are `('a','ng')` |
| AC-8 | At most 3 showings | "a phrase is asked at most 3 times" | met | Shown again after the 1st and 2nd marks; ends after the 3rd; exactly 3 calls |
| AC-9 | Empty queue shows 「おつかれさまでした」 and 「一覧に戻る」; ng then ok ends practice | "practice ends when the queue is empty" | met | Not ended after the ng; ended after the ok; 「一覧に戻る」 calls `onClose` |
| AC-10 | 「残り N」: same on a move to the end, minus one when a phrase leaves | "shows how many phrases are left" | met | Exact values: 2, 2, 1 |
| AC-11 | `time-left` / `progressbar` only while the answer is hidden | "the time-left bar is shown only while the answer is hidden" plus the early-reveal test | met | Role is asserted. The bar is gone after 5000 ms of fake time and after 「答えを見る」 |
| AC-12 | 「やめる」 in every state closes practice; a save still running is counted | "やめる closes practice in every state"; `src/App.test.tsx` "the list counts a result whose save finished after practice ended" | met | Covers hidden, revealed, saving and failed, with `onClose` called once in each. The App test stops with 「やめる」, sees no count, then sees 「練習 1 回・言えた 1 回」 once the save finishes |
| AC-13 | Title and tagline hidden during practice, shown after | `src/App.test.tsx` "the title is hidden during practice" | met | Both absent during practice; both present after 「やめる」 |
| AC-14 | Button sizes, equal mark buttons, ng on the left | "buttons are large enough to press" plus "the buttons after a failed save are large enough to press" | met | Each button is checked at ≥56 and 「やめる」 at ≥44×44. Equal size compares width, minWidth, flex, height, minHeight and borderWidth. Left/right is checked by tree order (see weak tests) |
| AC-15 | E2E: comes back, said ends practice, 「練習 2 回・言えた 1 回」 survives a restart; screenshots | `e2e/attempts.yaml`, `verify.log`, `006-revealed.png`, `006-count.png` | met | `[Passed] attempts`. The flow never taps 「答えを見る」; it uses `extendedWaitUntil`. Asserts the count before and after `stopApp`/`launchApp`. Both screenshots show the right state |
| AC-16 | E2E: answer appears by itself; 「やめる」 returns to the list | `e2e/practice.yaml`, `verify.log` | met | `[Passed] practice`. Waits for "Hello-en", taps 「やめる」, asserts 「登録」 |
| AC-17 | Registration and top screen unchanged | `git diff main...HEAD -- e2e/`, `verify.log` | met | Only `attempts.yaml` and `practice.yaml` changed. `[Passed] register`, `[Passed] smoke` |
| AC-18 | Agreed colors and font weights | "the mark buttons and the sentences use the agreed colors" | met | Exact values: `#1F6F4A` and `#FFFFFF` backgrounds, border `#1F6F4A`, text colors, `fontWeight '600'` (hidden native, answer, revealed native), `#5F5F5F`. The screenshot matches |

## Files touched

- Changed (changed_files in result.json): `src/Practice.tsx`, `src/Practice.test.tsx`, `src/App.tsx`, `src/App.test.tsx`, `e2e/attempts.yaml`, `e2e/practice.yaml`, `.koba/log/2026-12-11-02.md`
- Deleted from the evidence: `006-hidden.png`, left over from the earlier run; the amended spec no longer takes it
- Changes not in the spec: no
- Changes to tests or verification settings: yes, within the spec. The AC-14 test compares only the size properties of the two mark buttons instead of their whole style, because AC-18 requires different colors. `.koba/verify.sh`, `.koba/config.json`, `.claude/` and `src/storage/` are untouched

## Screenshots

![Answer shown, with the two mark buttons (006-revealed)](006-revealed.png)

![List showing 練習 2 回・言えた 1 回 after a restart (006-count)](006-count.png)

![Answer shown in the practice flow (004-revealed)](004-revealed.png)

![List (004-list)](004-list.png)

![Top screen (smoke-top)](smoke-top.png)

## Verifier's findings

- Weak tests (minor, none changes a verdict):
  - AC-14, left/right: checked by the order in `getAllByRole('button')` (tree order). The test does not check that the row's `flexDirection` is `row`; the screenshot confirms ng is on the left
  - AC-14, equal size: compares style declarations, not measured layout. The spec allows this ("reads the flattened styles")
  - AC-1, "never shown": 「記録しました」 and 「次へ」 are checked only at the end of the test, not right after the save resolves
  - AC-15, "shown again": proven indirectly, by 「練習 2 回」 on a single phrase plus 「Hello-ja」 visible before the second mark
- Points that could not be checked from the evidence:
  - The verifier could not re-run the iOS E2E; AC-15 to AC-17 rest on `verify.log` and the screenshots
  - The verifier saw a run whose `head` was the commit before the code commit, with the three code files uncommitted. Since then `koba-verify 006` was run again on `488a8d5`: `uncommitted` is empty and all four flows pass, so the evidence now names the committed code
  - `004-revealed.png` and `006-revealed.png` were identical in the run the verifier saw (same MD5): two flows reaching the same screen, so there is only one distinct image of the revealed state
- Conditional instructions in the spec:
  - AC-15 "waits for the answer to appear by itself, or taps 「答えを見る」 only where…": the flow takes the waiting branch in both places (`extendedWaitUntil`) and has no tap
  - Notes "No E2E flow takes a screenshot of… the state before the answer appears": `006-hidden` is removed from the flow and from the evidence
  - Notes "Do not add a switch to the app to cause [a failed save]": no such switch in `src/`
- Conflicts with the project's testing rules: none. E2E waits for states, time-dependent behavior uses fake timers, double presses use two handler calls inside one `act`

## Things for a human to check

- Layout, from the screenshots (per the Notes): in `006-revealed.png` the revealed native sentence is grey and smaller with the answer below it, the buttons are at the bottom, and ng is on the left. There is no screenshot of the hidden state by design, so "the native sentence is the largest text" is backed only by the unit-test styles (32 pt, weight 600)
- The colors in `006-revealed.png`: 「言えた」 filled `#1F6F4A` with white text, 「言えなかった」 white with a `#1F6F4A` border
- "Decisions for a human" in the spec: moving on waits for the save; the wording 「残り N」 and 「やめる」, and 「次へ」 reused after a failed save; the limit of 3 showings; an ng phrase coming back after 「次へ」 without a save
- `004-count` and `005-recorded` are no longer taken; `006-count` stands in for them
