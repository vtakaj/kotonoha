# Evidence: spec 003 record attempts and show counts in the list

- Verification: passed (koba-verify exit code 0)
- Verifier's verdict: pass
- Human approval: required. All changed files under `src/storage/**` (`attemptRepository.ts`, `attemptRepository.test.ts`, `db.ts`, `migration.test.ts`, `phraseRepository.ts`) match the rule `src/storage/**`. These changes cover the attempt data shape and the IndexedDB upgrade from version 1 to 2, which the spec lists as irreversible.
- koba version: v0.4.0
- Date and time: 2026-12-08T14:25:30Z (verification), 2026-12-08T14:26:44Z (verdict)

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | Mark buttons appear with the answer | `e2e/attempts.spec.ts:29` "mark buttons appear with the answer" | met | Before the reveal, both buttons are checked to have `toHaveCount(0)`. After `page.clock.runFor(5000)`, both must be `toBeVisible()`. Bounding boxes confirm that both sit above 「終わる」. verify.log: pass |
| AC-2 | 「言えた」 hides the buttons and shows 「記録しました」; 「次へ」 moves on | `e2e/attempts.spec.ts:46` "marking a phrase as said" | met | 「記録しました」 is visible and both buttons have count 0. The second phrase then shows with its answer hidden and the confirmation gone. verify.log: pass |
| AC-3 | Count shows in the list and survives a reload | `e2e/attempts.spec.ts:64` | met | The exact text 「練習 1 回・言えた 1 回」 is checked before and after `page.reload()`. verify.log: pass |
| AC-4 | A phrase that could not be said | `e2e/attempts.spec.ts:78` | met | The exact text 「練習 1 回・言えた 0 回」 is checked. verify.log: pass |
| AC-5 | No mark, no record | `e2e/attempts.spec.ts:88` | met | Two phrases, no mark, moving on with 次へ and then 終わる. The test requires 2 list items and 0 matches for `/練習 \d+ 回/`. verify.log: pass |
| AC-6 | Saved attempt reads back; unknown result is refused | `src/storage/attemptRepository.test.ts` | met | Read-back uses `toEqual(saved)` and also checks the UUID, the ISO UTC `at`, and an `ng` record. For `maybe`, `createAttempt` must throw, `saveAttempt` must reject, and nothing may be stored. The verifier's verbose re-run passed |
| AC-7 | Phrases survive the upgrade to version 2 | `src/storage/migration.test.ts` | met | A version 1 DB is built with raw IndexedDB, then `listPhrases()` must `toEqual([phrase])`. The test also checks version 2, the stores `['attempts','phrases']`, keyPath `id`, and the `phraseId` index. The verifier's re-run passed |
| AC-8 | Spec 001/002 tests unchanged and passing | `git diff main...HEAD` on the 5 files | met | The diff is empty. All 001/002 E2E tests pass in verify.log, and all unit tests pass in the re-run |
| AC-9 | Screenshots `003-mark`, `003-count` | `evidence()` calls and the images | met | `003-mark.png` shows the answer, with 言えた and 言えなかった above 終わる. `003-count.png` shows 「練習 1 回・言えた 1 回」 |

## Files touched

- Added: `e2e/attempts.spec.ts`, `src/storage/attemptRepository.ts`, `src/storage/attemptRepository.test.ts`, `src/storage/db.ts`, `src/storage/migration.test.ts`
- Changed: `src/App.tsx`, `src/Practice.tsx`, `src/storage/phraseRepository.ts`
- Changes not in the spec: yes, but minor. The database opening code moved out of `phraseRepository.ts` into a new shared `src/storage/db.ts`, which the version bump needs. The guard comment changed from "Do not change the name or version number" to "The version only goes up".
- Changes to tests or verification settings: no. `.koba/`, `.claude/`, `package.json`, the lint settings and existing tests are unchanged.

## Screenshots

![Practice view after the reveal: the mark buttons sit above 終わる](003-mark.png)

![List item with the count 練習 1 回・言えた 1 回](003-count.png)

## Verifier's findings

- AC-2 does not re-check that 「次へ」 restarts the 5-second timer. Spec 002's unchanged `practice.spec.ts:68` covers that behaviour.
- "At most one attempt per showing" (for example, a double click) has no direct test. The only evidence is that the buttons disappear, plus the `saving` ref guard in `src/Practice.tsx`. It is not an acceptance criterion.
- Evidence commit: `result.json` records `head: c5f58e6` because verify ran on the uncommitted working tree that was then committed as `40bdba0`. The test line numbers in verify.log (46/64/78/88) match `40bdba0`. CI's `koba / verify` should confirm it.
- The verifier's own E2E re-run could not start Chromium in its sandbox (`bootstrap_check_in ... Permission denied`). Its lint and unit-test re-runs passed.

## Things for a human to check

- Approve the irreversible storage changes: the attempt data shape, IndexedDB version 2, and the new store `attempts`.
- A failed save is not handled: if `saveAttempt` rejects in `Practice.tsx`, nothing is shown to the user and the error is not caught (outside the spec).
- The spec's "Decisions for a human" (screen wording, data shape) are still open for confirmation.
- Appearance of the practice view on a real phone.
