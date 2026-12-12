# Evidence: spec 010 A practice is ten phrases, the ones that need it most

- Verification: passed (exit code 0)
- Verifier's verdict: pass
- Human approval: not required (`risk.human_review: false` in result.json)
- koba version: v0.8.0
- Date and time: 2026-12-12T01:42:04Z
- Commit verified: fb1f17a4292248a1f42ffc31831e412bc4c35ce4

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | All phrases when there are 10 or fewer, exactly 10 when there are more | `src/practiceSelection.test.ts` "at most ten" | met | Runs with 3, 10 and 25 phrases and expects lengths 3, 10 and 10. It checks only the length (see Weak tests). It passed in verify.log (68/68) and when re-run. |
| AC-2 | Group order: no results, then missed, then turning, then turned | "never practiced, then missed, then turning, then turned" | met | One phrase per group, given as turned, turning, missed, fresh. Expects the exact order fresh, missed, turning, turned. The fixtures fit `leafState`. Passed. |
| AC-3 | Oldest new phrase first | "the oldest new phrase first" | met | Phrases registered at minutes 5, 1 and 3; expects `['b','c','a']`. Passed. |
| AC-4 | In the other three groups, the phrase last practiced longest ago comes first | "the one practiced longest ago first" | met | Two phrases per group, the earlier-practiced one registered later, so registration order cannot produce the result. Expects the exact list. Passed. |
| AC-5 | The cut falls inside a group (8 new, 5 missed, 4 turned) | "the cut falls inside a group" | met | Uses the spec's exact 8/5/4 setup; the two oldest missed phrases are deliberately m3 and m1. Expects the 8 new phrases, then m3, then m1. Passed. |
| AC-6 | Same result whatever the input order and the clock | "the same inputs give the same selection" | met | Fake timers, clock set to 2026-04-01 and 2027-04-01; every time ties so the `id` decides. Expects a literal order, and the same with both inputs reversed. Passed. "Shuffled" means reversed only (see Weak tests). |
| AC-7 | 12 new phrases: the screen shows 「残り 10」 and the oldest phrase's native sentence | `src/App.test.tsx` "practice starts with ten phrases, the oldest new one first" | met | Each of 12 registrations gets its own minute via `setClock(i)`. Checks 「残り 10」 and `日本語0`. Passed. Small gap: `日本語0` is checked after 答えを見る is pressed, not before. |
| AC-8 | What was missed comes first next time | "what was missed comes first next time" | met | Registrations at distinct times; checks the phrase on screen at each step. In the second practice expects ありがとう and no おはよう. Passed. |
| AC-9 | The list stays newest first | "newer phrases appear at the top" | met | The diff of `src/App.test.tsx` does not touch this test. Passed. |
| AC-10 | Practice behavior unchanged, `Practice.tsx` unchanged | `git diff --stat 3f142ab HEAD -- src/Practice.tsx src/Practice.test.tsx`; `App.tsx` diff | met | The diff prints nothing. The selection is computed once in `startPractice` and passed to `<Practice phrases={selection} …>`. Practice tests passed on re-run. |
| AC-11 | The existing E2E flows still pass | verify.log, `git diff` of `e2e/` | met | practice, attempts, register and smoke passed, "4/4 Flows Passed". `e2e/` unchanged. |
| AC-12 | `src/storage/` unchanged, no new dependency | `git diff --stat 3f142ab HEAD -- src/storage package.json package-lock.json` | met | Prints nothing. |

## Files touched

- Added: `src/practiceSelection.ts`, `src/practiceSelection.test.ts`
- Changed: `src/App.tsx`, `src/App.test.tsx`
- Changes not in the spec: no
- Changes to tests or verification settings: yes, within the spec's scope. Three existing tests in `src/App.test.tsx` were rewritten for the new order, as the Scope allows: "the list shows the leaf of each phrase", "the end of practice lists the leaves that turned" and the helper `startPracticeOfTwo`. They still check what they checked before; "the end of practice lists the leaves that turned" gained assertions. Verification settings (`.koba/`, `.claude/`, `e2e/`, lint/ts/jest config) are unchanged. No `.skip`, `.only`, `xit` or `xtest`.

## Screenshots

These come from the existing E2E flows; no criterion of this spec requires a screenshot.

![Top screen (smoke)](smoke-top.png)
![Home with phrases](009-home.png)
![Home, empty](009-home-empty.png)
![Register](009-register.png)
![Practice, answer revealed (004)](004-revealed.png)
![Practice, answer revealed (006)](006-revealed.png)
![End of practice](008-end.png)
![List](008-list.png)

## Verifier's findings

- Weak tests
  - AC-1: "at most ten" checks only `toHaveLength`; it does not check that with 10 or fewer phrases the selection contains every input phrase. AC-2 to AC-5 compare full id lists, so the risk is low.
  - AC-6: "shuffled" is tested only by reversing both inputs. Since ties are broken by `id` and the result is compared to a literal list, this is acceptable.
  - AC-7: `日本語0` is checked after the answer is shown, not while only the native side is visible.
  - verify.log gives only totals (8 suites, 68 tests), not test names. The verifier confirmed each named test passed by re-running Jest with `--json`; all 12 relevant tests passed.
- Points that could not be checked from the evidence: none.
- Conditional instructions in the spec: none. The rules in the Notes are followed: every App test whose result depends on practice order sets a distinct time with fake timers; unit tests use fixed dates; the selection is fixed once when 「練習する」 is pressed; no screenshot is required.
- Conflicts with the project's testing rules: none.
- The verifier's first try at the AC-10/AC-12 diff used a shell variable for the merge-base and was denied automatically; it was re-run with the literal hash `3f142ab` and printed nothing.

## Things for a human to check

- Decisions from the spec: the fixed number 10 with no setting; with many phrases, turned phrases may rarely come up; phrases registered today may wait while more than 10 older new phrases are ahead of them.
- `.koba/log/2026-12-12-01.md` is still `open`; it belongs to spec 009, not this one, and does not affect this result.
