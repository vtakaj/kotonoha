# Evidence: spec 072 a 復習する button under the もうちょい count on home

- Verification: passed (exit code 0)
- Verifier's verdict: pass
- Human approval: not required (risk.human_review is false in result.json)
- koba version: v0.11.0
- Date and time: 2026-12-20T06:11:57.969Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | `selectAlmost` returns only `turning` phrases, oldest last attempt first, id breaking ties, order-independent, at most 10, empty when none | `src/practiceSelection.test.ts` "the もうちょい phrases" | met | The test covers new, `ng`, turning and turned phrases. It checks the expected value `['t2','t3','t1']`, where t2 and t3 tie and the id decides the order. It checks the same result with the inputs reversed, that 12 turning phrases give the 10 oldest, and that the list is empty when nothing is turning. The expected values are hand-written, not copied from the code. `rank` group 2 means the last attempt is `ok` and the state is `turning`, which is the same as `leafState === 'turning'`. |
| AC-2 | Home shows `almost-review` in `dash-leaves` after `dash-almost` and before まだ; none when there is no もうちょい phrase or it is in a set that is off | `src/App.test.tsx` "home has 復習する under もうちょい" and "home has no 復習する when the only もうちょい phrase is in a set that is off" | met | The button is inside `dash-leaves`, and the tree order is `#dash-almost` < `#almost-review` < まだ. There is no button when all phrases are new or all are turned. In the off-set case `dash-almost` is 0 and there is no button. The off-set case sits in a second test with a different name from the one the spec gives (see Weak tests). |
| AC-3 | Pressing it practises exactly the もうちょい phrases, oldest first, then ends; home comes back with `dash-almost` 0 and no button | `src/App.test.tsx` "復習する practises the もうちょい phrases" | met | Practice shows 残り 2. Over six misses, only `n-t2, n-t1, …` appear, older first, and nothing else. Practice then ends (ホームに戻る). Back on home, `dash-almost` is 0 and there is no `almost-review`. |
| AC-4 | The look: role, label, height, text style, chevron, themed texts | `src/App.test.tsx` "the look of 復習する" | met | The test checks: role button, name もうちょいを復習する, minHeight ≥ 44, row, flex-start. The text is heavy, 14, `palette.textSoft`. There is exactly one `icon-chevron` with width 16, and every stroke is `processColor(palette.textSoft)`. It then calls `expectEveryTextThemed()`. |
| AC-5 | Existing tests unchanged except the one named line | `git diff --numstat origin/main...HEAD` | met | `src/practiceSelection.test.ts` shows 28 added and 0 deleted. `src/App.test.tsx` shows 107 added and 1 deleted, and the deleted line is the "the dashboard" line the spec names. The new line is the old list with `'復習する'` after `'1'`. |
| AC-6 | Nothing else changes | `git diff --name-only origin/main...HEAD` | met | Only the four `src/` files changed. The spec and work item were already on main through #296. The evidence files are untracked. |
| AC-7 | The checks pass | `.koba/evidence/072/verify.log`, `result.json` | met | Lint, type check and unit tests ran at head 2a2fcb3 with nothing uncommitted: 32 suites and 462 tests passed, exit 0. The verifier re-ran the relevant tests: 11 passed, 0 failed. |

## Files touched

- Changed: `src/App.tsx`, `src/App.test.tsx`, `src/practiceSelection.ts`, `src/practiceSelection.test.ts`
- Changes not in the spec: no
- Changes to tests or verification settings: no (the only changed existing test line is the one the spec names in "the dashboard")

## Screenshots

None: E2E is off the gate, and the spec asks for none.

## Verifier's findings

- Weak tests: AC-2: the spec names one test, "home has 復習する under もうちょい", but the off-set case is in a separate test, "home has no 復習する when the only もうちょい phrase is in a set that is off". That test only shows the button is absent. Nothing shows that the same phrase would bring the button back if its set were on. So if a phrase with `setId 'chunks-1'` were dropped for some other reason, the test would still pass.
- Points that could not be checked from the evidence: none.
- Conditional instructions in the spec: none.
- Conflicts with the project's testing rules: none.

## Things for a human to check

- From `human_check`: on a build after the merge, look at home and check that 「復習する」 under the もうちょい count reads as a button and is easy to find. There is no screenshot, because E2E is off the gate.

## Follow-ups

- `src/App.test.tsx`, "home has no 復習する when the only もうちょい phrase is in a set that is off" (AC-2): add a check that the same phrase shows `almost-review` once its set is turned back on, so the test cannot pass without actually checking the off-set case.
