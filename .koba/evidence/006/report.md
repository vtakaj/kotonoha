# Evidence: spec 006 practice goes on with one press and asks again for what could not be said

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: reject
- Human approval: not required (`risk.human_review` is false in result.json, no reasons)
- koba version: v0.7.2
- Date and time: 2026-12-11T14:19:46Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | One press saves and shows the next phrase, answer hidden; no 「記録しました」 or 「次へ」 | `src/Practice.test.tsx` "one press saves and shows the next phrase" | met | One save with `('a','ok')`. After it resolves, ありがとう is shown with Thank you hidden, with a fresh 4900/100 ms reveal. 記録しました and 次へ are absent. `advance()` runs on save success (`src/Practice.tsx` L82). verify.log 33/33 passed, and the verifier's re-run also passed |
| AC-2 | While saving, no mark buttons, phrase unchanged, one save even if pressed twice | "asks for one save per mark" | met | The handler is called twice inside one `act`, as CLAUDE.md requires. Both mark buttons are absent, おはよう stays, and `onMark` is called once |
| AC-3 | Failed save: phrase stays, 「記録できませんでした」, 「もう一度」, 「次へ」 | "a failed save stops on the phrase" | met | The phrase stays and ありがとう is absent. All three texts are checked |
| AC-4 | 「もう一度」 saves the same result once, then goes on | "trying again saves the same result and goes on" | met | Pressed twice inside one `act`: 2 calls in total, the 2nd is `('a','ng')`, and the next phrase shows when it resolves |
| AC-5 | 「次へ」 after a failed save goes on without saving; queue as for the result | "going on after a failed save" | met | Both branches. ng plus 次へ: no extra save, and the phrase comes back hidden. ok plus 次へ: the phrase leaves and the end screen shows |
| AC-6 | 「言えた」 leaves the queue | "a phrase that was said does not come back" | met | The end screen shows after two 言えた, おはよう is absent, and there are 2 saves |
| AC-7 | 「言えなかった」 moves to the end; shown again hidden with a fresh 5 seconds; saved each time | "a phrase that could not be said comes back at the end" | met | The phrase comes back after the one ahead of it, hidden, with a fresh 4900/100 ms reveal after time had already passed. Calls 1 and 3 are `('a','ng')`, 3 calls in total |
| AC-8 | At most 3 showings | "a phrase is asked at most 3 times" | met | One phrase: shown after the 1st and 2nd ng, practice ends after the 3rd, exactly 3 saves |
| AC-9 | Empty queue shows 「おつかれさまでした」 and 「一覧に戻る」 | "practice ends when the queue is empty" | met | ng then ok ends practice after the second mark. 一覧に戻る calls onClose once |
| AC-10 | 「残り N」 | "shows how many phrases are left" | met | 残り 2, still 残り 2 after ng, 残り 1 after ok |
| AC-11 | Time-left bar only while the answer is hidden | "the time-left bar is shown only while the answer is hidden" plus "…goes away when the answer is shown early" | met | testID `time-left`, role `progressbar`. Under fake timers it is gone after 5000 ms and after an early reveal |
| AC-12 | 「やめる」 in every state; closes practice and shows the list | "やめる closes practice in every state"; App "the list counts a result whose save finished after practice ended", "a phrase that could not be said" | met | `getByLabelText('やめる')` in all 4 states, onClose called in each. In App, a save that finishes after やめる is counted, and a result already saved is counted |
| AC-13 | Title and tagline hidden during practice | `src/App.test.tsx` "the title is hidden during practice" | met | Absent during practice, present again after やめる |
| AC-14 | Button sizes, equal mark buttons, 言えなかった left / 言えた right | "buttons are large enough to press" plus "the buttons after a failed save are large enough to press" | met (weak test) | minHeight/minWidth in the flattened styles. See the findings |
| AC-15 | On the app: ng phrase comes back, ok ends practice, list shows 「練習 2 回・言えた 1 回」 after restart; screenshots `006-hidden`, `006-revealed`, `006-count` | `e2e/attempts.yaml`, verify.log "[Passed] attempts", screenshots | **not met (conflicts with project rule)** | The flow passed and the screenshots show the named states. But `006-hidden` and the tap on 答えを見る after it only work if fewer than 5 s have passed since practice started (`e2e/attempts.yaml` lines 15–16). This goes against CLAUDE.md's E2E rule and repeats record 2026-12-09-04, so the passing run does not count as grounds for "met" |
| AC-16 | On the app the answer appears by itself; 「やめる」 returns to the list | `e2e/practice.yaml`, verify.log "[Passed] practice" | met | Waits for Hello-en with `extendedWaitUntil`, no timing assertion. やめる then shows 登録 and Hello-ja |
| AC-17 | Registration and top screen unchanged | `git diff main --stat -- e2e/register.yaml e2e/smoke.yaml` is empty; verify.log | met | Neither flow was edited, and both passed |

## Files touched

- `e2e/attempts.yaml`, `e2e/practice.yaml`, `src/App.tsx`, `src/App.test.tsx`, `src/Practice.tsx`, `src/Practice.test.tsx` (changed)
- Changes not in the spec: no. Nothing under `src/storage/` changed, no dependency was added, and no switch to cause a failed save was added
- Changes to tests or verification settings: yes. Unit tests and E2E flows were rewritten, as the spec's Notes allow. Spec 002 AC-5/AC-6 and the spec 005 tests were replaced. The screenshots `004-count` and `005-recorded` are no longer taken. `.koba/`, `.claude/`, `specs/` and `package.json` are unchanged

## Screenshots

![Answer hidden, time-left bar visible](006-hidden.png)

![Answer shown with the two mark buttons](006-revealed.png)

![List showing 練習 2 回・言えた 1 回](006-count.png)

## Verifier's findings

- Weak tests:
  - AC-14: equal width is inferred from equal styles (`flex: 1` on both buttons in one row), not measured. Left/right is inferred from tree order plus `flexDirection: 'row'`. Heights come from `minHeight`, which the spec allows. The もう一度 and 次へ sizes are checked in a test the spec does not name.
  - AC-12 (Practice test): only checks that `onClose` is called. The App tests cover "shows the list".
  - AC-15: `assertVisible: 'Hello-ja'` after the phrase comes back proves little with one phrase. The proof that it came back rests on waiting for 言えた.
- Conflict with the project's testing rules: AC-15's `006-hidden` screenshot and the following tap on 答えを見る depend on less than 5 s passing. In `006-hidden.png` the bar is about 24% full, so the margin was about 1.2 s on the developer's Mac. Record 2026-12-09-04 measured about a 10x slowdown on the macOS after-merge runner, so this flow is very likely to fail there. The criterion cannot be met without breaking the rule, so this is a finding against the spec. The first cross-check also found a second timing-dependent tap after the phrase comes back, and weak AC-7/AC-1 timer tests. Both were fixed in bc94e2b.
- Points that could not be checked from the evidence: verify.log records only totals (33/33). The verifier confirmed each named test by re-running Jest. It did not re-run E2E.
- Conditional instructions in the spec: there is no "if X cannot be done, do Y" instruction. The prohibitions were followed: no switch to cause a failure, and no E2E assertion that the answer is hidden when the phrase comes back.

## Things for a human to check

- AC-15: drop or replace the `006-hidden` requirement (and the tap after it) through a spec change, or restructure the flow so that nothing depends on the answer still being hidden. See record 2026-12-11-02.
- Layout, from the screenshots: the native sentence is large and centred, and the bar and buttons are at the bottom. After the reveal, the native sentence is grey (`#666`) with the answer below. 「残り N」 and 「やめる」 are at the top. In 006-count the title is back.
- The work item says the accent colour `#1F6F4A` is for 言えた, but every button uses `#222`. The spec has no colour criterion.
- The spec's "Decisions for a human": moving on waits for the save; the wording 「残り N」 / 「やめる」 / reusing 「次へ」; the 3-showing limit; an ng phrase comes back after 次へ even though nothing was saved for it.
- Whether `006-count` taking the place of `004-count` / `005-recorded` (spec 004 AC-17, spec 005 AC-9) is acceptable.
