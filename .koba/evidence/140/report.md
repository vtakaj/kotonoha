# Evidence: spec 140 the middle of practice scrolls at large text sizes

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (risk.human_review is false in result.json)
- koba version: v0.11.0
- Date and time: 2026-12-25T03:22:53Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | Whether the branch holds exactly the patch | met | `git apply --check -R work-items/140-practice-scrolls.patch` succeeded; `git diff origin/main...HEAD -- src \| git patch-id --stable` and `git patch-id --stable < work-items/140-practice-scrolls.patch` both print `53a24cf32d0af1ac11c89100f7af375d8aa77b22` |
| AC-2 | The new tests pass | Whether the 6 new tests exist, test what the spec asks, and pass | met | All 6 tests are in the diff under the names the spec lists; `ac2.txt`: `Tests: 835 skipped, 6 passed, 841 total` (rerun by the verifier with the same line) |
| AC-3 | The new tests fail without the change | Whether the tests fail without the change, and whether the files were put back | met | `ac3.txt`: `Tests: 6 failed, 835 skipped, 841 total`, all 6 "(spec 140)" tests among the failures; then the patch-id line `53a24cf3…`, matching AC-1. `.bak/` does not exist; `git status` shows only `.koba/evidence/140/` untracked |
| AC-4 | Only the files in Scope change | Whether only files in Scope changed | met | `git diff --name-only origin/main...HEAD` lists only the 10 source and test files in Scope (the spec, work item and patch were merged into main through #580) |
| AC-5 | The checks pass, and no test is changed or removed | Whether the checks pass and the test count rose by 6 | met | `verify.log`: lint, type check and unit tests pass with `Tests: 841 passed, 841 total`; `result.json` `ok: true` for head `e7dbe7e`. The test files only add tests. The count on main (835) is inferred (841 minus 6, matching the 835 skipped in ac2.txt), not measured |

## Files touched

- Changed: `src/ui.tsx`, `src/Practice.tsx`, `src/Challenge.tsx`, `src/ContinueIt.tsx`, `src/SceneSay.tsx`, `src/ui.test.tsx`, `src/Practice.test.tsx`, `src/Challenge.test.tsx`, `src/ContinueIt.test.tsx`, `src/SceneSay.test.tsx`
- Changes not in the spec: no (the source diff matches the patch by patch-id)
- Changes to tests or verification settings: no (`.koba/verify.sh`, `.koba/config.json`, lint settings and existing tests are not in the diff; the test files only add tests and merge imports)

## Screenshots

None (E2E is off the gate; the spec asks for no screenshot).

## Verifier's findings

- Weak tests: none that matter. Each test compares exact values: the element is an `RCTScrollView`; the style is exactly `{ flex: 1 }` and the content style exactly `{ flexGrow: 1, justifyContent: 'center', gap: 16 }`; `alwaysBounceVertical` is `false`; the named content is inside the scroll view; the pill and やめる come before it in the same column and the buttons after it; the end screens have no `practice-middle`. No test is skipped or conditional. The style values come from the spec's text.
- Could not be checked: that nothing moves at the standard text size (Jest does not lay out); the spec leaves it to human check (1). "Do not run `npm ci` or `npm install`" cannot be verified from the evidence; `package.json` and the lockfile are unchanged.
- Conditional instructions: "If the patch does not apply, stop and write a record" — the patch applied (AC-1 patch-id matches), so the branch was not taken; `.koba/log/` does not exist.
- Project testing rules: no conflict. `render` is awaited; repeated presses re-query the button; the Challenge test advances time with `advance(3000)`.

## Things for a human to check

- The spec's `human_check`, on the iOS simulator (6.1", e.g. iPhone 14) with the chunk set on, reopening the app after each text-size change:
  - (1) at the standard size (large), practice (before and after 答えを見る), the pattern card, a step of 続きを言う and 3秒で言える？ look as before, with nothing to scroll
  - (2) at accessibility-extra-extra-extra-large, on a card of practice, the pill and やめる are at the top and 答えを見る at the bottom; the card scrolls between them, and やめる closes practice
  - (3) at the same size, after 答えを見る, 言えなかった and 言えた stay at the bottom and the answer and 聞く are reached by scrolling
  - (4) at the same size, 3秒で言える？, 続きを言う and 場面で言う keep 残り and やめる at the top and their marks at the bottom
  - (5) whether what "Decisions for a human" leaves as it is is acceptable for now
- The pattern card, 続きを言う and 場面で言う were not looked at on the simulator in the prototype; look at them in particular.

## Follow-ups

- The `placeIn` helper is copied into four test files: `src/Practice.test.tsx`, `src/Challenge.test.tsx`, `src/ContinueIt.test.tsx` and `src/SceneSay.test.tsx`. It could move into `src/lookHelpers.testutil.ts`.
